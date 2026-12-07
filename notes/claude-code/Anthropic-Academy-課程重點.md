# Anthropic Academy 課程重點（教學版）

> 來源：Anthropic Academy 課程的上課整理。
> 共 4 門：① Claude Code 實戰 ② 用 Claude API 開發 ③ MCP（入門＋進階）④ AI-native SDLC（14 堂，另見 `Claude-SDLC-playbook-14堂.md`）。
> 每段先講觀念，再列容易搞混的地方。

---

## ① Claude Code 實戰

### 1. 什麼是 AI 代理
- **代理 = 會採取行動去完成目標的 AI**。它會讀檔、跑指令、改程式、看結果，再決定下一步，一直重複到完成。聊天機器人只會回答。

### 2. 上下文快滿了怎麼辦
- 會**自動壓縮（compact）**：把前面的對話整理成摘要後繼續，不會停下來，也不會換模型。
- `/compact` 手動壓縮；換任務用 `/clear` 清空。

### 3. CLAUDE.md
- **每次開工作階段都會自動讀**。`/init` 只是產生第一版。
- 放專案說明、常用指令、慣例，盡量精簡。

### 4. 三種規則放哪裡
| 要什麼 | 放哪裡 | 原因 |
|---|---|---|
| 背景、慣例 | CLAUDE.md | 每次都讀，但只是「建議」 |
| 一套重複的流程、大量參考資料 | Skill：SKILL.md 精簡，細節放 reference.md 和腳本 | **漸進式載入**：平常只看到名稱和描述，用到才讀 |
| **硬性規則**（例如不准 push 到 main） | **PreToolUse hook** | hook 是程式，一定會執行；CLAUDE.md 寫 IMPORTANT 也只是建議 |

- 口訣：**CLAUDE.md 給脈絡，skill 給建議，hook 做保證。**

### 5. 驗證 Claude 的成果
- 要看 **diff**，並確認測試**真的跑過、真的通過**。只看 Claude 的摘要，或重跑一次比摘要，都不算驗證。

### 6. 自動模式（auto mode）
- 分類器只判斷「危險不危險」，不判斷「對不對」。改壞程式不算危險，所以它會放行。
- 要保證品質，就搭配一個會跑測試的 **Stop hook**。

### 7. 外掛（plugin）
- 外掛裡可以有 hook 和 MCP server，**會改變 Claude Code 的行為**，安裝前要自己看過內容。通過自動審查不代表可以信任。

### 8. 讓它一直做到完成
- **`/goal`**：適合說得出「完成」長怎樣（測試全過、型別檢查通過），但說不出中間步驟的工作。每輪做完由評估器檢查，沒達成就繼續。
- 計畫模式要你先審步驟；loop 只是定時重跑，不檢查有沒有達標。

### 9. 排程與自動化
- **雲端排程（routines）**：在 Anthropic 雲端照時間跑，電腦關機也照跑。
- `claude -p`（headless）要有人觸發，而且在自己的機器上跑。Agent SDK 要自己寫程式。

### 10. Code Review
- 透過 Claude GitHub App 的**受管程式碼審查**：在有問題的那行留言並標嚴重程度，**不核准，也不擋 PR**。

### 11. 在 VS Code 裡用
- 擴充功能：可以先改計畫再接受、直接看 inline diff，也能把選取的程式碼 @ 給它。
- 在終端機打 `claude` 也行；沒連上編輯器時，打 `/ide` 手動連。

---

## ② 用 Claude API 開發

### 1. 基本觀念
- 文字會先切成 **token**。計費、上下文長度都以 token 為單位。
- API 是**無狀態**的，每次請求都要送**完整的對話歷史**。
- 最少要帶 4 樣：**API 金鑰、model、messages、max_tokens**（max_tokens 必填，最常忘）。
- **API 金鑰只能放後端**，不能放前端 JavaScript 或公開的 repo。
- **串流（`stream: true`）**：總時間差不多，但使用者馬上看得到字，感覺比較快。
- **溫度**：要可預測就用接近 0，要有創意就調高。

### 2. 提示工程（不改模型，只改「怎麼問」）
| 技巧 | 什麼時候用 |
|---|---|
| 清晰直接 | 用動詞開頭，直接講任務和條件，例如「為初學者建立一個 30 分鐘的健身計畫」 |
| 給範例（one-shot／multi-shot） | 很難用文字講清楚的判斷，例如反諷：給「反諷貼文 → 負面」的範例 |
| XML 標籤 | 內容很多時，用 `<document>`、`<reviews>` 等標籤把資料和指示分開 |
| 系統提示 | 整段對話都要維持的角色，例如「家教只給提示、不給答案」 |
| 預填（prefill）＋停止序列 | 要純 JSON：開頭預填 ```` ```json ````，把 ```` ``` ```` 設成停止序列 |

### 3. 提示評估（eval）
- 只測一次就上線，會被使用者各種意料外的輸入弄壞。
- 流程：準備測試資料 → 跑提示 → **交給評分器打分** → 依分數修改 → 重跑比較。
- 評分器有三種：**程式碼**（檢查格式、語法）、**模型**（用另一個 AI 評主觀品質）、**人工**。
- 「衡量效果」用 eval；給範例、改寫提示這些是「改進」的方法。

