import test from "node:test";
import assert from "node:assert/strict";
import { headerMod, claimPane, withKey, nextSeq, freshCommand, HEADER_MOD } from "../../lib/panebar.js";

const web = (pane, tab = "T") => ({ pane, tab, mod: "web" });

test("headerMod finds the tab block's pane header mod", () => {
  const root = { children: [{ children: [{ content: { pane: { header: { content: { mod: HEADER_MOD } } } } }] }] };
  assert.equal(headerMod(root), HEADER_MOD);
  assert.equal(headerMod({ children: [{ content: { mod: "tabs" } }] }), null);
  assert.equal(headerMod(null), null);
});

test("claimPane: the only unclaimed web pane of the tab", () => {
  const r = claimPane({ page: "pg-b", tab: "T", panes: [web("p1"), web("p2"), { pane: "p3", tab: "T" }], map: { p1: "pg-a" }, pages: { "pg-a": {}, "pg-b": {} } });
  assert.deepEqual(r, { pane: "p2", map: { p1: "pg-a", p2: "pg-b" } });
});

test("claimPane: keeps an existing claim, writes nothing", () => {
  assert.deepEqual(claimPane({ page: "pg-a", tab: "T", panes: [web("p1")], map: { p1: "pg-a" }, pages: {} }), { pane: "p1", map: null });
});

test("claimPane: two unclaimed panes wait for the keyboard", () => {
  const args = { page: "pg-a", tab: "T", panes: [web("p1"), web("p2")], map: {}, pages: {} };
  assert.deepEqual(claimPane(args), { pane: null });
  assert.equal(claimPane({ ...args, focusedPane: "p2" }).pane, "p2");
  assert.deepEqual(claimPane({ ...args, focusedPane: "p9" }), { pane: null });
});

test("claimPane: no tab yet -> wait; a dead page's claim is free again and dropped", () => {
  assert.deepEqual(claimPane({ page: "pg-a", tab: null, panes: [web("p1")], map: {}, pages: {} }), { pane: null });
  const r = claimPane({ page: "pg-new", tab: "T", panes: [web("p1")], map: { p1: "pg-gone", p0: "pg-x" }, pages: { "pg-new": {} } });
  assert.deepEqual(r, { pane: "p1", map: { p1: "pg-new" } });
});

test("withKey / nextSeq / freshCommand", () => {
  const r = { a: 1 };
  assert.equal(withKey(r, "b", null), r);
  assert.deepEqual(withKey(r, "a", null), {});
  assert.deepEqual(withKey(null, "a", 2), { a: 2 });
  assert.equal(nextSeq({ seq: 500 }, 100), 501);
  assert.equal(nextSeq(null, 100), 100);
  assert.equal(freshCommand({ page: "a", seq: 5 }, "a", 4)?.seq, 5);
  assert.equal(freshCommand({ page: "a", seq: 4 }, "a", 4), null);
  assert.equal(freshCommand({ page: "b", seq: 9 }, "a", 4), null);
});
