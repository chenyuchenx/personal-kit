# 順序 3：Databricks Fundamentals 讀書手冊

> 課程：Databricks Academy「Databricks Fundamentals」，約 1 小時，10 堂。
> 這是**概念課**，沒有實作，影片看完就能去考 **Databricks Fundamentals Accreditation**（另一門，30 分鐘，通過可以拿 badge）。
> 課程有**簡體中文版**：「Databricks Fundamentals - Mandarin Chinese」，聽英文吃力可以改看那版。
> 這份手冊根據 2026-12-08 讀的 7 支影片字幕整理，是用中文重寫的重點，不是逐字翻譯。產品名稱照課程原文。

---

## 課程地圖
| # | 影片 | 一句話重點 |
|---|---|---|
| 1 | Why Data & AI Are Hard Today | 要把資料和 AI 做好，有 4 個難題：**Context、Control、Cost、Choice** |
| 2 | The Big Idea: The Lakehouse | 資料倉儲加資料湖，做成**一套系統**，就是 Lakehouse |
| 3 | Tour of the Databricks Platform Capabilities | 平台由下往上一層一層疊，每層都有產品名 |
| 4 | The Real-World Impact | 導入 AI 分三階段：生產力 → 流程 → 重塑 |
| 5 | Trust: Governance & the AI Foundation | Unity Catalog 管的不只是表，**agent 也要管** |
| 6 | Genie, Your Agentic Coworker | Genie 是接上公司真實資料的 AI 同事 |
| 7 | Demo: Welcome to the Databricks Workspace | 一般員工和資料團隊看到的畫面不一樣 |

---

## 1. 為什麼資料和 AI 這麼難：4 個 C
| C | 意思 | 做不好會怎樣 |
|---|---|---|
| **Context**（脈絡） | AI 有多懂你的公司：客戶、產品、歷史 | AI 只能自己去翻雜亂的文件，答得慢、成本高、又常常不準 |
| **Control**（控管） | 誰能動什麼資料，**AI 本身也算在內** | 需要權限、操作紀錄，以及「先審核再執行」 |
| **Cost**（成本） | AI 每問一次、每跑一個任務都要錢 | 沒設上限，費用會在沒人注意時暴增；要能按團隊看花費、設預算 |
| **Choice**（選擇） | 不被單一廠商綁住，雲、模型、工具都能換 | 被綁住就很難創新 |

課程的論點：多數公司每個 C 各買一套工具，再花力氣把它們接起來；Databricks 想用**一個平台**同時解決 4 個。

## 2. Lakehouse 是什麼
**歷史**
- 2013 年由 UC Berkeley 的研究團隊創立，他們也是 Apache Spark、Delta Lake、MLflow 的原作者，起家於開源。
- 2020 年推出第一個雲端 Lakehouse 平台，隔年提出「data lakehouse」這個名詞。

**三種架構比較**（必考）
| | 資料倉儲（Data Warehouse，1970 年代～） | 資料湖（Data Lake，2010 年代～） | **Lakehouse** |
|---|---|---|---|
| 擅長 | 結構化表格，報表、BI 快又可靠，是「唯一可信來源」 | 什麼資料都能放（結構化、半結構化、非結構化），儲存便宜，適合串流和生成式 AI | 兩邊的優點，而且是**一套**系統 |
| 弱點 | 圖片、聲音、影片、自由文字放不進去；運算和儲存都要付給廠商，很貴；格式封閉，容易被綁住 | 建置複雜；跑 BI 查詢很慢；沒有表和權限的概念；管不好就變成「**資料沼澤**」（data swamp） | — |
| 做法 | — | — | 以資料湖為底，再加上倉儲才有的功能：可靠的表、交易、效能、治理 |

**「兩套都用」為什麼不行**：兩套系統各有一套權限，要維護兩次而且常常對不起來；資料在兩邊之間複製來複製去，浪費又不知道哪份是最新的。最後變成資料孤島，總成本還一直上升。

**Lakehouse 解決了什麼**：開放格式解決被廠商綁住的問題，統一治理解決權限分散的問題。到了生成式 AI 和 agent 的時代，平台再往上加 AI 這一層。

**數字**（課程引用，考試可能出）：
- 2023 年 74% 的全球企業已採用 Lakehouse。
- 約 85% 的 AI 專案停在測試階段，沒進到正式上線。課程說這個落差「主要是資料問題」。
- Databricks 的使命：讓資料和 AI **普及到每個員工**（democratize data and AI）。

