import { DEFAULT_EXCLUDE, isExcluded, isLocal } from "./rules.js";
import { fileUrl, normalizeUrl } from "./address.js";

// config.json text -> exclusion patterns; the defaults when it is missing or invalid.
export function excludeFrom(text) {
  let config;
  try {
    config = JSON.parse(text);
  } catch {
    return DEFAULT_EXCLUDE;
  }
  if (!config || typeof config !== "object" || !Array.isArray(config.exclude)) return DEFAULT_EXCLUDE;
  return config.exclude.filter((p) => typeof p === "string");
}

// click: herdr's LinkClick. -> {action: "pass"} | {action: "open", tab, url}
export function routeLink(click, { exclude = DEFAULT_EXCLUDE, hasBlock } = {}) {
  const link = click?.link;
  // yuchenx: a typed file: URL (even "file://Users/…" with one slash short) opens in the panel.
  const raw = String(link?.raw ?? link?.url ?? "");
  if (/^file:\/\//i.test(raw)) {
    const tab = click.source?.tab;
    if (!tab || !hasBlock || click.source.machine) return { action: "pass" };
    return { action: "open", tab, url: normalizeUrl(raw) };
  }
  // yuchenx: local .html/.htm/.svg files open in the panel too.
  if (link?.kind === "file" && link.path && /\.(html?|svg)([?#].*)?$/i.test(link.path)) {
    const tab = click.source?.tab;
    if (!tab || !hasBlock || click.source.machine) return { action: "pass" };
    return { action: "open", tab, url: fileUrl(link.path) };
  }
  if (!link || link.kind !== "url") return { action: "pass" };
  const url = link.url;
  if (isExcluded(url, exclude)) return { action: "pass" };
  const tab = click.source?.tab;
  if (!tab || !hasBlock) return { action: "pass" };
  // A remote machine's localhost is not ours.
  if (click.source.machine && isLocal(url)) return { action: "pass" };
  return { action: "open", tab, url };
}
