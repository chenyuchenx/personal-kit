# Anthropic Academy 教學文：把課程觀念一次講清楚

> 對象：前端／AI 工程師，已經會用 Claude Code，想把觀念理順。
> 寫法：每個觀念照「為什麼需要 → 怎麼運作 → 容易搞混的地方」走。章節順序照官方課綱。
> 查證日期：2026-12-07。課綱從各課程頁抓下來；影片內容沒有逐堂看，細節標「待確認」的就是沒查證到的。

---

## 0. 課程對照表

| # | 課程正式名稱 | 網址 | 備註 |
|---|---|---|---|
| A | Claude Code 101 | https://anthropic.skilljar.com/claude-code-101 | explore → plan → code → commit、context 管理、CLAUDE.md |
| B | Claude Code in Action | https://anthropic.skilljar.com/claude-code-in-action | 2026 改版後是「長時間、少監督」的進階課 |
| C | Building with the Claude API | https://anthropic.skilljar.com/claude-with-the-anthropic-api | 最大的一門。網址 slug 是 `claude-with-the-anthropic-api`，標題是 Building with the Claude API |
| D | Introduction to Model Context Protocol | https://anthropic.skilljar.com/introduction-to-model-context-protocol | C 的 MCP 單元內容幾乎相同 |
| E | Model Context Protocol: Advanced Topics | https://anthropic.skilljar.com/model-context-protocol-advanced-topics | |
| F | The AI-native SDLC playbook | https://academy.claude.com/courses/ai-native-sdlc-playbook | 放在 Claude Academy 新站，不在 Skilljar。14 堂、約 1.5 小時、沒有徽章 |

課程目錄總頁：https://anthropic.skilljar.com/ 。

**怎麼讀這份文件**：第 1 章講 Claude Code（A＋B），第 2 章講 API（C），第 3、4 章講 MCP（D、E），第 5 章講 SDLC（F），第 6 章是「容易搞混的觀念」總對照。

---

## 第 1 章　Claude Code（Claude Code 101 → Claude Code in Action）

**這兩門課在解決什麼問題**：你已經會叫 Claude Code 改一個小地方。問題是，要它連續做幾個小時、你不在旁邊盯的時候，怎麼確保它不跑偏、不踩紅線、做完的東西真的能用。101 教基本功；in Action 教「放手讓它跑，回來還能信任結果」。

Claude Code in Action 官方課綱（4 個單元＋測驗）：

1. Steer the Work：Steering Long Sessions
2. Configure Claude：A CLAUDE.md That Follows／Verification Skills／Permission Modes／Hooks
3. Automate Repeat Work：Scheduled tasks and headless／GitHub Actions and Code Review
4. Verify and Share：Trust It: Verifying Unsupervised Runs／Plugins

下面先補 101 的基本功，再照 in Action 的單元走。

### 1.1 什麼是 AI 代理

- **為什麼需要**：聊天機器人只回答問題。寫程式要讀檔、跑測試、看錯誤、再改，這些要有人「動手」。
- **怎麼運作**：代理是一個迴圈。看目標 → 選一個動作（讀檔、跑指令、改檔）→ 看結果 → 決定下一步 → 重複到完成。
- **容易搞混**：「會回答程式問題」不等於代理。關鍵是**會採取行動**，而且會根據行動結果調整。

### 1.2 explore → plan → code → commit

- **為什麼需要**：一開口就叫它寫，它會在不了解程式碼的情況下亂猜。
- **怎麼運作**：
  1. explore：叫它先讀相關檔案，先不要改。
  2. plan：叫它寫計畫。可以進 plan mode（Shift+Tab 切換）。
  3. code：照計畫實作。
  4. commit：寫 commit message、開 PR。
- **容易搞混**：順序是「探索在規劃之前」。沒讀過程式碼就寫不出好計畫。

### 1.3 上下文管理

- **為什麼需要**：上下文視窗有上限。對話太長，前面的內容會塞不下。
- **怎麼運作**：
  - 快滿時會**自動壓縮**：把前面的對話整理成摘要，繼續做。不會停，也不會換模型。
  - `/compact`：手動壓縮。可以附一句話指定摘要要保留什麼，例如 `/compact 保留 API 介面的決定`。
  - `/clear`：清空，適合換一個不相干的任務。
  - `/context`：看目前用掉多少。
- **容易搞混**：`/compact` 是「留摘要」，`/clear` 是「全丟」。in Action 的 Steering Long Sessions 也教 rewind 選單回到先前的狀態（快捷鍵與細節：待確認）。

### 1.4 CLAUDE.md

- **為什麼需要**：每次開新對話，Claude 都不記得你的專案慣例。
- **怎麼運作**：專案根目錄的 `CLAUDE.md` 在**每個工作階段開始時自動讀進來**。`/init` 只是幫你產生第一版。
  ```markdown
  # my-web-app
  ## 指令
  - 安裝：pnpm install
  - 檢查：pnpm check（lint + typecheck + test，一個失敗就整個失敗）
  ## 慣例
  - 元件放 packages/ui，不要在 app 裡重寫
  ## Agent 常犯的錯
  - 不要改 *.test.ts 來讓測試通過
  ```
- **容易搞混**：
  - 「執行 `/init` 才會讀」是錯的。
  - CLAUDE.md 要短。in Action 的課名是「A CLAUDE.md That Follows」：寫得太長，Claude 反而不照做。

### 1.5 skill：漸進式載入

