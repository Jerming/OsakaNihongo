# 大阪日語手帖

2011–2012 年在大阪留學時，古哲明在西長堀寫下的日語筆記。四份原始 HTML 保留原貌，修訂本保留日語例句與學習心得，補上繁中釋義、對照索引和勘誤說明。適合反覆翻閱。

## 直接閱讀

在電腦上用瀏覽器打開 `web/index.html`，不必聯網。若只想帶走一個檔案，可以使用本機 `dist/大阪日語手帖.html`。兩者都有相同內容，請選一個固定位置使用，以免瀏覽器把閱讀紀錄分開保存。

| 修訂本 | 篇數 | 原始筆記 | 原稿日期 |
|---|---:|---|---|
| [基礎文法](notes/basics.md) | 155 | [動詞、文型、連接詞和學習心得](lifeForeignLanguagesJPgrammar1.htm) | 2012-03-23 |
| [中級文法](notes/middle.md) | 181 | [中級文型](lifeForeignLanguagesJPgrammar2.htm) | 2012-01-26 |
| [上級文法](notes/advanced.md) | 156 | [上級文型與主題對照表](lifeForeignLanguagesJPgrammar3.htm) | 2012-06-13 |
| [商務敬語](notes/business.md) | 34 | [敬語表與生活對話](lifeForeignLanguagesJPbusiness.htm) | 2012-08-07 |

- **打開即讀**　初次開啟從中級「～とともに」開始。再開時自動回到上次閱讀的篇目和相對位置。按「上一篇」「下一篇」或電腦左右鍵翻頁。
- **目錄**　電腦左上角可收起側欄，手機點「目錄」。點冊名換冊。「全部」「收藏」「最近」可切換清單。
- **重讀**　右上角「⋯」選「連續重讀」，每頁六篇。選單也可調整字級、隨手翻閱、寫註記、查閱文型對照和勘誤。
- **搜尋**　支援日文、繁中、例句、勘誤、註記及原文編號，例如 `中級 002` 和 `m023plus`。電腦可按 ⌘K 或 Ctrl+K。
- **朗讀**　使用裝置的離線日語語音。需先安裝對應語音，瀏覽器也必須支援本機語音。
- **搬移紀錄**　在「⋯ → 設定與備份」匯出 JSON，再於另一台裝置匯入。確認後會取代該裝置的紀錄。收藏、註記和閱讀位置只存本機，清除瀏覽器或 App 資料前請先備份。

## 校訂原則

此為私人讀書筆記。原稿有教材例句和私人回憶，請勿直接公開散布。修訂本由 AI 協助校對，含補充寫法、例句與段落重編，仍可能有錯。舊聞、地名、人名與數字不是現況查證。

原中級標示 175 項，實際編到 177，另有 4 篇補記，以 ⁺ 表示。上級 138 個文型之外，第 139 項的表格拆成 18 篇。基礎與敬語按用法重新分篇。原頁以白字對齊的部分改用完整的詞形呈現。勘誤紀錄區分原句、修訂和理由，收錄實質修訂及用法說明，不逐條列出純排版異動。

42 組中上級對照表依原文主題編排。相同文型在不同主題下可能指向不同解說。原表列出但未另寫專篇的「～ようか～まいか」和「～というか～というか」採用行內補充。

### 原稿所列書目

- 中国語表現の仕組み（蕭橘 編著）
- 完全マスター2級 日本語能力試験文法問題対策
- 改訂版 どんなときどう使う 日本語表現文型500
- 新完全マスター文法 日本語能力試験 N1
- ハイスコア文法1級 日本語能力試験で差をつける出題基準外の表現

另參照[東京外國語大學語言模組](https://www.coelang.tufs.ac.jp/mt/ja/gmod/contents/explanation/074.html)及[日本文化廳《敬語の指針》](https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf)等資料。各篇另附核對連結。

## 維護與建置

編輯 `content/` 內的 JSON。保留穩定的 id 以便延續書籤。日文例句的【】標出重點。網站及 Android 共用 `web/`，不用 CDN 或網路 API。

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
