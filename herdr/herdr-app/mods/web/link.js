// Cmd-click on an http(s) link or a local .html/.htm/.svg file in a terminal: open it in a web
// pane of the clicked tab (yuchenx: panes, not the side panel). Which links open is
// lib/route.js; where one opens is lib/panes.js's placeLink: a web pane of that tab already on that
// address loads it again, else a new web pane splits in (right of the terminal, or under the
// tab's last web pane).
import { readTextFile, appHome, setShared, shared, run, panes } from "herdr";
import { routeLink, excludeFrom } from "./lib/route.js";
import { DEFAULT_EXCLUDE } from "./lib/rules.js";
import { PAGES, placeLink, liveEntries, withPage } from "./lib/panes.js";

async function exclusions() {
  try {
    return excludeFrom(await readTextFile(`${appHome()}/mods/web/config.json`));
  } catch {
    return DEFAULT_EXCLUDE;
  }
}

export async function handleLink(click) {
  try {
    const route = routeLink(click, { exclude: await exclusions(), hasBlock: true });
    if (route.action !== "open") return "pass";
    const list = panes();
    const pages = liveEntries(shared(PAGES), list);
    const place = placeLink({ tab: route.tab, url: route.url, sourcePane: click.source?.pane, panes: list, pages });
    if (place.kind === "nav") {
      setShared("web.nav", { seq: Date.now(), tab: place.page, url: route.url, page: true });
      return "handled";
    }
    const { pane, direction, props } = place;
    run("pane.split", { direction, ...(pane ? { pane } : {}), mod: "web", props });
    setShared(PAGES, withPage(pages, props.page, { tab: props.tab, url: props.url }));
    return "handled";
  } catch {
    return "pass";
  }
}
