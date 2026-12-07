// yuchenx: a copy of sheet-pane. For a web pane the header IS the web bar (← → ↻, address, ⤴,
// profile, then split/zoom/close): the layout gives every pane the same header row, so drawing
// the bar here leaves a web pane one row instead of two. The web mod hides its own bar while this
// is the layout's header (mods/web/lib/panebar.js has the shared-state contract).
import { View, div, svg, image } from "gpui-kit";
import { h_flex, v_flex, Input, InputState, Popover } from "gpui-base";
import { panes, props, run, theme, home, shared, setShared } from "herdr";

const PANE_MAP = "web.panes";
const BARS = "web.bars";
const BAR_CMD = "web.barcmd";
const BAR_FOCUS = "web.barfocus";
const nextSeq = (last) => Math.max(Date.now(), (typeof last?.seq === "number" ? last.seq : 0) + 1);

function icon(p, size, color) {
  if (!p?.icon) return null;
  return p.tint ? svg(p.icon).size(size).flex_none().text_color(color) : image(p.icon).w(size).h(size).flex_none();
}

function folder(cwd) {
  if (!cwd) return "";
  const h = home();
  return cwd === h ? "~" : cwd.startsWith(h + "/") ? "~" + cwd.slice(h.length) : cwd;
}

function programInk(theme, background) {
  const rgb = [1, 3, 5].map(i => parseInt(background.slice(i, i + 2), 16));
  const linear = channel => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  const light = 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]);
  const black = (light + 0.05) / 0.05;
  const white = 1.05 / (light + 0.05);
  const ink = black >= white ? 0 : 255;
  const mix = weight => "#" + rgb.map(channel =>
    Math.round(channel + (ink - channel) * weight).toString(16).padStart(2, "0")
  ).join("");
  const foreground = mix(1);
  return {
    ...theme, foreground, muted: foreground, dim: mix(0.78), hover: mix(0.12),
    accent: foreground, working: foreground, blocked: foreground, done: foreground,
  };
}

export default class Pane extends View {
  init() {
    this.hovered = false;
    this.page = null;
    // The web bar's address input (state must be made in init; only drawn for a web pane).
    this.input = InputState.new({ placeholder: "Address or search" });
    this.input.on("focus", () => { this.inputFocused = true; });
    this.input.on("blur", () => { this.inputFocused = false; });
    this.input.on("submit", () => {
      if (!this.page) return;
      this.send(this.page, "nav", { url: this.input.value() });
      this.input.blur();
    });
    this.inputFocused = false;
    this.shownAddress = null;
    this.focusSeen = shared(BAR_FOCUS)?.seq ?? 0;
    this.profilesOpen = false;
  }

  // --- the web bar ---

  send(page, kind, extra = {}) {
    setShared(BAR_CMD, { page, kind, ...extra, seq: nextSeq(shared(BAR_CMD)) });
  }

  webButton(t, id, label, enabled, onClick) {
    return div().id(id).flex_none().w(26).h(24).flex().items_center().justify_center().rounded(6).text_size(14)
      .text_color(enabled ? t.muted : t.dim)
      .when(!enabled, (el) => el.opacity(0.4))
      .when(enabled, (el) => el.cursor_pointer().hover((s) => s.bg(t.hover).text_color(t.foreground))
        .on_click((_e, cx) => { cx.stop_propagation(); onClick(); }))
      .child(label);
  }

