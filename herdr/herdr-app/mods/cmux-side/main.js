// cmux-side: the cmux "workspaces-agents" sidebar, rebuilt for Herdr.
// Top to bottom: pixel hippo, YUCHENX neon banner, clock + run/input counts,
// neon bar, ACTIONS, neon bar, busy graph + ALL/BUSY + space rows, neon bar,
// 常用指令 (click to copy).
//
// cmux workspace = Herdr space. Agent status mapping:
//   blocked -> "input" (◆, red), working -> "run" (spinner, blue),
//   done -> "done" (green dot), idle -> "idle" (grey dot).
// Source of truth for the look: ~/.config/cmux/sidebars/workspaces-agents.js
import { View, div, image, svg, PathBuilder, Background } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, checking, exec, props, run, setAgentOrder, spaces, window as appWindow } from "herdr";

const ASSET = "mods/cmux-side/";
const MONO = "JetBrains Mono";

// GitHub Dark Dimmed palette (same as the cmux sidebar).
const BG = "#1c2128";
const INK = "#c7d3df";
const MUTED = "#768390";
const FAINT = "#768390b3";
const GHOST = "#76839066";
const LINE = "#373e47";
const EDGE = "#444c56";
const FILL = "#2d333b";
const BLUE = "#6cb6ff";
const ALERT = "#f47067";
const GREEN = "#8ddb8c";
const CYAN = "#00E5FF";
const MAGENTA = "#FF2BD6";
const NEON_STOPS = ["#FF2BD6", "#8B5CF6", "#3B82F6", "#00E5FF"];

const SPINNER = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
const STATE = {
  blocked: { glyph: "◆", color: ALERT, word: "input", rank: 4 },
  working: { glyph: "⠋", color: BLUE, word: "run", rank: 3 },
  done: { glyph: "●", color: GREEN, word: "done", rank: 2 },
  idle: { glyph: "●", color: MUTED, word: "idle", rank: 1 },
  none: { glyph: "·", color: GHOST, word: "", rank: 0 },
};

const BUCKET = 15; // seconds per graph column (two columns per braille cell)
const ROW_CELLS = 12; // per-space graph: 24 columns = 6 minutes
const TOP_CELLS = 24; // header graph: 48 columns = 12 minutes
const KEEP = TOP_CELLS * 2;
const ROWS_MAX = 8;
const COPIED_MS = 2000;
const ROW_HEAT = ["#6cb6ff66", "#6cb6ff99", "#6cb6ffcc", "#6cb6ff"];
const TOP_HEAT = ["#6cb6ff4d", "#6cb6ff66", "#6cb6ff80", "#6cb6ff99", "#6cb6ffb3", "#6cb6ffcc", "#6cb6ffe6", "#6cb6ff"];

const CHEATS = [
  { name: "poteto-mode", cmd: "/pstack:poteto-mode ", note: "嚴謹模式：難 bug、大功能、一次收尾多張單" },
  { name: "recall", cmd: "/pstack:recall ", note: "隔幾天回到某條線：整理現況和下一步" },
  { name: "ketchup", cmd: "/pstack:ketchup", note: "同一個 session：剛剛發生什麼、什麼在等你" },
  { name: "sharpen", cmd: "/pstack:sharpen ", note: "把需求改寫得更深入再送出（不會開始做）" },
  { name: "interrogate", cmd: "/pstack:interrogate ", note: "多個模型一起挑 diff 毛病" },
  { name: "show-me-your-work", cmd: "/pstack:show-me-your-work ", note: "稽核 AI 替你做的決定" },
  { name: "correct", cmd: "/pstack:correct", note: "翻歷史找出一直重複的錯，做成檢查" },
  { name: "poteto-help", cmd: "/pstack:poteto-help ", note: "不知道用哪個技能時問它" },
];

// ---------------------------------------------------------------- helpers
const RECT = () => PathBuilder.fill().move_to("0%", "0%").line_to("100%", "0%")
  .line_to("100%", "100%").line_to("0%", "100%").close().build();

function gradientLayer(from, to, alpha) {
  // eslint-disable-next-line no-undef
  return window.paint_path(RECT(), Background.linear_gradient(90, from, to).opacity(alpha))
    .absolute().top(0).left(0).size_full();
}

