---
slug: pcb-defect-detection
featured: false
category: research
status: research-prototype
tier: T3
evidence: research-claim
evidenceNote:
  zh: >-
    研究宣稱層級。2026-11-30 查證：headline mAP@0.5:0.95 = 0.5397 來自 `inference/infer/class_names.json` 記錄的 3 seed（0/1/2）端到端 pycocotools 重評，與該檔九類 per-class AP 平均 ≈0.5393 自洽；0.5411 則是訓練日誌 v11a epoch 9 的 EMA 峰值，屬另一種測量，不可混用。三個 seed 的 std = 0.0 出自評估端固定 seed 的確定性，不代表模型穩定性，且逐筆 `eval_results.json` 未保留，故 0.5397 屬彙總層級驗證。YOLO26x 0.4896 基線與 13 項初步測試（其中 11 項列表於 `docs/results.md` 4.3）因 run 目錄不在封裝內，列為未驗證，且多數未跑至收斂，不得寫成已證明無效。結構性敘事的證據分級另計：輸入 640 × 640 由 `inference/infer/class_names.json` 的 `input_resolution` 直接支持；「sub-20 像素、中位數框寬約 21 像素」與「不平衡從 4.9 倍壓到約 1.1 倍」屬作者紀錄——公開發布樹只留得下 `docs/results.md` 3（73% 漏檢歸因 sub-20 目標，註明無留存腳本可重算）與 `src/data/augment.py --self-test` 的「再平衡後不平衡 < 2.0」斷言。版本依據亦屬作者紀錄（2026-12-01 逐欄查證）：stack 標籤的 `rfdetr 1.8.3` 唯一機讀來源是推論端 `inference/infer/requirements.txt` 的釘死版本，訓練端 `requirements.txt` 僅設 `>=1.8.0` 下限，隨權重封裝的 `training_config.json` 只有 run 身分（`output_dir` 指向 `rfdetr_l_640_v11a_lrl`）而**沒有任何套件版本欄位**。
  en: >-
    Research-claim tier. Checked 2026-11-30: the headline mAP@0.5:0.95 = 0.5397 comes from the 3-seed (0/1/2) end-to-end pycocotools re-evaluation recorded in `inference/infer/class_names.json` and is self-consistent with that file's nine per-class APs (mean ≈0.5393); 0.5411 is instead the training-log EMA peak at epoch 9 of run v11a, a different measurement that must not be substituted. The zero standard deviation across seeds reflects evaluation-side determinism, not model stability, and the per-image `eval_results.json` was not preserved, so 0.5397 is verified at the aggregate level. The YOLO26x 0.4896 baseline and the thirteen archived preliminary probes (eleven of them tabled in `docs/results.md` §4.3) have no run directories in the bundle, so they stay unverified and may not be quoted as proven dead ends. The structural narrative is graded separately: the 640x640 input is directly attested by `input_resolution` in `inference/infer/class_names.json`, whereas the "sub-20 px defects, ~21 px median box width" and "imbalance compressed from 4.9x to about 1.1x" phrasings are author records — the published tree only carries `docs/results.md` §3 (73 % of misses attributed to sub-20 px targets, flagged as having no retained script to recompute) and the `src/data/augment.py --self-test` assertion that rebalancing leaves imbalance below 2.0. The version attribution is likewise an author record (field-checked 2026-12-01): the only machine-readable source for the `rfdetr 1.8.3` stack tag is the inference-side pin in `inference/infer/requirements.txt`, the training-side `requirements.txt` sets only a `>=1.8.0` floor, and the packaged `training_config.json` records run identity (`output_dir` pointing at `rfdetr_l_640_v11a_lrl`) but **no package-version field at all**.
year: 2026
title: PCB Defect Detection (RF-DETR-L)
tagline:
  zh: >-
    9 類 PCB 表面瑕疵的小目標偵測，外加一條誠實的消融紀錄。
  en: >-
    Nine-class PCB surface-defect detection for tiny objects, with an honest ablation trail.
problem:
  zh: >-
    PCB 瑕疵常少於 20 像素且類別外觀高度相似（例如 spurious copper 與 short circuit），226×226 原圖的中位數框寬只有約 21 像素，一般偵測器在此尺度的 mAP@0.5:0.95 天花板很低。
  en: >-
    PCB defects are often under 20 pixels and visually similar across classes (spurious copper versus short circuit); the median box width in the 226x226 source images is about 21 pixels, which structurally caps mAP@0.5:0.95 for conventional detectors.
approach:
  zh: >-
    採用 RF-DETR-L（Roboflow，ICLR 2026）在 640 解析度上做三階段接力微調（v8 → v9 → v11a，lr 5e-5、11 epochs、每 epoch 748 步），接力只載入 `checkpoint_best_ema.pth` 的模型權重而非 optimizer state，以繞開 bf16 與 fused-Adam 的 dtype 不相容。資料端以 CLAHE、gamma 與雜訊做 copy-paste 增強，把類別不平衡從 4.9 倍壓到約 1.1 倍。
  en: >-
    RF-DETR-L (Roboflow, ICLR 2026) at 640 resolution, trained through a three-stage relay (v8 to v9 to v11a, lr 5e-5, 11 epochs, 748 steps per epoch). Each stage resumes from weights only, not optimiser state, to dodge the bf16 plus fused-Adam dtype incompatibility. The data side uses CLAHE, gamma and noise plus copy-paste augmentation to compress class imbalance from 4.9x to about 1.1x.
