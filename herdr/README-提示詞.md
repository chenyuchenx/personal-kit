# YUCHENX：Herdr 版面安裝包

> 最後更新：2026-12-06。適用 macOS、Windows（Linux 照 Mac 步驟）。

## 安裝包內容

- `herdr-app/`：要放進 Herdr 設定資料夾的東西
  - `mods/`：cmux-side、yuchenx-side、yuchenx-tabs、yuchenx-new-menu、yuchenx-pane、web、web-open
  - `layouts/yuchenx.json`、`keys.json`、`themes/cmux-github-dimmed.json`
  - `settings.merge.json`：只放主題和縮放，安裝時合併進 settings.json
- `安裝-Mac.command`：Mac 雙擊安裝（Linux 用 `bash 安裝-Mac.command`）
- `安裝-Windows.bat`：Windows 雙擊安裝（實際動作在 `install-windows.ps1`）
- 本檔（README-提示詞.md）

## 步驟

1. 安裝 Herdr 桌面 App、Node.js、Git、GitHub CLI（`gh`，記得 `gh auth login`）、Python 3、Microsoft Edge、Claude Code。
2. 打開 Herdr 一次，讓它建立設定資料夾後關掉。
3. 執行安裝腳本。兩支腳本都會先把原本的設定備份成 `herdr-app.backup-日期`。
   - Mac：雙擊 `安裝-Mac.command`（第一次若被擋：右鍵 →「打開」）
   - Windows：雙擊 `安裝-Windows.bat`
4. 重開 Herdr，在 Claude Code 貼上下面「提示詞」整段，讓 Claude 檢查並補齊。

## 提示詞」以下整段貼給 Claude。
> 舊電腦還在的話，先把下面「可以直接複製的檔案」搬過去，Claude 會直接沿用，不用重畫、重寫。
> 最後更新：2026-12-06

## 可以直接複製的檔案（從舊電腦 `~/.config/herdr-app/` 帶走）

- `mods/cmux-side/`：河馬嚕嚕（hippo-normal／sleep／teeth.svg）、YUCHENX banner.svg、常用指令區
- `mods/yuchenx-side/`：側欄（spaces、agents、PR 標籤、頂列搜尋）
- `mods/yuchenx-tabs/`：分頁列與右上角嚕嚕圖示（icons/lulu-*.svg）
- `mods/yuchenx-new-menu/`：「＋」選單
- `mods/yuchenx-pane/`：窗格標題列（web 窗格只剩網址列）
- `mods/web/`：瀏覽器窗格（lucasbayma/herdr-web，已改過；搬過去後要在裡面跑 `npm install`）
- `mods/web-open/`：用指令開網址的小工具
- `layouts/yuchenx.json`、`keys.json`
- 本檔

---

## 提示詞

請幫我在這台電腦的 Herdr 桌面 App 重建我的「YUCHENX」版面。回覆一律用繁體中文。
設定資料夾：Mac／Linux 是 `~/.config/herdr-app`，Windows 是 `%USERPROFILE%\.config\herdr-app`；有設 `HERDR_APP_HOME` 就以它為準。
我已經跑過安裝包的 install 腳本，檔案應該都在了，請先確認它們能正常運作；沒有的話，再照下面的規格從頭做。

**基本規則**
- Herdr 的 mod 用 gpui-kit 寫，JS 會熱更新。
- 內建的 layout 和 mod 是唯讀的，要先用 `herdr-app do layout.clone`／`mod.clone` 複製再改。
- 每改一個 mod 就跑一次 `herdr-app check <mod 目錄>`，用 `herdr-app status` 看有沒有 errors，再用 `herdr-app shot <png>` 截圖自己確認。
- 改之前先備份。

**第 0 步：看有沒有現成檔案**
`~/.config/herdr-app/mods/` 底下如果已經有 `cmux-side`、`yuchenx-side`、`yuchenx-tabs`、`yuchenx-new-menu`、`yuchenx-pane`、`web`、`web-open`，而且 `layouts/yuchenx.json` 也在，就直接沿用：
- 在 `mods/web` 跑 `npm install`
- `herdr-app do layout.switch` 切到 yuchenx
- 逐一 check、截圖
- 對照下面的規格，缺什麼補什麼

