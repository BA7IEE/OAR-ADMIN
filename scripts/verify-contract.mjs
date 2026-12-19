import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import assert from "node:assert/strict";

const lock = JSON.parse(readFileSync("contract.lock.json", "utf8"));
assert.equal(lock.repository, "BA7IEE/OAR-API");
assert.equal(lock.source, "src/history.ts");
assert.equal(lock.file, "contracts/history.ts");
assert.match(lock.commit, /^[0-9a-f]{40}$/);
assert.match(lock.sha256, /^[0-9a-f]{64}$/);
const local = readFileSync(lock.file);
assert.equal(createHash("sha256").update(local).digest("hex"), lock.sha256);
if (process.argv[2]) {
  const git = (...args) => execFileSync("git", ["-C", resolve(process.argv[2]), ...args]);
  const upstream = git("show", lock.commit + ":" + lock.source);
  assert.equal(local.equals(upstream), true, "Source differs from OAR-API");
  assert.equal(JSON.parse(git("show", lock.commit + ":package.json")).version, lock.version);
}
console.log("Verified " + lock.file + " at " + lock.commit.slice(0, 10));
