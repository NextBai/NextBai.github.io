# NextBai 個人學術網站設計規格

日期：2026-11-29

## 1. 目標

建立一個同時服務學術申請、研究合作與產學求職的個人網站，讓讀者能快速理解白東衢的研究方向、著作、工程實作、學經歷與聯絡方式。

成功標準：

- 首頁在桌面與手機皆可清楚閱讀，主要內容不需依賴 JavaScript 才能存取。
- 繁體中文與英文可切換，兩語言網址獨立且有利於搜尋引擎索引。
- 7 篇 ORCID 著作與 6 個精選專案有完整且可維護的資料來源。
- 網站可部署至 `NextBai.github.io`，首頁網址為 `https://nextbai.github.io/`。
- 建置、內容驗證與瀏覽器檢查通過後才交付。

## 2. 受眾與使用情境

- 學術審查、研究所與獎學金申請：快速查看研究主線、著作、學經歷與成果。
- 潛在研究合作者：理解研究方法、目前關注問題與相關專案。
- 工程與產學合作對象：查看可部署系統、技術棧、專案狀態與 GitHub 連結。
- 一般讀者：透過人物介紹與精選專案建立完整印象。

## 3. 範圍

### 第一版包含

1. 首頁
2. 研究與論文列表
3. 精選專案列表
4. 學經歷與獲獎
5. 關於與聯絡
6. 中英雙語切換
7. SEO、Open Graph、sitemap、Person JSON-LD
8. GitHub Pages 部署流程

### 第一版不包含

- 不公開 29 頁備審資料 PDF。
- 不放置私人 Email 或未授權的個人資料。
- 不建立會員、留言、搜尋後端、分析追蹤或聯絡表單。
- 不即時呼叫 ORCID 或 GitHub API；網站內容由本地內容集合提供。
- 不收錄全部課程 repository、社團活動明細或早期工作經驗。
- 不宣稱尚未發表的 CVPR 2027 投稿已獲接受。

## 4. 技術架構

- 框架：Astro，輸出純靜態網站。
- 語言：TypeScript 與 Astro 元件。
- 樣式：自訂 CSS 設計系統，不引入 UI component library。
- 內容：Astro Content Collections，集中管理 `publications`、`projects`、`timeline` 與 `site` 資料。
- 路由：根路徑 `/` 重新導向至 `/zh/`；`/zh/` 與 `/en/` 共用元件與內容結構，語言內容分欄位儲存，並提供 alternate links。
- 圖片：使用者提供的個人照片經裁切與壓縮後放入 `public/images`；專案沒有實際截圖時使用語意化卡片或自製架構圖。
- 字型：優先使用本機襯線與無襯線字型堆疊，不依賴外部字型 CDN。
- 部署：GitHub Actions 建置並發布至 GitHub Pages。
- 專案位置：`C:/Users/XiaoBai/Desktop/人設維運/學術維運/NextBai.github.io`。
- GitHub：另建 `NextBai/NextBai.github.io`，不修改現有 `NextBai/NextBai` Profile README。

## 5. 內容模型

### Publication

每篇著作包含：

- `slug`
- 中英文標題
- 作者列表，並標示本人
- 發表年份與日期
- 發表類型：conference paper、preprint、conference submission
- 發表場域
- 中英文短摘要或研究重點
- DOI、PDF、OpenReview、專案連結
- 精選旗標
- 驗證來源與最後更新日期

第一版收錄 ORCID 的 7 篇著作：

1. Knowing When to Trust the Future: Anchored Reliability Estimation for Selective Action Anticipation — CVPR 2027 Conference Submission，明確標示為投稿。
2. 結合 RAD-DINO 特徵蒸餾之胸腔 X 光影像辨識並進行疾病分類預測系統研究 — TANET & ICS 2026。
3. Gate-Before-Generate: A Dual-Layer Architecture for Output-Presence Routing in Chest X-ray Report Generation — preprint。
4. Pushing a Frozen CXR Foundation Model: A LoRA Partial-Fine-Tuning Study on NIH ChestX-ray14 with a Model-Conditional Label-Flip Sensitivity Analysis — preprint。
5. RF-DETR-Large for Nine-Class PCB Surface Defect Detection: An Empirical Evaluation of RF-DETR-Large on DsPCBSD+ with Three-Stage Continuation Training — preprint。
6. 結合大型語言模型與深度學習之智慧眼鏡手語辨識系統 — NCWIA 2025。
7. 基於深度學習模型並結合 LLM 之手語短句辨識系統研發 — ITAOI 2025。

### Project

每個精選專案包含：

- 名稱與一句話定位
- 中英文問題、方法與結果說明
- 技術棧標籤
- 專案狀態：deployed、research prototype、design study、team project
- GitHub 與已驗證的 Demo 連結
- 個人角色與貢獻範圍
- 可選的實際截圖或自製架構圖

第一版精選 6 個專案：

1. SignAR
2. Multi_SignView
3. 2026_AIoT
4. realtime-translator-avatar-live
5. BloomWareApp，明確標示為團隊專題且不主張個人獨占成果
6. neonsynth

### Timeline

收錄：

