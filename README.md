# 大阪日語手帖

作者在 2011 年 10 月～2012 年大阪留學時整理的四份筆記，從「像九官鳥一樣跟著複誦」的聽力心得，到動詞變化、文型和當時記下的日常對話。四份原稿的頁首都留著「大阪西長堀」。

四份原始 HTML 保留原貌，修訂本保留日語例句與學習心得，補上繁中釋義、對照索引和勘誤說明。適合反覆翻閱。

## 原稿與工作副本

- [originals/](originals/) 封存當年四份 HTML，保留原檔名、內容及換行格式。下表的「原始筆記」連到這裡。
- [working/](working/) 是可編輯的 HTML 副本。需要對照舊頁面或試改時使用這份。
- [content/](content/) 保存修訂本。網頁和 Android 從這裡建置，編輯 HTML 副本不會自動改變手帖。

在專案根目錄執行 `shasum -a 256 -c originals/SHA256SUMS` 可核對原稿。舊頁面引用的三份 PDF 和圖示未隨原始專案收錄。

## 直接閱讀

在電腦上用瀏覽器打開 `web/index.html`，不必聯網。若只想帶走一個檔案，可以使用本機 `dist/大阪日語手帖.html`。兩者都有相同內容，請選一個固定位置使用，以免瀏覽器把閱讀紀錄分開保存。

| 修訂本 | 篇數 | 原始筆記 | 原稿日期 |
|---|---:|---|---|
| [基礎文法](notes/basics.md) | 155 | [動詞、文型、連接詞和學習心得](originals/lifeForeignLanguagesJPgrammar1.htm) | 2012-03-23 |
| [中級文法](notes/middle.md) | 181 | [中級文型](originals/lifeForeignLanguagesJPgrammar2.htm) | 2012-01-26 |
| [上級文法](notes/advanced.md) | 156 | [上級文型與主題對照表](originals/lifeForeignLanguagesJPgrammar3.htm) | 2012-06-13 |
| [商務敬語](notes/business.md) | 34 | [敬語表與生活對話](originals/lifeForeignLanguagesJPbusiness.htm) | 2012-08-07 |

- **打開即讀**　初次開啟從中級「～とともに」開始。再開時自動回到上次閱讀的篇目和相對位置。按「上一篇」「下一篇」或電腦左右鍵翻頁。長目錄和長文各有上下箭頭，可直接跳到頂端或底部。
- **目錄**　電腦左上角可收起側欄，手機點「目錄」。點冊名換冊。「全部」顯示筆記清單，「bookmark」只顯示已加書籤的筆記。冊名旁的括號依目前清單顯示各冊篇數。按篩選圖示可直接選主題。
- **振假名**　閱讀時點右上角的「漢」即可開關，預設開啟。支援假名搜尋，朗讀使用日文原句。讀音由 SudachiPy 0.7.0、SudachiDict-core 20261015 及 AI 輔助整理。部分人名保留原文，多音字可能有其他讀法。
- **編號**　目錄和內文顯示篇號。輸入「23」「中級 023⁺」或「139-02」可依編號找筆記。下方頁碼表示目前清單內的閱讀位置。中級、上級例句以㋐、㋑、㋒按修訂後的順序編排。
- **重讀**　右上角「⋯」選「連續重讀」，每頁六篇。選單也可調整字級、寫註記、查閱文型對照和勘誤。
- **搜尋**　支援日文、繁中、例句、勘誤、註記及原文編號，例如 `中級 002` 和 `m023plus`。電腦可按 ⌘K 或 Ctrl+K。
- **朗讀**　使用裝置的離線日語語音。需先安裝對應語音，瀏覽器也必須支援本機語音。
- **搬移紀錄**　在「⋯ → 設定與備份」匯出 JSON，再於另一台裝置匯入。確認後會取代該裝置的紀錄。書籤、註記和閱讀位置只存本機，清除瀏覽器或 App 資料前請先備份。

讀音另存於 `content/furigana.json`，例如 `{今日|きょう}は`。依篇號和原文整行配對，修正文句時請同步更新。打包時會比對去掉振假名後的原文，無須安裝斷詞器或辭典。

## 校訂原則

此為私人讀書筆記。原稿有教材例句和私人回憶，請勿直接公開散布。修訂本由 AI 協助校對，含補充寫法、例句與段落重編，仍可能有錯。舊聞、地名、人名與數字不是現況查證。

原中級標示 175 項，實際編到 177，另有 4 篇補記，以 ⁺ 表示。上級 138 個文型之外，第 139 項的表格拆成 18 篇。基礎與敬語按用法重新分篇。原頁以白字對齊的部分改用完整的詞形呈現。勘誤紀錄區分原句、修訂和理由，收錄實質修訂及用法說明，不逐條列出純排版異動。

42 組中上級對照表依原文主題編排。相同文型在不同主題下可能指向不同解說。原表列出但未另寫專篇的「～ようか～まいか」和「～というか～というか」採用行內補充。

### 原稿所列書目

- 中国語表現の仕組み（蕭橘 編著）
- 中級原稿列有[完全マスター2級 日本語能力試験文法問題対策](https://www.3anet.co.jp/np/books/6402/)（舊制 2 級，2011 年 2 月 10 日第 24 刷）
- 改訂版 どんなときどう使う 日本語表現文型500
- 上級原稿列有[新完全マスター文法 日本語能力試験 N1](https://www.3anet.co.jp/np/books/3600/)（2011 年 8 月 25 日第 2 刷）
- ハイスコア文法1級 日本語能力試験で差をつける出題基準外の表現

另參照[東京外國語大學語言模組](https://www.coelang.tufs.ac.jp/mt/ja/gmod/contents/explanation/074.html)及[日本文化廳《敬語の指針》](https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf)等資料。各篇另附核對連結。

## 維護與建置

編輯 `content/` 內的 JSON。保留穩定的 id 以便延續書籤。日文例句的【】標出重點。網站及 Android 共用 `web/`，不用 CDN 或網路 API。

Android 的 Kotlin 外殼直接封裝同一份 `web/`。畫面、搜尋、書籤、振假名和閱讀進度都在網頁端處理。[MainActivity.kt](android/app/src/main/kotlin/dev/jerming/osaka/MainActivity.kt) 負責 WebView、系統返回與檔案選擇。[WebViewBridge.kt](android/app/src/main/kotlin/dev/jerming/osaka/WebViewBridge.kt) 提供本機資源並接收網頁的朗讀和匯出請求。[JapaneseSpeech.kt](android/app/src/main/kotlin/dev/jerming/osaka/JapaneseSpeech.kt) 使用裝置上的日文離線語音。

更新時需保留套件名稱 `dev.jerming.osaka`、簽章和 WebView 的來源 `https://appassets.androidplatform.net`，讓既有閱讀紀錄能沿用。

```sh
python3 scripts/export.py
python3 scripts/pack.py --check
node --check web/app.js
cd android
./gradlew assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../dist/大阪日語手帖.apk
```

Android 專案可直接從 Android Studio 開啟，使用 SDK 36。支援 Android 8.0 以上，請使用近期 Android System WebView。APK 在本機以 Android SDK 測試金鑰簽署，供個人側載，無網路權限。更新時要沿用同一簽章。安裝檔及單檔網頁輸出在 `dist/`，不提交私人簽章。

[初版插畫製作紀錄](scripts/artwork.md)
