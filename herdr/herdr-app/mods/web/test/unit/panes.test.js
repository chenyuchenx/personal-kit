import test from "node:test";
import assert from "node:assert/strict";
import { newPageId, isPageId, paneOf, paneTab, wantedPage, withPage, liveEntries, placeLink, blankPane } from "../../lib/panes.js";

const id = () => "pg-new";

test("newPageId: pg- prefixed, distinct", () => {
  const a = newPageId(1000, () => 0.1);
  const b = newPageId(1000, () => 0.2);
  assert.ok(isPageId(a) && isPageId(b));
  assert.notEqual(a, b);
  assert.equal(isPageId("tab-1"), false);
  assert.equal(isPageId(null), false);
});

test("paneOf: a page id in props is a pane; blank gets its own id; no props or a role is not", () => {
  assert.deepEqual(paneOf({ page: "pg-a", tab: "t1", url: "file:///a.html" }), { page: "pg-a", tab: "t1", url: "file:///a.html", persist: true });
  assert.deepEqual(paneOf({ page: "pg-a" }), { page: "pg-a", tab: null, url: null, persist: true });
  assert.deepEqual(paneOf({ blank: true }, { makeId: id }), { page: "pg-new", tab: null, url: null, persist: false });
  assert.equal(paneOf(null), null);
  assert.equal(paneOf({}), null);
  assert.equal(paneOf({ role: "dialog", page: "pg-a" }), null);
  assert.equal(paneOf({ page: "t1" }), null);
});

test("wantedPage: live while its tab is on screen and the window visible", () => {
  const pane = { page: "pg-a", tab: "t1" };
  assert.equal(wantedPage({ pane, focused: { tab: "t1" }, windowVisible: true }), "pg-a");
  assert.equal(wantedPage({ pane, focused: { tab: "t2" }, windowVisible: true }), null);
  assert.equal(wantedPage({ pane, focused: { tab: "t1" }, windowVisible: false }), null);
  assert.equal(wantedPage({ pane: { page: "pg-a", tab: null }, focused: { tab: "t1" }, windowVisible: true }), null);
  assert.equal(wantedPage({ pane: null, focused: { tab: "t1" }, windowVisible: true }), null);
});

test("withPage and liveEntries", () => {
  const pages = withPage(undefined, "pg-a", { tab: "t1", url: "https://a.test/" });
  assert.deepEqual(pages, { "pg-a": { tab: "t1", url: "https://a.test/" } });
  const two = withPage(pages, "pg-b", { tab: "t2", url: null });
  assert.deepEqual(withPage(two, "pg-b", null), pages);
  assert.deepEqual(liveEntries(two, [{ pane: "w1", mod: "web", tab: "t1" }, { pane: "p1", terminal: "x", tab: "t2" }]), pages);
  assert.deepEqual(liveEntries(null, []), {});
});

test("placeLink: right of the terminal first, then under the last web pane; same address reloads", () => {
  const term = { pane: "p1", tab: "t1", terminal: "t7" };
  assert.deepEqual(placeLink({ tab: "t1", url: "file:///a.html", sourcePane: "p1", panes: [term], pages: {}, makeId: id }), {
    kind: "split", pane: "p1", direction: "right", props: { page: "pg-new", tab: "t1", url: "file:///a.html" },
  });
  const panes = [term, { pane: "w1", mod: "web", tab: "t1" }, { pane: "w2", mod: "web", tab: "t1" }, { pane: "w3", mod: "web", tab: "t9" }];
  const pages = { "pg-a": { tab: "t1", url: "file:///a.html" }, "pg-z": { tab: "t9", url: "file:///b.html" } };
  assert.deepEqual(placeLink({ tab: "t1", url: "file:///b.html", sourcePane: "p1", panes, pages, makeId: id }), {
    kind: "split", pane: "w2", direction: "down", props: { page: "pg-new", tab: "t1", url: "file:///b.html" },
  });
  assert.deepEqual(placeLink({ tab: "t1", url: "file:///a.html#top", sourcePane: "p1", panes, pages, makeId: id }), { kind: "nav", page: "pg-a" });
  // An entry whose tab has no web pane any more (closed without close()) is not reused.
  assert.equal(placeLink({ tab: "t1", url: "file:///a.html", sourcePane: "p1", panes: [term], pages, makeId: id }).kind, "split");
});

test("blankPane: a new empty web pane right of the given pane", () => {
  assert.deepEqual(blankPane({ tab: "t1", pane: "p1", makeId: id }), { direction: "right", pane: "p1", mod: "web", props: { page: "pg-new", tab: "t1" } });
  assert.deepEqual(blankPane({ tab: "t1", makeId: id }), { direction: "right", mod: "web", props: { page: "pg-new", tab: "t1" } });
});

test("paneTab: a pane without a tab takes the shown one at its first real size", () => {
  const pane = { page: "pg-a", tab: null };
  assert.equal(paneTab(pane, { width: 300, height: 200 }, { tab: "t1" }), "t1");
  assert.equal(paneTab(pane, { width: 0, height: 200 }, { tab: "t1" }), null);
  assert.equal(paneTab(pane, null, { tab: "t1" }), null);
  assert.equal(paneTab(pane, { width: 300, height: 200 }, null), null);
  assert.equal(paneTab({ page: "pg-a", tab: "t9" }, { width: 300, height: 200 }, { tab: "t1" }), null);
  assert.equal(paneTab(null, { width: 300, height: 200 }, { tab: "t1" }), null);
});
