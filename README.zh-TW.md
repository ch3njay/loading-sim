# loading-sim

[English](README.md) | **繁體中文**

全螢幕的假讀取畫面，進度永遠跑不完。28種場景，從Windows更新、藍色當機畫面，到`npm install`、模型訓練、Terraform部署、CI/CD流水線、郵件同步與磁碟清理。進度跟真的一樣不均勻：突然爬升、隨機停頓、剩餘時間變長、卡在99%一陣子，跑完再接下一段。

純HTML、CSS、JavaScript，不用安裝、不用建置、不連網路。

![場景選單](docs/menu-zh.png)

## 開啟方式

| 方式 | 做法 | 說明 |
|---|---|---|
| 任何瀏覽器 | 開啟`index.html`，點卡片 | 場景開始時進全螢幕；瀏覽器會先跳約3秒的「按Esc結束全螢幕」提示 |
| Edge全螢幕（Windows） | 執行`start.bat`，或`start.bat 場景代號 [速度] [en\|zh]` | 沒有網址列，也不會跳Esc提示。Alt+F4關閉 |

```
start.bat                  開啟場景選單
start.bat winupdate        直接進Windows更新
start.bat npm slow en      npm install，慢速，英文
```

批次檔用獨立的設定檔資料夾`%LOCALAPPDATA%\loading-sim-edge`開一個新視窗，Edge已經開著也能用。想放桌面，對`start.bat`按右鍵建立捷徑，在捷徑的目標後面加場景代號。

macOS或Linux直接開`index.html`，或用Chrome的`--kiosk "file:///路徑/index.html#winupdate"`。

## 語言

支援繁體中文與英文，預設跟瀏覽器語言。可在場景選單切換，或在網址加`lang=zh`、`lang=en`（例如`index.html#bsod&lang=en`、`index.html?lang=zh`）。場景也會一起切換，假的Windows畫面會顯示該語言版本的真實用語。

## 快捷鍵

| 鍵 | 作用 |
|---|---|
| F | 切換全螢幕 |
| Esc | 退出全螢幕；kiosk模式下回場景選單 |
| Q | 回場景選單 |
| N、→ | 下一個場景 |
| P、← | 上一個場景 |
| R | 隨機場景 |
| Space | 暫停或繼續（畫面停住，看起來像當機） |
| B | 老闆鍵：立刻切到指定場景並全螢幕（預設Windows更新，可在選單改） |
| ? | 顯示快捷鍵說明，3秒後自動隱藏 |
| Alt+F4 | 關閉kiosk視窗 |

畫面平常不顯示任何提示；滑鼠2秒不動就隱藏游標。

## 場景

<!-- scenes:start -->
| 類別 | 代號 | 場景 |
|---|---|---|
| 作業系統 | `winupdate` | Windows更新：藍底轉圈，到100%後重新啟動再進下一輪 |
| | `winprep` | Windows準備中：黑底轉圈，接著背景色慢慢變換 |
| | `bios` | BIOS開機自檢：記憶體計數、磁碟偵測、網路開機等不到回應後重開 |
| | `chkdsk` | 磁碟檢查：第1到3階段與檔案記錄筆數，一顆檢查完換下一顆 |
| | `linuxboot` | Linux開機：核心訊息與systemd逐行滾動，偶爾卡在start job |
| | `bsod` | 藍色當機畫面：收集錯誤資訊，重新啟動後自動修復、掃描磁碟，接著又當一次 |
| | `gpo` | 登入套用原則：歡迎、請等候群組原則用戶端、一條一條套用原則，登出後重來 |
| | `sfc` | 系統檔案檢查：系統管理員命令提示字元執行sfc與DISM，DISM卡在62.3% |
| 開發工具 | `npm` | npm install：進度條與deprecated警告，裝完換下一個專案 |
| | `pip` | pip install：彩色下載進度條、速度與eta |
| | `docker` | docker pull：多個layer同時下載與解壓 |
| | `ide` | IDE建置：程式碼、方案總管、輸出窗格與狀態列進度 |
| | `dbmigrate` | 資料庫遷移：建索引、分批回填，顯示筆數與耗時 |
| | `train` | 模型訓練：tmux分割視窗，tqdm進度條與loss下降，右邊4張GPU使用率 |
| | `git` | git clone：Receiving objects、Resolving deltas、LFS與子模組 |
| | `terraform` | Terraform部署：列出計畫、輸入yes，接著一堆Still creating…，換下一個環境 |
| 企業系統與網頁 | `dashboard` | 後台骨架載入：骨架閃爍、頂部細進度條，載完又重新整理 |
| | `erp` | ERP資料載入：「資料載入中，請稍候…」視窗與筆數，查完匯出 |
| | `bi` | BI報表查詢：圖表轉圈、查詢筆數往上跳，逾時自動重試 |
| | `sso` | SSO登入轉址：驗證、轉址、工作階段過期，循環 |
| | `mail` | 郵件同步：資料夾一封一封同步、新信陸續進來，讀取窗格一直在下載 |
| | `cicd` | CI/CD流水線：建置、測試、掃描、部署逐關執行，記錄即時滾動，失敗自動重試 |
| 一般程式 | `filecopy` | 檔案複製：速度曲線、剩餘時間忽長忽短 |
| | `installer` | 安裝精靈：元件一個一個裝，進度條每裝一個就重來 |
| | `antivirus` | 防毒全機掃描：環形進度、路徑快速滾動、威脅0 |
| | `office` | Office式啟動：啟動畫面、下載大檔、計算公式、重新整理資料連線 |
| | `render` | 影片匯出：時間軸播放頭慢慢走、預覽一頁頁換，影格數與剩餘時間跳動 |
| | `cleanmgr` | 磁碟清理：計算可釋放空間卡在Windows Update清理，清完再算系統檔案 |
<!-- scenes:end -->