// Neon divider: magenta -> violet -> blue -> cyan, three glow layers (5/3/1.5 px).
function neonBar(key) {
  const layer = (h, top, alpha, k) => h_flex().absolute().left(0).top(top).w_full().h(h).rounded(h / 2)
    .children([0, 1, 2].map((i) => div().id(`${key}-${k}-${i}`).relative().flex_1().h_full()
      .child(gradientLayer(NEON_STOPS[i], NEON_STOPS[i + 1], alpha))));
  return div().relative().w_full().h(5).flex_none()
    .child(layer(5, 0, 0.13, "a"))
    .child(layer(3, 1, 0.33, "b"))
    .child(layer(1.5, 1.75, 0.85, "c"));
}

const LEFT_DOTS = [0x40, 0x04, 0x02, 0x01];
const RIGHT_DOTS = [0x80, 0x20, 0x10, 0x08];
// levels: one integer per column (0..lines*4). Lines top first; each line is
// five same-width strings: [floor, dot row 1 (bottom) .. dot row 4].
function brailleLayers(levels, lines) {
  const out = [];
  for (let line = lines - 1; line >= 0; line -= 1) {
    const layers = ["", "", "", "", ""];
    for (let c = 0; c + 1 < levels.length; c += 2) {
      const l = Math.max(0, Math.min(4, levels[c] - line * 4));
      const r = Math.max(0, Math.min(4, levels[c + 1] - line * 4));
      let floor = 0;
      if (line === 0) {
        if (l === 0) floor |= LEFT_DOTS[0];
        if (r === 0) floor |= RIGHT_DOTS[0];
      }
      layers[0] += String.fromCharCode(0x2800 + floor);
      for (let k = 0; k < 4; k += 1) {
        const bits = (l > k ? LEFT_DOTS[k] : 0) | (r > k ? RIGHT_DOTS[k] : 0);
        layers[k + 1] += String.fromCharCode(0x2800 + bits);
      }
    }
    out.push(layers);
  }
  return out;
}

function graphLine(layers, heat) {
  const text = (s, color) => div().font_family(MONO).text_size(10).line_height("13px").text_color(color).child(s);
  return div().relative().flex_none()
    .child(text(layers[0], GHOST))
    .children([1, 2, 3, 4].map((k) => text(layers[k], heat[k - 1]).absolute().top(0).left(0)));
}

function fmtAge(secs) {
  const s = Math.max(0, Math.floor(secs));
  if (s < 60) return s + "s";
  const m = Math.floor(s / 60);
  if (m < 60) return m + "m";
  const h = Math.floor(m / 60);
  return h < 48 ? h + "h" : Math.floor(h / 24) + "d";
}

