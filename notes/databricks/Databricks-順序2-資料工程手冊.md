# 順序 2：Get Started with Databricks for Data Engineering 照做手冊

> 課程：Databricks Academy「Get Started with Databricks for Data Engineering」，約 2 小時，14 堂。
> 這份手冊根據 2026-12-08 讀的 10 支影片字幕整理，內容是我用中文重寫的，不是逐字翻譯。
> **重要**：免費版只有影片。課程的實作環境（Databricks Academy Labs）要另外付費訂閱，所以 notebook 拿不到。下面的 SQL 是照影片示範重寫的，可以在你的 **Free Edition** 照做。資料檔是我做的假資料，格式和影片一樣。

---

## 課程地圖
| # | 影片 | 學什麼 | 手冊 |
|---|---|---|---|
| 1 | Databricks Data Intelligence Platform | 平台是什麼：資料和 AI 放在同一個受治理的地方 | 只看影片 |
| 2 | Demo: Databricks Workspace Walkthrough | 介面導覽（順序 1 學過） | 只看影片 |
| 3 | Demo: Find Your Data and Create a table | 在 Volume 找檔案，用 CTAS 建 Delta 表 | 第 1 步 |
| 4 | Demo: Modify Data with INSERT, UPDATE, and DELETE | 改資料，每次改都會產生新版本 | 第 2 步 |
| 5 | Demo: Explore Version History and Time Travel | `DESCRIBE HISTORY`、查舊版本 | 第 3 步 |
| 6 | Demo: Ingest Data with CTAS and the Upload UI | 用程式建表 vs 用介面上傳 | 第 4 步 |
| 7 | Demo: Load Data Incrementally with COPY INTO | 只載入新檔案，重跑不會重複 | 第 5 步 |
| 8 | Demo: Build a Medallion Architecture Pipeline | Bronze → Silver → Gold、資料血緣 | 第 6 步 |
| 9 | Demo: Automate Your Pipeline with a Lakeflow Job | 用 Job 串兩個 notebook、排程 | 第 7 步 |
| 10 | Demo: Bonus - Spark Declarative Pipelines | 宣告式寫法：只寫要什麼表，順序交給 Databricks | 第 8 步 |
| — | Course Summary、Quiz | 小測驗 | — |

---

## 第 0 步：準備練習環境（Free Edition）

**0-1 建 schema 和 volume**：開一本新 notebook，運算資源選 **Serverless**，第一格切成 SQL：
```sql
CREATE SCHEMA IF NOT EXISTS workspace.de_practice;
CREATE VOLUME IF NOT EXISTS workspace.de_practice.myfiles;
USE workspace.de_practice;
```
- `workspace` 是 Free Edition 預設的 catalog。其他環境要換成指定的 catalog。
- 之後每本 notebook 開頭都先跑 `USE workspace.de_practice;`，後面的表名就不用寫三層。

**0-2 做兩個 CSV 檔**：在電腦上用文字編輯器存成兩個檔案，內容是假資料。

`employees.csv`
```
id,first_name,country,role
1,Maria,Brazil,data engineer
2,Aiden,Ireland,data analyst
3,Kenji,Japan,data scientist
4,Lena,Germany,ml engineer
```
`employees2.csv`
```
id,first_name,country,role
5,Priya,India,data engineer
6,Tom,USA,data analyst
```

**0-3 上傳到 volume**：左側 **Catalog** → `workspace` → `de_practice` → **Volumes** → `myfiles` → 右上角 **Upload to this volume**，兩個檔都傳上去。

---

## 第 1 步：找資料、建表（影片 3）
**觀念**：Databricks 的東西都放在三層裡：catalog → schema → 表、volume、函式、模型。資料工程師的工作，就是把原始檔案整理成全隊都能用的表。

