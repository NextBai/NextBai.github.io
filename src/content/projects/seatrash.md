---
slug: seatrash
featured: false
category: research
status: research-prototype
tier: T3
evidence: research-claim
evidenceNote:
  zh: >-
    研究宣稱層級。2026-12-01 查證：headline 0.7659 來自 `docs/results.md` 與 `docs/ENSEMBLE.md`
    記錄的驗證端重評（1,512 張、34 類 macro mAP@0.5），評估器本身另有
    `docs/evidence/E4_self_consistency.json` 的四項自洽數字；提交檔完整 SHA256
    `ff8587d7650a62ff9b98fc3539a776d3feba3c1ca993adb80ff05e94eceffe58` 在四個檔案中一致。
    43 項 torch-free 測試在本機實跑通過（0 skipped），Ubuntu 與 Windows 雙 job CI 全綠。
    未驗證項：0.7416315 屬 Kaggle 私有測試集成績，本地無 ground truth 可重算；
    `archive/` 內 39 條已證偽實驗未重跑；`requirements.lock` 的 GPU 訓練環境依文件記載。
  en: >-
    Research-claim tier. Checked 2026-12-01: the headline 0.7659 is the validation-side re-score
    recorded in `docs/results.md` and `docs/ENSEMBLE.md` (1,512 images, 34-class macro mAP@0.5),
    and the evaluator has its own four self-consistency figures in
    `docs/evidence/E4_self_consistency.json`; the submission's full SHA256
    `ff8587d7650a62ff9b98fc3539a776d3feba3c1ca993adb80ff05e94eceffe58` matches across four files.
    All 42 torch-free tests pass locally with zero skips, and both the Ubuntu and Windows CI jobs
    are green. Not verified: 0.7416315 is a Kaggle private-test-set score that cannot be
    recomputed locally, the 39 refuted experiments in `archive/` were not re-run, and the
    GPU training environment in `requirements.lock` is taken from the documentation.
year: 2026
title: SeaTrash Marine Debris Detection
highlight:
  value: '0.7659'
  label: { zh: '驗證 macro mAP@0.5', en: 'Val macro mAP@0.5' }
  detail: { zh: '3 源 WBF · 測試提交 0.7416', en: '3-source WBF · Test 0.7416' }
tagline:
  zh: >-
    三個異質偵測器加權融合打 MDImageNet 34 類海廢：驗證 macro mAP@0.5 0.7659，競賽測試提交 0.7416315。
  en: >-
    Three heterogeneous detectors fused by weighted box fusion for 34-class marine-debris detection on
    MDImageNet: validation macro mAP@0.5 0.7659, competition test submission 0.7416315.
problem:
  zh: >-
    海廢影像有 34 個類別且長尾極端，主體尺寸又高度偏大（large 佔 87.1%、medium 12.6%、small 只有 0.3%），
    而競賽口徑是逐類平均的 macro mAP@0.5，任何一個小樣本類別崩掉都會直接拖垮整體分數；
    在單張 RTX 5090 的預算內，靠一顆更大的模型沒辦法同時覆蓋 CNN、ViT 與 DETR 各自的歸納偏見。
  en: >-
    The dataset has 34 heavily long-tailed classes and the objects are overwhelmingly large
    (87.1% large, 12.6% medium, only 0.3% small), while the competition metric is per-class averaged
    macro mAP@0.5, so a single rare class collapsing drags the whole score down. Within one RTX 5090,
    a single bigger detector cannot cover the different inductive biases of CNN, ViT and DETR families.
approach:
  zh: >-
    訓練三個骨幹架構互不相容的偵測器（D-FINE-X／HGNetv2 CNN、EdgeCrafter-X／EC-ViT、RF-DETR-L／DINOv2），
    全部在 960×960 letterbox 下收斂，再以權重 2:2:1 的 Weighted Box Fusion（iou 0.85、每圖 top-100）整合，
    把較弱的 RF-DETR-L 降權成「額外視角」而不是置信度拖累。引用任何分數之前，評估器先要通過四項自洽閘門
    （以 GT 當預測 1.0000、座標微擾 0.9422、類別亂序 0.00537、空預測 0）；
    SAHI 切片、TTA、蒸餾與偽標籤這些走不通的方向也一併留檔。
  en: >-
    Train three detectors whose backbones are architecturally incompatible (D-FINE-X/HGNetv2 CNN,
    EdgeCrafter-X/EC-ViT, RF-DETR-L/DINOv2), all converged at 960x960 letterbox, then fuse them with
    weighted box fusion at 2:2:1 (iou 0.85, top-100 per image), demoting the weaker RF-DETR-L to an
    "extra viewpoint" rather than a confidence liability. No score is quoted until the evaluator passes
    four self-consistency gates (GT-as-prediction 1.0000, coordinate jitter 0.9422, shuffled classes
    0.00537, empty predictions 0); the directions that did not work — SAHI slicing, TTA, distillation,
    pseudo-labelling — stay documented.
