# 大阪日語手帖 · Osaka Nihongo

**[打開手帖](https://jerming.github.io/OsakaNihongo/)**　·　**[下載 Android APK](https://github.com/Jerming/OsakaNihongo/releases/latest/download/OsakaNihongo.apk)**　·　[文型對照](https://jerming.github.io/OsakaNihongo/#compare)　·　[勘誤紀錄](https://jerming.github.io/OsakaNihongo/#changes)

2011 年 10 月到 2012 年，我在大阪留學。四份筆記的頁首都寫著「大阪西長堀」。從「像九官鳥一樣跟著複誦」的聽力心得，到上課抄下的文型和日常對話，都收進了這本手帖。

讀到不熟的漢字就打開振假名，想多看幾次的文型就加個書籤。下次打開會回到上次讀的位置。

[![大阪日語手帖的目錄和「～とともに」例句。日文漢字上方有振假名，文型以藍色標示。](preview/reader.png)](https://jerming.github.io/OsakaNihongo/#note/m002)

## 從哪裡開始讀

| 筆記 | 篇數 | 翻到一頁 |
| --- | ---: | --- |
| [基礎文法](notes/basics.md) | 155 | [～はず／～べき](https://jerming.github.io/OsakaNihongo/#note/b032) |
| [中級文法](notes/middle.md) | 181 | [～とともに](https://jerming.github.io/OsakaNihongo/#note/m002) |
| [上級文法](notes/advanced.md) | 156 | [～ならでは](https://jerming.github.io/OsakaNihongo/#note/a026) |
| [商務敬語](notes/business.md) | 34 | [尊敬語・謙譲語・丁寧語](https://jerming.github.io/OsakaNihongo/#note/k001) |

共 526 篇，另有 42 組中上級文型對照。搜尋支援日文、假名、繁體中文和篇號。試試輸入「中級 023⁺」，或從右上角的「⋯」選「連續重讀」，一次看六篇。

<a id="android"></a>

## Android 離線閱讀

[下載最新版 APK](https://github.com/Jerming/OsakaNihongo/releases/latest/download/OsakaNihongo.apk)　·　[版本紀錄與 SHA-256](https://github.com/Jerming/OsakaNihongo/releases/latest)

更新時，從「⋯ → 關於這本手帖」點「下載最新版 APK」，下載完成後開啟檔案，選「更新」。同簽章的舊版可以直接覆蓋安裝，保留書籤和註記。若簽章不同，請先匯出進度再移除舊版。

第一次開啟需要網路。下載完成後，開飛航模式也能讀完整本手帖。書籤、註記和閱讀位置存在裝置上，網站和 App 各自保存。換裝置或清除資料前可從「設定與備份」匯出，再到新裝置匯入。朗讀需要裝置已安裝日文離線語音。

[Android 專案](android/) 是 Kotlin 寫的 WebView 外殼。APK 不含 HTML、CSS、JavaScript 檔案或筆記。Kotlin 從 GitHub Pages 讀取 [offline.json](https://jerming.github.io/OsakaNihongo/offline.json)，下載和網站相同的單一 HTML 檔，核對大小與 SHA-256 後才儲存。之後啟動時先打開本機內容，再於背景檢查更新。新版下次開啟時生效，下載中斷仍保留上一份。

使用 Android Studio 開啟 `android/`，或以 Android SDK 36 在終端機建置。支援 Android 8.0 以上。

```sh
cd android
./gradlew assembleDebug
```

## 校訂與書目

[中級 041](https://jerming.github.io/OsakaNihongo/#note/m041) 有一句談地鐵漲價，當年抄成了「家賃」（房租），現在修正為「運賃」（車資）。打開篇末的「勘誤與用法」就能對照原句。

AI 協助整理例句、繁中釋義、勘誤和讀音。部分人名與多音字仍可能有誤。原稿所列書目與印次見[關於這本手帖](https://jerming.github.io/OsakaNihongo/#about)。

原中級標示 175 項，實際編到 177，另有 4 篇補記，以 ⁺ 表示。上級 138 個文型之外，第 139 項的表格拆成 18 篇。基礎與敬語按用法重新分篇。原頁以白字對齊的部分改用完整的詞形呈現。勘誤紀錄區分原句、修訂和理由，收錄實質修訂及用法說明，不逐條列出純排版異動。

42 組中上級對照表依原文主題編排。相同文型在不同主題下可能指向不同解說。原表列出但未另寫專篇的「～ようか～まいか」和「～というか～というか」採用行內補充。

### 原稿所列書目

- 中国語表現の仕組み（蕭橘 編著）
- 中級原稿列有[完全マスター2級 日本語能力試験文法問題対策](https://www.3anet.co.jp/np/books/6402/)（舊制 2 級，2011 年 2 月 10 日第 24 刷）
- 改訂版 どんなときどう使う 日本語表現文型500
- 上級原稿列有[新完全マスター文法 日本語能力試験 N1](https://www.3anet.co.jp/np/books/3600/)（2011 年 8 月 25 日第 2 刷）
- ハイスコア文法1級 日本語能力試験で差をつける出題基準外の表現

另參照[東京外國語大學語言模組](https://www.coelang.tufs.ac.jp/mt/ja/gmod/contents/explanation/074.html)及[日本文化廳《敬語の指針》](https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf)等資料。各篇另附核對連結。

若發現誤植或讀音問題，請在 [Issues](https://github.com/Jerming/OsakaNihongo/issues) 附上卷別、篇號和建議寫法。請勿上傳個人註記或進度備份。

## 原稿與工作副本

- [originals/](originals/) 封存當年四份 HTML，保留原檔名、內容及換行格式。
- [working/](working/) 是可編輯的 HTML 副本。需要對照舊頁面或試改時使用這份。
- [content/](content/) 保存修訂本。網頁和 Android 共用這份內容，編輯 HTML 副本不會自動改變手帖。

在專案根目錄執行 `shasum -a 256 -c originals/SHA256SUMS` 可核對原稿。舊頁面引用的三份 PDF 和圖示未隨原始專案收錄。

## 更新手帖

修改 [content/](content/) 的 JSON，保留原有篇號，讓書籤能繼續使用。例句用【】標出文型。振假名保存在 `content/furigana.json`，如 `{今日|きょう}は`，以篇號和整行原文配對。修改例句時也要更新對應讀音。讀音由 SudachiPy、SudachiDict-core 與 AI 協助整理，建置時不需另裝辭典。

```sh
python3 scripts/export.py
python3 scripts/pack.py --check
node --check web/app.js
```

電腦可直接打開 `dist/大阪日語手帖.html` 離線閱讀。它和 `dist/pages/index.html` 的內容完全相同。GitHub Pages 從 [gh-pages 分支](https://github.com/Jerming/OsakaNihongo/tree/gh-pages) 的根目錄發佈。更新時將 `dist/pages/` 的 `index.html`、`offline.json` 和 `.nojekyll` 一起提交到該分支。只改文法或網頁時，無須重建 APK。

Android 的預設來源是 [GitHub Pages](https://jerming.github.io/OsakaNihongo/)。自行部署時，建置可傳入 `-PpagesUrl=https://example.org/notes/`。覆蓋升級須沿用套件名稱 `dev.jerming.osaka`、簽章和 WebView 的本機來源。預設建置使用本機測試金鑰，供個人側載。

[初版插畫製作紀錄](scripts/artwork.md)