```sql
SHOW VOLUMES;
LIST '/Volumes/workspace/de_practice/myfiles/';
SELECT * FROM read_files('/Volumes/workspace/de_practice/myfiles/employees.csv', format => 'csv', header => true);

CREATE OR REPLACE TABLE employees AS
SELECT * FROM read_files('/Volumes/workspace/de_practice/myfiles/employees.csv', format => 'csv', header => true);

SELECT * FROM employees;
```
- 預期結果：4 筆資料。左側 Catalog 按重新整理，`de_practice` 底下會多出 `employees` 表。
- 這種寫法叫 **CTAS**（CREATE TABLE AS SELECT）。建出來的表預設是 **Delta** 格式，支援交易（ACID）。
- 原本的 CSV 還留在 volume 裡沒被動到，日後可以追溯資料來源（lineage）。

## 第 2 步：改資料（影片 4）
**觀念**：Delta 表可以像一般資料庫一樣新增、修改、刪除。**每做一次改動，就會多一個新版本**，舊資料不會消失。

```sql
INSERT INTO employees (id, first_name, country, role) VALUES
  (7, 'Sofia', 'Spain', 'data engineer'),
  (8, 'Wei', 'Taiwan', 'data analyst');

UPDATE employees SET role = 'senior data engineer' WHERE first_name = 'Maria';

DELETE FROM employees WHERE first_name = 'Aiden';

SELECT * FROM employees;
DESCRIBE HISTORY employees;
```
- `INSERT` 要把欄位名稱列出來，欄位順序對不上時才不會塞錯欄。
- 預期結果：剩 5 筆，Maria 的職稱變成 senior data engineer，Aiden 不見了。
- `DESCRIBE HISTORY` 會列出好幾個版本：建表、寫入、更新、刪除。有時會多出自動的 OPTIMIZE。

## 第 3 步：版本歷史和時光回溯（影片 5）
**觀念**：每張表都有一份交易紀錄，記下每一次操作。你可以查任何一個時間點的資料。

```sql
DESCRIBE HISTORY employees;

SELECT * FROM employees VERSION AS OF 0;          -- 剛建好時的 4 筆
SELECT * FROM employees@v0;                        -- 簡寫，結果一樣

SELECT 'v0' AS ver, count(*) FROM employees VERSION AS OF 0
UNION ALL
SELECT 'now', count(*) FROM employees;            -- 比較筆數
```
- 也可以用時間查：`TIMESTAMP AS OF '2026-12-08 10:00:00'`，時間要換成 HISTORY 裡實際有的。
- 用途：某張表的筆數突然變多或變少時，拿一個確定沒問題的舊版本來比對。

## 第 4 步：用 CTAS 建表 vs 用介面上傳（影片 6）
**觀念**：兩種方法都能建表。CTAS 寫成程式碼，**可以重跑、有紀錄**；介面上傳很快，但**是手動的**。要能重複執行的流程，就用程式碼。

**4-1 CTAS（把格式寫清楚）**
```sql
CREATE OR REPLACE TABLE current_employees_ctas AS
SELECT id, first_name, country, role
FROM read_files(
  '/Volumes/workspace/de_practice/myfiles/employees.csv',
  format => 'csv', header => true, inferSchema => true
);
SELECT * FROM current_employees_ctas;
```
- 只選需要的欄位，可以把 `read_files` 自動多加的 `_rescued_data` 欄去掉，表比較乾淨。

**4-2 用介面上傳**
1. Catalog → `de_practice` → 右上角 **Create** → **Table**。
2. 把 `employees.csv` 拖進去。
3. 表名會提示 `employees` 已經被用過了，改成 `current_employees_ui`。
4. 看一下預覽。需要的話可以在 Advanced attributes 改分隔符號，不改也可以。
5. 按下方的 **Create table**，再到 **Sample Data** 分頁看資料。

## 第 5 步：用 COPY INTO 只載入新檔案（影片 7）
**觀念**：每天都有新檔案進來時，要的是「只載入新檔案，舊的跳過」。COPY INTO 會**記住哪些檔案已經載入過**，所以重跑不會重複載入，可以放心排程，這叫冪等（idempotent）。資料量大的正式環境，建議改用 streaming table，概念一樣。

