# Databricks：資料擷取（Lakeflow Connect）與宣告式管道（SDP）

> Databricks Academy 學習時整理的讀書筆記（觀念整理，不含測驗答案）。
> 接在 `Databricks-順序2-資料工程手冊.md`、`Databricks-順序3-Fundamentals手冊.md` 之後讀。

## 一、底層三個名詞（先搞懂這個）

由下往上：**Parquet 存資料 → Delta Lake 讓它像資料庫 → Unity Catalog 管權限和治理**。

| 名詞 | 一句話 | 補充 |
|---|---|---|
| **Parquet** | 按「欄」存資料的檔案格式 | 只讀需要的欄位，所以查詢快；同欄資料好壓縮，所以檔案小；會記錄型別。`xxx.snappy.parquet` 的 snappy 是壓縮方式 |
| **Delta Lake** | Parquet 檔＋`_delta_log/` 交易日誌 | 開源。日誌用 JSON 記錄每次新增、修改、刪除 |
| **Unity Catalog（UC）** | 資料的總登記處和門禁 | 管登記、權限（可細到欄或列）、稽核、血緣。命名規則是 `catalog.schema.table` |

「UC 表」指的是登記在 Unity Catalog 裡的表，投影片上沒有「主表」這個說法。

### Delta Lake 讓 UC 表多了五種能力
1. **ACID 交易**：寫入要嘛全部成功，要嘛全部不算，不會讀到寫一半的資料。
2. **DML**：可以用 `INSERT`、`UPDATE`、`DELETE`、`MERGE` 修改資料。純 Parquet 檔要改就得整個重寫。
3. **Time Travel**：用 `VERSION AS OF 5` 或 `TIMESTAMP AS OF '2026-12-01'` 查舊版本，可用於稽核和救援。
4. **Schema 強制與演進**：型別不對就拒絕寫入；需要新欄位時可以安全地加。
5. **批次和串流統一**：同一張表可以同時接收串流資料，也能跑批次報表。

## 二、VARIANT：存 JSON 的欄位型別

| 型別 | 怎麼存 | 優點 | 缺點 |
|---|---|---|---|
| STRING | 整段當文字存 | 最簡單 | 每次查詢都要重新解析，很慢 |
| STRUCT | 先定義結構再存 | 查詢快、型別明確 | 結構一變就要改定義 |
| **VARIANT** | 存成解析好的二進位格式 | 不用定義結構，查詢又快 | 比較新的功能 |

- 查詢時用 `:` 取值，例如 `SELECT data:machine, data:alarm.code FROM machine_logs;`
- 結構固定用 STRUCT，結構常變用 VARIANT，很少查的原始資料用 STRING 也可以。
- Bronze 層常用 VARIANT 存原始的 JSON。

## 三、Kafka 和 Databricks 的關係

兩者不是二選一，常常搭配使用。

| | Kafka | Databricks |
|---|---|---|
| 角色 | 即時搬運資料（輸送帶） | 儲存、處理、分析（加工廠加倉庫） |
| 保存時間 | 通常幾天 | 長期保存 |

常見串法：機台 → Kafka → Databricks（存成 Delta 表）→ 報表、AI 模型。

## 四、資料擷取（Ingest）

把外部資料搬進 Databricks、存成 Delta 表，是整個流程的第一步。擷取進來的資料通常先放在 **Bronze 層**。

### Lakeflow Connect 的匯入方式
1. **手動上傳**：一次性的小量檔案。
2. **標準連接器**：從雲端儲存（S3、ADLS、GCS）或串流（Kafka）讀取。
3. **托管連接器（Managed Connectors）**：Salesforce、SQL Server 這類常見來源。連線、增量同步、排程、重試都由 **Databricks** 管理，不是合作夥伴。Partner Connect 才是合作夥伴（例如 Fivetran）在管。

### 另外三種取得資料的方式
| 方式 | 一句話 | 說明 |
|---|---|---|
| **Zerobus** | 事件資料直接寫進湖倉 | API 方式，約 100 MB/s，延遲小於 5 秒。內建緩衝，不用另外架 Kafka，適合 IoT 和遙測資料 |
| **Lakehouse Federation** | 資料不搬，遠端查詢 | 直接查 SQL Server、Oracle、PostgreSQL，一樣受 UC 權限控管。速度受限於原本的資料庫 |
| **Open Sharing（Delta Sharing）** | 資料分享給外部 | 不用複製檔案，對方不一定要用 Databricks |

