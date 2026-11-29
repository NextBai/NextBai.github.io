---
slug: realtime-translator-avatar-live
featured: true
category: systems
status: research-prototype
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
