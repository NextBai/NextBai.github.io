---
slug: signtalk
featured: true
category: systems
status: deployed
tier: T2
evidence: verified
evidenceNote:
  zh: 2026-12-03 在 Hugging Face 測試，人物測試影片完成一個時間窗口的推論，另一份測試影片未產生辨識結果。此測試只驗證推論管線，準確率待獨立評估。
  en: On 2026-12-03, one test clip produced predictions for a single window and a second clip returned no recognition result. This check covered the inference pipeline. Accuracy awaits independent evaluation.
year: 2025
title: SignTalk
highlight:
  value: '15-Class'
  label: { zh: '即時手語辨識 Demo', en: 'Live Sign Recognition Demo' }
  detail: { zh: 'MediaPipe + BiGRU · HF Space 部署', en: 'MediaPipe + BiGRU · Deployed on HF' }
tagline:
  zh: 上傳手語短片，查看 15 類模型的候選詞與信心度。
  en: Upload a short sign-language video to see candidate words and confidence scores from a 15-class model.
problem:
  zh: 需要把手語影片轉成可理解的句子與翻譯，兼顧肢體裁剪、時序建模與語言生成。
  en: Convert sign-language video into understandable sentences and translations while handling body cropping, temporal modeling, and language generation.
approach:
  zh: 公開 Demo 使用 MobileNetV3-Large RGB 特徵、MediaPipe 骨架特徵與 BiGRU，在滑動窗口上輸出前五名候選詞。原 Flask／Messenger 原型另有 LLM 組句與翻譯流程。
  en: The public demo combines MobileNetV3-Large RGB features, MediaPipe landmarks, and a BiGRU to return five candidates per sliding window. The original Flask and Messenger prototype separately implements LLM-assisted sentence generation and translation.
outcome:
  zh: 公開 Demo 已遷移至 Hugging Face，提供候選詞信心度、中文詞彙對照與 JSON 輸出。首次執行需等候模型載入。
  en: The public Hugging Face demo returns candidate scores, Chinese word glosses, and JSON output. The model may take time to load on the first run.
role:
  zh: 負責系統設計、模型訓練、推論管線與部署整合。
  en: Responsible for system design, model training, inference pipeline, and deployment integration.
stack: [Python, MediaPipe, MobileNetV3-Large, BiGRU, Gradio]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/signtalk
  - label: { zh: 公開 Demo, en: Public demo }
    url: https://huggingface.co/spaces/LawrenceBai/signtalk
---
