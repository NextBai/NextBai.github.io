---
slug: signar
featured: true
category: systems
status: deployed
year: 2025
title: SignAR
tagline:
  zh: 從手語影片到翻譯句子的端到端服務。
  en: An end-to-end service from sign-language video to translated sentences.
problem:
  zh: 需要把手語影片轉成可理解的句子與翻譯，兼顧肢體裁剪、時序建模與語言生成。
  en: Convert sign-language video into understandable sentences and translations while handling body cropping, temporal modeling, and language generation.
approach:
  zh: 使用 MediaPipe 裁切、ResNet 與骨架特徵滑動窗口、BiGRU 推論，再交由 LLM 組句與翻譯。
  en: Uses MediaPipe cropping, ResNet with skeletal sliding-window features, BiGRU inference, and an LLM for sentence generation and translation.
outcome:
  zh: 支援 15 個詞彙，並已部署上線。
  en: Supports a 15-word vocabulary and has been deployed.
role:
  zh: 負責系統設計、模型訓練、推論管線與部署整合。
  en: Responsible for system design, model training, inference pipeline, and deployment integration.
stack: [Python, MediaPipe, ResNet, BiGRU, LLM]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/SignAR
---