outcome:
  zh: >-
    mAP@0.5:0.95 = 0.5397、mAP@0.5 = 0.8677、mAP@0.75 = 0.5710；類別從 HB 0.8321 到 SP 0.4025。最後一階段（v9→v11a）只帶來 +0.0008 的增益，真正的躍進來自換架構與解析度、以及修掉 COCO `file_name` 必須是 `images/<basename>` 的 bug；SAHI 切片反而讓 mAP 掉 23%。公開倉庫 23 項測試通過（核心 10＋推論端 13，CI 雙 job 全綠），權重改由 Hugging Face Hosting，倉庫不含影像與權重；成果另以零依賴、中英可切換的免費靜態結果板展示。
  en: >-
    mAP@0.5:0.95 = 0.5397, mAP@0.5 = 0.8677, mAP@0.75 = 0.5710, with per-class AP from 0.8321 (HB) down to 0.4025 (SP). The final relay stage added only +0.0008; the real gains came from changing architecture and resolution and from fixing the COCO `file_name` prefix bug, while SAHI slicing cost 23% mAP. The public repository passes 23 tests (10 core plus 13 inference-side, both CI jobs green), the checkpoint is hosted on Hugging Face, and Git contains neither images nor weights; the results are also shown on a dependency-free, bilingual static board.
role:
  zh: >-
    團隊專題，本人負責模型訓練鏈、評估協定與公開發布（含資料集授權查核：DsPCBSD+ 為 Figshare CC BY 4.0，須署名）。其他組員貢獻未在此宣稱。
  en: >-
    Team project; my scope was the training chain, the evaluation protocol and the publication work, including verifying dataset licensing (DsPCBSD+ is CC BY 4.0 on Figshare, attribution required). Teammate contributions are not claimed here.
stack: [Python, RF-DETR-Large (rfdetr 1.8.3), PyTorch, COCO, pycocotools, Flask, pytest, GitHub Actions]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/pcb-defect-detection
  - label: { zh: 模型權重, en: Model weights }
    url: https://huggingface.co/LawrenceBai/rfdetr-l-pcb-defect
  - label: { zh: 結果板（免費靜態 Space）, en: Results board (free static Space) }
    url: https://huggingface.co/spaces/LawrenceBai/pcb-defect-results
---

## 補充說明 / Additional notes

上架前把資料來源查清楚了：原始 `MANIFEST.md` 的「來源」欄只是搜尋字串佔位符，實際出處是 Shengping Lv 等人 2024 年發布於 Figshare 的 DsPCBSD+（DOI `10.6084/m9.figshare.24970329.v1`，配套論文 *Scientific Data* 11:811），授權 **CC BY 4.0，必須署名**。同資料、同 val split 的公開基準對照為 Co-DETR 0.492、YOLOv6-L6 0.514，但因解析度與訓練配方不同，只作方向性比較。

Before publishing, the dataset provenance was resolved: the original `MANIFEST.md` carried only a search-string placeholder, whereas the real source is DsPCBSD+, released by Shengping Lv et al. in 2024 on Figshare (DOI `10.6084/m9.figshare.24970329.v1`, companion paper *Scientific Data* 11:811) under **CC BY 4.0, attribution required**. Same-data, same-val-split published baselines are Co-DETR 0.492 and YOLOv6-L6 0.514, quoted as directional only because resolution and recipe differ.

展示全走免費方案：結果板是 Hugging Face 的 **Static** Space（Gradio／Docker Space 跑在 `cpu-basic` 需要 PRO，建立時直接回 402），所以頁面做成零外部依賴、離線也能開的單頁儀表板；想實際跑推論的人照 README 指令在自己機器的 CPU 上執行即可。CI 也在這條免費路徑上抓到一個真缺陷：`webapp/app.py` 硬寫 `async_mode="eventlet"`，而 runner 不裝 eventlet 時 python-engineio 會在 import 階段就丟 `ValueError: Invalid async_mode specified`，改成依實際安裝依序挑選 eventlet→gevent→threading 後兩條 job 才全綠。

Everything here stays free: the board is a Hugging Face **Static** Space (a Gradio or Docker Space on `cpu-basic` requires PRO and returns 402 at creation), so it ships as a single dependency-free page that also works offline, while anyone who wants real inference runs the README commands on their own CPU. The free CI path also caught a genuine defect — `webapp/app.py` hard-coded `async_mode="eventlet"`, and without eventlet installed python-engineio raises `ValueError: Invalid async_mode specified` at import time; resolving the transport from what is actually installed (eventlet → gevent → threading) is what turned both jobs green.