  profileButton(t, page, items) {
    const cur = items.find((i) => i.current) ?? items[0];
    const row = (id, label, mark, onClick, detail = null) => h_flex().id(id).flex_none().h(30).px(8).gap(8).items_center()
      .rounded(7).cursor_pointer().hover((s) => s.bg(t.hover)).on_click((_e, cx) => { onClick(); this.profilesOpen = false; cx.notify(); })
      .child(div().flex_1().min_w(0).truncate().child(label))
      .when(Boolean(detail), (el) => el.child(div().flex_none().max_w(90).truncate().text_size(11).text_color(t.dim).child(detail)))
      .child(div().flex_none().w(12).text_size(11).text_color(t.accent).child(mark));
    const menu = v_flex().mt(4).w(240).p(5).rounded(10).border_1().border_color(t.border).bg(t.popover)
      .shadow_md().text_color(t.foreground).text_size(12.5)
      .child(div().flex_none().h(24).px(8).flex().items_center().text_size(11).text_color(t.dim).child("Chrome profile"))
      .child(v_flex().id("ph-web-profile-list").max_h(360).overflow_y_scrollbar()
        .children(items.map((p, i) => row(`ph-web-profile-${i}`, p.name, p.current ? "✓" : "", () => this.send(page, "profile", { dir: p.dir }), p.detail))))
      .child(div().flex_none().mx(7).my(4).h(1).bg(t.border))
      .child(row("ph-web-refresh", "Bring logins from Chrome", "", () => this.send(page, "refresh")));
    const trigger = h_flex().id("ph-web-profile").flex_none().max_w(104).h(24).px(7).gap(4).items_center().rounded(6).border_1()
      .border_color(t.border).bg(t.raised).text_size(12).text_color(t.muted).cursor_pointer()
      .hover((s) => s.bg(t.hover).text_color(t.foreground))
      .child(div().min_w(0).truncate().child(String(cur?.name ?? "")))
      .child(div().flex_none().text_size(10).child("▾"));
    return Popover.new("ph-web-profiles").open(this.profilesOpen).anchor("top_right")
      .on_open_change((open, cx) => { this.profilesOpen = open; cx.notify(); })
      .trigger(trigger).content(menu);
  }

  // The web bar for web pane `p`, or null while its web copy hasn't said which page it shows.
  webBar(p, t) {
    const pane = p.pane;
    const page = shared(PANE_MAP)?.[pane];
    const s = typeof page === "string" ? shared(BARS)?.[page] : null;
    this.page = typeof page === "string" ? page : null;
    if (!s) return null;
    const input = this.input;
    if (!this.inputFocused && s.address !== this.shownAddress) {
      this.shownAddress = s.address;
      input.set_value(s.address ?? "");
    }
    const f = shared(BAR_FOCUS);
    if (f?.page === page && typeof f.seq === "number" && f.seq > this.focusSeen) {
      this.focusSeen = f.seq;
      input.focus();
      input.set_selected_range({ start: 0, end: input.value().length });
    }
    const profiles = Array.isArray(s.profiles) && s.profiles.length ? s.profiles : null;
    return h_flex()
      .id(`pane-head-${pane}`)
      .size_full()
      .px(6)
      .gap(2)
      .items_center()
      .bg(t.background)
      .border_b(1)
      .border_color(t.border)
      .text_size(12.5)
      .on_hover((hovered, cx) => { this.hovered = hovered; cx.notify(); })
      .on_click(() => run("pane.focus", { pane }))
      .child(this.webButton(t, `ph-web-back-${pane}`, "←", s.back, () => this.send(page, "back")))
      .child(this.webButton(t, `ph-web-fwd-${pane}`, "→", s.forward, () => this.send(page, "forward")))
      .child(this.webButton(t, `ph-web-reload-${pane}`, "↻", s.reload, () => this.send(page, "reload")))
      .child(div().id("web-bar-input").flex_1().min_w(0).h(26).px(4)
          // yuchenx: a click in the address box must not bubble to the bar's pane.focus, which hands
          // the keyboard back to the page area (typing, Backspace and Cmd+A then went to the page).
          .on_click((_e, cx) => { cx.stop_propagation(); input.focus(); })
          // yuchenx: Cmd+V would go to the pane's terminal binding; paste into the address box here.
          .on_key_down((e, cx) => {
            if (e.keystroke !== "cmd-v" || !this.inputFocused) return;
            const text = cx.read_from_clipboard();
            if (text) input.replace(text.replace(/\s+/g, ""));
            cx.stop_propagation?.();
          })
          .child(Input.new(input).h(26).text_size(12)))
      .child(this.webButton(t, `ph-web-chrome-${pane}`, "⤴", s.chrome, () => this.send(page, "chrome")))
      .when(Boolean(profiles), (el) => el.child(div().w(4)).child(this.profileButton(t, page, profiles)))
      .child(div().flex_none().w(1).h(16).mx(4).bg(t.border))
      .child(this.button(t, `ph-r-${pane}`, "split-right", "pane.split", { direction: "right", pane }))
      .child(this.button(t, `ph-d-${pane}`, "split-down", "pane.split", { direction: "down", pane }))
      .child(this.button(t, `ph-z-${pane}`, p.zoomed ? "unzoom" : "zoom", "pane.zoom", { pane }))
      .child(this.button(t, `ph-x-${pane}`, "close", "pane.close", { pane }));
  }