- **為什麼需要**：一套很長的流程（例如發版步驟）加上大量參考資料，如果全寫進 CLAUDE.md，每次對話都會佔掉上下文。
- **怎麼運作**：
  ```
  .claude/skills/release/
  ├── SKILL.md        # 精簡：什麼時候用、主要步驟
  ├── reference.md    # 細節，用到才讀
  └── scripts/check.sh
  ```
  ```markdown
  ---
  name: release
  description: 發版流程。使用者說「發版」「上 prod」時使用。
  ---
  1. 跑 scripts/check.sh
  2. 詳細的 tag 規則見 reference.md
  ```
  平常 Claude 只看得到 `name` 和 `description`。判斷用得到時才讀 SKILL.md，再需要才讀 reference.md。
- **容易搞混**：skill 會不會被用，是 Claude 判斷的。所以 skill 是「建議」，不是「保證」。

### 1.6 Permission Modes 與 auto mode

- **為什麼需要**：每個動作都問你，就沒辦法放著跑。全部放行，又怕它做危險的事。
- **怎麼運作**：權限模式從嚴到鬆大致是：每次詢問 → 自動接受編輯 → plan mode（只讀不改）→ auto mode（分類器判斷）→ 全部略過。實際名稱和數量以 Claude Code 文件為準（待確認課程講到哪幾種）。
  - auto mode 的分類器只判斷**危不危險**：刪資料、外洩機密、不可逆的動作。
- **容易搞混**：分類器不判斷**對不對**。把驗證程式改壞不算危險，會被放行。要保證品質，就加一個跑測試的 Stop hook（見 1.7）。

### 1.7 Hooks

- **為什麼需要**：有些規則不能有例外，例如「不准 push 到 main」。寫在 CLAUDE.md 裡，Claude 還是可能忘記。
- **怎麼運作**：hook 是你寫的程式，在特定事件時**一定會執行**。
  ```json
  // .claude/settings.json
  {
    "hooks": {
      "PreToolUse": [
        {
          "matcher": "Bash",
          "hooks": [{ "type": "command", "command": "python3 .claude/hooks/no_push_main.py" }]
        }
      ],
      "Stop": [
        {
          "hooks": [{ "type": "command", "command": ".claude/hooks/run_tests.sh" }]
        }
      ]
    }
  }
  ```
  ```python
  # .claude/hooks/no_push_main.py
  import json, sys
  data = json.load(sys.stdin)                       # Claude Code 從 stdin 傳入要執行的工具與參數
  cmd = data.get("tool_input", {}).get("command", "")
  if "git push" in cmd and "main" in cmd:
      print("禁止直接 push 到 main，請開 PR", file=sys.stderr)
      sys.exit(2)                                   # exit 2 = 擋下，stderr 會回給 Claude
  ```
  - `PreToolUse`：工具執行**前**。可以擋。
  - `Stop`：Claude 要結束這一輪時。跑測試，沒過就 exit 2，Claude 會收到錯誤繼續修。
- **容易搞混**：CLAUDE.md 寫 `IMPORTANT`、全大寫，都還是建議。只有 hook 是保證。

### 1.8 一直做到完成：`/goal` 和 loop

- **為什麼需要**：有些工作你說不出步驟，但說得出「完成長什麼樣」，例如「測試全過、型別檢查通過」。
- **怎麼運作**：`/goal` 設完成條件。每做一輪，評估器檢查有沒有達標，沒有就繼續。
- **容易搞混**：
  - plan mode：要你先審步驟。適合說得出步驟的工作。
  - loop：照時間間隔重跑，不檢查有沒有達標。
  - `/goal`：看結果決定要不要繼續。

### 1.9 排程與 headless

- **為什麼需要**：每天固定跑的工作（例如整理昨天的錯誤紀錄），不想自己開著電腦。
- **怎麼運作**：

  | 方式 | 在哪跑 | 誰觸發 | 適合 |
  |---|---|---|---|
  | 排程任務（routines） | Anthropic 雲端 | cron 時間 | 電腦關機也要跑 |
  | `claude -p "..."`（headless） | 你的機器或 CI | 人或你的 pipeline | 塞進自己的 CI |
  | Agent SDK | 你自己架的服務 | 你的程式 | 要做成產品 |
  | 開著不關的工作階段 | 你的電腦 | 你 | 不適合排程 |

- **容易搞混**：`claude -p` 不會自己定時跑，要有東西去叫它。

### 1.10 GitHub Actions 與 Code Review

- **為什麼需要**：AI 寫程式變快了，人工 review 變成瓶頸。
- **怎麼運作**：
  - **Code Review**：透過 Claude GitHub App 的受管審查。審每個 PR，在有問題的那一行留言，標嚴重程度。
  - **GitHub Action**（`claude-code-action`）：自己在 workflow 裡呼叫 Claude，彈性較高。
- **容易搞混**：Code Review **不核准、也不擋 PR**。合不合併還是人決定。

### 1.11 驗證沒人看著的工作

- **為什麼需要**：Claude 說「做完了、測試都過了」，這是它的自我回報。
- **怎麼運作**：看實際的 diff；確認測試真的跑過、真的通過（看 CI 結果，不是看它的摘要）。
- **容易搞混**：「叫它再跑一次，比對摘要」還是自我回報。課程的原則大意是：你看得越少，驗證就要越多。

### 1.12 Plugins

- **為什麼需要**：團隊想共用一套設定（skills、hooks、subagents、MCP server）。
- **怎麼運作**：打包成 plugin，大家一個指令就能裝。
- **容易搞混**：plugin 用**你的權限**執行，條件符合時會自動觸發。裝第三方 plugin 前，要看過它帶進來的每個 hook、subagent、MCP server。「通過自動審查」不代表可以信任。

### 1.13 在 VS Code 裡用

- 擴充功能可以：先改計畫再接受、看 inline diff、把選取的程式碼 @ 給它。
- 在終端機打 `claude` 也可以。沒連上編輯器時打 `/ide`。

### 第 1 章自我檢查

