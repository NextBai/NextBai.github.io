---
slug: realtime-translator-avatar-live
featured: false
category: systems
status: research-prototype
tier: T3
evidence: research-claim
evidenceNote:
  zh: 2026-12-27 在本機完成三次 WebSocket 連線，逐次核對二進位與 Base64 音訊，並在斷線後確認工作階段已釋放。Werkzeug 在斷線後仍記錄 HTTP 500。測試以本機佇列取代雲端翻譯，未量測翻譯延遲、準確率或口型同步。
  en: On 2026-12-27, three local WebSocket sessions delivered matching binary and Base64 audio and released their resources on disconnect. Werkzeug logged HTTP 500 after disconnect. These tests stopped at the audio queue, so translation latency, accuracy and lip sync remain unmeasured.
year: 2026
title: Avatar Live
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
  - label: { zh: 程式碼典藏 DOI, en: Source code DOI }
    url: https://doi.org/10.5281/zenodo.25675243
---
