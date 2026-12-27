---
slug: chestnote
featured: false
category: research
status: research-prototype
tier: T3
evidence: research-claim
evidenceNote:
  zh: >-
    研究宣稱層級。2026-11-30 逐檔查證：500 張結構分 78.0% [74.2, 81.4]、NORM 92.4%、ABN 63.6%、Gate-Only 76.2% 皆可由 `results/**` 的逐筆 jsonl 重算復現，McNemar 三系統 tied 也重現成功；論文兩套互相矛盾的表格數字（TABLE III 與 TABLE VII）已確認，公開文件只引用一組。但文件與實際部署產物不一致：早期文件寫 threshold 0.0425、pos_weight 4.0、optimizer AdamW，校準檔實值為 0.0557、6.0、sklearn LogisticRegression，發布文件一律以產物實值為準。
  en: >-
    Research-claim tier. File-by-file check on 2026-11-30: the 500-image structural score 78.0% [74.2, 81.4], NORM 92.4%, ABN 63.6% and Gate-Only 76.2% were all recomputed from per-image jsonl, and the McNemar tie between three systems reproduced. The paper's two conflicting tables were reconciled to a single cited set. Documentation drifted from the shipped artefact, though: papers say threshold 0.0425, pos_weight 4.0, AdamW, while the calibration files say 0.0557, 6.0 and sklearn LogisticRegression — published docs now follow the artefact.
year: 2026
title: ChestNote — Chest X-ray Report Generation
highlight:
  value: '78.0%'
  label: { zh: '500 張結構分', en: '500-Image Structural Score' }
  detail: { zh: 'Gate-Only 76.2% · 132 項測試', en: 'Gate-Only 76.2% · 132 tests' }
tagline:
  zh: >-
    兩層式胸部 X 光 ground 報告管線，並把「78% 為何是天花板」寫成文件。
  en: >-
    A two-layer grounded chest X-ray reporting pipeline, documented around why 78% is its ceiling.
problem:
  zh: >-
    對每一張胸部 X 光都跑大型視覺語言模型成本極高，而且正常片也會被強行生成報告；需要一種能短路正常案例、又不掩蓋剩餘失敗來源的設計。
  en: >-
    Running a large vision-language model on every chest radiograph is expensive and produces reports even for normal films; the challenge was to short-circuit normal cases without hiding where the remaining failures come from.
approach:
  zh: >-
    第一層在凍結 Rad-DINO 的 masked-mean 特徵上配一個 769 參數線性探針做正常／異常分流（校準到異常召回 ≥99.5%）；第二層對通過分流的影像以 zero-shot CURE 產生邊界框與報告，並加 CLAHE 前處理。另以 500 張分層樣本、失敗四分類與 McNemar 檢定拆解上限，並用 pooling 消融證明改用 CLS 會造成機率雙峰飽和。
  en: >-
    Layer 1 routes normal versus abnormal with a 769-parameter linear probe on frozen Rad-DINO masked-mean features, calibrated to at least 99.5% abnormal recall; Layer 2 generates boxes and reports zero-shot with CURE plus CLAHE pre-processing. A 500-image stratified sample, a four-way failure taxonomy and McNemar tests decompose the ceiling, and pooling ablations show CLS pooling drives the bimodal saturation.
outcome:
  zh: >-
    完整系統 500 張結構分 78.0%（正常短路命中率 92.4%、異常有框率 63.6%）；只做分流的 Gate-Only 已有 76.2%，也就是第二層淨增益僅 +1.8 pp，代價卻是每張多約 10 秒與 ~9 GB VRAM。公開倉庫 132 項測試通過（核心 19＋推論端 113，CI 雙 job 全綠）並附重現指令；生成層依賴需授權的 google/medgemma-4b-it，因此僅將閘門權重上架 Hugging Face，不開放免費 CPU Space。
  en: >-
    The full system reaches 78.0% structural score on 500 images (92.4% normal short-circuit, 63.6% abnormal-with-box), while Gate-Only already reaches 76.2% — so the second layer buys +1.8 pp at roughly 10 extra seconds and ~9 GB VRAM per image. The public repository passes 132 tests (19 core plus 113 inference-side, both CI jobs green) and ships reproduction commands; because generation depends on the gated google/medgemma-4b-it, only the gate weights are on Hugging Face and no free CPU Space is offered.
role:
  zh: >-
    團隊專題，本人負責推論管線實作、評估重算與公開佈局（權重改由 Hugging Face 分發，倉庫僅留 SHA256 與取得指令）。其他模組屬其他組員的工作，不在本項宣稱範圍。
  en: >-
    Team project; my scope was the inference pipeline, recomputing the evaluation, and the publication layout (weights moved to Hugging Face, repository keeps only SHA256 plus fetch commands). Other modules were built by teammates and are not claimed here.
stack: [PyTorch, Rad-DINO (ViT-B/14), MedGemma-4B-it, CURE, scikit-learn, Flask, pytest, GitHub Actions]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/chestnote
  - label: { zh: 程式碼 v1.0.0, en: Code v1.0.0 }
    url: https://github.com/NextBai/chestnote/releases/tag/v1.0.0
  - label: { zh: 預印本 DOI, en: Preprint DOI }
    url: https://doi.org/10.64898/2026.08.11.26360223
  - label: { zh: 閘門權重, en: Gate weights }
    url: https://huggingface.co/LawrenceBai/chestnote-gate
---

## 補充說明 / Additional notes

這個倉庫最有價值的產出不是 78%，而是**為什麼停在 78%**：67 張閘門漏診裡有 40 張的 `p_abnormal` 小數四位為 0.0，分佈雙峰飽和，降門檻救不回來；同時 CURE 對通過閘門的異常圖仍有 13.1% 吐出 0 個框。兩個上限互相獨立，改善其一不會改善其二。文件把這段寫成正式章節，並註明閘門與閾值是在同池 12K 上擬合與校準，因此分流指標不是嚴格 out-of-sample。

The most valuable output here is not 78% but the account of why it stops there: 40 of the 67 missed abnormal films had `p_abnormal` rounding to 0.0000, so the score distribution is bimodal and saturated and lowering the threshold cannot recover them, while CURE still returns zero boxes for 13.1% of the abnormal images that pass the gate. The two ceilings are independent. The docs also state that the probe and threshold were fitted and calibrated on the same 12K pool, so the routing metrics are not strictly out-of-sample.
