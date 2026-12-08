import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { SITE_URL } from "../src/lib/product.ts";

const PAGES: { path: string; changefreq: string; priority: string; sources: string[] }[] = [
  {
    path: "/",
    changefreq: "weekly",
    priority: "1.0",
    sources: ["src/routes/index.tsx", "src/lib/answers.ts", "src/lib/product.ts"],
  },
  {
    path: "/getting-started",
    changefreq: "monthly",
    priority: "0.9",
    sources: ["src/routes/getting-started.tsx", "src/lib/answers.ts"],
  },
  {
    path: "/how-it-works",
    changefreq: "monthly",
    priority: "0.8",
    sources: ["src/routes/how-it-works.tsx", "src/lib/product-evidence.ts"],
  },
  {
    path: "/faq",
    changefreq: "monthly",
    priority: "0.8",
    sources: ["src/routes/faq.tsx", "src/lib/answers.ts"],
  },
  {
    path: "/privacy",
    changefreq: "monthly",
    priority: "0.5",
    sources: ["src/routes/privacy.tsx"],
  },
  ...["leetcode", "codeforces", "cses", "codechef", "geeksforgeeks"].map((platform) => ({
    path: `/${platform}-to-github`,
    changefreq: "monthly",
    priority: "0.9",
    sources: [
      `src/routes/${platform}-to-github.tsx`,
      "src/lib/answers.ts",
      "src/components/PlatformGuide.tsx",
    ],
  })),
];

const root = new URL("..", import.meta.url);
const sitemapFile = new URL("public/sitemap.xml", root);

function git(args: string[]): string | null {
  try {
    return execFileSync("git", args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

const gitUsable = git(["rev-parse", "--is-shallow-repository"]) === "false";

function committedDates(): Map<string, string> {
  const dates = new Map<string, string>();
  if (!existsSync(sitemapFile)) return dates;
  const xml = readFileSync(sitemapFile, "utf8");
  for (const match of xml.matchAll(
    /<loc>([^<]+)<\/loc>\s*(?:<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>)?/g,
  )) {
    if (match[2]) dates.set(match[1]!, match[2]);
  }
  return dates;
}

function lastModified(sources: string[]): string | null {
  const existing = sources.filter((source) => existsSync(new URL(source, root)));
  if (!existing.length) return null;
  if (git(["status", "--porcelain", "--", ...existing])) {
    return new Date().toISOString().slice(0, 10);
  }
  return git(["log", "-1", "--format=%cs", "--", ...existing]) || null;
}

const previous = committedDates();
const urls = PAGES.map(({ path, changefreq, priority, sources }) => {
  const loc = new URL(path, SITE_URL).href;
  const lastmod = (gitUsable ? lastModified(sources) : null) ?? previous.get(loc) ?? null;
  return [
    "  <url>",
    `    <loc>${loc}</loc>`,
    ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    "  </url>",
  ].join("\n");
});

writeFileSync(
  sitemapFile,
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n"),
);
process.stdout.write(`Updated the sitemap with ${urls.length} pages.\n`);
