// yuchenx: local files. "file:///…", "/abs/path.html" or "~/path.html" open as file: URLs.
export function fileUrl(path, home = "") {
  const abs = path.startsWith("~/") ? home + path.slice(1) : path;
  return "file://" + abs.split("/").map(encodeURIComponent).join("/");
}

export function normalizeUrl(text, home = "") {
  const t = String(text ?? "").trim();
  if (!t) return null;
  if (/^https?:\/\//i.test(t)) return t;
  if (/^file:\/\/\//i.test(t)) return t;
  if (/^file:\/\//i.test(t)) return "file:///" + t.slice(7); // "file://Users/…" → "file:///Users/…"
  if (t.startsWith("/") || (home && t.startsWith("~/"))) return fileUrl(t, home);
  if (/^(localhost|[^\s/:]+:\d+)([/?#]\S*)?$/i.test(t)) return `http://${t}`;
  if (/^[^\s]+\.[^\s]+$/.test(t)) return `https://${t}`;
  return `https://www.google.com/search?q=${encodeURIComponent(t)}`;
}

export function pushRecent(list, url, max = 8) {
  if (!url || url === "about:blank") return list ?? [];
  return [url, ...(list ?? []).filter((u) => u !== url)].slice(0, max);
}