沒有現成檔案，才照下面的規格從頭做。

### 1. 版面 `yuchenx`（從內建 `main` clone，標題 "YUCHENX"）

左側欄由上到下：
1. **頂列**：放大鏡按鈕（開命令面板 `app.palette`，提示文字 "Search or run (⇧⌘P)"），旁邊是收合側欄按鈕。不要原本那排搜尋欄。
2. **品牌區**（高約 136px）：像素風河馬「嚕嚕」，一般寬度 80px，側欄收成窄條時 32px。
   - 依 agent 狀態換圖：一般 normal；全部閒置用 sleep；有 agent 在等我時用 teeth（露牙）。
   - 點嚕嚕會跳到正在等我的 agent。
   - 下面是彩色像素字「YUCHENX」（banner.svg，144×32，洋紅到青色漸層）。
   - 原本的 Logo 來自 cmux；沒有素材就畫一隻 48×48 格的灰黑像素河馬，正面、頭頂有一撮、兩個小耳朵、大鼻吻。
3. **Spaces 區**：高度剛好放 3 列，不出現捲軸（約 128px，最小 90）。
4. **Agents 區**（佔 2 份）：
   - 拿掉「Agents N＋時鐘」標題列。
   - 每列只顯示 session name，不加「· 工作區」之類的後綴。
   - Idle 群組預設展開。
   - 每列標題後面有 PR 狀態小圖示（open／merged／closed）：每 45 秒用 `gh api graphql` 查一次，點圖示會用 `open` 打開 PR。
5. **常用指令區**（佔 1 份，最小 40，字小一點）：可收合，標題「常用指令」，右側寫「點一下複製」。點一列就複製指令。
   - 內容：poteto-mode、recall、ketchup、sharpen 等我常用的 slash 指令，各附一行中文說明。
6. **底部**：維持原樣（This computer、設定）。

### 2. 分頁列（`yuchenx-tabs`，從 sheet-tabs clone）

- 右上角三顆按鈕只顯示圖示、不顯示文字，滑鼠移上去才出現名稱。圖示約 19px，都是嚕嚕的像素圖配不同配件：
  - Files：戴墨鏡（黑鏡片帶藍色反光）
  - Changes：拿一杯咖啡（白杯、青色杯身條紋、冒熱氣）
  - Web：戴聖誕帽（紅帽白邊）。按下去會在目前窗格右邊開一個新的瀏覽器窗格，不是開側邊面板。
- 「＋」改成開 `yuchenx-new-menu`（從 new-menu clone）：
  - Terminal 下面加一列「Browser 瀏覽器」（地球圖示），會開一個只有空白瀏覽器窗格的新分頁，游標在網址列。
  - agent 清單隱藏 Pi、Amp、Hermes、OpenCode、Cursor。
  - 選單高度配合項目數，不留空白。

### 3. 瀏覽器窗格（社群 mod lucasbayma/herdr-web，裝在 `mods/web`）

- **改用 Microsoft Edge**（我沒裝 Chrome）：
  - 執行檔 `/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge`
  - 設定檔目錄 `~/Library/Application Support/Microsoft Edge`
  - ⤴ 按鈕用 `open -a "Microsoft Edge"` 打開目前網址
- **改成可分割窗格**：每個窗格有自己的網頁、網址列和上一頁／下一頁，一個分頁裡可以同時開很多個，預覽不同的本機 html。
- **能開本機檔案**：
  - 網址列輸入 `file:///…`、少一條斜線的 `file://Users/…`、`/絕對路徑.html`、`~/路徑.html` 都要能開，不可以被加上 `https://`。
  - 網址帶 `#錨點` 也要能開。
  - daemon 的協定白名單要放行 `file:`。
- **終端機 Cmd+點**：連結規則是 `^https?://`（url）、`(?i)^file:`（url）、`(?i)\.(html?|svg)([?#].*)?$`（file）。
  - 這個分頁還沒有瀏覽器窗格，就在右邊開一個。
  - 已經有了，就疊在最後一個瀏覽器窗格下面。
  - 同一個網址已經開著，就在原窗格重新載入。
