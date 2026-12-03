---
slug: realtime-translator-avatar-live
featured: false
category: systems
status: research-prototype
tier: T3
evidence: research-claim
evidenceNote:
  zh: 倉庫公開且含 run.py、requirements.txt 與 templates，但執行需要 Gemini Live API 金鑰；2026-11-29 查證 README 與倉庫均未提供託網 demo 網址，也未在本機啟動服務，因此即時翻譯延遲與口型同步效果屬研究宣稱而非已驗證結果。
  en: The repository is public and ships run.py, requirements.txt, and templates, but running it needs a Gemini Live API key. Checked on 2026-11-29 — neither the README nor the repository offers a hosted demo, and the service was not started locally, so the latency and lip-sync results remain research claims rather than verified outcomes.
year: 2026
title: realtime-translator-avatar-live
tagline:
  zh: 按住說話的即時多語言翻譯與聲音驅動角色。
  en: Push-to-talk real-time translation with audio-driven avatars.
problem:
  zh: 即時翻譯需要兼顧低延遲操作、多語言輸出與自然的虛擬角色回饋。
  en: Real-time translation must balance low-latency interaction, multilingual output, and natural avatar feedback.
approach:
  zh: 以 Flask、Socket.IO 與 AudioWorklet 橋接瀏覽器麥克風與 Gemini Live API，並用音量驅動口型。
  en: Bridges the browser microphone and Gemini Live API with Flask, Socket.IO, and AudioWorklet, using audio volume to drive lip-sync.
outcome:
  zh: 完成可按鍵說話的即時翻譯介面與多語言角色原型。
  en: Completed a push-to-talk translation interface and multilingual avatar prototype.
role:
  zh: 負責前後端即時通訊、音訊處理與角色驅動整合。
  en: Responsible for real-time client/server communication, audio processing, and avatar integration.
stack: [Python, Flask, Socket.IO, AudioWorklet, Gemini Live]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/realtime-translator-avatar-live
---
