import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const EXTERNAL_SCRIPT_ORIGINS = ["https://datafast.app", "https://www.googletagmanager.com"];
const outputDir = fileURLToPath(new URL("../dist/client", import.meta.url));

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

function isExecutableInline(attributes: string): boolean {
  if (/\ssrc\s*=/i.test(attributes)) return false;
  const type = attributes.match(/\stype\s*=\s*["']?([^"'\s>]+)/i)?.[1]?.toLowerCase();
  return (
    !type || type === "module" || type === "text/javascript" || type === "application/javascript"
  );
}

function policyFor(html: string): string {
  const hashes = new Set<string>();
  for (const [, attributes = "", body = ""] of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
  )) {
    if (!isExecutableInline(attributes) || !body) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`);
  }
  return [
    `script-src 'self' ${EXTERNAL_SCRIPT_ORIGINS.join(" ")} ${[...hashes].join(" ")}`.trim(),
    "object-src 'none'",
    "base-uri 'self'",
  ].join("; ");
}

const files = htmlFiles(outputDir);
if (!files.length) throw new Error(`No prerendered HTML found in ${outputDir}`);

for (const file of files) {
  const html = readFileSync(file, "utf8");
  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policyFor(html)}"/>`;
  const charset = html.match(/<meta charSet="utf-8"\/>/i);
  const anchor = charset?.[0] ?? html.match(/<head[^>]*>/i)?.[0];
  if (!anchor) throw new Error(`No <head> in ${file}`);
  writeFileSync(file, html.replace(anchor, `${anchor}${meta}`));
}
process.stdout.write(`Added script hashes to the security policy of ${files.length} pages.\n`);