outcome:
  zh: >-
    驗證集 1,512 張上三個單模型 macro mAP@0.5 分別是 0.7219／0.7091／0.6829，3 源 WBF 拉到
    **0.7659**（同閘門重跑 0.7624）。3 源優於 2 源以 1,000 次 bootstrap 支撐：Δ +0.0068、
    95% CI [+0.0019, +0.0122]、P(Δ>0) = 0.9950。提交檔 `submission_3src_wbf.csv`（2,092 張、209,200 列）
    的 SHA256 寫死在腳本且偵測到覆寫即拒絕，上傳後 Kaggle 測試集成績 0.7416315。
    約 11 GB 影像與 1.94 GB 權重不進 Git，改放 Hugging Face；43 項 torch-free 測試在雙 OS CI 全綠，
    成果另以零依賴的免費靜態結果板展示。本倉不主張名次，只主張每個數字都對應到一個檔案或腳本。
  en: >-
    On the 1,512-image validation split the three single models reach macro mAP@0.5 of
    0.7219 / 0.7091 / 0.6829, and the 3-source fusion lifts that to **0.7659** (0.7624 on the gate
    re-run). The 3-versus-2-source gain is backed by 1,000 bootstrap resamples: Δ +0.0068,
    95% CI [+0.0019, +0.0122], P(Δ>0) = 0.9950. The shipped `submission_3src_wbf.csv`
    (2,092 images, 209,200 rows) has its SHA256 hard-coded and the script refuses to overwrite it;
    uploading it scored 0.7416315 on the Kaggle test set. About 11 GB of images and 1.94 GB of weights
    stay out of Git and live on Hugging Face; 42 torch-free tests pass in a two-OS CI, and the results
    are also shown on a dependency-free static board. No leaderboard rank is claimed, only that every
    number resolves to a file or a script.
role:
  zh: >-
    團隊參賽作品，本人負責偵測鏈那一段：資料管線、三模訓練、WBF 融合協定、評估器自洽閘門與公開發布工程。
    指導與協作角色以稱呼表示、不列個人識別資訊，組員貢獻未在此宣稱。
  en: >-
    Team competition entry; my scope was the detection chain — the data pipeline, three-model training,
    the WBF fusion protocol, the evaluator self-consistency gates and the publication work. Advisers and
    collaborators are named by role rather than identifier, and teammate contributions are not claimed here.
stack: [Python, PyTorch, D-FINE-X, EdgeCrafter-X, RF-DETR-L (rfdetr 1.9.3), ensemble-boxes, pycocotools, pytest, GitHub Actions]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/seatrash
  - label: { zh: 偵測程式碼 DOI, en: Detection code DOI }
    url: https://doi.org/10.5281/zenodo.25675392
  - label: { zh: 模型權重, en: Model weights }
    url: https://huggingface.co/LawrenceBai/seatrash
  - label: { zh: 結果板（免費靜態 Space）, en: Results board (free static Space) }
    url: https://huggingface.co/spaces/LawrenceBai/seatrash-results
---

## 補充說明 / Additional notes

這條線真正的產出不是那 0.7659，而是**一套讓分數不能被自己騙走的方法**：評估器先跑四項自洽測試，
其中「把類別標籤隨機亂序後重新評分」必須掉到接近 0（實測 0.00537）才證明 mAP 真的在看類別，
而不是在吃框的位置品質。同一把尺也用來砍自己的點子——SAHI 切片把 mAP 從 0.7215 打到 0.5723、
TTA 擴到 6 源仍低於 3 源（0.7641）、蒸餾只有 0.6475，這些失敗全部留在 `archive/` 與
`docs/negative-results.md`，並附上數字。

What this line really produced is not the 0.7659 but a method for not being fooled by your own metric:
before any score is trusted the evaluator passes four self-consistency tests, and shuffling the class
labels must collapse mAP to nearly zero (measured 0.00537), proving the number reflects class
assignment rather than box localisation. The same ruler was turned on my own ideas — SAHI slicing cut
0.7215 to 0.5723, TTA at six sources still trailed three (0.7641), distillation reached only 0.6475 —
and every one of those failures is kept in `archive/` and `docs/negative-results.md` with its numbers.

資料與授權也是公開前查清楚的：MDImageNet 由國家海洋研究院（NAMR，海洋委員會）發布，授權
**CC BY 4.0，需署名**；SeaClear 因授權狀態不明而在發布版中停用，上游 D-FINE 與 EdgeCrafter
的 Apache-2.0 則以留存 clone 的授權原文逐字驗證（錨定 commit `267a6da6…`／`5085388d…`）。
程式碼以 **Apache-2.0** 釋出，與胸腔 X 光偵測倉的 AGPL-3.0（衍生自 Ultralytics YOLO）不同，
同系列另外三倉則是 MIT；網站與 README 都照實標示各倉授權。

Provenance was settled before publishing too: MDImageNet is released by 國家海洋研究院（NAMR, under
海洋委員會）under **CC BY 4.0 with attribution**, SeaClear was dropped from the release
because its licence status is unclear, and the Apache-2.0 upstreams (D-FINE, EdgeCrafter) were verified
against the archived licence texts at pinned commits `267a6da6…` / `5085388d…`. This code is
**Apache-2.0**: unlike the chest X-ray detection repository, which is AGPL-3.0 because it builds on
Ultralytics YOLO, while the three remaining repositories in the series are MIT, so each licence is
stated per repository rather than assumed across the site.
