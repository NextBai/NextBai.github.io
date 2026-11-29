---
slug: multi-signview
featured: false
category: research
status: research-prototype
tier: T3
evidence: research-claim
evidenceNote:
  zh: 研究資產層級。2026-11-29 逐檔查證：main 分支雖然寫了視覺與光流特徵變數，但管線只取音訊與文字的交集，實際執行的是雙模態（bimodal）流程，三模態宣稱不成立；且五個模組以錯誤的相對路徑尋找 features/。修正與合成資料的最低可行測試放在本地分支 fix/trimodal-pipeline，尚未合併也無法在當時的環境執行驗證。
  en: Research-asset tier. File-by-file check on 2026-11-29 — although main declares visual and optical-flow feature variables, the pipeline only intersects audio and text, so what actually runs is a bimodal flow and the tri-modal claim does not hold. The five modules also resolve features/ against the wrong relative path. The fix and a synthetic minimal test live on the local branch fix/trimodal-pipeline, not yet merged and not executed in the environment available at that time.
year: 2025
title: Multi_SignView
tagline:
  zh: 面向 Rokid 眼鏡的多模態手語辨識前置研究。
  en: Multimodal sign-language recognition research for Rokid smart glasses.
problem:
  zh: 智慧眼鏡需要結合多種感測訊號，才能在不確定環境中辨識手語單詞。
  en: Smart glasses need multiple sensing modalities to recognize sign-language words in uncertain environments.
approach:
  zh: 使用 MS-ASL 與 WLASL 篩選 30 個高樣本數單詞，整理光流、骨架、音訊與文字特徵。
  en: Uses MS-ASL and WLASL to select 30 high-sample words and prepare optical-flow, skeletal, audio, and text features.
outcome:
  zh: 已有特徵擷取與融合程式、設計文件與前置資料整理；但 main 分支實際串接的是雙模態管線，且需要的 bai_datasets/ 與 model/text_models 未納入版本控制，外人無法直接重跑。
  en: Feature-extraction and fusion code, design documents, and preprocessed data are present; but main wires only the bimodal pipeline, and the required bai_datasets/ and model/text_models are not version-controlled, so the results cannot be reproduced externally.
role:
  zh: 負責資料篩選、特徵管線設計與研究構想整理。
  en: Responsible for data selection, feature-pipeline design, and research documentation.
stack: [Python, MS-ASL, WLASL, Optical flow, Skeleton features]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/Multi_SignView
---
