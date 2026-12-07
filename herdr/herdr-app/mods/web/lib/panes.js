// yuchenx: the browser as a pane. Each web pane (`pane.split {mod: "web", props}`) is its own page:
// props {page, tab, url?}: `page` is the daemon key (one Chrome page, its own history), `tab` the
// Herdr tab the pane lives in (the page is "looked at" while that tab is on screen), `url` the
// address a new pane opens. shared("web.pages") lists the panes' pages: {[page]: {tab, url}}, so a
// Cmd-click can find a pane already showing that address. Imports nothing from herdr or gpui.

export const PAGES = "web.pages";
const isSet = (s) => typeof s === "string" && s !== "";

// A new page id, unique enough across panes: time plus a random tail.
export function newPageId(now = Date.now(), rand = Math.random) {
  return `pg-${Number(now).toString(36)}${Math.floor(rand() * 36 ** 4).toString(36).padStart(4, "0")}`;
}

export const isPageId = (s) => isSet(s) && s.startsWith("pg-");

// props() -> what this copy is: {page, tab, url, persist} for a pane, null for the side-panel copy
// (no props) and overlays (role). Without props.tab (the + menu and the palette open a pane before
// its tab id is known), tab stays null until the pane is first laid out (paneTab). A pane opened with static props ({blank: true}, the palette)
// gets an id of its own for this run only (persist false: its localStorage is shared with every
// such pane, so nothing is kept there).
export function paneOf(props, { makeId = newPageId } = {}) {
  if (!props || typeof props !== "object" || props.role) return null;
  const url = isSet(props.url) ? props.url : null;
  if (isPageId(props.page)) return { page: props.page, tab: isSet(props.tab) ? props.tab : null, url, persist: true };
  if (props.blank === true) return { page: makeId(), tab: null, url, persist: false };
  return null;
}

// The page this pane should have live now: its page while its tab is on screen and the window is
// visible, else null (the daemon then pauses it; a paused page can be closed after 30 idle minutes
// and comes back at its address when shown again).
export function wantedPage({ pane, focused, windowVisible }) {
  if (!pane || !windowVisible || !pane.tab) return null;
  if (focused?.tab !== pane.tab) return null;
  return pane.page;
}

// A pane whose tab is not known yet takes the shown tab the first time it gets a size: a copy is
// laid out only while its tab is on screen. -> the tab, or null to keep waiting.
export function paneTab(pane, size, focused) {
  if (!pane || pane.tab) return null;
  if (!(size?.width > 0) || !(size?.height > 0)) return null;
  return typeof focused?.tab === "string" && focused.tab ? focused.tab : null;
}

// The registry with this page's entry set (url may be null), or removed (entry null).
export function withPage(pages, page, entry) {
  const out = { ...(pages && typeof pages === "object" ? pages : {}) };
  if (entry) out[page] = { tab: entry.tab ?? null, url: entry.url ?? null };
  else delete out[page];
  return out;
}

// Entries whose tab still has a web pane: a pane closed without its close() (a crash) drops out
// once its tab has no web pane left.
export function liveEntries(pages, panes) {
  const tabs = new Set((panes ?? []).filter((p) => p?.mod === "web").map((p) => p.tab));
  const out = {};
  for (const [page, e] of Object.entries(pages && typeof pages === "object" ? pages : {})) {
    if (e && tabs.has(e.tab)) out[page] = e;
  }
  return out;
}

const sameUrl = (a, b) => isSet(a) && isSet(b) && a.replace(/#.*$/, "") === b.replace(/#.*$/, "");

// Where a Cmd-clicked link opens. {tab, url}: the clicked terminal's tab; sourcePane: its pane.
// -> {kind: "nav", page}: a web pane in that tab already shows this address (it loads it again,
//    which is a reload for a local file you just edited);
// -> {kind: "split", pane, direction, props}: a new web pane: right of the terminal when the tab
//    has none yet, else under the tab's last web pane, so the terminal keeps its width.
export function placeLink({ tab, url, sourcePane, panes, pages, makeId = newPageId }) {
  const live = liveEntries(pages, panes);
  const same = Object.entries(live).find(([, e]) => e.tab === tab && sameUrl(e.url, url));
  if (same) return { kind: "nav", page: same[0] };
  const webPanes = (panes ?? []).filter((p) => p?.mod === "web" && p.tab === tab);
  const last = webPanes[webPanes.length - 1];
  const props = { page: makeId(), tab, url };
  if (last) return { kind: "split", pane: last.pane, direction: "down", props };
  return { kind: "split", pane: sourcePane ?? null, direction: "right", props };
}

// The args for a new empty web pane beside `pane` (the focused one) in `tab`.
export function blankPane({ tab, pane = null, makeId = newPageId }) {
  return { direction: "right", ...(pane ? { pane } : {}), mod: "web", props: { page: makeId(), tab } };
}
