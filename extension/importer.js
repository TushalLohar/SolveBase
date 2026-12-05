// Imports past accepted solutions from Codeforces and LeetCode.
//
// The job lives in storage so it survives service worker restarts. Each call to
// step() handles one problem and reports how long to wait before the next.
// Writes go through sync.processLive(), the same path as a live solve.

import * as store from "./storage.js";
import * as cf from "./cf.js";
import * as lc from "./leetcode.js";
import * as sync from "./sync.js";

const ITEM_GAP_MS = 2000;
const BACKOFF_MS = 60_000;
const MAX_ITEM_ATTEMPTS = 3;
const PAUSE_CODES = ["auth", "github-auth", "needs-tab"];

const comparable = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

export async function getJob() {
  return store.get(store.KEYS.importJob, null);
}

// What the popup needs, without the queue itself.
export function summarize(job) {
  if (!job) return null;
  const { status, total, imported, skipped, failed, error } = job;
  return { status, total, imported, skipped, failed, error, remaining: job.queue.length };
}

async function codeforcesItems(handle, synced) {
  const seen = new Set();
  const items = [];
  // Newest first, so the first hit per problem is the latest solution.
  for (const sub of await cf.listAllSubmissions(handle)) {
    if (!cf.isFinalAcceptedSubmission(sub)) continue;
    const key = cf.problemKey(sub);
    if (seen.has(key)) continue;
    seen.add(key);
    const exists = Boolean(synced[`codeforces:${key}`]);
    items.push({ platform: "codeforces", exists, submission: sub });
  }
  return items;
}

async function leetcodeItems(synced) {
  const known = new Set(
    Object.values(synced)
      .filter((item) => item?.platform === "leetcode")
      .map((item) => comparable(String(item.title).replace(/^\d+-/, ""))),
  );
  const seen = new Set();
  const items = [];
  for (const sub of await lc.listAllAccepted()) {
    if (seen.has(sub.slug)) continue;
    seen.add(sub.slug);
    const exists = known.has(comparable(sub.title));
    items.push({ platform: "leetcode", exists, submission: { id: sub.id, slug: sub.slug } });
  }
  return items;
}

export async function start(config) {
  if (!config?.token || config.setupComplete === false) throw new Error("Finish setup first.");
  const current = await getJob();
  if (current?.status === "running") return current;

  const synced = await store.get(store.KEYS.synced, {});
  const items = [];
  const useCodeforces = config.platforms?.codeforces !== false && Boolean(config.handle);
  const useLeetcode = config.platforms?.leetcode !== false;
  if (!useCodeforces && !useLeetcode) {
    throw new Error("Enable Codeforces or LeetCode to import past solutions.");
  }
  if (useCodeforces) items.push(...(await codeforcesItems(config.handle, synced)));
  if (useLeetcode) items.push(...(await leetcodeItems(synced)));

  const queue = items.filter((item) => !item.exists);
  const job = {
    id: crypto.randomUUID(),
    repo: `${config.owner}/${config.repo}`,
    status: queue.length ? "running" : "done",
    total: items.length,
    imported: 0,
    skipped: items.length - queue.length,
    failed: 0,
    attempts: 0,
    error: "",
    queue,
  };
  await store.set(store.KEYS.importJob, job);
  return job;
}

export async function cancel() {
  await store.remove(store.KEYS.importJob);
}

// Returns { delayMs, wrote } where delayMs is null once there is nothing to do.
export async function step() {
  const job = await getJob();
  if (job?.status !== "running") return { delayMs: null, wrote: false };

  const config = await store.getConfig();
  if (!config?.token || config.setupComplete === false) {
    return save(job, { status: "paused", error: "Reconnect GitHub, then resume the import." });
  }
  if (`${config.owner}/${config.repo}` !== job.repo) {
    await cancel();
    return { delayMs: null, wrote: false };
  }

  const [item, ...rest] = job.queue;
  if (!item) return save(job, { status: "done" });
  const result = await sync.processLive(item.platform, item.submission);

  if (result.outcome === "failed") {
    if (PAUSE_CODES.includes(result.code)) {
      return save(job, { status: "paused", error: String(result.error).slice(0, 300) });
    }
    const attempts = job.attempts + 1;
    if (attempts < MAX_ITEM_ATTEMPTS) {
      return save(job, { attempts }, Math.max(BACKOFF_MS, Number(result.retryAfter) || 0));
    }
    return advance(job, rest, { failed: job.failed + 1 });
  }

  const wrote = !["duplicate", "unchanged"].includes(result.outcome);
  const counter = wrote ? "imported" : "skipped";
  return advance(job, rest, { [counter]: job[counter] + 1 }, wrote);
}

function advance(job, queue, changes, wrote = false) {
  const status = queue.length ? "running" : "done";
  return save(job, { ...changes, queue, status, attempts: 0 }, ITEM_GAP_MS, wrote);
}

async function save(job, changes, delayMs = ITEM_GAP_MS, wrote = false) {
  // A cancel or reset that landed during the write must stay in effect.
  if ((await getJob())?.id !== job.id) return { delayMs: null, wrote };
  const next = { ...job, error: "", ...changes };
  await store.set(store.KEYS.importJob, next);
  return { delayMs: next.status === "running" ? delayMs : null, wrote };
}

// Resume a paused job from where it stopped.
export async function resume() {
  const job = await getJob();
  if (job?.status !== "paused") return job;
  const next = { ...job, status: "running", attempts: 0, error: "" };
  await store.set(store.KEYS.importJob, next);
  return next;
}