1. 「不准 push 到 main」為什麼不能只寫在 CLAUDE.md？要用哪個 hook 事件？
2. 開了 auto mode，Claude 把測試改到永遠通過。誰會擋？要補什麼？
3. 要每天早上 8 點跑，電腦可能關機。選哪個？
4. 一份 30 頁的發版手冊要給 Claude，怎麼放？
5. Code Review 標出一個嚴重問題，PR 還能合併嗎？

---

## 第 2 章　Building with the Claude API

**這門課在解決什麼問題**：你要在自己的產品裡呼叫 Claude，而不是用別人的介面。從第一個請求開始，到怎麼寫提示、怎麼衡量好壞、怎麼讓它呼叫你的函式，最後到怎麼組成工作流程或代理。

官方課綱（依序）：Introduction → Accessing Claude with the API → Prompt evaluation → Prompt engineering techniques → Tool use with Claude → RAG and Agentic Search → Features of Claude → Model Context Protocol → Anthropic apps（Claude Code and computer use）→ Agents and workflows → Final assessment。

注意：課程是**先教評估，再教提示技巧**。理由是先有尺，才知道技巧有沒有用。

### 2.1 Accessing Claude with the API

#### token
- 模型處理文字的第一步是切成 token。
- 計費、上下文長度、`max_tokens` 都用 token 算。

#### 最小請求
```python
import anthropic
client = anthropic.Anthropic()          # 從環境變數 ANTHROPIC_API_KEY 讀金鑰

msg = client.messages.create(
    model="claude-sonnet-5-5",
    max_tokens=1024,                    # 必填，最常忘
    messages=[{"role": "user", "content": "用一句話解釋 MCP"}],
)
print(msg.content[0].text)
```
四樣必備：API 金鑰、`model`、`messages`、`max_tokens`。

#### API 金鑰放哪
- **為什麼重要**：拿到金鑰的人就能用你的額度。
- **怎麼做**：只放後端。前端呼叫你的後端，後端再呼叫 Claude。
- **容易搞混**：放在前端 JavaScript、公開 repo、瀏覽器設定，都等於公開。

#### 多輪對話：API 是無狀態的
- **為什麼會出事**：第二個問題「有什麼配料？」單獨送出，Claude 不知道前面在講披薩。
- **怎麼做**：每次都送完整歷史。
  ```python
  messages = [
      {"role": "user", "content": "推薦一種披薩"},
      {"role": "assistant", "content": "瑪格麗特披薩。"},
      {"role": "user", "content": "有什麼配料？"},
  ]
  ```
- **容易搞混**：伺服器不會幫你記。記憶是你的程式負責的。

#### 系統提示
- **為什麼需要**：整段對話都要維持的角色或規則。
- **怎麼做**：
  ```python
  client.messages.create(
      model="claude-sonnet-5-5", max_tokens=1024,
      system="你是數學家教。只給提示，不直接給答案。",
      messages=[{"role": "user", "content": "x^2=9 怎麼解？"}],
  )
  ```
- **容易搞混**：寫在第一則 user 訊息裡也行，但不穩。限字數、全部大寫，都不是「角色」的做法。

#### 溫度
- `temperature` 接近 0：每次回答差不多，適合分類、抽資料。
- 接近 1.0：變化多，適合腦力激盪、文案。

#### 串流
- **為什麼需要**：使用者覺得等很久。
- **怎麼做**：`stream=True`，或 SDK 的 `client.messages.stream(...)`。文字邊生成邊送。
- **容易搞混**：總時間差不多，但使用者馬上看到字。慢的是模型生成，換瀏覽器、換網路沒用。

#### 結構化資料：預填＋停止序列
- **為什麼需要**：你只要 JSON，Claude 卻在前後加「好的，以下是…」。
- **怎麼做**：
  ~~~python
  client.messages.create(
      model="claude-sonnet-5-5", max_tokens=1024,
      messages=[
          {"role": "user", "content": "把這段文字轉成 JSON：..."},
          {"role": "assistant", "content": "```json"},   # 預填：替 Claude 開頭
      ],
      stop_sequences=["```"],                          # 碰到結尾的 ``` 就停
  )
  ~~~
- **容易搞混**：預填是放在 `assistant` 角色，不是 user。新版模型是否還支援預填、是否改用 structured outputs：**待確認**，實作前查官方文件。

### 2.2 Prompt evaluation（提示評估）

#### 為什麼要評估
- 只測一次就上線，使用者會輸入你沒想到的東西。
- 改了提示，不知道是變好還是變壞。有些技巧反而會變差。
- **「衡量」用評估。** 給範例、寫長一點，是「改進」的方法，不是「衡量」的方法。

#### 典型流程
```
準備測試資料 → 每筆跑一次提示 → 交給評分器打分 → 看分數改提示 → 重跑、比分數
```
拿到 Claude 的回應之後，下一步是**評分**。

#### 產生測試資料
- 用 Claude 產生測試資料時，選 Haiku 這類又快又便宜的模型。工作簡單、量又大。

#### 三種評分器

| 評分器 | 怎麼做 | 適合 | 缺點 |
|---|---|---|---|
| 程式碼評分器 | 寫程式檢查：是不是合法 JSON、有沒有某個欄位、語法對不對 | 格式、可以客觀判斷的 | 判斷不了語氣、幫助程度 |
| 模型評分器（LLM-as-a-judge） | 另一個 AI 讀輸出、打分 | 語氣、有沒有幫助、有沒有回答到問題 | 會偏、分數會擠在中間 |
| 人工評分器 | 人看 | 最準 | 慢、貴、規模上不去 |

模型評分器的提示範例：
```text
請評估下面的回答。
先列出優點、再列出缺點、再寫你的推理，最後才給 1–10 分。
用 JSON 回傳：{"strengths": [...], "weaknesses": [...], "reasoning": "...", "score": 7}
```
- **容易搞混**：分數老是 6、7 分，是因為它直接給分。叫它**先寫優缺點和推理，最後才給分**。