### 雲端儲存
| 雲 | 儲存服務 |
|---|---|
| AWS | S3 |
| Azure | **ADLS**（Azure Data Lake Storage，現在主要是 Gen2） |
| Google Cloud | GCS |

ADLS 容量幾乎沒有上限，有真正的資料夾階層，權限可以細到資料夾和檔案，並跟 Entra ID 整合。

### 從檔案匯入的寫法
| 方法 | 特性 | 適合 |
|---|---|---|
| **CTAS + `read_files()`** | 每次整批重讀，不記得上次讀到哪 | **一次性、臨時**的匯入 |
| **串流表**（`CREATE STREAMING TABLE ... FROM STREAM read_files(...)`） | 底層是 Auto Loader，只處理新檔案，會自動演進 schema | 持續增量、大量檔案、近即時 |
| COPY INTO | 只匯入新檔案 | **舊版做法**，Databricks 現在推薦改用串流表 |

> 注意：COPY INTO 已是舊版做法，新的寫法一律用串流表。

### `read_files()` 參數
```sql
SELECT * FROM read_files('/path/to/files',
  format => 'csv',
  sep => ';',
  header => true,
  schema => 'order_id BIGINT, customer_email STRING, order_total DECIMAL(10,2)',
  rescuedDataColumn => '_rescued_data');
```
- `schema` 的寫法跟 SQL 建表一樣，欄位和型別用空格隔開，**不加冒號**。
- 常見的錯誤參數名：`headers`、`enforceSchema`、`rescueColumn` 都不存在。
- **`_rescued_data`**：存放跟目標 schema 對不上的資料，例如型別錯、多出來的欄位、欄名大小寫不一致。這些資料不會被丟掉，之後可以回頭查。
- 檔名、處理時間這類資訊在 **`_metadata`** 欄位，不在 `_rescued_data`。

### 其他考點
- **CTAS 預設建出 Delta 表**。在 Databricks 上所有表預設都是 Delta。
- **`MERGE WITH SCHEMA EVOLUTION INTO`**：來源多了新欄位時，自動加到目標表。一般的 `MERGE INTO` 不會這樣做。
- **Auto Loader 遇到新欄位**：會做 schema 演進。Time travel 跟新欄位無關。

## 五、Spark Declarative Pipelines（SDP，宣告式管道）

### 它是什麼
- **宣告式框架**：你用 SQL 或 Python 說明想要哪些表，執行順序、增量處理和失敗恢復由管道處理。批次和串流都支援。
- **為什麼要從筆記本 ETL 遷移過來**：筆記本 ETL 每次都把資料全部重跑，運算成本高；管道會自動做增量處理。筆記本本身也能用 Auto Loader、做分散式運算、排程，只是要自己管。
- **可靠性**：靠自動擴縮容和失敗恢復，可以從檢查點接續處理。
- **建議的運算資源**：**Serverless**。不用管叢集，會自動擴縮，用多少付多少。

### 串流表 vs 物化檢視
| | 串流表（Streaming Table） | 物化檢視（Materialized View） |
|---|---|---|
| 寫入 | 只新增（append-only），新資料增量追加 | 依上游資料重新計算 |
| 用在 | 擷取和清理（Bronze、Silver） | 彙總和衍生結果（Gold） |
| 語法 | `CREATE OR REFRESH STREAMING TABLE` | `CREATE OR REFRESH MATERIALIZED VIEW` |
| 更新 | 只處理新資料 | 能增量就增量，不行才整個重算 |

會隨時間改變的彙總結果（例如每位客戶的訂單數）要用物化檢視，不能用串流表。`INSERT INTO` 會讓結果重複；一般 VIEW 不存結果，每次查詢都重算。

### 增量處理怎麼做到的
- 用 **Auto Loader 找出新檔案**，再用**檢查點（checkpoint）記錄處理到哪裡**。第二次執行時只處理新進來的資料。
- 水位線（watermark）是串流聚合時處理遲到資料用的，不是用來記錄處理到哪個檔案。

