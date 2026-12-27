---
slug: boardeye
featured: true
category: research
status: research-prototype
tier: T2
evidence: research-claim
evidenceNote:
  zh: >-
    研究宣稱層級。2026-11-30 查證：headline mAP@0.5:0.95 = 0.5397 來自 `inference/infer/class_names.json` 記錄的 3 seed（0/1/2）端到端 pycocotools 重評，與該檔九類 per-class AP 平均 ≈0.5393 自洽；0.5411 則是訓練日誌 v11a epoch 9 的 EMA 峰值，屬另一種測量，不可混用。三個 seed 的 std = 0.0 出自評估端固定 seed 的確定性，不代表模型穩定性，且逐筆 `eval_results.json` 未保留，故 0.5397 屬彙總層級驗證。YOLO26x 0.4896 基線與 13 項初步測試（其中 11 項列表於 `docs/results.md` 4.3）因 run 目錄不在封裝內，列為未驗證，且多數未跑至收斂，不得寫成已證明無效。結構性敘事的證據分級另計（2026-12-01 複核後已改正）：**訓練**輸入 640 × 640 由 `inference/infer/class_names.json` 的 `input_resolution` 直接支持，但**釋出權重的推理解析度是 704 × 704**——`inference/infer/infer.py` 與 `demo/app.py` 都以 `RFDETRLarge(pretrain_weights=…)` 載入而不覆寫 `resolution`，故走 RF-DETR-L 預設的 704；隨權重發佈的 ONNX 其靜態輸入為 `[1,3,704,704]`，且對 PyTorch 基準逐框一致（平均 IoU 1.0），兩件事互為佐證，倉內 `docs/architecture.md` 與 `docs/results.md` 已同步改寫。「sub-20 像素、中位數框寬約 21 像素」與「不平衡從 4.9 倍壓到約 1.1 倍」屬作者紀錄——公開發布樹只留得下 `docs/results.md` 3（73% 漏檢歸因 sub-20 目標，註明無留存腳本可重算）與 `src/data/augment.py --self-test` 的「再平衡後不平衡 < 2.0」斷言。版本依據亦屬作者紀錄（2026-12-01 逐欄查證）：stack 標籤的 `rfdetr 1.8.3` 唯一機讀來源是推論端 `inference/infer/requirements.txt` 的釘死版本，訓練端 `requirements.txt` 僅設 `>=1.8.0` 下限，隨權重封裝的 `training_config.json` 只有 run 身分（`output_dir` 指向 `rfdetr_l_640_v11a_lrl`）而**沒有任何套件版本欄位**。
  en: >-
    Research-claim tier. Checked 2026-11-30: the headline mAP@0.5:0.95 = 0.5397 comes from the 3-seed (0/1/2) end-to-end pycocotools re-evaluation recorded in `inference/infer/class_names.json` and is self-consistent with that file's nine per-class APs (mean ≈0.5393); 0.5411 is instead the training-log EMA peak at epoch 9 of run v11a, a different measurement that must not be substituted. The zero standard deviation across seeds reflects evaluation-side determinism, not model stability, and the per-image `eval_results.json` was not preserved, so 0.5397 is verified at the aggregate level. The YOLO26x 0.4896 baseline and the thirteen archived preliminary probes (eleven of them tabled in `docs/results.md` §4.3) have no run directories in the bundle, so they stay unverified and may not be quoted as proven dead ends. The structural narrative is graded separately (and was corrected on 2026-12-01): the **training** input of 640x640 is directly attested by `input_resolution` in `inference/infer/class_names.json`, but the **released weights infer at 704x704** — both `inference/infer/infer.py` and `demo/app.py` load `RFDETRLarge(pretrain_weights=…)` without a `resolution` override, so the Large preset of 704 applies, and the published ONNX carries `[1,3,704,704]` as its static input while matching the PyTorch baseline box-for-box (mean IoU 1.0), the two corroborating each other; `docs/architecture.md` and `docs/results.md` in the repository now say the same. Whereas the "sub-20 px defects, ~21 px median box width" and "imbalance compressed from 4.9x to about 1.1x" phrasings are author records — the published tree only carries `docs/results.md` §3 (73 % of misses attributed to sub-20 px targets, flagged as having no retained script to recompute) and the `src/data/augment.py --self-test` assertion that rebalancing leaves imbalance below 2.0. The version attribution is likewise an author record (field-checked 2026-12-01): the only machine-readable source for the `rfdetr 1.8.3` stack tag is the inference-side pin in `inference/infer/requirements.txt`, the training-side `requirements.txt` sets only a `>=1.8.0` floor, and the packaged `training_config.json` records run identity (`output_dir` pointing at `rfdetr_l_640_v11a_lrl`) but **no package-version field at all**.