### 2.3 Prompt engineering techniques（提示技巧）

提示工程是改「怎麼問」，不改模型。

| 技巧 | 為什麼 | 例子 |
|---|---|---|
| 清晰直接 | 模糊的問句讓它猜 | 「為初學者建立一個 30 分鐘的健身計畫」：動詞開頭，任務和條件講清楚 |
| 具體 | 說清楚長度、格式、對象 | 「列 3 點，每點一句」 |
| XML 標籤 | 內容多時分清楚哪段是資料、哪段是指示 | `<reviews>…</reviews><sales_data>…</sales_data>` |
| 給範例 | 很難用規則講清楚的判斷 | 給「反諷貼文 → 負面」的範例 |

給範例的寫法：
```xml
<example>
<post>太棒了，又下雨了，我的週末完美了。</post>
<label>負面</label>
</example>
```
- 一個範例叫 one-shot，多個叫 multi-shot。
- **容易搞混**：XML 標籤不會讓它變快，也不省 token（其實多用一點）。好處是結構清楚。

### 2.4 Tool use with Claude（工具使用）

#### 為什麼需要
Claude 的知識停在訓練截止時間，也碰不到你的資料庫。給它工具，它就能查即時資訊、做動作。

#### 工具函式與 schema
- **工具函式**：你自己寫的一般函式。Claude 不會執行它，**你的程式**執行。
- **schema**：告訴 Claude 這個工具叫什麼、做什麼、要什麼參數。
  ```json
  {
    "name": "get_weather",
    "description": "查詢某個城市目前的天氣。使用者問天氣時使用。",
    "input_schema": {
      "type": "object",
      "properties": { "city": { "type": "string", "description": "城市名稱，例如 台北" } },
      "required": ["city"]
    }
  }
  ```
- **容易搞混**：schema 不存結果，結果放在 `tool_result`。

#### 完整流程
```
① 初始請求（帶 tools）→ ② Claude 回 tool_use → ③ 你執行函式 → ④ 送回 tool_result → ⑤ Claude 給最終回應
```
② Claude 的回應長這樣：
```json
{
  "stop_reason": "tool_use",
  "content": [
    { "type": "text", "text": "我查一下台北的天氣。" },
    { "type": "tool_use", "id": "toolu_01A", "name": "get_weather", "input": { "city": "台北" } }
  ]
}
```
- 回應是**多區塊**：同時有 `text` 和 `tool_use`。要逐一看每個區塊的 `type`。
- 判斷要不要呼叫工具：看 `stop_reason`。
  - `tool_use`：執行工具，繼續迴圈。
  - `end_turn`：答完了。
- **容易搞混**：不要在文字裡找「tool」這個字。

#### 多個工具一起呼叫
④ 你送回去的訊息：
```json
{
  "role": "user",
  "content": [
    { "type": "tool_result", "tool_use_id": "toolu_01A", "content": "晴，24°C" },
    { "type": "tool_result", "tool_use_id": "toolu_01B", "content": "陰，18°C" }
  ]
}
```
- 每個 tool_use 都要執行，各回一個結果。
- 用 `tool_use_id` 配對，全部放在**同一則**訊息。不要靠工具名稱或順序。
- 記得也要把 ② 的 assistant 訊息原封不動放進歷史，再接這則。

迴圈骨架：
```python
while True:
    resp = client.messages.create(model=..., max_tokens=1024, tools=tools, messages=messages)
    messages.append({"role": "assistant", "content": resp.content})
    if resp.stop_reason != "tool_use":
        break
    results = [
        {"type": "tool_result", "tool_use_id": b.id, "content": run_tool(b.name, b.input)}
        for b in resp.content if b.type == "tool_use"
    ]
    messages.append({"role": "user", "content": results})
```

#### 內建工具

| 工具 | schema 誰給 | 誰執行 |
|---|---|---|
| 文字編輯器（text editor） | Anthropic | **你**：要自己寫讀檔、寫檔的程式 |
| 網路搜尋（web search） | Anthropic | **Anthropic** |

內建工具只要在 `tools` 放 `type` 和 `name`，不用寫 `input_schema`。例如：
```json
{ "type": "web_search_20250305", "name": "web_search", "max_uses": 5 }
```
版本字串會更新，以官方文件為準。

課綱裡的「Fine grained tool calling」這裡略過。

### 2.5 RAG and Agentic Search

課綱有：切塊策略、embedding、完整 RAG 流程、BM25 文字搜尋、多索引 RAG。做知識庫問答會用到，建議回頭補看。

### 2.6 Features of Claude

| 功能 | 為什麼需要 | 怎麼用 |
|---|---|---|
| 擴展思考 | 難題要先想 | 回應裡有 `thinking` 區塊（推理）和 `text` 區塊（答案） |
| 圖片 | 讀截圖、照片 | `{"type":"image","source":{...}}` |
| PDF | 讀文件 | `type` 改 `"document"`，`media_type` 改 `"application/pdf"` |
| 引用（Citations） | 使用者要回原文核對 | 回答會標出根據文件的哪一段、哪一頁 |
| 提示快取 | 同一份長文件反覆送 | 在文件後面的區塊加 `cache_control` |
| Files API | 不想每次塞 base64 | 先上傳拿 ID，之後用 ID 引用 |
| 程式碼執行 | 讓 Claude 跑程式算數字 | 在隔離的容器裡跑，**不能連網**；檔案要先用 Files API 上傳 |

PDF 請求：
```json
{
  "role": "user",
  "content": [
    { "type": "document",
      "source": { "type": "base64", "media_type": "application/pdf", "data": "<base64>" },
      "citations": { "enabled": true } },
    { "type": "text", "text": "這份合約的付款條件是什麼？" }
  ]
}
```
`citations` 那行就是引用。