### 必背語法
```sql
-- 增量擷取：一定要加 STREAM，否則每次都整批讀
CREATE OR REFRESH STREAMING TABLE events_bronze AS
SELECT * FROM STREAM read_files('/Volumes/logs/events', format => 'json');

-- 引用管道參數：'${參數名}'，路徑是字串所以外面加單引號
SELECT * FROM STREAM read_files('${input_path}', format => 'json');

-- Gold 彙總
CREATE OR REFRESH MATERIALIZED VIEW customer_order_summary AS
SELECT customer_id, COUNT(order_id) AS order_count
FROM orders_silver GROUP BY customer_id;

-- 串流表聯結靜態表（stream-static join）
CREATE OR REFRESH STREAMING TABLE orders_enriched AS
SELECT o.*, c.customer_name, c.region
FROM STREAM(orders_stream) o
JOIN customers_dim c ON o.customer_id = c.customer_id;
```
- `{input_path}` 是 Python f-string 的寫法；`$$input_path$$` 不是有效語法。
- 做 stream-static join 時，不用把客戶表也改成串流表。客戶資料會被修改，而串流表只能新增。

### CDC 和 `AUTO CDC INTO`
**CDC（Change Data Capture，變更資料擷取）**：只抓來源資料「變了什麼」，不必每次複製整張表。

| 操作 | 例子 |
|---|---|
| INSERT | 新開工單 WO-1003 |
| UPDATE | WO-1001 從「生產中」改成「已完成」 |
| DELETE | WO-0998 被取消 |

- CDC 紀錄除了資料本身，還有**操作類型**和**時間或序號**兩個欄位。
- **`AUTO CDC INTO`**：把新增、更新、刪除依正確順序增量套用到目標表，並自動處理順序錯亂、重複資料和刪除。可以保留歷史版本（**SCD Type 2**）。
- CDC 資料通常從資料庫的交易日誌讀出，例如 SQL Server 內建的 CDC 或 Debezium。托管連接器連 SQL Server 時，底層用的也是 CDC。

### 資料品質和監控
- **預期約束（Expectations）**：每筆資料經過時都會被檢查。
  ```sql
  CONSTRAINT valid_temp EXPECT (temp BETWEEN 0 AND 200) ON VIOLATION DROP ROW
  ```
  | 寫法 | 結果 |
  |---|---|
  | 不加 `ON VIOLATION` | 保留資料，只記錄違規次數 |
  | `ON VIOLATION DROP ROW` | 丟掉這筆資料 |
  | `ON VIOLATION FAIL UPDATE` | 整個管道停下來 |
- **事件日誌（Event log）**：記錄每次執行的開始和結束時間、處理筆數、約束違規、錯誤和警告。存取和權限的紀錄不在這裡，那是 **UC 稽核日誌**。

### 執行模式
- **Triggered**：照排程執行，處理完就停。
- **Continuous**：一直執行，新資料一進來就處理。**從排程改成近即時，只要切換這個設定，程式不用改。**
- **Full refresh**：清掉檢查點和串流表的資料，從頭重新處理，並重建下游。用在轉換邏輯改了，或資料需要整批重建的時候。**來源檔案必須還在**，否則資料救不回來。

### 把觀念串起來：Medallion 架構
| 層 | 用什麼 | 做什麼 |
|---|---|---|
| Bronze | 串流表 | 用 Auto Loader 增量擷取原始檔案 |
| Silver | 串流表 | 清理、品質檢查、跟維度表聯結 |
| Gold | 物化檢視 | 彙總，給報表使用 |

## 六、Academy 的 SCORM 課一直顯示 In progress
影片課看完會自動完成；SCORM 課要等課件把完成狀態回傳給平台。可以依序試試：
1. 捲到最底，把每個分頁和展開區塊都點開。
2. 找最後一頁的「完成」或「Next lesson」按鈕。
3. 如果課裡有小測驗，作答並送出。
4. 用播放器的按鈕離開，不要直接關分頁。
5. 回到 Syllabus 頁面重新整理。

如果還是不行，可能是第三方 cookie 或彈出視窗被擋，可以換瀏覽器試試。有些 SCORM 課也會要求停留一定的時間。
