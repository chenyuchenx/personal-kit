// web-open: opens the URL in url.txt in the Web panel, on the focused tab's page, then closes itself.
// Use: write a URL to url.txt, then `herdr-app do mod.open '{"name":"web-open"}'`.
import { View, div } from "gpui-kit";
import { readTextFile, appHome, run, focused, closeOverlay, checking } from "herdr";

export default class WebOpen extends View {
  init(_props, cx) {
    if (checking()) return;
    cx.spawn(async () => {
      try {
        const url = (await readTextFile(`${appHome()}/mods/web-open/url.txt`)).trim();
        const tab = focused()?.tab;
        if (url && tab) {
          // A browser pane right of the focused pane (closable like any pane), not the side panel.
          const page = "pg-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
          run("pane.split", { direction: "right", mod: "web", props: { page, tab, url } });
        }
      } finally {
        closeOverlay();
      }
    });
  }
  render() { return div(); }
}