year: 2026
title: BoardEye — PCB Surface Defect Detection
highlight:
  value: '0.5397'
  label: { zh: 'mAP@0.5:0.95', en: 'mAP@0.5:0.95' }
  detail: { zh: 'mAP@0.5 0.8677 · 瀏覽器端 ONNX', en: 'mAP@0.5 0.8677 · Browser ONNX' }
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
    mAP@0.5:0.95 = 0.5397、mAP@0.5 = 0.8677、mAP@0.75 = 0.5710；類別從 HB 0.8321 到 SP 0.4025。最後一階段（v9→v11a）只帶來 +0.0008 的增益，真正的躍進來自換架構與解析度、以及修掉 COCO `file_name` 必須是 `images/<basename>` 的 bug；SAHI 切片反而讓 mAP 掉 23%。公開倉庫 27 項測試通過（核心 14＋推論端 13，CI 雙 job 全綠），權重改由 Hugging Face 託管；倉庫不含資料集影像與權重，唯一刻意入倉的是五張 ≤55 KB 的 CC BY 4.0 示範圖，並附逐檔 SHA-256 與六份訓練清單零命中的對帳紀錄。成果除零依賴、中英可切換的免費靜態結果板外，另有**推論跑在訪客瀏覽器**的互動 Demo（同一份 ONNX 透過 onnxruntime-web 執行，影像不上傳、不需要付費硬體）。
  en: >-
    mAP@0.5:0.95 = 0.5397, mAP@0.5 = 0.8677, mAP@0.75 = 0.5710, with per-class AP from 0.8321 (HB) down to 0.4025 (SP). The final relay stage added only +0.0008; the real gains came from changing architecture and resolution and from fixing the COCO `file_name` prefix bug, while SAHI slicing cost 23% mAP. The public repository passes 27 tests (14 core plus 13 inference-side, both CI jobs green) and the checkpoint is hosted on Hugging Face. Git contains neither dataset images nor weights; the only deliberately committed pictures are five CC BY 4.0 demo tiles under 55 KB each, shipped with a per-file SHA-256 ledger and a zero-hit check against all six training lists. Besides the dependency-free bilingual static board, the results are now also shown in an interactive demo whose **inference runs inside the visitor's browser** through onnxruntime-web on the same ONNX file, so nothing is uploaded and no paid hardware is needed.
role:
  zh: >-
    團隊專題，本人負責模型訓練鏈、評估協定與公開發布（含資料集授權查核：DsPCBSD+ 為 Figshare CC BY 4.0，須署名）。其他組員貢獻未在此宣稱。
  en: >-
    Team project; my scope was the training chain, the evaluation protocol and the publication work, including verifying dataset licensing (DsPCBSD+ is CC BY 4.0 on Figshare, attribution required). Teammate contributions are not claimed here.
stack: [Python, RF-DETR-Large (rfdetr 1.8.3), PyTorch, COCO, pycocotools, Flask, Gradio, onnxruntime-web, pytest, GitHub Actions]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/boardeye
  - label: { zh: 程式碼 DOI, en: Code DOI }
    url: https://doi.org/10.5281/zenodo.25675514
  - label: { zh: 論文 DOI, en: Paper DOI }
    url: https://doi.org/10.31224/7855
  - label: { zh: 模型權重, en: Model weights }
    url: https://huggingface.co/LawrenceBai/boardeye
  - label: { zh: 結果板（免費靜態 Space）, en: Results board (free static Space) }
    url: https://huggingface.co/spaces/LawrenceBai/boardeye-results
  - label: { zh: 瀏覽器端互動 Demo, en: Browser-side demo }
    url: https://huggingface.co/spaces/LawrenceBai/boardeye-demo
