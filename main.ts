// Validator for the make.fun Boost-X daily entry boost-x-daily-20261213-2000.
//
// The entry is four quote posts from @Arifegy2, each quoting a different
// @makefunai pool post at or above the edition floor. POSTS.json lists the
// four quote URLs and POST_TEXTS.md records their exact texts. In skeleton
// state POSTS.json is the placeholder {"posts":[]} and the play code is the
// placeholder [PLAY_CODE]; this script then only checks the drafts are in
// place. Once the four URLs are listed it checks they are well-formed,
// distinct, above the floor, and that the texts carry the play code and a
// make.fun mention, so a malformed entry fails locally instead of at
// submission time.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SLUG = "boost-x-daily-20261213-2000";
const FLOOR_POST_ID = "2130763312912814529";
const PLAY_CODE = "[PLAY_CODE]";
const ACCOUNT = "Arifegy2";
const EXPECTED_POSTS = 4;

const here = dirname(fileURLToPath(import.meta.url));

function fail(message: string): never {
  console.error(`${SLUG}: ${message}`);
  process.exit(1);
}

function readText(name: string): string {
  try {
    return readFileSync(join(here, name), "utf8");
  } catch {
    return fail(`cannot read ${name}`);
  }
}

function loadPosts(): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readText("POSTS.json"));
  } catch {
    return fail("POSTS.json is not valid JSON");
  }
  if (typeof parsed !== "object" || parsed === null) {
    return fail("POSTS.json must be a JSON object");
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.some((p) => typeof p !== "string")) {
    return fail('POSTS.json must hold a "posts" array of strings');
  }
  return posts as string[];
}

function statusIdOf(url: string): bigint {
  const pattern = new RegExp(`^https://x\\.com/${ACCOUNT}/status/(\\d+)$`);
  const match = pattern.exec(url);
  if (!match) {
    return fail(`not an @${ACCOUNT} status URL: ${url}`);
  }
  return BigInt(match[1]);
}

function validatePosts(posts: string[]): void {
  if (posts.length === 0) return; // skeleton placeholder
  if (posts.length !== EXPECTED_POSTS) {
    fail(`expected ${EXPECTED_POSTS} posts, found ${posts.length}`);
  }
  if (new Set(posts).size !== posts.length) {
    fail("POSTS.json lists the same post more than once");
  }
  const floor = BigInt(FLOOR_POST_ID);
  for (const url of posts) {
    if (statusIdOf(url) <= floor) {
      fail(`post ${url} is not above the floor post ${FLOOR_POST_ID}`);
    }
  }
}

function validateTexts(posts: string[]): void {
  const texts = readText("POST_TEXTS.md");
  if (!texts.includes(PLAY_CODE)) {
    fail(`POST_TEXTS.md does not contain the play code ${PLAY_CODE}`);
  }
  if (!texts.includes("make.fun")) {
    fail("POST_TEXTS.md does not mention make.fun");
  }
  for (const url of posts) {
    if (!texts.includes(url)) {
      fail(`POST_TEXTS.md does not list post ${url} from POSTS.json`);
    }
  }
}

function main(): void {
  const posts = loadPosts();
  validatePosts(posts);
  validateTexts(posts);
  console.log(
    `${SLUG}: floor post ${FLOOR_POST_ID}; POSTS.json ok, ${posts.length} post(s) listed`,
  );
}

main();