```sql
CREATE OR REPLACE TABLE employees_copy (
  id INT, first_name STRING, country STRING, role STRING
);

COPY INTO employees_copy
FROM '/Volumes/workspace/de_practice/myfiles/'
FILEFORMAT = CSV
FORMAT_OPTIONS ('header' = 'true', 'inferSchema' = 'true')
COPY_OPTIONS ('mergeSchema' = 'true');

SELECT * FROM employees_copy;      -- 6 筆（兩個檔加起來）
```
- **再跑一次 COPY INTO**：0 筆受影響。`DESCRIBE HISTORY employees_copy` 也還是只有 2 個版本。
- 想看它只吃新檔案的話：做一個 `employees3.csv` 上傳到 volume，再跑一次 COPY INTO，只會多出那一個檔案的資料。

## 第 6 步：Medallion 三層管線（影片 8）
**觀念**：
- **Bronze**：原始資料照原樣放。
- **Silver**：清理、統一格式。
- **Gold**：給報表和儀表板用的彙總。

原始資料一直保留，所以 Silver 的邏輯寫錯了，可以從 Bronze 重跑。分層也方便做「被遺忘權」這類刪除個資的需求。

```sql
-- Bronze：用 COPY INTO 載入原始檔
CREATE OR REPLACE TABLE employees_bronze (id INT, first_name STRING, country STRING, role STRING);
COPY INTO employees_bronze
FROM '/Volumes/workspace/de_practice/myfiles/'
FILEFORMAT = CSV FORMAT_OPTIONS ('header' = 'true', 'inferSchema' = 'true');

-- Silver：職稱轉大寫，加上處理時間
CREATE OR REPLACE TABLE employees_silver AS
SELECT id, first_name, country, upper(role) AS role,
       current_timestamp() AS processed_at, current_date() AS processed_date
FROM employees_bronze;

-- Gold：每種職稱有幾個人
CREATE OR REPLACE TEMP VIEW temp_total_roles AS
SELECT role, count(*) AS total FROM employees_silver GROUP BY role;

CREATE TABLE IF NOT EXISTS total_roles_gold (role STRING, total BIGINT);
INSERT OVERWRITE total_roles_gold SELECT * FROM temp_total_roles;

SELECT * FROM total_roles_gold;
DESCRIBE HISTORY total_roles_gold;
```
- `INSERT OVERWRITE`：每次跑都用最新的彙總結果整張換掉，重跑也不會重複。
- **看資料血緣（lineage）**：Catalog → 點 `total_roles_gold` → **Lineage** 分頁 → **See lineage graph**，會看到 bronze → silver → gold 和用到它們的 notebook。

## 第 7 步：用 Lakeflow Job 自動跑（影片 9）
**觀念**：Job 把好幾個任務串起來，並設定依賴關係。任務 1 成功才會跑任務 2，避免拿到過期或缺漏的資料。

**7-1 準備兩本 notebook**：放在同一個資料夾。
- `task1_setup_bronze`：放第 6 步的 Bronze 那段，開頭加 `USE workspace.de_practice;`。
- `task2_silver_gold`：放第 6 步的 Silver 和 Gold 那段，開頭一樣加 `USE`。

**7-2 建 Job**
1. 左側 **Jobs & Pipelines** → **Create** → **Job**。
2. 名稱改成 `bronze_silver_gold_pipeline`。
3. 第一個任務：
   - Type 選 **Notebook**，Source 選 **Workspace**，Path 選 `task1_setup_bronze`。
   - Compute 選 **Serverless**，任務名稱 `Setup-Bronze`，按 **Create task**。
4. **Add task** 加第二個任務：
   - Notebook 選 `task2_silver_gold`，名稱 `Silver-Gold`。
   - **Depends on** 選 `Setup-Bronze`，Run if 用預設的 **All succeeded**，按 **Create task**。