提示快取：
```json
{ "type": "text", "text": "<很長的產品手冊>", "cache_control": { "type": "ephemeral" } }
```
- 快取中斷點放在**要重複使用的內容後面**。
- 有最低長度：Haiku 4.5 至少 4096 token。太短不會被快取。
- 第一次請求就會寫入快取，第二次開始才省。
- **容易搞混**：圖片是 `"image"`，PDF 是 `"document"`。只改 `media_type` 不改 `type` 會錯。

### 2.7 Model Context Protocol（見第 3 章）

這門課裡的 MCP 單元，跟「Introduction to Model Context Protocol」幾乎同一套內容。合併在第 3 章講。

### 2.8 Anthropic apps：Claude Code 與 computer use

- **Computer use（電腦使用）**：讓 Claude 像人一樣操作桌面：看截圖、移滑鼠、點、打字。
- 適合沒有 API 的舊系統。速度慢，要放在隔離環境跑。
- Claude Code 的部分見第 1 章。

### 2.9 Agents and workflows

#### 工作流程 vs 代理

| | 工作流程（workflow） | 代理（agent） |
|---|---|---|
| 步驟 | 事先決定好 | Claude 臨場決定 |
| 什麼時候用 | 你想像得出該照什麼步驟做 | 步驟沒辦法預先決定 |
| 優點 | 穩定、好測、好除錯 | 彈性大 |
| 例子 | 上傳零件照片 → 辨識 → 查手冊 → 輸出維修步驟 | 「幫我修好這個 bug」 |

原則：**能用工作流程就用工作流程。** 可靠、可預測最重要時，選工作流程。

#### 四種工作流程

| 模式 | 解決什麼問題 | 長相 |
|---|---|---|
| 鏈接（chaining） | 一個提示塞太多規則，常被漏掉 | A → B → C，每步只做一件事 |
| 路由（routing） | 不同類型的請求要不同處理 | 先分類，再交給專門的提示 |
| 平行（parallelization） | 好幾份材料要分別分析 | 每份各發一個請求，同時跑，最後合併 |
| 評估者-優化者（evaluator-optimizer） | 產出要反覆改到夠好 | 一個寫 → 一個檢查給回饋 → 不夠就重寫 |

chaining 的程式長相：
```python
outline = ask("依照這份資料列大綱：" + data)
draft   = ask("依照大綱寫初稿：" + outline)
final   = ask("只做一件事：把初稿改成正式語氣：" + draft)
```
- **容易搞混**：
  - chaining 是「依序」，parallel 是「同時」。分辨關鍵：後一步需不需要前一步的結果。
  - routing 只挑一條路走；parallel 每條都走。
  - 課綱列了 Parallelization、Chaining、Routing 三堂。evaluator-optimizer 沒有獨立一堂，在哪一堂講到：**待確認**。

#### 給代理什麼工具
- 給**抽象的基本工具**：`read_file`、`write_file`、`run_command`。代理可以組合它們做很多事。
- **容易搞混**：`write_python_function` 這種太專用的不好；只給一個萬能工具也不好。

#### 環境檢查
- 代理每做一個動作，要能**看到結果**。例如改完檔案後讀回來、跑完指令看輸出。
- 沒有這一步，它不知道動作有沒有成功，就沒辦法決定下一步。

### 第 2 章自我檢查

1. 前端同事說「直接在 React 裡呼叫 Claude 比較快」。你怎麼回？
2. Claude 回了 `text` 和兩個 `tool_use`。你要送回幾則訊息、怎麼配對？
3. 評估「回答有沒有同理心」用哪種評分器？分數都擠在 6、7 分怎麼辦？
4. 把傳圖片的程式改成傳 PDF，要改哪兩個欄位？
5. 一份報告要寫完、檢查、不夠好就改。哪個模式？跟 chaining 差在哪？

---

## 第 3 章　Introduction to Model Context Protocol

**這門課在解決什麼問題**：第 2 章的 tool use，每個工具都要自己寫 schema、自己寫執行程式。接 GitHub 要寫幾十個，接 Slack 又一套。MCP 把「工具的定義和執行」移到專門的 server，你的應用程式只要接上去。

官方課綱：Introduction（Introducing MCP、MCP clients）→ Hands-on with MCP servers（Project setup、Defining tools with MCP、The server inspector）→ Connecting with MCP clients（Implementing a client、Defining/Accessing resources、Defining prompts、Prompts in the client）→ Assessment and wrap up。

### 3.1 MCP 是什麼

- **為什麼需要**：沒有 MCP，接 GitHub 的每個功能都要自己寫 schema 和呼叫程式，還要自己維護。
- **怎麼運作**：MCP 是一個通訊層。server 端寫好工具，client 端接上，Claude 就能用。接 GitHub 時，MCP 幫你處理**工具定義和執行**。
- **容易搞混**：MCP 不是讓 Claude 變快、變省記憶體，也不只能接 GitHub。

### 3.2 server 和 client

```
你的應用程式 ──(含 MCP client)──訊息──> MCP server ──> GitHub / 資料庫 / 檔案
         ↑
       Claude
```
- **server**：提供 Tools、Resources、Prompts。
- **client**：放在你的應用程式裡，是存取 server 的橋樑。
- **傳輸無關**：訊息格式固定，管道可以換（stdio、HTTP）。
- 開發時：client 和 server 在同一台機器，用 **stdio** 溝通。細節見第 4 章。

### 3.3 定義工具：`@mcp.tool()`

