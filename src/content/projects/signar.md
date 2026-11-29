---
slug: signar
featured: true
category: systems
status: prototype
tier: T2
evidence: research-claim
evidenceNote:
  zh: 頁面狀態以倉庫實際內容為準。README.md 與 DEPLOYMENT_CHECKLIST.md 記錄 Zeabur 部署流程，但 2026-11-29 以 HTTP GET 查證根路徑與 /health 皆回傳 502，故不宣稱線上可用；辨識準確率與詞彙覆蓋取自倉庫自述，未獨立重跑。
  en: This page follows what the repository actually contains. README.md and DEPLOYMENT_CHECKLIST.md document a Zeabur deployment, but an HTTP GET of the root path and /health both returned 502 on 2026-11-29, so no live service is claimed. Accuracy and vocabulary coverage come from the repository's own text and were not independently re-run.
year: 2025
title: SignAR
tagline:
  zh: 從手語影片到翻譯句子的端到端識別與翻譯管線。
  en: An end-to-end recognition and translation pipeline from sign-language video to sentences.
problem:
  zh: 需要把手語影片轉成可理解的句子與翻譯，兼顧肢體裁剪、時序建模與語言生成。
  en: Convert sign-language video into understandable sentences and translations while handling body cropping, temporal modeling, and language generation.
approach:
  zh: 使用 MediaPipe 裁切、ResNet 與骨架特徵滑動窗口、BiGRU 推論，再交由 LLM 組句與翻譯。
  en: Uses MediaPipe cropping, ResNet with skeletal sliding-window features, BiGRU inference, and an LLM for sentence generation and translation.
outcome:
  zh: 15 詞詞彙的模型、佇列與容器部署檔都在倉庫中；2026-11-29 查證外部部署位址回傳 HTTP 502，因此目前只作為可自行部署的原型，不代表公開可達的服務。
  en: The 15-word model, queue, and container deployment files are in the repository; the external deployment URL returned HTTP 502 when checked on 2026-11-29, so it is presented as a self-hostable prototype rather than a publicly reachable service.
role:
  zh: 負責系統設計、模型訓練、推論管線與部署整合。
  en: Responsible for system design, model training, inference pipeline, and deployment integration.
stack: [Python, MediaPipe, ResNet, BiGRU, LLM]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/SignAR
---