### 4. 工具使用（tool use）
- 工具 = **你自己寫的函式**。Claude 只是提出要呼叫，由你的程式執行，再把結果送回去。
- **JSON schema**（name、description、input_schema）告訴 Claude 這個工具做什麼、要哪些參數。
- `stop_reason` 是 **`tool_use`** 就執行工具、繼續迴圈；是 **`end_turn`** 就代表回答完了。
- 一次呼叫多個工具時，用 **`tool_use_id`** 配對結果，所有結果放在**同一則訊息**裡送回。
- 要拿即時資訊，就給它工具（例如網路搜尋）。
- 網路搜尋由 Anthropic 執行；文字編輯工具要在你自己的環境實作。

### 5. 其他功能
| 功能 | 重點 |
|---|---|
| 提示快取 | 有最低長度門檻（Haiku 4.5 是 **4096 token**），第一次請求就會寫入 |
| 擴展思考 | 回應裡有 `thinking`（推理過程）和 `text`（答案）兩種區塊 |
| 傳 PDF | `type` 改成 `"document"`，`media_type` 改成 `"application/pdf"` |
| Files API | 先上傳，之後用 ID 引用，不用每次都塞 base64 |
| 程式碼執行 | 在**不能連網**的隔離 Docker 容器裡跑 Python，檔案要先用 Files API 上傳 |
| 引用（Citations） | 使用者要回原文核對資料來源時用 |
| 電腦使用（computer use） | 讓 Claude 像人一樣操作桌面 |

### 6. 工作流程 vs 代理
- **步驟固定 → 工作流程**：比較穩定，好測、好除錯。**步驟要臨場判斷 → 代理**。能用工作流程就用工作流程。
- **鏈接（chaining）**：一個提示要求太多、規則常被漏掉時，拆成好幾個專注的小步驟。
- **路由（routing）**：先分類，再交給不同的處理方式。
- **平行**：互不相干的子任務同時做。
- **評估者-優化者**：一個寫、一個檢查並給回饋，反覆到通過為止。
- 給代理**抽象的基本工具**（`read_file`、`write_file`、`run_command`），不要給太專用的工具。
- **環境檢查**：每做完一個動作，都要看結果再決定下一步。

---

## ③ MCP（Model Context Protocol）

### 1. 是什麼
- 一個**通訊層**，提供 Claude 上下文和工具，不用自己寫整合程式。
- 不用 MCP 的話，GitHub 每個功能的工具 schema 和呼叫程式都要自己寫、自己維護。用 MCP 就直接接現成的 server。
- **傳輸無關**：訊息格式固定，管道可以換。

### 2. 傳輸方式
| 方式 | 用在哪 |
|---|---|
| **stdio** | 本機開發。server 當子程序，用標準輸入、輸出溝通，最簡單 |
| **StreamableHTTP** | 遠端部署、多使用者 |
| WebSocket | MCP 沒有採用 |

### 3. 三種基本元件：看「誰控制」
| 誰控制 | 元件 | 例子 |
|---|---|---|
| 使用者 | **Prompts** | 點按鈕、`/` 指令啟動流程 |
| 應用程式 | **Resources** | `@` 提到文件時讀資料；URI 可以帶參數，例如 `docs://documents/{doc_id}` |
| 模型 | **Tools** | Claude 自己決定要不要呼叫 |

### 4. 寫 server 和測試
- Python SDK：在函式上加 **`@mcp.tool()`**，會從函式名稱、型別和 docstring 自動產生 schema。
- 測試：執行 **`mcp dev mcp_server.py`**，在瀏覽器開 **MCP Inspector** 直接呼叫工具，確認沒問題再接 Claude。

### 5. 進階
- **Roots**：client 告訴 server 可以存取哪些資料夾。server 會找得到檔案，也不會碰範圍以外的地方。
- **Sampling**：server 需要用模型時，請 client 代為呼叫 Claude。server 不必持有 API 金鑰，也不用付費。
- 訊息分兩種：
  - **請求-結果**：會等回覆，例如 Call Tool Request 會收到 Call Tool Result。
  - **通知**：單向送出，例如進度、日誌。
- 連線開始時，要先送 **Initialize Request** 握手。

---

## 補充：Databricks（練習時手動操作，不要用 AI）
- **Databricks**：資料平台，練習 catalog 和 pipeline。
- **Unity Catalog**：用三層名稱管理資料，`catalog.schema.table`（例如 `prod.sales.orders`）。權限也在這裡設定，決定誰能看哪個 catalog、schema 或資料表。
- **Pipeline（Lakeflow，以前叫 Delta Live Tables）**：把資料一層層整理，常見的分層叫 medallion：
  - **Bronze**：原始資料，原樣放進來。
  - **Silver**：清理、去重複、對齊欄位。
  - **Gold**：給報表、分析直接用的彙總表。
- 平台內建 AI 助手（Databricks Assistant、Genie）。練習時建議手動操作，原因：
  - 要你真的學會。
  - 正式資料不能讓 AI 直接寫。

---

## ④ AI-native SDLC（14 堂）
見同資料夾的 `Claude-SDLC-playbook-14堂.md`。一句話：**每個階段都 commit 一份文件給下一階段讀（intent → spec → plan → 程式 → 測試 → 部署 → 監控 → 新 intent），規則靠 hook 和 managed settings 執行，判斷由人來做。**