```python
from mcp.server.fastmcp import FastMCP
from pydantic import Field

mcp = FastMCP("DocumentMCP")
docs = {"report.pdf": "Q3 營收成長 12%…"}

@mcp.tool(name="read_doc_contents", description="讀取一份文件的內容")
def read_document(doc_id: str = Field(description="要讀的文件 ID")) -> str:
    if doc_id not in docs:
        raise ValueError(f"找不到 {doc_id}")
    return docs[doc_id]

if __name__ == "__main__":
    mcp.run(transport="stdio")
```
- 裝飾器會從函式名稱、型別提示、docstring／`Field` 描述**自動產生 schema**。
- **容易搞混**：對照第 2 章，你不用再手寫 `input_schema` 的 JSON。

### 3.4 測試：MCP Inspector

```bash
mcp dev mcp_server.py
```
- 會在瀏覽器開 **MCP Inspector**，可以直接列出工具、填參數呼叫、看回傳。
- **為什麼先用 Inspector**：直接接 Claude，出錯時分不出是 server 的問題還是 Claude 的問題。也不要在正式環境測。

### 3.5 自己寫 client

兩層結構：
- **ClientSession**：SDK 提供。負責連線、收發訊息。
- **MCPClient 類別**：你自己包在外面的介面，給應用程式用。

```python
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

params = StdioServerParameters(command="uv", args=["run", "mcp_server.py"])
async with stdio_client(params) as (read, write):
    async with ClientSession(read, write) as session:
        await session.initialize()
        tools = await session.list_tools()                      # 送出 ListToolsRequest
        result = await session.call_tool("read_doc_contents",   # 送出 CallToolRequest
                                         {"doc_id": "report.pdf"})
```
- 問「你有哪些工具」：`ListToolsRequest`。
- 呼叫工具：`CallToolRequest`。

### 3.6 Resources

- **為什麼需要**：使用者打 `@report.pdf`，應用程式要把文件內容放進對話。這不需要 Claude 決定，是應用程式直接去拿。
- **怎麼運作**：
  ```python
  @mcp.resource("docs://documents", mime_type="application/json")
  def list_docs() -> list[str]:
      return list(docs.keys())

  @mcp.resource("docs://documents/{doc_id}", mime_type="text/plain")   # 範本化資源
  def fetch_doc(doc_id: str) -> str:
      return docs[doc_id]
  ```
  client 端：`await session.read_resource(AnyUrl("docs://documents/report.pdf"))`。
- **容易搞混**：
  - 直接資源：URI 固定。
  - 範本化資源：URI 帶參數 `{doc_id}`，用來依 ID 讀不同文件。
  - Resources 是唯讀資料，不是動作。

### 3.7 Prompts

- **為什麼需要**：有些指令每個人都會用，例如「把文件整理成 Markdown 格式」。與其讓每個使用者自己寫，不如 server 提供一份**事先寫好、測試過**的範本。
- **怎麼運作**：
  ```python
  from mcp.server.fastmcp.prompts import base

  @mcp.prompt(name="format", description="把文件改寫成 Markdown")
  def format_document(doc_id: str = Field(description="文件 ID")) -> list[base.Message]:
      return [base.UserMessage(f"請讀取 {doc_id}，改寫成 Markdown 格式，不要改內容。")]
  ```
  使用者打 `/format report.pdf` 或點按鈕，client 用 `session.get_prompt("format", {"doc_id": "report.pdf"})` 拿到訊息，送給 Claude。
- **容易搞混**：Prompts 由**使用者**決定什麼時候開始，所以「點按鈕啟動流程」是 Prompts。

### 3.8 Tools、Resources、Prompts 一張表

| | Tools | Resources | Prompts |
|---|---|---|---|
| 誰控制 | **模型**：Claude 決定要不要呼叫 | **應用程式**：程式決定要不要讀 | **使用者**：使用者決定要不要用 |
| 做什麼 | 執行動作、查資料 | 提供唯讀資料 | 提供寫好的指令範本 |
| 介面上長怎樣 | 看不到，Claude 自己叫 | `@文件名` 自動帶入 | `/指令` 或按鈕 |
| Python | `@mcp.tool()` | `@mcp.resource("uri")` | `@mcp.prompt()` |

口訣：**使用者 → Prompts，應用程式 → Resources，模型 → Tools。**

### 第 3 章自我檢查

1. 沒有 MCP，接 GitHub 最大的麻煩是什麼？
2. 使用者打 `@會議紀錄`，要把內容放進對話。用哪個元件？誰控制？
3. 要依 ID 讀不同文件，URI 怎麼寫？
4. 寫好 server，接 Claude 之前怎麼測？指令是什麼？
5. client 問 server 有哪些工具，送哪個訊息？

---

## 第 4 章　Model Context Protocol: Advanced Topics

**這門課在解決什麼問題**：第 3 章的 server 在本機、單向、只會回答。真的上線時會遇到：server 需要用模型、需要回報進度、需要知道能碰哪些檔案、要部署到遠端給很多人用。

官方課綱：Introduction → Core MCP features（Sampling、Log and progress notifications、Roots，各有 walkthrough）→ Transports and communication（JSON message types、The STDIO transport、The StreamableHTTP transport、StreamableHTTP in depth、State and the StreamableHTTP transport）→ Assessment。

### 4.1 Sampling

- **為什麼需要**：server 想用 Claude 幫忙摘要資料。但如果 server 自己呼叫 Claude，就要自己管金鑰、自己付費。公開的 server 更不可能這樣做。
- **怎麼運作**：server 請**已連線的 client** 代為呼叫模型。
  ```python
  # server 端
  from mcp.server.fastmcp import Context
  from mcp.types import SamplingMessage, TextContent

  @mcp.tool()
  async def summarize(text: str, ctx: Context) -> str:
      result = await ctx.session.create_message(
          messages=[SamplingMessage(role="user", content=TextContent(type="text", text=f"摘要：{text}"))],
          max_tokens=500,
      )
      return result.content.text
  ```
  ```python
  # client 端：提供 sampling_callback，真的去呼叫 Claude
  async def sampling_callback(context, params):
      resp = await anthropic_client.messages.create(...)
      return CreateMessageResult(role="assistant", model="...", content=TextContent(type="text", text=resp.content[0].text))

  ClientSession(read, write, sampling_callback=sampling_callback)
  ```
