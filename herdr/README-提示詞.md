# YUCHENX：Herdr 側邊欄（精簡版）

> 最後更新：2026-12-08。適用 macOS、Windows（Linux 照 Mac 步驟）。

只換左側欄：河馬嚕嚕、YUCHENX 字樣、Spaces、Agents、常用指令、This computer。分頁列、窗格標題、右側面板都用 Herdr 內建的。

## 內容

- `herdr-app/mods/yuchenx-side/`：側欄頂列、Spaces、Agents、底部
- `herdr-app/mods/cmux-side/`：河馬嚕嚕、YUCHENX banner、常用指令
- `herdr-app/layouts/yuchenx.json`：版面（從內建 `main` 複製，只換側欄）
- `herdr-app/keys.json`、`herdr-app/themes/cmux-github-dimmed.json`
- `herdr-app/settings.merge.json`：只放主題和縮放，安裝時合併進 settings.json
- `安裝-Mac.command`、`安裝-Windows.bat`（實際動作在 `install-windows.ps1`）

## 安裝

1. 安裝 Herdr 桌面 App，打開一次讓它建立設定資料夾，再關掉。
2. 執行安裝腳本，會先把原本的設定備份成 `herdr-app.backup-日期`。
   - Mac：雙擊 `安裝-Mac.command`（第一次若被擋：右鍵 →「打開」）
   - Windows：雙擊 `安裝-Windows.bat`。舊版安裝包留下的 `web`、`web-open`、`yuchenx-tabs`、`yuchenx-new-menu`、`yuchenx-pane` 會一併移除。
3. 重開 Herdr，在版面設定切到 **YUCHENX**。

設定資料夾：Mac／Linux 是 `~/.config/herdr-app`，Windows 是 `%USERPROFILE%\.config\herdr-app`；有設 `HERDR_APP_HOME` 就以它為準。

## 側欄規格（要重做或調整時，整段貼給 Claude）

請幫我在 Herdr 桌面 App 調整「YUCHENX」版面的左側欄，回覆用繁體中文。

**基本規則**
- Herdr 的 mod 用 gpui-kit 寫，JS 會熱更新。
- 內建的 layout 和 mod 是唯讀的，要先用 `herdr-app do layout.clone`／`mod.clone` 複製再改。
- 每改一個 mod 就跑 `herdr-app check <mod 目錄>`，用 `herdr-app status` 看有沒有 errors，再用 `herdr-app shot <png>` 截圖確認。
- 同一份程式在 Mac 和 Windows 都要能跑，用 `window().platform` 判斷平台。

**左側欄由上到下**
1. **頂列**：放大鏡按鈕（開命令面板 `app.palette`），旁邊是收合側欄按鈕。
2. **品牌區**（高約 136px）：像素風河馬「嚕嚕」，一般寬度 80px，側欄收成窄條時 32px。
   - 依 agent 狀態換圖：一般 normal；全部閒置 sleep；有 agent 在等我時 teeth（露牙）。
   - 點嚕嚕會跳到正在等我的 agent。
   - 下面是彩色像素字「YUCHENX」（banner.svg，144×32，洋紅到青色漸層）。
3. **Spaces 區**：高度剛好放 3 列，不出現捲軸（約 128px，最小 90）。
4. **Agents 區**（佔 2 份）：每列只顯示 session name；Idle 群組預設展開。
   - Mac 才有 PR 狀態小圖示（每 45 秒用 `gh api graphql` 查一次）。Windows 不顯示，背景也不跑 Python 和 `gh`。
5. **常用指令區**（佔 1 份，最小 40）：可收合，標題「常用指令」，右側寫「點一下複製」，點一列就複製指令。
6. **底部**：維持原樣（This computer、設定）。