---

## 補充說明 / Additional notes

上架前把資料來源查清楚了：原始 `MANIFEST.md` 的「來源」欄只是搜尋字串佔位符，實際出處是 Shengping Lv 等人 2024 年發布於 Figshare 的 DsPCBSD+（DOI `10.6084/m9.figshare.24970329.v1`，配套論文 *Scientific Data* 11:811），授權 **CC BY 4.0，必須署名**。同資料、同 val split 的公開基準對照為 Co-DETR 0.492、YOLOv6-L6 0.514，但因解析度與訓練配方不同，只作方向性比較。

Before publishing, the dataset provenance was resolved: the original `MANIFEST.md` carried only a search-string placeholder, whereas the real source is DsPCBSD+, released by Shengping Lv et al. in 2024 on Figshare (DOI `10.6084/m9.figshare.24970329.v1`, companion paper *Scientific Data* 11:811) under **CC BY 4.0, attribution required**. Same-data, same-val-split published baselines are Co-DETR 0.492 and YOLOv6-L6 0.514, quoted as directional only because resolution and recipe differ.

展示全走免費方案：結果板是 Hugging Face 的 **Static** Space（Gradio／Docker Space 跑在 `cpu-basic` 需要 PRO，建立時直接回 402），所以頁面做成零外部依賴、離線也能開的單頁儀表板。同一個限制後來也用另一個方向解掉：把推論整個搬到訪客的瀏覽器——同一份 `model.onnx` 走 onnxruntime-web（WebGPU 優先、WASM 後備），一樣只需要免費 Static Space，影像不上傳、也沒有佇列。實測冷載 121,612,490 bytes 約 7.2 秒抓完、14.3 秒可以推第一張，快取重載 4.4 秒，單張 2.7～5.0 秒；fp16 把檔案砍到 61,028,558 bytes 後，本機 ONNX Runtime 基準仍 21/21 框逐框一致，但真實瀏覽器 WebGPU 下框數膨脹成 33／24／18／26／8（基準 5／6／5／3／2），所以線上版仍採 fp32，寧可多載一倍也不讓結果變形。CI 也在這條免費路徑上抓到一個真缺陷：`webapp/app.py` 硬寫 `async_mode="eventlet"`，而 runner 不裝 eventlet 時 python-engineio 會在 import 階段就丟 `ValueError: Invalid async_mode specified`，改成依實際安裝依序挑選 eventlet→gevent→threading 後兩條 job 才全綠。

Everything here stays free: the board is a Hugging Face **Static** Space (a Gradio or Docker Space on `cpu-basic` requires PRO and returns 402 at creation), so it ships as a single dependency-free page that also works offline. The same constraint was later solved from the other direction, by moving inference into the visitor's own browser: the identical `model.onnx` runs on onnxruntime-web (WebGPU first, WASM fallback) on a plain free Static Space, so no image is uploaded and there is no queue. Measured cold start pulls 121,612,490 bytes in about 7.2 s and reaches first-prediction readiness in 14.3 s, a cached reload takes 4.4 s, and one image costs 2.7-5.0 s. The fp16 export is less than half that at 61,028,558 bytes and still reproduced 21/21 boxes against the local ONNX Runtime reference, but under WebGPU in a real browser the box count inflated to 33/24/18/26/8 against a 5/6/5/3/2 baseline, so the online demo keeps fp32 rather than risk distorted output. The free CI path also caught a genuine defect — `webapp/app.py` hard-coded `async_mode="eventlet"`, and without eventlet installed python-engineio raises `ValueError: Invalid async_mode specified` at import time; resolving the transport from what is actually installed (eventlet → gevent → threading) is what turned both jobs green.
