# Databricks Free Edition 練習指南

> 寫於 2026-12-07。資料以當天查到的 Databricks 官方文件為準，每段附來源。
> 查不到或不確定的地方標「待確認」。

---

## 0. 先講規矩

- 只用**個人帳號**開 **Databricks Free Edition**。
- 只用公開範例資料，例如內建的 `samples` catalog。
- **絕不**放任何工作或機密資料，連欄位名稱、表名、截圖都不要。
- 練習時**不開 AI 助手**（見第 5 節）。

---

## 1. Free Edition 是什麼、能做什麼

| 項目 | 內容 | 來源 |
|---|---|---|
| 費用 | 免費，官方寫「perpetually free」，每天有用量上限 | [Free Edition FAQ](https://www.databricks.com/learn/free-edition) |
| 要不要信用卡 | 官方比較表寫 Free Edition「No payment required」。沒有找到官方逐字寫「不需要信用卡」的句子，但註冊流程沒有付款步驟 | [Free trial vs Free Edition](https://docs.databricks.com/aws/en/getting-started/free-trial-vs-free-edition) |
| 用什麼註冊 | 個人 email。登入方式只有 email 一次性密碼、Google、Microsoft | [Sign up](https://docs.databricks.com/aws/en/getting-started/free-edition)、[Limitations](https://docs.databricks.com/aws/en/getting-started/free-edition-limitations) |
| 用途限制 | 僅限非商業、個人學習。官方寫 Databricks 保留拿你的資料訓練的權利 → 更不能放工作或機密資料 | [Free trial vs Free Edition](https://docs.databricks.com/aws/en/getting-started/free-trial-vs-free-edition) |
| 取代誰 | 取代 2025 年退役的 Community Edition | [Sign up](https://docs.databricks.com/aws/en/getting-started/free-edition) |
| Unity Catalog | 有。新 workspace 預設啟用 UC，每個帳號 1 個 workspace、1 個 metastore | [Limitations](https://docs.databricks.com/aws/en/getting-started/free-edition-limitations)、[What is UC](https://docs.databricks.com/aws/en/data-governance/unity-catalog/) |
| Pipeline | 有。Lakeflow pipelines 可用，但**每種 pipeline 類型同時只能有 1 條 active** | [Limitations](https://docs.databricks.com/aws/en/getting-started/free-edition-limitations) |

**主要限制**（[來源](https://docs.databricks.com/aws/en/getting-started/free-edition-limitations)）：

- 只有 serverless compute，不能自己開 cluster。
- SQL warehouse 只有 1 個，大小 `2X-Small`。
- Job：整個帳號最多同時 5 個 task。
- 對外網路只開放少數信任網域。
- 不支援 R、Scala、Clean rooms、所有 legacy 功能等。
- 超過每日配額：當天 compute 會被關掉，隔天恢復，資料不會刪。
- 長期不用的帳號可能被刪。沒有 SLA、沒有官方支援。

**名稱更新**（重要，課堂或舊文章可能還用舊名）：

- Delta Live Tables (DLT) → 後來叫 Lakeflow Declarative Pipelines → 現在官方文件標題是 **Spark Declarative Pipelines on Lakeflow**，內文通稱 **Lakeflow pipelines**。（[來源](https://docs.databricks.com/aws/en/ldp/)）
- Databricks Assistant → 現在叫 **Genie Code**。（[來源](https://docs.databricks.com/aws/en/genie-code/)）
- 舊語法 `CREATE OR REFRESH LIVE TABLE` 已 deprecated，改用 `MATERIALIZED VIEW`；`LIVE.` 前綴在新 pipeline 會被忽略。（[來源](https://docs.databricks.com/aws/en/ldp/developer/sql-dev)）

---

## 2. 推薦的免費 Academy 課程

官方說 Academy 的自學課程免費。實際報名頁可能要登入 Academy 帳號（用個人 email）。

| 順序 | 課程 | 長度 | 內容重點 | 網址 |
|---|---|---|---|---|
| 1 | Get Started with Databricks Free Edition | 30 分鐘 | 兩本 notebook：workspace 導覽；UC 物件（catalog、schema、table、volume）、上傳檔案到 Volume、SQL Editor | [連結](https://www.databricks.com/training/catalog/get-started-with-databricks-free-edition-4486) |
| 2 | Get Started with Databricks for Data Engineering | 2 小時 | workspace、Unity Catalog、Delta table、Medallion（Bronze/Silver/Gold）、Lakeflow Jobs、加碼 Declarative Pipelines | [英文版](https://www.databricks.com/training/catalog/get-started-with-databricks-for-data-engineering-2469) |
| 2' | 同上，簡體中文版 | 2 小時 | 內容同上 | [中文版](https://www.databricks.com/training/catalog/get-started-with-databricks-for-data-engineering-mandarin-chinese-7033) |
| 3 | Databricks Fundamentals（舊名 Lakehouse Fundamentals） | 約 1 小時，4 支短片＋小測驗 | 概念課，通過拿 badge | [連結](https://www.databricks.com/resources/learn/training/databricks-fundamentals) |

- 舊的 Lakehouse Fundamentals 網址現在會轉到 Databricks Fundamentals。
- 時間有限的話：先做第 4 節的練習路線，再看課程 1、課程 2。
- 待確認：課程 2 的 lab 是在 Vocareum 環境還是要自己的 Free Edition（中文版頁面寫 Vocareum）。

---

## 3. 核心概念速讀

### Unity Catalog 三層命名

```
catalog.schema.table
例：samples.nyctaxi.trips
```

- **catalog**：最上層，通常一個環境或一個領域一個。
- **schema**（也叫 database）：catalog 底下的資料夾。
- **table / view / volume / function / model**：真正的物件。

來源：[What is Unity Catalog?](https://docs.databricks.com/aws/en/data-governance/unity-catalog/)

### 權限（GRANT）

- 建立物件的人是 owner，可以把權限給別人。
- 要讀一張表，通常要三層都有權限：catalog 的 `USE CATALOG`、schema 的 `USE SCHEMA`、table 的 `SELECT`。
- 可以用 SQL，也可以在 Catalog Explorer 的 **Permissions** 分頁按 **Grant**。

來源：[Create your first table and grant privileges](https://docs.databricks.com/aws/en/getting-started/create-table)、[Pipeline 教學的權限需求](https://docs.databricks.com/aws/en/getting-started/data-pipeline-get-started)

### Volumes

- 管「非表格」檔案的地方：CSV、JSON、圖片、PDF 都行。
- 路徑格式：`/Volumes/<catalog>/<schema>/<volume>/...`
- 分 managed（Databricks 管儲存）和 external（掛既有雲端儲存）。
- 常見用途：原始檔的落地區（landing zone），給 pipeline 的 Bronze 層讀。

來源：[What are Unity Catalog volumes?](https://docs.databricks.com/aws/en/volumes/)

### Medallion 分層

| 層 | 放什麼 | 本練習用什麼建 |
|---|---|---|
| Bronze | 原始資料，幾乎不改 | streaming table |
| Silver | 清理、驗證過的資料 | streaming table + expectation |
| Gold | 給報表用的彙總 | materialized view |

來源：[Medallion architecture](https://docs.databricks.com/aws/en/lakehouse/medallion)

### Pipeline SQL 兩種主要物件

- `CREATE OR REFRESH STREAMING TABLE`：只處理新進來的資料。來源要加 `STREAM` 關鍵字。
- `CREATE OR REFRESH MATERIALIZED VIEW`：每次更新反映來源的最新結果。**不要**加 `STREAM`。
- Pipeline 會先讀完所有定義、畫出相依圖，再決定執行順序。程式碼的先後**不是**執行順序。

來源：[Develop Lakeflow pipelines code with SQL](https://docs.databricks.com/aws/en/ldp/developer/sql-dev)

### Expectations（資料品質規則）

```sql
CONSTRAINT 規則名 EXPECT (布林條件) [ON VIOLATION DROP ROW | FAIL UPDATE]
```

| 寫法 | 違規的資料 |
|---|---|
| 只寫 `EXPECT (...)`（預設 warn） | 照樣寫入，只記錄數量 |
| `... ON VIOLATION DROP ROW` | 丟掉，記錄丟了幾筆 |
| `... ON VIOLATION FAIL UPDATE` | 整次更新失敗、回滾 |

- 條件不能用子查詢、不能呼叫外部服務。
- 同一個 dataset 裡規則名不能重複。
- 結果看：**Jobs & Pipelines** → 點 pipeline 名稱 → 點有 expectation 的 dataset → 右側 **Data quality** 分頁。

來源：[Manage data quality with pipeline expectations](https://docs.databricks.com/aws/en/ldp/expectations)

---

## 4. 30–60 分鐘練習路線

前提：已用個人 email 註冊 Free Edition，並登入自己的 workspace。

> 下面 SQL 用 `workspace` 當 catalog 名稱。Free Edition 的預設 catalog 跟 workspace 同名，**實際名稱以你 Catalog Explorer 裡看到的為準**（待確認：通常就叫 `workspace`）。看到別的名字就整份替換。

### 步驟 1：在 Catalog Explorer 看 `samples`（5 分鐘）

1. 左側欄點 **Catalog**。
2. 展開 `samples`，看有哪些 schema：`nyctaxi`、`tpch`、`tpcds_sf1`、`wanderbricks`、`databricks`。（[來源](https://docs.databricks.com/aws/en/discover/databricks-datasets)）
3. 點 `samples` → `nyctaxi` → `trips`，依序看分頁：**Overview**（欄位）、**Sample Data**、**Details**、**Lineage**。
4. 左側欄點 **SQL Editor**，貼上執行：

```sql
SELECT * FROM samples.nyctaxi.trips LIMIT 10;

SHOW SCHEMAS IN samples;

SHOW TABLES IN samples.tpch;

DESCRIBE TABLE samples.nyctaxi.trips;
```

觀察：`trips` 有哪些欄位、型別是什麼。後面 pipeline 會用到 `tpep_pickup_datetime`、`trip_distance`、`fare_amount`、`pickup_zip`。

### 步驟 2：建自己的 schema 和 table（10 分鐘）

在 SQL Editor 執行（右上角確認連到 serverless SQL warehouse）：

```sql
-- 建 schema
CREATE SCHEMA IF NOT EXISTS workspace.my_practice
COMMENT '個人練習用，只放公開範例資料';

-- 手動建一張小表
CREATE TABLE IF NOT EXISTS workspace.my_practice.department (
  deptcode INT,
  deptname STRING,
  location STRING
);

INSERT INTO workspace.my_practice.department VALUES
  (10, 'FINANCE', 'TAIPEI'),
  (20, 'SOFTWARE', 'HSINCHU');

SELECT * FROM workspace.my_practice.department;

-- 從 samples 複製一份資料成新表（CTAS）
CREATE OR REPLACE TABLE workspace.my_practice.trips_copy AS
SELECT * FROM samples.nyctaxi.trips;

SELECT count(*) FROM workspace.my_practice.trips_copy;

-- 建一個 volume，放非表格檔案用
CREATE VOLUME IF NOT EXISTS workspace.my_practice.raw_files;
```

接著回到 **Catalog**，找到 `workspace` → `my_practice`，確認看得到兩張表和一個 volume。

（可選）點 volume `raw_files` → **Upload to this volume**，上傳一個自己隨手寫的小 CSV。**不要上傳任何工作檔案。**

語法來源：[Create table and grant](https://docs.databricks.com/aws/en/getting-started/create-table)、[Volumes](https://docs.databricks.com/aws/en/volumes/)

### 步驟 3：練一次 GRANT（10 分鐘）

Free Edition 通常只有你一個人，所以 GRANT 給內建群組 `account users` 練語法即可。

```sql
-- 看目前誰有什麼權限
SHOW GRANTS ON TABLE workspace.my_practice.department;

-- 讓所有使用者能「進得去」schema，並讀這張表
GRANT USE SCHEMA ON SCHEMA workspace.my_practice TO `account users`;
GRANT SELECT ON TABLE workspace.my_practice.department TO `account users`;

-- 再看一次
SHOW GRANTS ON TABLE workspace.my_practice.department;

-- 收回
REVOKE SELECT ON TABLE workspace.my_practice.department FROM `account users`;
```

- 再用 UI 做一次：Catalog Explorer → 點 `department` → **Permissions** 分頁 → **Grant**，選群組、勾 `SELECT`。
- 重點：要讀表，catalog、schema、table 三層權限缺一不可。
- 待確認：Free Edition 裡 `account users` 群組名稱與可授權對象。若 GRANT 報錯，改用 UI 的 Grant 對話框看能選哪些群組。

### 步驟 4：建 Bronze → Silver → Gold pipeline，加 expectation（15 分鐘）

1. 左側欄 **+ New** → **ETL Pipeline**。會開啟 Lakeflow Pipelines Editor。
2. 點名稱改成 `trips_medallion`。
3. 名稱右邊點 catalog 和 schema，選 `workspace` 和 `my_practice`。pipeline 建的表都會放這裡。
4. 預設的 transformation 檔語言選 **SQL**。若有範例程式碼，全部刪掉，貼上：

```sql
-- Bronze：原樣讀進來，加上讀取時間
CREATE OR REFRESH STREAMING TABLE trips_bronze
COMMENT 'Bronze：samples.nyctaxi.trips 原始資料'
AS SELECT
  *,
  current_timestamp() AS ingested_at
FROM STREAM samples.nyctaxi.trips;

-- Silver：清理 + 資料品質規則
CREATE OR REFRESH STREAMING TABLE trips_silver (
  CONSTRAINT valid_fare     EXPECT (fare_amount > 0) ON VIOLATION DROP ROW,
  CONSTRAINT valid_distance EXPECT (trip_distance > 0)
)
COMMENT 'Silver：車資必須大於 0（不符就丟掉）；距離大於 0（只警告）'
AS SELECT
  tpep_pickup_datetime,
  tpep_dropoff_datetime,
  trip_distance,
  fare_amount,
  pickup_zip,
  dropoff_zip
FROM STREAM trips_bronze;

-- Gold：每天的趟數與平均車資
CREATE OR REFRESH MATERIALIZED VIEW trips_gold_daily
COMMENT 'Gold：每日彙總'
AS SELECT
  date(tpep_pickup_datetime) AS trip_date,
  count(*)                   AS trip_count,
  round(avg(fare_amount), 2) AS avg_fare,
  round(sum(trip_distance), 1) AS total_distance
FROM trips_silver
GROUP BY date(tpep_pickup_datetime);
```

說明：

- `trips_bronze`、`trips_silver` 沒寫 catalog 和 schema，會用第 3 步設定的預設值。
- `valid_fare` 用 DROP ROW，`valid_distance` 只寫 EXPECT（warn），兩種行為一次看到。
- Gold 用 materialized view，所以讀 `trips_silver` 時**不加** `STREAM`。

語法對照官方範例：[sql-dev](https://docs.databricks.com/aws/en/ldp/developer/sql-dev)（`STREAM samples.nyctaxi.trips` 為官方範例原句）、[expectations](https://docs.databricks.com/aws/en/ldp/expectations)

### 步驟 5：跑起來，看圖和資料品質（10 分鐘）

1. 在 editor 點 **Run pipeline**（只有一個檔時，**Run file** 效果一樣）。（[來源](https://docs.databricks.com/aws/en/getting-started/data-pipeline-get-started)）
2. 等跑完，看 pipeline 圖：應該是 `trips_bronze → trips_silver → trips_gold_daily` 三個節點，每個節點顯示寫入筆數。
3. 點 `trips_silver` 節點 → 右側 **Data quality** 分頁，看：
   - `valid_fare`：丟了幾筆（dropped）。
   - `valid_distance`：有幾筆違規但仍寫入（warn）。
4. 也可以從左側欄 **Jobs & Pipelines** → 點 `trips_medallion` → 點 dataset → **Data quality**。（[來源](https://docs.databricks.com/aws/en/ldp/expectations)）
5. 回 SQL Editor 驗證：

```sql
SELECT count(*) FROM workspace.my_practice.trips_bronze;
SELECT count(*) FROM workspace.my_practice.trips_silver;   -- 應該比 bronze 少（被 DROP 的）
SELECT * FROM workspace.my_practice.trips_gold_daily ORDER BY trip_date LIMIT 20;

-- 確認 warn 規則真的沒擋資料：這裡可能大於 0
SELECT count(*) FROM workspace.my_practice.trips_silver WHERE trip_distance <= 0;
```

6. 再按一次 **Run pipeline**：streaming table 只處理新資料，來源沒變所以幾乎沒新增；materialized view 會重新計算。這就是兩者的差別。
7. 到 Catalog Explorer → `trips_gold_daily` → **Lineage** 分頁，看資料從 `samples.nyctaxi.trips` 一路流過來。

### 收尾（2 分鐘）

- Free Edition 每種 pipeline 同時只能有 1 條 active。練完不用刪，但要建第二條時可能要先停掉或刪掉這條。
- 想全部清掉：

```sql
-- 先在 Jobs & Pipelines 刪掉 trips_medallion pipeline，再刪 schema
DROP SCHEMA IF EXISTS workspace.my_practice CASCADE;
```

---

## 5. 練習時不用 AI 助手

- 練習時手動操作，才真的學得會。
- Databricks 的 AI 助手現在叫 **Genie Code**（以前叫 Databricks Assistant）。它會出現在 notebook、SQL Editor、Lakeflow Pipelines Editor 裡，也能自動寫 code、建 pipeline。（[來源](https://docs.databricks.com/aws/en/genie-code/)）
- 做法：
  - 不點 Genie Code 的面板或圖示。
  - 程式碼自己打，或從本文件貼上後逐行讀懂再跑。
  - 報錯時先讀錯誤訊息、查官方文件，不叫 AI 修。
- 待確認：個人能不能在設定裡把 Genie Code 的自動補全關掉。官方文件提到有設定頁，但沒查到個人關閉開關的確切位置。

---

## 6. 名詞對照表

| 名詞 | 白話解釋 |
|---|---|
| Workspace | 你登入後的工作環境，放 notebook、查詢、pipeline 的地方。 |
| Metastore | Unity Catalog 最上層的目錄總表，一個區域通常一個。 |
| Catalog | 資料的最上層分類，像一整棟書櫃。 |
| Schema | catalog 底下的一層，像書櫃的一格。也叫 database。 |
| Table | 實際存資料的表，底層是 Delta 格式。 |
| View | 存起來的查詢，本身不存資料，查的時候才算。 |
| Materialized view | 把查詢結果存起來的 view，pipeline 更新時重算。 |
| Streaming table | 只處理「新進來」資料的表，適合一直有資料進來的來源。 |
| Volume | 放檔案（CSV、圖片、PDF）的地方，也受 UC 權限管。 |
| Unity Catalog (UC) | 管「誰能看什麼資料」的統一權限與目錄系統。 |
| GRANT / REVOKE | 給權限 / 收回權限的 SQL 指令。 |
| Owner | 物件的擁有者，預設是建立它的人。 |
| Cluster | 自己設定大小的運算機器群，要等開機。Free Edition 不能用。 |
| Serverless | Databricks 幫你管機器，按下去就跑，不用設定。 |
| SQL warehouse | 專門跑 SQL 的運算資源，SQL Editor 和 dashboard 用它。 |
| Notebook | 一格一格寫程式並執行的文件，支援 Python、SQL。 |
| SQL Editor | 專門寫 SQL 查詢的畫面。 |
| Catalog Explorer | 用點的瀏覽 catalog、schema、table、權限、lineage 的畫面。 |
| Job | 排程或觸發執行的工作，可串多個 task。現在叫 Lakeflow Jobs。 |
| Pipeline | 宣告式的資料處理流程，自動處理相依順序。現在叫 Lakeflow pipelines。 |
| Expectation | pipeline 裡的資料品質規則，違規可警告、丟棄或讓更新失敗。 |
| Medallion | Bronze（原始）→ Silver（清理）→ Gold（彙總）的分層做法。 |
| Lineage | 資料血緣：這張表的資料從哪來、被誰用。 |
| Delta Lake | Databricks 表的底層格式，支援交易、版本、time travel。 |
| Auto Loader | 自動偵測新檔案並載入的功能。SQL 裡用 `read_files` 加 `STREAM`。 |
| Genie Code | Databricks 內建 AI 助手，舊名 Databricks Assistant。 |
| Genie（Genie Agents / Genie One） | 讓人用自然語言問資料的 AI 介面。 |

---

## 7. 待確認事項彙整

| 項目 | 狀況 |
|---|---|
| Free Edition 註冊是否完全不需信用卡 | 官方比較表寫「No payment required」，但沒找到逐字「no credit card」的官方句子。實際註冊時留意，若要求填卡就停下 |
| Free Edition 預設 catalog 名稱 | 推測為 `workspace`，以 Catalog Explorer 實際看到的為準 |
| Free Edition 能否 GRANT 給 `account users` | 語法正確，但 Free Edition 是否有此群組可授權未實測 |
| 個人能否關閉 Genie Code | 未查到確切設定位置 |
| `samples.nyctaxi.trips` 欄位名稱 | 官方頁沒列欄位。pipeline 用的 `tpep_pickup_datetime`、`trip_distance`、`fare_amount` 等請先用步驟 1 的 `DESCRIBE TABLE` 對照，不一致就改 SQL |
| Academy 課程 2 的 lab 環境 | 中文版頁面寫 Vocareum；是否需自備 Free Edition 未確認 |

---

## 來源清單

- Free Edition 註冊：https://docs.databricks.com/aws/en/getting-started/free-edition
- Free Edition 限制：https://docs.databricks.com/aws/en/getting-started/free-edition-limitations
- Free trial vs Free Edition：https://docs.databricks.com/aws/en/getting-started/free-trial-vs-free-edition
- Free Edition 介紹與 FAQ：https://www.databricks.com/learn/free-edition
- Unity Catalog：https://docs.databricks.com/aws/en/data-governance/unity-catalog/
- 建表與 GRANT 教學：https://docs.databricks.com/aws/en/getting-started/create-table
- Volumes：https://docs.databricks.com/aws/en/volumes/
- `samples` 範例資料：https://docs.databricks.com/aws/en/discover/databricks-datasets
- Lakeflow pipelines 總覽：https://docs.databricks.com/aws/en/ldp/
- Pipeline SQL 寫法：https://docs.databricks.com/aws/en/ldp/developer/sql-dev
- Expectations：https://docs.databricks.com/aws/en/ldp/expectations
- Pipeline 入門教學（Run pipeline 按鈕）：https://docs.databricks.com/aws/en/getting-started/data-pipeline-get-started
- Medallion：https://docs.databricks.com/aws/en/lakehouse/medallion
- Genie Code：https://docs.databricks.com/aws/en/genie-code/
- Academy 課程：
  - https://www.databricks.com/training/catalog/get-started-with-databricks-free-edition-4486
  - https://www.databricks.com/training/catalog/get-started-with-databricks-for-data-engineering-2469
  - https://www.databricks.com/training/catalog/get-started-with-databricks-for-data-engineering-mandarin-chinese-7033
  - https://www.databricks.com/resources/learn/training/databricks-fundamentals