![部分場景](docs/scenes-zh.png)

## 速度

在場景選單右上角選，或在`start.bat`參數、網址加`speed=`指定（例如`index.html#npm&speed=slow`）。

| 速度 | 一輪大約 |
|---|---|
| 慢（`slow`） | 60到90分鐘 |
| 中（`mid`） | 20到30分鐘（預設） |
| 快（`fast`） | 5分鐘 |

進度不是等速：會突然爬升、隨機停頓、剩餘時間變長、卡在99%一陣子，跑完自動接下一段。分頁被切到背景或螢幕鎖定後回來，進度依實際經過時間接續。

## 不做的事

- 不阻止螢幕鎖定或休眠，螢幕自動鎖定的設定照常生效。
- 不連網路、不載入外部字型或圖片，也不改電腦上的任何東西，只是一個網頁。

## 新增場景

在`js/scenes/`加一個檔案，再到`index.html`加一行`<script>`（載入順序就是選單與N／P切換的順序）：

```js
LS.scene({
  id: 'myscene', cat: 'app',          // cat：os、dev、ent或app
  name: LS.t('中文名稱', 'My scene'),
  title: LS.t('視窗標題', 'Window title'),
  desc: LS.t('卡片上的一句說明', 'One line for the menu card'),
  mount(el, eng) {
    const p = eng.track([600, 900]);  // 600到900秒的假進度
    eng.run(function* () {
      while (!p.done) { el.textContent = `${Math.floor(p.v * 100)}%`; yield 500; }
    });
  },
});
```

畫面上的文字一律寫成`LS.t(中文, 英文)`。CSS類別名稱加上場景代號當前綴：`LS.css()`注入的樣式是全域的，切換場景後仍然有效。

| 檔案 | 內容 |
|---|---|
| `index.html` | 場景選單與播放區 |
| `start.bat` | Edge kiosk捷徑 |
| `css/base.css` | 共用樣式、場景選單、終端機與轉圈樣式 |
| `js/engine.js` | 語言、假進度引擎、種子亂數、記錄畫面、打字效果、假桌面 |
| `js/fakedata.js` | 假資料：檔案路徑、套件名、資料表、主機名 |
| `js/app.js` | 路由、快捷鍵、全螢幕、游標隱藏、自動輪播 |
| `js/scenes/*.js` | 一個場景一個檔案 |

## 類似專案

- [genact](https://github.com/svenstaro/genact)：終端機的假忙碌產生器，另有網頁版，只有終端機輸出。
- [rust-stakeholder](https://github.com/giacomo-b/rust-stakeholder)：有人經過時產生看起來很厲害的終端機輸出。
- [fake-screen](https://github.com/ShizukuIchi/fake-screen)：瀏覽器裡的假更新與當機畫面。
- [Fake-Windows-Update-Screen](https://github.com/Z2r-YT/Fake-Windows-Update-Screen)：單一的假Windows更新畫面。

loading-sim同時有桌面程式畫面（對話框、網頁系統、IDE、郵件、影片剪輯）與終端機，每個場景都以不均勻的節奏一直跑下去，另外有老闆鍵、沒有Esc提示的kiosk捷徑，以及即時縮圖的場景選單。

## 聲明

做好玩的。畫面都是用CSS畫的仿製品，不含商標、產品程式碼或真實資料。Windows、Office、Edge、Outlook、Terraform等產品名稱屬於各自的所有者，本專案與它們沒有關係，也未經它們認可。不要拿來讓別人以為電腦壞了。

## 授權

[MIT](LICENSE)
