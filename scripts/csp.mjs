/**
 * Adds a hash-based Content Security Policy to every exported page.
 *
 * `public/_headers` has to allow 'unsafe-inline' scripts, because Next writes
 * its page payload into inline <script> tags that change on every build. This
 * runs after `next build`, hashes exactly those scripts, and writes the hashes
 * into a <meta> policy on the same page. Browsers enforce both policies, so an
 * injected inline script or event handler is blocked.
 *
 * Any problem throws, so a page can never ship without its policy.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const outDir = "out";
const charset = '<meta charSet="utf-8"/>';
const policyTag = '<meta http-equiv="Content-Security-Policy"';

const pages = readdirSync(outDir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".html"));
if (pages.length === 0) throw new Error(`csp: no HTML found in ${outDir}/`);

for (const page of pages) {
  const file = join(outDir, page);
  const html = readFileSync(file, "utf8");
  if (html.includes(policyTag)) throw new Error(`csp: ${page} already has a policy; run a clean build`);

  // The policy only covers what comes after it, so it goes first in <head>.
  const at = html.indexOf(charset);
  const firstScript = html.indexOf("<script");
  if (at === -1 || firstScript === -1 || firstScript < at) {
    throw new Error(`csp: unexpected <head> in ${page}`);
  }

  const hashes = new Set();
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(attributes)) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
  }

  const policy = `script-src 'self' ${[...hashes].join(" ")}; script-src-attr 'none'; object-src 'none'; base-uri 'self'`;
  const insertAt = at + charset.length;
  writeFileSync(file, `${html.slice(0, insertAt)}${policyTag} content="${policy}"/>${html.slice(insertAt)}`);
}

console.log(`csp: added script hashes to ${pages.length} pages`);
