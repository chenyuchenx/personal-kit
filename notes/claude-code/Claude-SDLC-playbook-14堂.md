# Claude Code 走完整個 SDLC（14 堂）

> 來源：Anthropic Academy《The AI-native SDLC playbook》的課堂整理（第 1 堂未收錄）。

| 堂 | 階段 | 重點 | 留下的成果物 |
|---|---|---|---|
| 2 | Plan | 提出想法的人跟 Claude 對談，直接寫成 `intent.md`，commit 後交 PO 審核 | `intent.md`（問題、期望成果、受影響的人與系統、限制、待解問題） |
| 3 | Design | 品牌、資安、法遵、UX 先寫成 skills，用它們從 intent 產出 `spec.md`，並標出跟政策衝突的地方 | `spec.md`、mock |
| 4 | Build | 預設 plan mode：計畫寫清楚要改的檔案、順序、用哪些測試證明完成，問風險和被否決的方案；實作偏離計畫要同一個 commit 一起改 | `plan.md` |
| 5 | Build | `/init` 後刪到一頁：build、test、lint 指令、慣例、agent 常犯的錯。同一個錯犯兩次就寫進去 | `CLAUDE.md` |
| 6 | Build | 不一致的規則寫成 `SKILL.md`。**CLAUDE.md 給脈絡、skill 給建議、hook 做保證** | `.claude/skills/` |
| 7 | Build | 依計畫拆成改不同檔案的任務，一個任務一個 worktree，先開 2–3 個；`.claude/agents/` 定義 verifier 這類 subagent | `.claude/agents/verifier.md` |
| 8 | Test | 檢查包成「出錯就失敗」的單一指令寫進 CLAUDE.md；修 bug 先寫會失敗的測試、不准改它（可用 hook 擋）；UI 給截圖工具對照 mock | 單一檢查指令 |
| 9 | Test | 收 20–50 個真實完成的任務做 eval（提示＋檢查條件）；CLAUDE.md／skills／hooks 改了就跑；出事就變成永久 eval | eval 集 |
| 10 | Deploy | AI 進 PR review：Code Review 或 `claude-code-action`，寫 `REVIEW.md` 定義檢查輪次、重要和小問題、上限、不用報的。**AI 審查不核准、不擋 PR** | `REVIEW.md` |
| 11 | Deploy | 核准關卡寫成 hook（允許／詢問／阻擋）；團隊共用放 `.claude/settings.json`，不能妥協的放 **managed settings**；被擋要說原因和怎麼取得核准 | hooks、managed settings |
| 12 | Deploy | CI/CD 分步放權：先唯讀（`claude -p` 分析 build 失敗、寫 changelog）→ 只能開 PR → 沙盒＋短效 token → MCP 開放部署／回滾，正式環境要發布經理授權 | CI 設定 |
| 13 | Maintain | 挑穩定指標，寫有測試的偵測腳本；分級：記錄 → 唯讀診斷 → 開 PR／執行預先核准的 runbook；診斷寫成新的 `intent.md` 回到起點 | 偵測腳本、分級設定 |
| 14 | 結語 | 每階段 commit 一份成果物給下一階段；治理靠設定檔和 hooks，不靠開會；判斷留給人 | — |

## 起手式（不用一次全做）
先做沒有前置條件的：**CLAUDE.md、回饋迴圈（單一檢查指令）、一個 hook、intent.md**。

## 外界批評
有人認為對大企業太簡化：只是把 Claude 塞進既有流程，「讓 SDLC 可執行、有狀態、可驗證」這個難題還沒解決。

## 跟資安相關、值得特別看的
hooks（第 11 堂）、managed settings（第 11 堂）、沙盒與短效 token（第 12 堂）。在企業環境通常要跟資安團隊一起定。
