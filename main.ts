// Boost make.fun's newest posts on X — entry program for the
// boost-x-daily-20261214-2000 bounty.
// Copies POSTS.json (the four quote-post URLs from @rexibeh8, each quoting a
// different @makefunai post and carrying @makefunai plus the play code
// makefun-garden-mitten-hyacinth) into the output directory, where the house
// reads each post's reposts, quotes and likes. Node 22+, standard library only.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const source = join(botDir, "POSTS.json");
if (!existsSync(source)) {
  throw new Error(`POSTS.json not found in ${botDir}`);
}

const parsed = JSON.parse(readFileSync(source, "utf8"));
if (!Array.isArray(parsed.posts) || parsed.posts.length === 0 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must hold between 1 and 4 post URLs");
}
const seen = new Set<string>();
const statusIds = new Set<string>();
for (const url of parsed.posts) {
  const match = typeof url === "string" ? url.match(/^https:\/\/x\.com\/rexibeh8\/status\/(\d+)$/) : null;
  if (!match) {
    throw new Error(`unexpected post URL: ${url}`);
  }
  if (seen.has(url) || statusIds.has(match[1])) {
    throw new Error(`duplicate post URL: ${url}`);
  }
  seen.add(url);
  statusIds.add(match[1]);
}
console.log(`boost-x: handing in ${seen.size} quote-post(s) for scoring`);

mkdirSync(outputDir, { recursive: true });
const destination = join(outputDir, "POSTS.json");
copyFileSync(source, destination);

// Verify the copy landed byte-for-byte; the house reads this list, so a
// truncated or altered copy must fail loudly here rather than score zero.
const before = readFileSync(source);
const after = readFileSync(destination);
if (!before.equals(after)) {
  throw new Error("POSTS.json copy does not match the source bytes");
}