5. 畫面上會出現從 Setup-Bronze 指向 Silver-Gold 的箭頭，這就是 DAG。
6. **Schedules & Triggers** → **Add trigger**，看一下有哪些選項就好，按取消：
   - 定時（每天或某個時間，也可以寫 cron）
   - 檔案到達
   - 表更新
   - 持續執行
   - 暫停
7. 按 **Run now**，到 **Runs** 分頁看兩個任務依序執行，大約 2–5 分鐘。

**Free Edition 限制**：Job 同時最多 5 個任務，這裡只有 2 個，沒問題。

## 第 8 步（加分題）：宣告式管線 Spark Declarative Pipelines（影片 10）
**觀念**：第 6、7 步是「**命令式**」寫法，一步一步告訴它先做什麼、再做什麼，順序和資料檢查都要自己管。「**宣告式**」寫法只描述每張表要長什麼樣、資料從哪來，執行順序、增量載入和運算資源都交給 Databricks。

1. 新增一個檔案 `sdp_pipeline.sql`（純 SQL 檔，不在 notebook 裡一格一格跑），內容：
```sql
CREATE OR REFRESH STREAMING TABLE current_employees_bronze
AS SELECT * FROM STREAM read_files('/Volumes/workspace/de_practice/myfiles/', format => 'csv', header => true);

CREATE OR REFRESH MATERIALIZED VIEW current_employees_silver (
  CONSTRAINT valid_id EXPECT (id IS NOT NULL) ON VIOLATION DROP ROW
)
AS SELECT CAST(id AS INT) AS id, first_name, country, upper(role) AS role
FROM current_employees_bronze;

CREATE OR REFRESH MATERIALIZED VIEW total_roles_gold_sdp
AS SELECT role, count(*) AS total FROM current_employees_silver GROUP BY role;
```
2. **Jobs & Pipelines** → **Create** → **ETL pipeline**，名字加上你的縮寫。
3. Catalog 選 `workspace`，Schema 選 `de_practice`。
4. 選 **Add existing assets**，指到 `sdp_pipeline.sql`。
5. Compute 確認是 **Serverless**，按 **Start**。
6. 看到流程圖出現三個節點（bronze → silver → gold），從 queued 跑到 completed。點節點可以看資料、欄位，以及資料品質規則擋掉了幾筆。

| | 命令式（第 6、7 步） | 宣告式（第 8 步） |
|---|---|---|
| 寫法 | CREATE、COPY INTO、TEMP VIEW、INSERT OVERWRITE | STREAMING TABLE、MATERIALIZED VIEW |
| 執行順序 | 自己用 Job 和依賴關係排 | Databricks 自己決定 |
| 資料品質 | 自己檢查 | 用 `EXPECT` 寫規則，自動統計 |

---

## 最後：清理（要不要跑你決定）
```sql
DROP SCHEMA IF EXISTS workspace.de_practice CASCADE;
```
這行會把整個 `de_practice` 刪掉，裡面的表、volume 和檔案都會不見。Job 和 pipeline 要在 Jobs & Pipelines 另外刪。

## 自我檢查
1. CTAS 和 Upload UI 差在哪？（程式碼可以重跑；介面快但要手動）
2. COPY INTO 重跑為什麼不會重複載入？（它記得哪些檔案已經載入過）
3. 怎麼查表的舊版本？（`VERSION AS OF n`，或簡寫 `@vn`；`DESCRIBE HISTORY` 看有哪些版本）
4. Bronze、Silver、Gold 各放什麼？（原始資料／清理過的資料／彙總給報表用）
5. Job 的 Depends on 有什麼用？（前一個任務成功才跑下一個）
6. 命令式和宣告式管線差在哪？（自己排步驟／只描述結果，順序交給平台）
7. 預設建出來的表是什麼格式？（Delta，支援 ACID 和時光回溯）
