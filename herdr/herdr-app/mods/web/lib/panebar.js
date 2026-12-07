// yuchenx: the address bar in the pane header. A layout's pane header has one height for every
// pane, so a web pane would show two rows (the header, then this mod's bar). When the layout's
// header mod is HEADER_MOD, the header draws the web bar itself for web panes and the web copy
// leaves its own out. They talk through shared state:
//   web.panes   {[paneId]: page}   which pane shows which page (the web copy claims its pane)
//   web.bars    {[page]: state}    what the bar shows (written by the web copy)
//   web.barcmd  {page, kind, url?, dir?, seq}   a press in the header, for that page's copy
//   web.barfocus {page, seq}       Cmd+L / an empty page: the header's input takes the keyboard
// Imports nothing from herdr or gpui.

export const HEADER_MOD = "yuchenx-pane";
export const PANE_MAP = "web.panes";
export const BARS = "web.bars";
export const BAR_CMD = "web.barcmd";
export const BAR_FOCUS = "web.barfocus";

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

// The pane header mod of the layout tree (the first tab block's), or null.
export function headerMod(node) {
  if (!node || typeof node !== "object") return null;
  const mod = node.content?.pane?.header?.content?.mod;
  if (typeof mod === "string") return mod;
  for (const c of Array.isArray(node.children) ? node.children : []) {
    const m = headerMod(c);
    if (m) return m;
  }
  return null;
}

// Which pane this web copy is. -> {pane, map} with map the new web.panes to write, or {pane, map: null}
// when nothing changes, or {pane: null} while it can't tell yet.
// page: this copy's page; tab: its Herdr tab (null until laid out); panes: panes(); map:
// shared(web.panes); pages: shared(web.pages) (the live copies' pages); focusedPane: the pane
// holding the keyboard when this copy holds it, else null.
export function claimPane({ page, tab, panes, map, pages, focusedPane = null }) {
  const live = new Set((panes ?? []).map((p) => p?.pane));
  const m = obj(map);
  const alive = obj(pages);
  const mine = Object.entries(m).find(([pid, pg]) => pg === page && live.has(pid));
  if (mine) return { pane: mine[0], map: null };
  if (!tab) return { pane: null };
  const taken = new Set(Object.entries(m).filter(([pid, pg]) => live.has(pid) && pg !== page && pg in alive).map(([pid]) => pid));
  const cands = (panes ?? []).filter((p) => p?.mod === "web" && p.tab === tab && !taken.has(p.pane)).map((p) => p.pane);
  let pick = cands.length === 1 ? cands[0] : null;
  if (!pick && focusedPane && cands.includes(focusedPane)) pick = focusedPane;
  if (!pick) return { pane: null };
  const next = {};
  for (const [pid, pg] of Object.entries(m)) if (live.has(pid) && pid !== pick && pg !== page && pg in alive) next[pid] = pg;
  next[pick] = page;
  return { pane: pick, map: next };
}

// A record with `key` set to `value`, or removed (value null). Unchanged -> the same object.
export function withKey(record, key, value) {
  const r = obj(record);
  if (value === null || value === undefined) {
    if (!(key in r)) return r;
    const out = { ...r };
    delete out[key];
    return out;
  }
  return { ...r, [key]: value };
}

// The next seq after the last one written (ms clock, never going back).
export function nextSeq(last, now = Date.now()) {
  const prev = typeof last?.seq === "number" ? last.seq : 0;
  return Math.max(now, prev + 1);
}

// A command for `page` newer than `seen` -> the command, else null.
export function freshCommand(cmd, page, seen) {
  if (!cmd || typeof cmd !== "object" || cmd.page !== page) return null;
  return typeof cmd.seq === "number" && cmd.seq > seen ? cmd : null;
}
