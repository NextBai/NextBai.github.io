---
slug: chesttag
featured: false
category: research
status: research-prototype
tier: T3
evidence: research-claim
evidenceNote:
  zh: >-
    研究宣稱層級，但頭號數字已獨立重跑驗證。2026-12-01 複核：macro AUROC 完整精度 0.8461682051163447（倉內文件一律引用四位小數 0.8462）來自 `eval_reproduce.json` 的 `reproduced_mean_auc`，與同 run 訓練記錄 `lora_ab_B_attnpool_g37.json` 的 `test_mean_auc` 逐位相同；這兩份 JSON 含逐筆影像陣列與檔名，因此**不隨倉發布**，欄位值改由 `docs/results.md` 2 原文引述，查證屬「作者產物引述」而非公倉可重跑；三份 `best.pt` 副本 SHA256 相同。發布樹本機實跑：核心 9 項＋推論端 33 項＝42 項通過（其中橋接 2 項需 torch＋真實 checkpoint，公開發布環境由 conftest 跳過，故 33 不含它們）。未驗證項：「超越 Rad-DINO 官方 linear probe 0.8354／逼近 Ark+ SOTA 0.8443」屬作者筆記引用，本輪未回查原始來源。
  en: >-
    Research-claim tier, with the headline number independently re-run. Re-checked 2026-12-01: macro AUROC 0.8461682051163447 (quoted as 0.8462 throughout the repository) is the `reproduced_mean_auc` field of `eval_reproduce.json` and matches `test_mean_auc` in that run's training record `lora_ab_B_attnpool_g37.json` digit for digit; both JSONs carry per-image arrays and filenames, so they are **not shipped**, and their fields are quoted verbatim in `docs/results.md` §2 — an author-artefact citation rather than something a reader can re-run from the public tree. The three `best.pt` copies share one SHA256. On the published tree 9 core plus 33 inference tests pass locally; the two bridge tests need torch and a real checkpoint, so conftest skips them and the 33 figure excludes them. Not verified: the external comparisons (Rad-DINO official linear probe 0.8354, Ark+ 0.8443) are author-note citations that were not re-checked against primary sources this pass.
year: 2026
title: ChestTag — Chest X-ray 14-Label Classification
highlight:
  value: '0.8462'
  label: { zh: '官方測試集 Macro AUROC', en: 'Official Test Macro AUROC' }
  detail: { zh: 'n = 25,596 · Rad-DINO LoRA', en: 'n = 25,596 · Rad-DINO LoRA' }
tagline:
  zh: >-
    凍結 Rad-DINO 骨幹加 rank-16 LoRA，做 NIH ChestX-ray14 的 14 類多標籤分類。
  en: >-
    Rank-16 LoRA on a frozen Rad-DINO backbone for 14-pathology multilabel classification on NIH ChestX-ray14.
problem:
  zh: >-
    胸部 X 光的罕見病理樣本極少，全量微調既昂貴又容易過擬合；需要在不重訓 86M 視覺骨幹的前提下提升 14 類標籤的整體判斷力。
  en: >-
    Rare pathologies in chest radiographs have very few samples, and full fine-tuning of an 86M-parameter vision backbone is both costly and prone to overfitting, so the task was to raise 14-label discrimination without retraining the backbone.
approach:
  zh: >-
    以 microsoft/rad-dino（ViT-B/14、518 輸入）為凍結骨幹，在所有 linear 層插入 rank-16／alpha-16 LoRA，改用 attention pooling 聚合 patch token，配合離線 518×518 快取、資料增強與 cosine 排程，5 個 epoch 完成；另以標籤雜訊與 teacher 校正實驗解釋各類差距。
  en: >-
    Freezes microsoft/rad-dino (ViT-B/14, 518 input), inserts rank-16/alpha-16 LoRA into every linear layer, aggregates patch tokens with attention pooling, and trains 5 epochs with an offline 518x518 image cache, augmentation and a cosine schedule; label-noise and teacher-correction experiments explain the per-class spread.
outcome:
  zh: >-
    官方 test split（影像層級、n = 25,596）獨立重評 macro AUROC 0.8462（完整精度 0.8461682051163447；微平均 0.8845），per-class AUROC 從 Infiltration 0.7148 到 Emphysema 0.9548。公開倉庫 42 項測試通過（核心 9＋推論端 33）、CI 鎖定 Python 3.12，權重發布在 Hugging Face。但外部資料重評顯示 seen 與 held-out 的 AUROC 差距 0.0973，且 NIH 標籤雜訊高（雜訊率與 AUROC 相關 −0.697），因此 0.846 不是野外表現估計。
  en: >-
    Independent re-evaluation on the official image-level test split (n = 25,596) gives macro AUROC 0.8462, full precision 0.8461682051163447, with micro 0.8845 and per-class AUROC from 0.7148 (Infiltration) to 0.9548 (Emphysema). The public repository passes 42 tests (9 core plus 33 inference-side) with CI pinned to Python 3.12 and the adapters published on Hugging Face; however an external pack shows a 0.0973 seen-versus-held-out gap, and NIH label noise correlates −0.697 with per-class AUROC, so 0.846 is not an in-the-wild estimate.
role:
  zh: >-
    專題項目，本人負責模型訓練、評估重跑與公開發布工程（測試隔離、CI、雙語文件與權重分發）。
  en: >-
    Project role: model training, re-running the evaluation, and the publication engineering (test isolation, CI, bilingual documentation, weight distribution).
stack: [PyTorch, transformers, PEFT/LoRA, Rad-DINO (ViT-B/14), Flask, pytest, GitHub Actions]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/chesttag
  - label: { zh: 程式碼 v1.0.0, en: Code v1.0.0 }
    url: https://github.com/NextBai/chesttag/releases/tag/v1.0.0
  - label: { zh: 預印本 DOI, en: Preprint DOI }
    url: https://doi.org/10.64898/2026.08.08.26360020
  - label: { zh: 模型權重, en: Model weights }
    url: https://huggingface.co/LawrenceBai/chesttag
---

## 補充說明 / Additional notes

這是一個「**研究產出，不是醫療產品**」的公開展示：倉庫刻意不含任何影像與權重，每個評分數字的來源檔案都寫進 `docs/results.md`，並把兩個不舒服的結論——F1 偏低的主因是標籤雜訊、外部資料 AUROC 差距 0.0973——放在正文而非附錄。

This repository is published as a research artefact, not a medical product: no images or weights live in Git, every metric carries a source file, and the two uncomfortable findings (label noise drives the low F1; a 0.0973 external AUROC gap) sit in the main body rather than an appendix.
