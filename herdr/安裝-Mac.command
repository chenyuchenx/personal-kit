#!/bin/bash
# YUCHENX Herdr 安裝（macOS / Linux）。先備份現有設定，再把 herdr-app/ 的內容放進 Herdr 設定資料夾。
set -e
KIT="$(cd "$(dirname "$0")" && pwd)/herdr-app"
DEST="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"
mkdir -p "$DEST"
BK="$DEST.backup-$(date +%Y%m%d-%H%M%S)"
cp -R "$DEST" "$BK" && echo "已備份原設定到 $BK"
mkdir -p "$DEST/mods" "$DEST/layouts" "$DEST/themes"
cp -R "$KIT/mods/." "$DEST/mods/"
cp "$KIT/layouts/yuchenx.json" "$DEST/layouts/"
cp "$KIT/themes/"*.json "$DEST/themes/"
cp "$KIT/keys.json" "$DEST/keys.json"
python3 - "$DEST/settings.json" "$KIT/settings.merge.json" <<'PY'
import json,sys,os
p,m=sys.argv[1],sys.argv[2]
s=json.load(open(p)) if os.path.exists(p) else {}
s.update(json.load(open(m))); json.dump(s,open(p,'w'),ensure_ascii=False,indent=2)
PY
(cd "$DEST/mods/web" && npm install --silent) || echo "⚠️ mods/web 的 npm install 失敗：請先裝 Node.js 再到 $DEST/mods/web 跑 npm install"
herdr-app do layout.switch '{"name":"yuchenx"}' 2>/dev/null || echo "請在 Herdr 的版面設定裡切到 YUCHENX"
echo "完成。接著把 README-提示詞.md 的「提示詞」整段貼給 Claude 做檢查與補齊。"
