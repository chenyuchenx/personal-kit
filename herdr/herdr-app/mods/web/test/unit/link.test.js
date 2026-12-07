import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// link.js imports `herdr`, which only exists inside Herdr: resolve it to the stand-in.
const FAKE = new URL("../helpers/fake-herdr.mjs", import.meta.url).href;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "herdr") return { url: FAKE, shortCircuit: true };
    return next(specifier, context);
  },
});
const { handleLink } = await import("../../link.js");

const TERM = { pane: "p1", tab: "tab-1", terminal: "t7" };

function herdr({ config = '{"exclude":["meet.google.com"]}', panes = [TERM], pages = {}, runFails = false } = {}) {
  const h = { shared: [], runs: [], reads: [], store: { "web.pages": pages } };
  globalThis.fakeHerdr = {
    appHome: () => "/home/x/.config/herdr-app",
    readTextFile: async (path) => {
      h.reads.push(path);
      if (config instanceof Error) throw config;
      return config;
    },
    shared: (key) => h.store[key],
    setShared: (key, value) => { h.shared.push([key, value]); h.store[key] = value; },
    run: (name, args) => {
      if (runFails) throw new Error("no such pane");
      h.runs.push([name, args]);
    },
    panes: () => panes,
  };
  return h;
}

const click = (url, source = {}) => ({ link: { kind: "url", raw: url, url }, source: { terminal: "t7", machine: null, cwd: "/", pane: "p1", tab: "tab-1", space: "s1", ...source } });

test("an http link in a tab with no web pane: a new web pane right of the clicked terminal", async () => {
  const h = herdr();
  assert.equal(await handleLink(click("https://claude.ai/x")), "handled");
  assert.deepEqual(h.reads, ["/home/x/.config/herdr-app/mods/web/config.json"]);
  assert.equal(h.runs.length, 1);
  const [name, args] = h.runs[0];
  assert.equal(name, "pane.split");
  assert.equal(args.direction, "right");
  assert.equal(args.pane, "p1");
  assert.equal(args.mod, "web");
  assert.equal(args.props.tab, "tab-1");
  assert.equal(args.props.url, "https://claude.ai/x");
  assert.match(args.props.page, /^pg-/);
  assert.deepEqual(h.store["web.pages"], { [args.props.page]: { tab: "tab-1", url: "https://claude.ai/x" } });
});

test("a tab that has web panes: the new one goes under the last of them", async () => {
  const panes = [TERM, { pane: "w1", mod: "web", tab: "tab-1" }, { pane: "w2", mod: "web", tab: "tab-1" }, { pane: "w9", mod: "web", tab: "tab-2" }];
  const h = herdr({ panes, pages: { "pg-a": { tab: "tab-1", url: "file:///a.html" } } });
  assert.equal(await handleLink({ link: { kind: "file", raw: "/b.html", path: "/b.html" }, source: click("x").source }), "handled");
  const [, args] = h.runs[0];
  assert.equal(args.pane, "w2");
  assert.equal(args.direction, "down");
  assert.equal(args.props.url, "file:///b.html");
  assert.deepEqual(Object.keys(h.store["web.pages"]).length, 2);
});

test("a web pane of that tab already on the address: it loads it again, no new pane", async () => {
  const panes = [TERM, { pane: "w1", mod: "web", tab: "tab-1" }];
  const h = herdr({ panes, pages: { "pg-a": { tab: "tab-1", url: "file:///a.html" } } });
  assert.equal(await handleLink({ link: { kind: "file", raw: "/a.html", path: "/a.html" }, source: click("x").source }), "handled");
  assert.deepEqual(h.runs, []);
  const [key, nav] = h.shared[0];
  assert.equal(key, "web.nav");
  assert.equal(nav.tab, "pg-a");
  assert.equal(nav.page, true);
  assert.equal(nav.url, "file:///a.html");
});

test("an excluded link passes and touches nothing", async () => {
  const h = herdr();
  assert.equal(await handleLink(click("https://meet.google.com/abc")), "pass");
  assert.deepEqual(h.shared, []);
  assert.deepEqual(h.runs, []);
});

test("config.json missing, invalid or unreadable: the default exclusions", async () => {
  for (const config of [null, "{", new Error("EACCES")]) {
    const h = herdr({ config });
    assert.equal(await handleLink(click("https://zoom.us/j/1")), "pass");
    assert.equal(await handleLink(click("https://example.com/")), "handled");
    assert.equal(h.runs.length, 1);
  }
});

test("a remote machine's localhost, or a file that is not html: pass", async () => {
  const h = herdr();
  assert.equal(await handleLink(click("http://localhost:3000/", { machine: "dev-vm" })), "pass");
  assert.equal(await handleLink({ link: { kind: "file", raw: "a.txt", path: "/a.txt" }, source: click("x").source }), "pass");
  assert.equal(h.runs.length, 0);
});

test("a thrown error passes", async () => {
  herdr({ runFails: true });
  assert.equal(await handleLink(click("https://example.com/")), "pass");
  globalThis.fakeHerdr.panes = () => { throw new Error("no panes"); };
  assert.equal(await handleLink(click("https://example.com/")), "pass");
});