- **容易搞混**：這裡的「取樣」是「讓模型生成一段文字」，不是統計上的抽樣。

### 4.2 Log and progress notifications

- **為什麼需要**：工具要跑 30 秒，使用者不知道它還活著。
- **怎麼運作**：
  ```python
  @mcp.tool()
  async def index_files(ctx: Context) -> str:
      await ctx.info("開始建立索引")
      for i in range(10):
          await ctx.report_progress(i + 1, 10)
      return "完成"
  ```
  client 端提供 logging callback 和 progress callback 接收。

### 4.3 Roots

- **為什麼需要**：使用者說「把 video.mp4 轉檔」，server 不知道去哪裡找。而且不該讓 server 隨便讀整台電腦。
- **怎麼運作**：client 告訴 server「你可以碰這些資料夾」。
  ```python
  # client 端
  async def list_roots_callback(context):
      return ListRootsResult(roots=[Root(uri=FileUrl("file:///Users/me/Videos"), name="影片")])

  ClientSession(read, write, list_roots_callback=list_roots_callback)

  # server 端
  roots = await ctx.session.list_roots()
  ```
- **容易搞混**：Roots 是 client 提供給 server 的範圍。server 要自己遵守，在讀檔前檢查路徑有沒有在 roots 裡（強制程度：待確認，課程說它是安全邊界，但實作上靠 server 檢查）。

### 4.4 Roots 和 Sampling 對照

| | Roots | Sampling |
|---|---|---|
| 解決什麼 | server 不知道能碰哪些檔案 | server 想用模型，但不想管金鑰和費用 |
| 方向 | server 問 client「我能碰哪些地方？」 | server 請 client「幫我呼叫模型」 |
| client 提供 | `list_roots_callback` | `sampling_callback` |
| 共同點 | 都是 **server 向 client 發請求**，跟一般「client 問 server」反過來 | |

### 4.5 JSON 訊息類型

| 類型 | 會不會等回覆 | 例子 |
|---|---|---|
| 請求-結果（request–result） | 會 | `CallToolRequest` → `CallToolResult`、`ListToolsRequest` → `ListToolsResult` |
| 通知（notification） | 不會，單向 | 進度、日誌、`initialized` |

- 雙方都可以發請求：client 問 server（工具），server 也能問 client（sampling、roots）。

### 4.6 stdio transport

- **怎麼運作**：client 把 server 當**子程序**啟動，透過標準輸入、輸出傳 JSON。不用開 port。
- **限制**：client 和 server 一定在同一台機器。
- **連線握手**：
  ```
  client → server  Initialize Request
  server → client  Initialize Result
  client → server  Initialized Notification
  ```
  握手完成後才能呼叫工具。

### 4.7 StreamableHTTP transport

- **為什麼需要**：server 要部署到遠端、給很多人用。
- **問題**：HTTP 是 client 問、server 答。server 沒辦法主動推訊息（例如 sampling 請求、進度通知）。
- **解法**：開 **SSE（Server-Sent Events）** 連線，讓 server 可以持續往 client 推訊息。
- **兩個設定**：
  ```python
  mcp = FastMCP("my-server", stateless_http=True, json_response=True)
  mcp.run(transport="streamable-http")
  ```
  - `json_response=True`：不要串流，POST 直接回一份 JSON。
  - `stateless_http=True`：不維持 session，方便用負載平衡水平擴充。代價是 server 不能主動發請求給 client，sampling、進度通知這類功能會受限（細節：待確認，課綱「State and the StreamableHTTP transport」那堂講這個取捨）。

### 4.8 stdio 和 StreamableHTTP 對照

| | stdio | StreamableHTTP |
|---|---|---|
| 用在 | 本機開發、桌面應用 | 遠端部署、多使用者 |
| 連線方式 | client 啟動 server 子程序 | HTTP POST＋SSE |
| 要開 port 嗎 | 不用 | 要 |
| 跨機器 | 不行 | 可以 |
| server 主動推訊息 | 直接寫 stdout | 靠 SSE；stateless 模式下受限 |

- **容易搞混**：MCP 沒有採用 WebSocket。

### 第 4 章自我檢查

1. server 要用 Claude 摘要，但不想持有 API 金鑰。用什麼？誰真的呼叫 Claude？
2. server 說找不到 `video.mp4`。少了什麼？
3. 寫出 stdio 連線握手的三個訊息順序。
4. HTTP 上 server 怎麼主動推訊息？不想要串流要設什麼？
5. 進度通知和 CallToolRequest 各屬於哪一種訊息？

---

## 第 5 章　The AI-native SDLC playbook

**這門課在解決什麼問題**：Claude Code 讓寫程式變快了，但審查、核准、交接還是照人的速度跑，整體沒有變快。這門課逐一看 SDLC 的六個階段，每一階段怎麼讓 Claude 參與，同時不降低審查品質。課程頁寫明對象是工程、平台、資安的負責人，特別是受監管的大企業。

完整 14 堂的表格見 `Claude-SDLC-playbook-14堂.md`。這裡只講觀念主軸。

官方課綱（14 堂）：

