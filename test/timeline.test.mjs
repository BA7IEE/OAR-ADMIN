import test from "node:test";
import assert from "node:assert/strict";
import { summarizeHistory, historyLimit } from "../contracts/history.ts";
import { timeline } from "../src/timeline.ts";

const memberId = "demo_0001";
const entry = (revision, action) => ({
  memberId, revision, action, createdAt: "2026-12-31T16:05:09.010Z",
  author: "example-author", changes: { details: "not-for-display" }
});
const read = value => timeline(summarizeHistory(memberId, 100, value));

test("only three fields, in revision order with Beijing time across midnight", () => {
  const result = read([entry(3, "transfer"), entry(1, "create")]);
  assert.deepEqual(result.map(x => x.revision), [3, 1]);
  assert.deepEqual(result.map(x => x.title), ["调整主归属", "建立档案"]);
  assert.deepEqual(Object.keys(result[0]).sort(), ["revision", "time", "title"]);
  assert.match(result[0].time, /2027.01.01.*00:05:09/);
  assert.doesNotMatch(JSON.stringify(result), /example-author|not-for-display|demo_0001/);
});

test("unknown actions are never echoed", () => {
  for (const value of ["toString", "__proto__", "future", "<b>example</b>"]) {
    assert.equal(read([entry(1, value)])[0].title, "其他变更");
  }
});

test("empty, full and malformed responses are distinct", () => {
  assert.deepEqual(read([]), []);
  const full = Array.from({ length: historyLimit }, (_, i) => entry(100 - i, "field.update"));
  assert.equal(read(full).length, 100);
  assert.throws(() => read([entry(3, "create"), { ...entry(1, "update"), memberId: "demo_0002" }]));
  assert.throws(() => read([entry(101, "update")]));
});