- **只剩一條網址列**：web 窗格不要 Herdr 的窗格標題列（clone sheet-pane 成 `yuchenx-pane`，把 web 窗格的 header 直接畫成網址列）。
  - 網址列：← → ↻、網址輸入框、⤴、設定檔選單，最右邊是左右分割、上下分割、放大、關閉四顆按鈕。
  - 網址框要能打字、Backspace、Cmd+A 全選、Cmd+V 貼上、Enter：
    - 點網址框不能讓點擊冒泡到「聚焦窗格」，否則鍵盤會被網頁搶走。
    - Cmd+V 預設綁給終端機，要在網址框自己處理貼上，貼上時去掉換行和空白。
  - 終端機窗格的標題列維持原樣。
- **捲動不能閃**：關掉「預估捲動位移」，畫面停在原地，等新畫面到了再換。頁面底色用主題的深色，不用白色。
- **快捷鍵**（`keys.json` 的 `"mod:web"`）：Cmd+L 網址列、Cmd+R 重新整理、Cmd+[ 上一頁、Cmd+] 下一頁。
- 改了 `daemon/*.mjs` 要 `kill -TERM` daemon，它會自動重啟。

### 4. `web-open` 小工具

一個沒有畫面的 mod：
- 讀 `mods/web-open/url.txt` 裡的網址，在目前聚焦的窗格右邊開一個 web 窗格：`run("pane.split", {direction:"right", mod:"web", props:{page:"pg-<唯一id>", tab, url}})`，接著 `closeOverlay()`。
- 用法：先把網址寫進 url.txt，再執行 `herdr-app do mod.open '{"name":"web-open"}'`。
- 讓 Claude 在 Herdr 裡打開 html 給我看用（cmux 的 browser 指令在 Herdr 裡會被擋）。

### 5. Windows 要額外調整的地方（在 Windows 上才做）

瀏覽器窗格 `mods/web` 原本只為 macOS 寫，在 Windows 要改這些地方：
- `daemon/paths.mjs`：
  - Edge 執行檔改成 `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`，找不到就試 `C:\Program Files\Microsoft\Edge\Application\msedge.exe`
  - 設定檔目錄改成 `%LOCALAPPDATA%\Microsoft\Edge\User Data`
- `daemon/auth.mjs`：用到 `lsof`、`/usr/bin/lsappinfo` 確認連線的是不是 Herdr，Windows 沒有這兩個指令。要改成 Windows 可用的作法，例如 `netstat -ano` 對照 PID。不能直接拿掉檢查。
- Cookie 複製（`daemon/profiles.mjs`）：Windows 的 Edge Cookie 用 DPAPI 加密，原本的作法可能失敗。失敗就改成用空白設定檔，我到時候再自己登入。
- `main.js`：
  - `/usr/bin/osascript` 是用來讀螢幕倍率的，Windows 改成用 `window()` 或固定 1。
  - `open -a "Microsoft Edge"` 改成 `cmd /c start msedge <url>`。
  - `open -R` 改成 `explorer /select,<path>`。
- `yuchenx-side/agents.js`：
  - `exec("open", [url])` 改成依平台選擇，Windows 用 `cmd /c start "" <url>`。
  - `python3` 在 Windows 可能叫 `python` 或 `py`。
- 用 `herdr.d.ts` 的 `window().platform` 判斷平台，同一份程式在 Mac 和 Windows 都要能跑。
- 真的改不動就先停用瀏覽器窗格：把 `layouts/yuchenx.json` 的 `"link_handlers": ["web"]` 拿掉，Web 按鈕和「＋」選單的瀏覽器先藏起來，其他部分照常用，並告訴我原因。

### 6. 已知限制（不用修，知道就好）

- **資源**：web 窗格靠背景的 headless Edge 截圖傳畫面，動畫、影片會比真瀏覽器鈍，大約多吃 1GB 記憶體。
- **Cookie**：「設定檔」選單會複製真實 Edge 設定檔的 Cookie。想要更安全就改成用空白設定檔。
- **`mods/web` 有兩個測試檔會卡住**：`browser.test.mjs`、`profiles.test.mjs` 本來就會卡住跑不完，跑測試時逐檔跑並跳過這兩個。

**驗收**
- 每一項都截圖確認。
- 最後列出：改了哪些檔、哪些項目沒辦法自動驗證要我手動試，例如鍵盤輸入、滾輪、Cmd+點（Windows 是 Ctrl+點）。