| 階段 | 堂 |
|---|---|
| Introduction | What changes and where to start |
| Stage 1: Plan | Capture as intent.md |
| Stage 2: Design | Requirements and design |
| Stage 3: Build | Claude Code plan mode as the default starting point／The CLAUDE.md／Skills as institutional knowledge／Parallel sessions and subagents |
| Stage 4: Test | Give Claude a feedback loop／Continuous evals in CI |
| Stage 5: Deploy | AI in the PR review loop／Hooks as approval gates／CI/CD integration and deployment |
| Stage 6: Maintain | Closing the loop on metrics |
| Closing | Closing thoughts and resources |

### 5.1 主軸：每個階段留下一份檔案

```
intent.md → spec.md → plan.md → 程式碼 → 測試／eval → 部署 → 監控指標 → 新的 intent.md
```
- **為什麼**：下一階段（人或 Claude）讀檔案就能接手，不靠開會、不靠記憶。
- 指標超出正常範圍時，診斷結果寫成新的 `intent.md`，回到 Plan。

### 5.2 跟前幾章的連結

| 這門課的堂 | 用到前面哪個觀念 |
|---|---|
| The CLAUDE.md | 1.4：短、每次都讀 |
| Skills as institutional knowledge | 1.5：漸進式載入 |
| Hooks as approval gates | 1.7：hook 是保證 |
| Continuous evals in CI | 2.2：評估。改了 CLAUDE.md、skills、hooks 就重跑 |
| AI in the PR review loop | 1.10：AI 審查不核准、不擋 PR |
| Parallel sessions and subagents | 一個任務一個 worktree |

### 5.3 CLAUDE.md、skill、hook 放哪個

課程頁列的學習目標之一就是判斷一條知識該放 CLAUDE.md、skill 還是 hook。答案見第 6 章 6.1 的表。

### 第 5 章自我檢查

1. Plan 階段留下的檔案是什麼？裡面寫什麼？
2. 為什麼 AI 審查不核准 PR？那它的價值在哪？
3. 什麼時候要重跑 eval？
4. 正式環境的部署，課程建議 Claude 的權限怎麼一步步放？

---

## 第 6 章　容易搞混的觀念總對照

### 6.1 CLAUDE.md、skill、hook

| | CLAUDE.md | skill | hook |
|---|---|---|---|
| 什麼時候載入 | 每個工作階段開始，一定讀 | 平常只看到名稱和描述，用到才讀 | 事件發生時一定執行 |
| 本質 | 文字 | 文字＋腳本 | 程式 |
| 力道 | 脈絡（可能被忽略） | 建議（Claude 判斷要不要用） | 保證（不靠 Claude 判斷） |
| 適合放 | 指令、慣例、常犯的錯 | 一套流程、大量參考資料 | 不能有例外的規則、品質關卡 |
| 例子 | 「用 pnpm，不用 npm」 | 發版流程＋30 頁手冊 | 擋 push 到 main、結束前跑測試 |

口訣：**CLAUDE.md 給脈絡，skill 給建議，hook 做保證。**

### 6.2 workflow 和 agent，以及四種模式

| 問自己 | 答案 | 選 |
|---|---|---|
| 步驟想得出來嗎？ | 想得出來 | 工作流程 |
| | 想不出來 | 代理 |
| 一個提示要做太多事？ | 是 | chaining |
| 輸入有好幾種類型，處理方式不同？ | 是 | routing |
| 好幾份東西各自獨立處理？ | 是 | parallel |
| 要反覆改到夠好？ | 是 | evaluator-optimizer |

### 6.3 MCP 的 Tools、Resources、Prompts

見 3.8。判斷方式只看一件事：**誰決定要用它**。

### 6.4 stdio 和 StreamableHTTP

見 4.8。判斷方式：**client 和 server 在不在同一台機器**。

### 6.5 Roots 和 Sampling

見 4.4。兩個都是 server 向 client 要東西：Roots 要「範圍」，Sampling 要「模型」。

### 6.6 三種評分器

見 2.2。判斷方式：**能用程式檢查的就用程式碼評分器；主觀品質用模型評分器；要最準、量又少才用人工。**

### 6.7 其他常混的一對

| A | B | 差在哪 |
|---|---|---|
| `/compact` | `/clear` | 留摘要 vs 全丟 |
| `/goal` | loop | 看結果決定繼續 vs 照時間重跑 |
| plan mode | `/goal` | 你審步驟 vs 你只定完成條件 |
| auto mode 分類器 | Stop hook | 擋危險 vs 擋品質 |
| 排程任務（routines） | `claude -p` | 雲端定時自己跑 vs 要人或 pipeline 觸發 |
| Code Review | 人工核准 | 留言標嚴重度 vs 決定合不合併 |
| 系統提示 | user 訊息 | 整段對話的角色 vs 這一次的問題 |
| 衡量（eval） | 改進（提示技巧） | 量出好壞 vs 讓它變好 |
| `stop_reason: tool_use` | `end_turn` | 要執行工具 vs 答完了 |
| `"image"` | `"document"` | 圖片 vs PDF |
| 文字編輯器工具 | 網路搜尋工具 | 你執行 vs Anthropic 執行 |
| 請求-結果訊息 | 通知訊息 | 等回覆 vs 單向 |

---

## 待確認清單

1. Claude Code in Action 的 rewind 選單操作方式、權限模式的完整清單。
2. evaluator-optimizer 在 Building with the Claude API 的哪一堂講到（課綱沒有獨立一堂）。
3. 新版模型是否還支援預填（prefill），或建議改用 structured outputs。
4. StreamableHTTP `stateless_http=True` 具體關掉了哪些功能。
5. Roots 的限制是由誰強制（課程描述為安全邊界；實作上要 server 自己檢查路徑）。

## 來源

- 課程總覽：https://anthropic.skilljar.com/
- 各課程頁見第 0 章表格（課綱於 2026-12-07 從課程頁擷取）
- SDLC playbook 課程頁：https://academy.claude.com/courses/ai-native-sdlc-playbook
