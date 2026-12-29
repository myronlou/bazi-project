<div align="center">

# 八字性格與運勢 · BaZi Project

**先看四柱命盤，再用生活例子了解自己的做事方式。每段解讀都可以展開查看依據。**

### [開啟網站](https://myronlou.github.io/bazi-project/)

毋須安裝或登入。排盤在你的瀏覽器內完成，出生資料不會上傳。

[English](README.md) · [在電腦上執行](#在電腦上執行) · [試排一個命盤](#試排一個命盤) · [開發與測試](#開發與測試) · [引用與授權](#引用與授權)

</div>

![虛構例子的六欄命盤，天干、地支及藏干按五行標色，下方說明日主丁屬火](docs/chart.png)

排盤後，先看出生時、日、月、年的四柱，右邊並列當前大運與流年。想由日常生活入手，可以按「直接看解讀」，看看自己遇到壓力時可能怎樣做決定、怎樣與人合作。展開「為甚麼這樣解讀？」便能查看命盤依據，以及哪些條件會改變解讀。

## 在電腦上執行

先安裝 [Git](https://git-scm.com/downloads) 和附有 npm 的 [Node.js 24 LTS](https://nodejs.org/en/download)。打開終端機，在同一個視窗依次執行以下指令。

```sh
git clone https://github.com/myronlou/bazi-project.git
cd bazi-project
npm run setup
npm start
```

在瀏覽器打開 **[http://localhost:3000](http://localhost:3000)**。使用期間請保持終端機開啟，完成後按 **Ctrl+C** 停止。

- **首次使用**　`npm run setup` 會按鎖定的版本安裝前後端套件，並建立網頁。首次安裝需要連線，毋須註冊帳戶、設定資料庫或申請 API 金鑰。
- **下次開啟**　進入 `bazi-project` 資料夾，執行 `npm start` 即可同時啟動網站和排盤服務。
- **更新專案後**　再次執行 `npm run setup`，然後重新啟動。若只改了前端，執行 `npm run build` 即可重新建立網頁。

## 試排一個命盤

以下是虛構的測試資料，方便你確認網站運作正常。請按**日／月／年（DD/MM/YYYY）**輸入日期，或按日曆圖示選擇日期。

| 出生日期（公曆） | 出生時間 | 性別 | 出生地時區 |
| --- | --- | --- | --- |
| 16/04/1993 | 12:00 | 男 | 香港時間 · Asia/Hong_Kong |

1. 按「**查看我的解讀**」，「八字命盤」會自動展開。由左至右，時柱、日柱、月柱、年柱應為 **丙午、丁卯、丙辰、癸酉**。右邊兩欄會隨排盤日期改變。
2. 命盤下方會顯示「**你的日主屬火**」。這個例子的日柱是丁卯，天干「丁」屬火，是解讀的起點，地支「卯」則屬木。命盤六欄的天干、地支和藏干各按五行標色，下方的大運表和流年表維持原色。
3. 按「**直接看解讀**」查看長處、機會、值得留意的地方和下一步。也可以比較今年、明年及前後兩步大運。按「修改資料」便能換一個時間或時區再試。

<details>
<summary>查看這個例子的個人解讀</summary>

![個人解讀畫面，由面對壓力的反應說起，再列出長處、機會、留意事項和下一步](docs/reading.png)

</details>

### 時間與私隱

請輸入出生地當時的鐘錶時間。系統會處理夏令時間。若時鐘調慢令同一時段出現兩次，網站會請你選擇第一次或第二次。日柱在當地午夜更換，月柱按節氣交接，流年在**立春**交接時更換。系統未作真太陽時校正。

- **[網上版](https://myronlou.github.io/bazi-project/)**　GitHub Pages 提供網頁檔案，瀏覽器在你的裝置上處理時區及排盤，出生資料不會上傳。
- **本機版**　瀏覽器把出生資料送到自己電腦上的 `POST /api/bazi`，排盤服務在記憶體內處理資料。

兩個版本的「補充近況」選項都只在瀏覽器內使用。公開截圖或回報問題時，請改用虛構資料。

八字屬於傳統命理，解讀只供自我觀察，預測能力未經科學證實。

## 開發與測試

| 在專案根目錄執行 | 用途 |
| --- | --- |
| `npm test` | 執行後端排盤測試及前端解讀與操作測試。 |
| `npm run lint` | 用 ESLint 檢查前端程式碼。 |
| `npm run build` | 重新建立 `frontend/build/` 內的網頁。 |
| `npm run build:pages` | 在 `frontend/build-pages/` 建立可獨立運作的 GitHub Pages 網站。 |
| `npm start` | 在本機同時啟動已建好的網頁及排盤服務。 |

若希望修改前端時即時看到效果，先停止上面的服務。在兩個終端機視窗分別進入專案根目錄，執行 `node backend/server.js` 和 `npm --prefix frontend start`。React 預設使用 3000 連接埠，並將 API 請求轉往 5001。

> [!CAUTION]
> 只在可信任的網絡內使用開發伺服器。`react-scripts` 的建置及開發工具仍有未解決的 npm 安全警告，請勿直接開放到互聯網。一般使用時，從專案根目錄執行 `npm start`，網站與排盤服務只會在本機啟動。

- 網上版與[本機 API](backend/server.js) 共用[排盤程式](backend/calculator.js)，處理時區、節氣、四柱和大運交接。
- [命盤介面](frontend/src/Chart.js) 和[五行規則](frontend/src/fiveElements.js) 負責命盤顯示、標色及歲運選擇。
- [解讀規則](frontend/src/reading/) 根據命盤整理日常例子及進階依據。

<details>
<summary>本機版常見問題</summary>

| 現象 | 處理方法 |
| --- | --- |
| 3000 連接埠已被使用 | macOS 或 Linux 可執行 `PORT=3100 npm start`。在 PowerShell 先執行 `$env:PORT = '3100'`，再執行 `npm start`。打開終端機顯示的網址。 |
| 有畫面卻無法排盤 | 請用 `npm start` 啟動，然後用相同連接埠查看[時區清單](http://localhost:3000/api/timezones)。分開執行前後端時，也要檢查 5001 的服務。 |
| 找不到已建好的網頁或看到舊版 | 在本說明檔所在的資料夾重新執行 `npm run setup`，再啟動網站。 |

</details>

### 發佈到 GitHub Pages

完成安裝後執行 `npm run build:pages`，再把 `frontend/build-pages/` 內的檔案連同 `.nojekyll` 發佈到 [`gh-pages` 分支](https://github.com/myronlou/bazi-project/tree/gh-pages)的根目錄。GitHub Pages 會從該分支更新網站。修改 `main` 後，需重新建置及發佈才會在網上版看到改動。

若要發佈自己的版本，請先把[建置腳本](scripts/build-pages.js)中的 `siteUrl` 改為你的公開 HTTPS 網址，並保留結尾的斜線。建置時會用這個網址產生標準網址、分享預覽及[網站地圖](https://myronlou.github.io/bazi-project/sitemap.xml)。

## 引用與授權

[授權說明](LICENSE) 按內容分為兩部分。如一併發佈整個專案，兩部分的條款都適用。

| 內容 | 使用條款 |
| --- | --- |
| 原創文案、解讀文字、說明文件和示例截圖 | [CC BY 4.0](LICENSES/CC-BY-4.0.txt) 容許轉載、改編和商業使用。分享時請註明作者 **@myronlou**，附上專案及授權連結，保留必要聲明，並說明曾作的修改。 |
| 程式碼、計算邏輯、樣式和測試 | [MIT](LICENSES/MIT.txt) 要求在軟件副本或其重要部分保留版權及授權聲明。 |

**建議署名格式**

> @myronlou 著《[八字性格與運勢 · BaZi Project](https://github.com/myronlou/bazi-project)》，採用 [CC BY 4.0 姓名標示授權](https://creativecommons.org/licenses/by/4.0/)。

如有節錄、翻譯或改寫，請簡述改動。授權只涵蓋作者有權授權的原創內容，不包括一般事實、傳統八字方法或使用者輸入的個人資料。第三方材料及過往版本沿用原有條款。

引用軟件時可參閱 [CITATION.cff](CITATION.cff)。