## 3. 平台由下往上
| 層 | 產品名 | 做什麼 | 對應哪個 C |
|---|---|---|---|
| 儲存 | 開放格式，放在**你自己的**雲端儲存 | 資料是你的，任何引擎和模型都能直接讀 | Choice |
| 資料 | **Lakeflow** | 資料匯入、ETL、串流，有 100 多種連接器 | — |
| | **Lakehouse**（引擎） | 跑 SQL、報表和 BI 分析 | — |
| | **Lakebase** | 交易型的快速讀寫，給應用程式用 | — |
| 治理 | **Unity Catalog** | 統一管理表、檔案、模型、agent、agent 用的工具：權限、搜尋、資料血緣、品質監控 | Control |
| | **Unity AI Gateway** | 管 AI 花費：按人或團隊設預算、看錢花在哪、執行安全規則 | Cost |
| 脈絡 | **Genie Ontology** | 讓 AI 懂公司的用語，例如「活躍客戶」怎麼定義、大家信任哪份報表 | Context |
| 工作 | **Genie** | 給所有人用的 AI 同事，接上真實資料 | — |
| | **Genie Code** | 用描述的方式建管線和報表（就是練習時建議先不要用的那個 AI 助手） | — |
| | **Agent Bricks** | 給開發者建自訂 agent：任何模型和框架都能用，內建執行環境、記憶、搜尋、評估、監控 | Choice |
| | **Omnigent** | 底層的開放引擎，讓不同工具和模型可以一起運作 | Choice |
| 應用 | **Databricks Apps** | 現成應用，例如 **Lakewatch**（資安，用 agent 找威脅）、**Customer Lake**（行銷）；也有 Marketplace | — |

**為什麼資料層要分 3 個產品**：agent 不像人一次問一題，它會反覆嘗試、同時測好幾個想法、再把結果寫回去。所以 Lakeflow、Lakehouse、Lakebase 都直接對**同一份資料**作業，不複製，資料一直保持同步。

## 4. 實際效益
**三個階段**（必考）
1. **Productivity（生產力）**：給員工 AI 同事和助手，把時間花在做決策，而不是找資料。
2. **Processes（流程）**：把 agent 部署到各部門，自動處理文件和大量的例行作業，降低營運成本。
3. **Reinvention（重塑）**：用只有你們公司有的資料，做出競爭對手抄不走的東西。營收成長來自這一階段，但要前兩階段做到了才走得到。

**各產業的例子**：
- 零售：每家店的訂貨量、個人化優惠。
- **製造：預測設備什麼時候需要保養**。
- 媒體：用描述找內容。
- 醫療：加速研究。
- 金融：即時抓詐騙。
- 能源：事先防止停電。

**案例**：
- 一家金融公司讀過一百多萬份文件，把研究到提出投資建議的時間從約 8 小時縮短到 15 分鐘。
- 一家電信公司給 2 萬名員工用，回答時間縮短 40%。

課程的說法：時代正從「聊天機器人」走向「agent」。agent 會規劃、執行、檢查自己的成果，從頭到尾處理一個流程。

## 5. 信任與治理
- 一般人想到治理，只想到「稽核」和「誰能開哪張表」，但那只是一小部分。
- **Unity Catalog 管所有資產**：表、AI 模型、agent、agent 用的工具、文件和檔案、評估結果。原則是：**agent 能讀某份資料，那個 agent 就要跟資料受同一套治理。**
- 統一管理之後還能做到：
  - 稽核紀錄和權限
  - **搜尋**（找得到既有的東西，不用重做）
  - **開放分享**（分享給其他平台或公司，不會綁住對方）
  - **資料血緣**（這個數字從哪裡來？改了會影響誰？）
  - 品質監控和成本控管
  - **商業語意**（把資料的意思寫下來，讓人和 AI 用同一套定義）
- **Federation（聯邦查詢）**：放在其他平台的資料不用搬過來，也能搜尋、查詢、治理。
- 治理這一層，就是讓 agent 能**安全擴大使用**的關鍵。

## 6. Genie：AI 同事
- 這個平台給所有人用：資料工程師建管線、分析師回答商業問題、資料科學家建模型、治理團隊管安全，非技術人員也用同一套治理過的資料。
- Genie 和一般聊天工具的差別：它**接上公司的真實資料**，去查權威來源再回答，不是憑訓練資料猜。
- 一個好的回答可以存成 **agent**，定時執行，把結果貼到團隊平常用的工具上。

## 7. Workspace 導覽
- **兩種畫面**：
  - 一般員工（財務、營運、行銷）登入後只看到「入口」：公司發布給他們的報表、App，以及一個可以直接用文字提問的地方。沒有 SQL、叢集，也沒有任何設定。
  - 資料團隊看到的是完整工作區：Workspace、Catalog、SQL、Jobs & Pipelines 等，也就是你在順序 1、2 用的那個。

---

