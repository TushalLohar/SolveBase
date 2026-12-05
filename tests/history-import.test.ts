import assert from "node:assert/strict";

const values: Record<string, unknown> = {
  config: {
    token: "token",
    owner: "octocat",
    repo: "solutions",
    setupComplete: true,
    platforms: { codeforces: false, leetcode: true },
  },
  synced: { "leetcode:1": { platform: "leetcode", title: "Two-Sum", path: "leetcode/array/1.py" } },
  processed: {},
};

Object.assign(globalThis, {
  chrome: {
    storage: {
      local: {
        get: async (key: string) => ({ [key]: values[key] }),
        set: async (update: Record<string, unknown>) => void Object.assign(values, update),
        remove: async (key: string) => void delete values[key],
        setAccessLevel: async () => {},
      },
      session: { setAccessLevel: async () => {} },
    },
    cookies: { get: async () => null },
  },
});

const writes: string[] = [];
const accepted = (id: string, title: string, titleSlug: string) => ({
  id,
  title,
  titleSlug,
  statusDisplay: "Accepted",
});

globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  const url = String(input);
  if (url.endsWith("/graphql")) {
    const { operationName, variables } = JSON.parse(String(init?.body));
    if (operationName === "globalData") {
      return Response.json({ data: { userStatus: { isSignedIn: true, username: "u" } } });
    }
    if (operationName === "submissionList") {
      const first = variables.offset === 0;
      const submissions = first
        ? [
            accepted("30", "Add Two Numbers", "add-two-numbers"),
            accepted("20", "Two Sum", "two-sum"),
          ]
        : [accepted("10", "Add Two Numbers", "add-two-numbers")];
      return Response.json({
        data: { submissionList: { hasNext: first, lastKey: "k", submissions } },
      });
    }
    assert.equal(variables.submissionId, 30, "only the latest solution is fetched");
    return Response.json({
      data: {
        submissionDetails: {
          code: "print(1)",
          lang: { name: "python3" },
          statusCode: 10,
          question: { questionFrontendId: "2", title: "Add Two Numbers", topicTags: [] },
        },
      },
    });
  }
  if (init?.method === "PUT") {
    writes.push(url);
    return Response.json({ content: { sha: "sha" } });
  }
  return new Response("", { status: 404 });
}) as typeof fetch;

const store = await import("../extension/storage.js");
const importer = await import("../extension/importer.js");

const job = await importer.start(await store.getConfig());
assert.equal(job.total, 2);
assert.equal(job.skipped, 1, "a problem already in the repository is not imported again");
assert.equal(job.queue.length, 1);

assert.deepEqual(await importer.step(), { delayMs: null, wrote: true });
assert.equal(writes.length, 1);
const done = importer.summarize(await importer.getJob());
assert.equal(done?.status, "done");
assert.equal(done?.imported, 1);

await importer.cancel();
assert.deepEqual(await importer.step(), { delayMs: null, wrote: false });

console.log("History import test: ok");