  button(t, id, icon, command, args) {
    return div()
      .id(id)
      .p(3)
      .rounded(4)
      .text_color(t.dim)
      .hover((s) => s.bg(t.hover).text_color(t.foreground))
      .on_click((_e, cx) => {
        cx.stop_propagation();
        run(command, args);
      })
      .child(svg(`mods/pane/${icon}.svg`).size(14));
  }

  render() {
    const pane = props()?.pane;
    const all = panes();
    const p = all.find(p => p.pane === pane);
    if (!p) return div();
    if (p.mod === "web") {
      const bar = this.webBar(p, theme());
      if (bar) return bar;
    }
    const base = theme();
    const background = p.program_background;
    const t = background ? programInk(base, background) : base;
    // A program that sets no title leaves the terminal's address ("t16"): that isn't a name.
    const title = p.title && p.title !== p.terminal && !/^t\d+$/.test(p.title) ? p.title : null;
    const name = p.name || ((p.program?.agent || p.program?.shell) && p.program.name) || title || p.program?.name || "terminal";
    const pic = icon(p.program, 14, p.focused ? t.foreground : t.dim);
    const st = p.status;
    return h_flex()
      .id(`pane-head-${pane}`)
      .size_full()
      .px(14)
      .gap(8)
      .items_center()
      .when(!background, el => el.bg(t.background))
      .text_size(12.5)
      .on_hover((hovered, cx) => { this.hovered = hovered; cx.notify(); })
      .on_click(() => run("pane.focus", { pane }))
      .when(Boolean(pic), (el) => el.child(div().flex_none().opacity(p.focused || background ? 1 : 0.6).child(pic)))
      .child(div().flex_none().truncate().max_w(260).font_medium().text_color(p.focused ? t.foreground : t.muted).child(name))
      .when(p.zoomed, el => el.child(h_flex().id(`ph-zoomed-${pane}`).flex_none().h(20).px(7).gap(5).items_center().rounded(6)
        .bg(t.accent + "24").text_size(11).font_medium().text_color(t.accent).cursor_pointer()
        .hover(s => s.bg(t.accent + "38")).tooltip("Show all panes")
        .on_click((_e, cx) => { cx.stop_propagation(); run("pane.zoom", { pane }); })
        .child(svg("mods/pane/unzoom.svg").size(12))
        .child(`Zoomed · ${all.filter(o => o.tab === p.tab).length} panes`)))
      .child(div().flex_1().truncate().text_color(t.dim).child(p.branch ? `${folder(p.cwd)} · ${p.branch}` : folder(p.cwd)))
      .when(st === "working", el => el.child(svg("mods/workspace-chrome/spinner.svg").size(12).flex_none().text_color(t.working).spin(900)))
      .when(st === "blocked", el => el.child(div().flex_none().px(6).h(18).flex().items_center().rounded(5).bg(t.blocked + "26").text_size(10.5).font_semibold().text_color(t.blocked).child("Needs you")))
      .when(st === "done", el => el.child(div().size(7).flex_none().rounded(4).bg(t.done)))
      .when(this.hovered, el => el
        .child(this.button(t, `ph-r-${pane}`, "split-right", "pane.split", { direction: "right", pane }))
        .child(this.button(t, `ph-d-${pane}`, "split-down", "pane.split", { direction: "down", pane }))
        .child(this.button(t, `ph-z-${pane}`, p.zoomed ? "unzoom" : "zoom", "pane.zoom", { pane }))
        .child(this.button(t, `ph-x-${pane}`, "close", "pane.close", { pane })));
  }
}
