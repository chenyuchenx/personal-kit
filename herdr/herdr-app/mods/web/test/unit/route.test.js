import test from "node:test";
import assert from "node:assert/strict";
import { routeLink, excludeFrom } from "../../lib/route.js";
import { DEFAULT_EXCLUDE } from "../../lib/rules.js";
const click = (url, src = {}) => ({ link: { kind: "url", url }, source: { pane: "w1:p1", tab: "w1:t1", machine: null, ...src } });
const o = { exclude: DEFAULT_EXCLUDE, hasBlock: true };
test("routeLink", () => {
  assert.deepEqual(routeLink(click("https://x.com/a"), o), { action: "open", tab: "w1:t1", url: "https://x.com/a" });
  assert.deepEqual(routeLink(click("https://meet.google.com/abc"), o), { action: "pass" });
  assert.equal(routeLink(click("http://localhost:3000"), o).action, "open");
  assert.deepEqual(routeLink(click("http://localhost:3000", { machine: "dev-vm" }), o), { action: "pass" });
  assert.equal(routeLink(click("https://x.com", { machine: "dev-vm" }), o).action, "open");
  assert.deepEqual(routeLink(click("https://x.com"), { exclude: [], hasBlock: false }), { action: "pass" });
  assert.deepEqual(routeLink(click("https://x.com", { tab: null }), o), { action: "pass" });
  assert.deepEqual(routeLink({ link: { kind: "file", path: "/a" }, source: {} }, o), { action: "pass" });
  assert.deepEqual(routeLink(undefined, o), { action: "pass" });
});
test("excludeFrom", () => {
  assert.deepEqual(excludeFrom('{"exclude":["a.com",3]}'), ["a.com"]);
  assert.deepEqual(excludeFrom("nope"), DEFAULT_EXCLUDE);
  assert.deepEqual(excludeFrom("{}"), DEFAULT_EXCLUDE);
});

test("routeLink: file: links, two or three slashes, as url or file kind, with an anchor", () => {
  const src = { pane: "p1", tab: "t1", machine: null };
  const enc = "%E6%B8%AC.html#sec-1";
  for (const link of [
    { kind: "file", raw: `file://Users/me/${enc}`, path: null },
    { kind: "url", raw: `file://Users/me/${enc}`, url: `file://Users/me/${enc}` },
    { kind: "file", raw: `file:///Users/me/${enc}`, path: "/Users/me/測.html" },
  ]) {
    assert.deepEqual(routeLink({ link, source: src }, o), { action: "open", tab: "t1", url: `file:///Users/me/${enc}` });
  }
  assert.deepEqual(routeLink({ link: { kind: "file", raw: "/a/b.html", path: "/a/b.html" }, source: src }, o), { action: "open", tab: "t1", url: "file:///a/b.html" });
  assert.deepEqual(routeLink({ link: { kind: "file", raw: "/a/b.html#x", path: "/a/b.html#x" }, source: src }, o).action, "open");
  assert.deepEqual(routeLink({ link: { kind: "file", raw: "file:///a/b.html", path: "/a/b.html" }, source: { ...src, machine: "vm" } }, o), { action: "pass" });
});