## 考 Accreditation 前自問自答
1. 4 個 C 是什麼？各自的意思？
2. 資料倉儲、資料湖、Lakehouse 各有什麼優缺點？「資料沼澤」是什麼？
3. 為什麼「倉儲和資料湖兩套都用」行不通？（權限兩套、資料複製、成本上升）
4. Lakeflow、Lakehouse 引擎、Lakebase 各做什麼？
5. Unity Catalog 管哪些東西？只有表嗎？（不只；也管模型、agent、工具、檔案）
6. Unity AI Gateway 解決哪個 C？（Cost）Genie Ontology 解決哪個 C？（Context）
7. AI 導入的三階段是什麼？營收成長來自哪一階段？（Reinvention）
8. Genie 和一般聊天機器人差在哪？（接上公司的真實、權威資料）
9. Databricks 的使命？（democratize data and AI）

## 建議怎麼上
1. 開 1.25 倍速看 7 支影片，總長約 40 分鐘，對照這份手冊。
2. 看完馬上去考「**Databricks Fundamentals Accreditation**」（在 Academy 搜尋同名課程，30 分鐘）。
3. 考前把上面 9 題能用自己的話講出來就夠了。

---

## 自編練習題（照影片內容自己出的，不是官方考題）
> 順序 3 這門課**本身沒有測驗**（課表 10 堂裡沒有 Test）。要考的是另一門「Databricks Fundamentals Accreditation」，那是拿 badge 的認證考試，題目要你自己作答。下面是我照影片重點出的練習題，答案附英文關鍵字和中文。

| # | 題目 | 答案（英文關鍵字） | 中文與說明 |
|---|---|---|---|
| 1 | 組織要把資料和 AI 做好，必須解決哪 4 件事？ | Context, Control, Cost, Choice | 脈絡、控管、成本、選擇 |
| 2 | 「AI 夠不夠懂你的公司」是哪個 C？ | Context | 脈絡。AI 只能自己翻雜亂文件時，會慢、貴又不準 |
| 3 | 「AI agent 能動哪些資料、操作前要審核」是哪個 C？ | Control | 控管。AI 本身也要受權限管理 |
| 4 | 「不被單一廠商綁住，雲、模型、工具都能換」是哪個 C？ | Choice | 選擇 |
| 5 | 資料倉儲最大的弱點？ | Struggles with unstructured data; expensive; proprietary formats (lock-in) | 處理不了圖片、聲音、文字這類非結構化資料，又貴，格式封閉容易被綁住 |
| 6 | 資料湖沒管好會變成什麼？ | Data swamp | 資料沼澤：一大堆資料，沒人找得到、也沒人信得過 |
| 7 | Lakehouse 的定義？ | Combines the best of data warehouses and data lakes in one open, governed platform | 以資料湖為底，加上倉儲的可靠表格、交易、效能和治理，做成**一套**系統 |
| 8 | 為什麼「倉儲和資料湖並存」不理想？ | Two security models, data copying, silos, rising TCO | 權限要管兩套、資料來回複製、形成孤島、總成本一直上升 |
| 9 | 負責匯入、ETL、串流的產品？ | Lakeflow | — |
| 10 | 給應用程式做交易型快速讀寫的產品？ | Lakebase | — |
| 11 | 統一治理資料、模型、agent 和工具的是？ | Unity Catalog | 不只管表，**agent 和它用的工具也一起管** |
| 12 | 管 AI 花費、按團隊設預算的是？ | Unity AI Gateway | 對應 Cost |
| 13 | 讓 AI 懂公司用語（例如「活躍客戶」的定義）的是？ | Genie Ontology | 對應 Context |
| 14 | 給所有員工用、接上真實資料的 AI 同事？ | Genie | 和一般聊天機器人的差別：它查的是公司權威資料，不是憑訓練資料猜 |
| 15 | 開發者建自訂 agent 的平台？ | Agent Bricks | 任何模型和框架都能用，內建記憶、搜尋、評估、監控 |
| 16 | 開放格式的好處？ | You own your data; any engine can read it; no vendor lock-in | 資料是你的，任何引擎都能讀，對應 Choice |
| 17 | AI 導入的三階段？ | Productivity → Processes → Reinvention | 生產力 → 流程 → 重塑；營收成長來自重塑 |
| 18 | 製造業的典型用法？ | Predictive maintenance | 預測設備什麼時候需要保養 |
| 19 | 不搬資料就能查和治理其他平台的資料，叫什麼？ | Federation | 聯邦查詢 |
| 20 | Databricks 的使命？ | Democratize data and AI | 讓資料和 AI 普及到每個員工 |
| 21 | Databricks 由誰創立？ | UC Berkeley researchers who created Apache Spark, Delta Lake, MLflow | 2013 年 UC Berkeley 的研究團隊 |