- 國立臺灣海洋大學資訊工程學系碩士班，2026-09 至今。
- 銘傳大學應用人工智慧學系學士，2022-09 至 2026-06。
- 國科會大專生研究計畫，2025-07-01 至 2026-02-28。
- 2025 全國大專校院智慧創新暨跨域整合創作競賽決賽入選。
- 2025 全國大專院校產學創新實作競賽最佳創新獎。

## 6. 頁面與資訊架構

### 首頁

1. Hero：姓名、一句話定位、研究興趣、主要 CTA、個人照片、學術平台連結。
2. Research focus：電腦視覺、深度學習、機器學習與三個研究主題。
3. Selected publications：5 篇精選著作，並提供完整論文列表入口。
4. Selected projects：6 個專案卡片，可依研究、系統、創意編程篩選。
5. Timeline & awards：教育、研究經驗與精選獲獎。
6. Contact：GitHub、Google Scholar、ORCID、LinkedIn、Hugging Face。

### Publications

- 全部 7 篇著作，依年份與精選程度排序。
- 每篇顯示作者、場域、類型、年份與可用連結。
- 投稿、preprint 與會議論文有明確狀態標籤。

### Projects

- 6 個精選專案。
- 顯示個人貢獻、技術棧、狀態與外部連結。
- 團隊專案與研究構想不得呈現為已完成產品。

### About

- 中英 Biography。
- 教育與研究興趣。
- 技能分群：Machine Learning、Computer Vision、Systems、Tools。
- 公開平台連結。

## 7. 視覺設計

- 風格：學術編輯風，克制、清楚、可長期維護。
- 色彩：
  - 背景：暖紙色 `#F4F1EA`
  - 表面：接近白色 `#FCFAF5`
  - 主文字：深墨綠 `#17201E`
  - 強調色：深青 `#0D6B63`
  - 次強調：赭色 `#C46A3B`
  - 邊界：低對比暖灰
- 字型：
  - 中文標題：Noto Serif TC、Source Han Serif TC、Songti TC、Georgia、serif
  - 中文正文：Noto Sans TC、PingFang TC、Microsoft JhengHei、sans-serif
  - 英文標題：Iowan Old Style、Palatino Linotype、Georgia、serif
  - 英文正文：Inter、Segoe UI、system-ui、sans-serif
- 版面：桌面最大內容寬度約 1200px，手機單欄。
- 元素：細邊框、紙色區塊、清楚的層級、少量深青標籤。
- 動畫：僅使用進場淡入與 hover 狀態；支援 `prefers-reduced-motion`。
- 不使用模板化漸層、過度陰影、假瀏覽器視窗或編造專案截圖。

## 8. 無障礙與響應式

- 使用語意化 HTML、唯一 H1、正確標題層級與 landmark。
- 所有互動具備可見 focus 狀態，鍵盤可完整操作。
- 文字對比符合 WCAG AA。
- 個人照片有描述性 alt text，裝飾圖片使用空 alt。
- 語言切換使用連結而非僅靠 JavaScript。
- 觸控目標至少約 44px。
- 手機導覽具備可操作的選單按鈕與清楚關閉方式。
- 內容在 320px、768px、1280px 與 1440px 寬度皆可閱讀。

## 9. 錯誤處理與資料品質

- 缺少翻譯時回退至英文，並在驗證腳本中回報，不靜默遺漏。
- 缺少圖片時使用文字卡片，不顯示破圖。
- 外部連結缺少 Scheme 時由內容驗證腳本攔截。
- DOI 與 repository 網址保留來源，不猜測未驗證的識別碼。
- 內容集合 schema 拒絕缺少 slug、語言欄位或狀態的項目。
- 精選著作與專案數量有上限，避免首頁失去重點。

## 10. 測試與驗證

### 自動檢查

- `astro check` 通過。
- `astro build` 通過。
- 內容驗證腳本檢查唯一 slug、雙語完整性、必要連結、精選數量與日期格式。
- 內部連結與靜態資源檢查沒有 404。
- HTML 基本語意檢查：lang、title、canonical、H1、alt、語言切換。

### 瀏覽器驗證

使用 ego-browser 在本機預覽：

- `/zh/` 與 `/en/` 內容正確，切換後保留對應頁面語意。
- 桌面與手機版無水平溢出。
- 導覽、語言切換、專案篩選與外部連結可用鍵盤操作。
- 精選著作狀態標示正確。
- 頁面沒有 console error。
- 私人 Email 與備審 PDF 未出現在公開輸出。

## 11. 部署

- Repository：`NextBai/NextBai.github.io`。
- 分支：`main`。
- Pages 來源：GitHub Actions。
- 網址：`https://nextbai.github.io/`。
- 不設定自訂網域，除非使用者後續另行確認。
- 不在本階段 publish、push 或建立 repository，除非使用者明確授權。

## 12. 驗收標準

- 設計與內容符合本規格，且所有公開文字均為繁體中文或英文。
- 7 篇著作與 6 個精選專案皆可從網站存取。
- 雙語路由、手機版、鍵盤操作與對比度檢查通過。
- 建置與內容驗證命令成功。
- 公開預覽中沒有私人 Email、備審 PDF 或未標示的投稿狀態。
- 現有 `NextBai/NextBai` 內容未被修改。