const pad2 = (n) => String(n).padStart(2, "0");
function clockText() {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

const mono = (size, color) => div().font_family(MONO).text_size(size).text_color(color).flex_none();

// ---------------------------------------------------------------- view
export default class CmuxSide extends View {
  init(_props, cx) {
    this.part = props()?.part ?? "body";
    this.history = new Map(); // space id -> Map(bucket -> {n, busy})
    this.busyOnly = false;
    this.cheatOpen = true;
    this.copied = null; // {name, at}
    this.width = 268;
    if (this.part !== "body") return;
    this.tick();
    if (checking()) return;
    cx.timer.every(1000, (cx) => {
      if (appWindow()?.visible === false) return;
      this.tick();
      cx.notify();
    });
  }

  // Sample which spaces have a working agent (one sample per second).
  tick() {
    const now = Math.floor(Date.now() / 1000);
    const bucket = Math.floor(now / BUCKET);
    const list = spaces();
    const all = agents();
    const live = new Set(list.map((s) => s.id));
    for (const id of Array.from(this.history.keys())) if (!live.has(id)) this.history.delete(id);
    for (const s of list) {
      const mine = all.filter((a) => a.space === s.id);
      let h = this.history.get(s.id);
      if (!h) {
        h = new Map();
        // Backfill from when working agents started.
        for (const a of mine) {
          if (a.status !== "working" || !a.since) continue;
          const since = Math.floor(a.since / 1000);
          for (let b = Math.max(bucket - KEEP + 1, Math.floor(since / BUCKET)); b < bucket; b += 1) h.set(b, { n: 1, busy: 1 });
        }
        this.history.set(s.id, h);
      }
      const slot = h.get(bucket) ?? { n: 0, busy: 0 };
      slot.n += 1;
      if (mine.some((a) => a.status === "working")) slot.busy += 1;
      h.set(bucket, slot);
      for (const b of h.keys()) if (b <= bucket - KEEP || b > bucket) h.delete(b);
    }
    this.now = now;
  }

  duty(h, count) {
    const bucket = Math.floor((this.now ?? 0) / BUCKET);
    const out = [];
    for (let b = bucket - count + 1; b <= bucket; b += 1) {
      const s = h && h.get(b);
      out.push(s && s.n ? s.busy / s.n : 0);
    }
    return out;
  }

  model() {
    const all = agents();
    const nowMs = Date.now();
    const rows = spaces().map((s) => {
      const mine = all.filter((a) => a.space === s.id);
      let top = null;
      for (const a of mine) if (!top || STATE[a.status].rank > STATE[top.status].rank) top = a;
      const state = top ? top.status : "none";
      const running = mine.filter((a) => a.status === "working").length;
      const levels = this.duty(this.history.get(s.id), ROW_CELLS * 2).map((d) => (d > 0 ? Math.max(1, Math.round(d * 4)) : 0));
      const age = top && top.since ? fmtAge((nowMs - top.since) / 1000) : "";
      return {
        id: s.id,
        name: s.name || "untitled",
        active: s.active,
        state,
        count: running > 1 ? "×" + running : "",
        agents: mine.length,
        layers: brailleLayers(levels, 1)[0],
        status: state !== "none" ? `${STATE[state].word} ${age}`.trim() : "",
        busy: state === "working" || state === "blocked" || state === "done",
        tip: [s.folder, s.branch ? `⎇ ${s.branch}` : null, `${s.tabs.length} tab · ${mine.length} agent`].filter(Boolean).join("\n"),
      };
    });
    const sums = new Array(TOP_CELLS * 2).fill(0);
    for (const h of this.history.values()) this.duty(h, TOP_CELLS * 2).forEach((d, i) => { sums[i] += d; });
    const peak = Math.max(...sums);
    const scale = Math.max(4, Math.ceil(peak));
    const levels = sums.map((v) => (v > 0 ? Math.max(1, Math.round((v / scale) * 8)) : 0));
    const working = all.filter((a) => a.status === "working").length;
    const waiting = all.filter((a) => a.status === "blocked").length;
    const filtered = rows.filter((r) => !this.busyOnly || r.busy || r.active);
    // Cap: active and busy rows first (in space order), then quiet ones.
    const keep = new Set();
    for (const r of filtered) if ((r.active || r.busy) && keep.size < ROWS_MAX) keep.add(r.id);
    for (const r of filtered) { if (keep.size >= ROWS_MAX) break; keep.add(r.id); }
    const shown = filtered.filter((r) => keep.has(r.id));
    return {
      rows, shown, hidden: filtered.length - shown.length,
      top: brailleLayers(levels, 2), peak: Math.round(peak * 10) / 10,
      working, waiting, busyCount: rows.filter((r) => r.busy).length,
      mood: waiting > 0 ? "waiting" : working === 0 ? "sleep" : "normal",
    };
  }

  // ------------------------------------------------------------ actions
  activeSpace() { return spaces().find((s) => s.active)?.id; }

  jumpToWaiting() {
    let best = null;
    for (const a of agents()) {
      if (a.status !== "blocked") continue;
      if (!best || (a.since ?? Infinity) < (best.since ?? Infinity)) best = a;
    }
    if (best) run("agent.focus", { terminal: best.address });
  }

  // ------------------------------------------------------------ sections
  hippo(m) {
    const file = m.mood === "waiting" ? "hippo-teeth.svg" : m.mood === "sleep" ? "hippo-sleep.svg" : "hippo-normal.svg";
    // Thinking bubble (normal mood): three dots lighting up in turn.
    const bubble = h_flex().absolute().top(24).right(4).items_start()
      .child(v_flex().pt(15).gap(2).items_end()
        .child(div().size(2).rounded_full().bg(BLUE).mr(-2))
        .child(div().size(3).rounded_full().bg(BLUE)))
      .child(div().ml(2).px(5).py(1).rounded(7).border(1).border_color(BLUE)
        .font_family(MONO).text_size(9).line_height("11px").text_color(BLUE)
        .frames(["•○○", "••○", "•••", "○○○"], 1000));
    return v_flex().id("cmux-hippo").items_center().gap(3).cursor_pointer()
      .tooltip(m.waiting ? "跳到最久在等你的 agent" : "沒有人在等你")
      .on_click(() => this.jumpToWaiting())
      .child(div().relative().w(168).h(168)
        .opacity(m.mood === "sleep" ? 0.7 : 1)
        .child(image(ASSET + file).size(168))
        .when(m.mood === "normal", (el) => el.child(bubble)))
      .child(div().w(168).h(2).rounded(1).bg(m.mood === "waiting" ? MAGENTA : "#00000000")
        .when(m.mood === "waiting", (el) => el.loop("opacity", { from: 0.4, to: 1, period: 1200 })));
  }

  header(m) {
    const runColor = m.working ? BLUE : MUTED;
    const inColor = m.waiting ? ALERT : MUTED;
    return v_flex().w_full().gap(4).px(8).pt(2)
      .child(h_flex().w_full().justify_center().child(this.hippo(m)))
      .child(h_flex().w_full().justify_center().child(image(ASSET + "banner.svg").w(162).h(36)))
      .child(h_flex().w_full().gap(6).items_center()
        .child(mono(10.5, MUTED).child(clockText()))
        .child(div().flex_1())
        .child(h_flex().gap(3).items_center()
          .child(m.working ? mono(10.5, BLUE).frames(SPINNER, 90) : mono(10.5, GHOST).child("·"))
          .child(mono(10.5, runColor).child(`${m.working} run`)))
        .child(h_flex().gap(3).items_center()
          .child(mono(10.5, m.waiting ? ALERT : GHOST).child("◆"))
          .child(mono(10.5, inColor).child(`${m.waiting} input`))));
  }

  sectionTitle(text) {
    return div().font_family(MONO).text_size(9.5).font_weight(600).text_color(MUTED).px(8).child(text);
  }

  actions() {
    const button = (id, icon, label, tip, action) => h_flex().id(id).w_full().gap(8).items_center()
      .px(10).py(8).rounded(7).border(1).border_color(EDGE)
      .hover((s) => s.bg(FILL)).cursor_pointer().tooltip(tip)
      .on_click(action)
      .child(svg(ASSET + icon).size(14).flex_none().text_color(INK))
      .child(div().text_size(13).text_color(INK).child(label));
    return v_flex().w_full().gap(5)
      .child(this.sectionTitle("ACTIONS"))
      .child(v_flex().w_full().gap(6).px(6)
        .child(button("cmux-act-claude", "sparkle.svg", "Claude", "在目前 space 開新終端機並執行 claude",
          () => run("tab.new", { space: this.activeSpace(), argv: ["claude"] })))
        .child(button("cmux-act-browser", "globe.svg", "瀏覽器", "用預設瀏覽器開新視窗（Herdr 沒有內建瀏覽器）",
          () => exec(appWindow()?.platform === "windows" ? "explorer.exe" : "open", ["https://www.google.com"]).catch(() => {})))
        .child(button("cmux-act-space", "plus-square.svg", "工作區", "新增 space",
          () => run("space.new"))));
  }

  graph(m) {
    return v_flex().w_full().gap(4).px(8).pt(2)
      .child(v_flex().child(graphLine(m.top[0], TOP_HEAT.slice(4))).child(graphLine(m.top[1], TOP_HEAT.slice(0, 4))))
      .child(h_flex().w_full().gap(4)
        .child(mono(9.5, FAINT).child(Math.round((TOP_CELLS * 2 * BUCKET) / 60) + "m"))
        .child(mono(9.5, FAINT).child("busy, peak " + m.peak))
        .child(div().flex_1())
        .child(mono(9.5, FAINT).child("now")));
  }

  chip(id, label, active, onClick) {
    return div().id(id).font_family(MONO).text_size(9.5).font_weight(600)
      .text_color(active ? INK : FAINT).px(5).py(1).rounded(4)
      .when(active, (el) => el.bg(FILL)).hover((s) => s.bg(FILL)).cursor_pointer()
      .on_click(onClick).child(label);
  }

  row(r) {
    const st = STATE[r.state];
    const bar = r.active ? BLUE : r.state === "blocked" ? ALERT : "#00000000";
    const glyph = r.state === "working"
      ? mono(11, st.color).w(10).frames(SPINNER, 90)
      : mono(11, st.color).w(10).child(st.glyph);
    return h_flex().id(`cmux-row-${r.id}`).w_full().gap(6).items_center().px(6).py(4).rounded(6)
      .when(r.active, (el) => el.bg(FILL)).hover((s) => s.bg(FILL)).cursor_pointer()
      .tooltip(r.tip + "\n雙擊重新命名")
      .on_click((e) => {
        if (e.click_count >= 2) run("space.rename", { id: r.id });
        else run("space.select", { id: r.id });
      })
      .child(div().w(3).h(26).rounded(1.5).flex_none().bg(bar))
      .child(v_flex().flex_1().min_w(0).gap(2)
        .child(h_flex().w_full().gap(5).items_center()
          .child(glyph)
          .child(div().min_w(0).truncate().text_size(12)
            .font_weight(r.active ? 600 : 400)
            .text_color(r.state === "none" && !r.active ? MUTED : INK).child(r.name))
          .when(Boolean(r.count), (el) => el.child(mono(9.5, st.color).child(r.count)))
          .child(div().flex_1()))
        .child(h_flex().w_full().gap(6).items_center().pl(15)
          .child(graphLine([r.layers[0], r.layers[1], r.layers[2], r.layers[3], r.layers[4]], ROW_HEAT))
          .child(div().flex_1())
          .child(mono(9.5, r.state === "blocked" ? st.color : FAINT).child(r.status))));
  }

  agentsPanel(m) {
    return v_flex().w_full().gap(6)
      .child(this.graph(m))
      .child(h_flex().w_full().gap(4).px(8).items_center()
        .child(this.chip("cmux-chip-all", "ALL", !this.busyOnly, (_e, cx) => { this.busyOnly = false; cx.notify(); }))
        .child(this.chip("cmux-chip-busy", "BUSY", this.busyOnly, (_e, cx) => { this.busyOnly = true; cx.notify(); }))
        .child(div().flex_1())
        .child(mono(9.5, FAINT).child(`${m.busyCount}/${m.rows.length} busy`)))
      .child(div().w_full().h(1).bg(LINE))
      .child(v_flex().w_full().gap(6).children(m.shown.map((r) => this.row(r))))
      .when(m.hidden > 0, (el) => el.child(mono(9.5, FAINT).px(8).child(`+${m.hidden} more quiet`)))
      .when(m.shown.length === 0, (el) => el.child(mono(10, FAINT).px(8).child(this.busyOnly ? "all quiet" : "no spaces")));
  }

  cheatRow(item, i) {
    const done = this.copied && this.copied.name === item.name && Date.now() - this.copied.at < COPIED_MS;
    return v_flex().id(`cmux-cheat-${i}`).w_full().gap(1).px(8).py(3).rounded(6)
      .hover((s) => s.bg(FILL)).cursor_pointer().tooltip("點一下複製：" + item.cmd)
      .on_click((_e, cx) => {
        cx.write_to_clipboard(item.cmd);
        this.copied = { name: item.name, at: Date.now() };
        cx.notify();
      })
      .child(div().font_family(MONO).text_size(11).text_color(done ? BLUE : INK).truncate()
        .child(done ? "已複製 ✓" : item.name))
      .child(div().text_size(9.5).line_height("13px").text_color(FAINT).child(item.note));
  }

  commands() {
    const open = this.cheatOpen;
    return v_flex().w_full().gap(4)
      .child(h_flex().id("cmux-cheat-toggle").w_full().min_h(28).gap(6).items_center().px(6).py(4).rounded(6)
        .hover((s) => s.bg(FILL)).cursor_pointer().tooltip(open ? "收合" : "展開常用指令")
        .on_click((_e, cx) => { this.cheatOpen = !this.cheatOpen; cx.notify(); })
        .child(h_flex().w(18).flex_none().justify_center().text_color(CYAN).child(svg(`mods/workspace-chrome/${open ? "chevron-down" : "chevron-right"}.svg`).size(15)))
        .child(div().text_size(13).font_weight(700).text_color(CYAN + "e6").child("常用指令"))
        .child(div().flex_1())
        .when(open, (el) => el.child(div().text_size(9.5).text_color(FAINT).child("點一下複製"))))
      .when(open, (el) => el.child(v_flex().w_full().gap(2).children(CHEATS.map((c, i) => this.cheatRow(c, i)))));
  }

  // Folded rail (< 160 px): one status dot per space.
  rail(m) {
    return v_flex().id("cmux-rail").size_full().bg(BG).pt(8).gap(6).items_center()
      .on_size_change((size, cx) => { if (size.width !== this.width) { this.width = size.width; cx.notify(); } })
      .children(m.rows.map((r) => {
        const st = STATE[r.state];
        return h_flex().id(`cmux-rail-${r.id}`).size(28).items_center().justify_center().rounded(6)
          .when(r.active, (el) => el.bg(FILL)).hover((s) => s.bg(FILL)).cursor_pointer().tooltip(r.name)
          .on_click(() => run("space.select", { id: r.id }))
          .child(r.state === "working" ? mono(12, st.color).frames(SPINNER, 90) : mono(12, st.color).child(st.glyph));
      }));
  }

  // Logo + name block for other layouts (e.g. above the spaces list).
  brand() {
    const m = this.model();
    const file = m.mood === "waiting" ? "hippo-teeth.svg" : m.mood === "sleep" ? "hippo-sleep.svg" : "hippo-normal.svg";
    const narrow = this.width < 160;
    const size = narrow ? 32 : 80;
    return v_flex().id("cmux-brand").size_full().items_center().justify_center().gap(4).pb(6)
      .on_size_change((sz, cx) => { if (sz.width !== this.width) { this.width = sz.width; cx.notify(); } })
      .child(div().id("cmux-brand-hippo").cursor_pointer()
        .tooltip(m.waiting ? "跳到最久在等你的 agent" : "沒有人在等你")
        .on_click(() => this.jumpToWaiting())
        .opacity(m.mood === "sleep" ? 0.7 : 1)
        .child(image(ASSET + file).size(size)))
      .when(!narrow, (el) => el.child(image(ASSET + "banner.svg").w(144).h(32)));
  }

  render() {
    if (this.part === "brand") return this.brand();
    if (this.part === "commands") {
      return v_flex().id("cmux-commands").size_full()
        .child(v_flex().id("cmux-commands-scroll").size_full().overflow_y_scrollbar().mode("hover")
          .child(v_flex().w_full().px(8).pt(6).pb(8).child(this.commands())));
    }
    if (this.part === "top") {
      // Room for the macOS window buttons; drag here moves the window.
      return h_flex().size_full().bg(BG).pt(11).pr(10).items_center().justify_end()
        .child(h_flex().id("cmux-settings").size(24).items_center().justify_center().rounded(6)
          .text_color(MUTED).hover((s) => s.bg(FILL).text_color(INK)).cursor_pointer().tooltip("Settings")
          .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
          .on_click(() => run("app.settings"))
          .child(svg("mods/workspace-chrome/settings.svg").size(14)));
    }
    const m = this.model();
    setAgentOrder(m.rows.flatMap((r) => agents().filter((a) => a.space === r.id).map((a) => a.address)));
    if (this.width < 160) return this.rail(m);
    return v_flex().id("cmux-side").size_full().bg(BG)
      .on_size_change((size, cx) => { if (size.width !== this.width) { this.width = size.width; cx.notify(); } })
      .child(v_flex().id("cmux-scroll").size_full().overflow_y_scrollbar().mode("hover")
        .child(v_flex().w_full().gap(8).px(14).pb(10)
          .child(this.header(m))
          .child(neonBar("n1"))
          .child(this.actions())
          .child(neonBar("n2"))
          .child(this.agentsPanel(m))
          .child(neonBar("n3"))
          .child(this.commands())));
  }
}
