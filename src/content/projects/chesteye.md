---
slug: chesteye
featured: false
category: research
status: research-prototype
tier: T3
evidence: research-claim
evidenceNote:
  zh: >-
    研究宣稱層級，但分數有可重驗的證據鏈。2026-12-01 查證：private 0.274／public 0.253 綁定的提交檔
    `docs/evidence/sub_wbf7_raretta_iou025.csv`（SHA256 `157c0c99…af2bda`）就放在倉裡，重新上傳 Kaggle
    即可覆核；四支 YOLO26l 檢查點合計 212,278,852 bytes，已上傳 Hugging Face 並逐檔以
    `hashlib.sha256()` 實算比對，`models/README.md` 的表與 `data/MANIFEST.json` 的機器可讀版同源。
    89 passed／23 skipped 在本機 torch-free venv 實跑重現，每一條跳過都由檔案或套件存在性檢查觸發。
    未驗證項：「第一名 0.314」是公開榜單引用，未重算對手預測；23 項跳過中有 12 項
    （`test_yolo_export*.py`）其實不需要 torch 或資料，屬可補的 CI 驗證缺口，已記錄待補。
  en: >-
    Research-claim tier, with a re-verifiable score chain. Checked 2026-12-01: the submission behind
    private 0.274 / public 0.253, `docs/evidence/sub_wbf7_raretta_iou025.csv`
    (SHA256 `157c0c99…af2bda`), ships inside the repository and can be re-uploaded to Kaggle; the four
    YOLO26l checkpoints total 212,278,852 bytes, are on Hugging Face, and each SHA256 was computed
    directly with `hashlib.sha256()`, with `models/README.md` and the machine-readable block in
    `data/MANIFEST.json` sharing one source. 89 passed / 23 skipped reproduces locally in a
    torch-free virtual environment, and every skip is triggered by a file- or package-presence check.
    Not verified: the "1st place 0.314" figure is a leaderboard citation and opponents' predictions were
    not recomputed; 12 of the 23 skips (`test_yolo_export*.py`) need neither torch nor data and are a
    recorded CI gap.
year: 2026
title: ChestEye — Chest X-ray Detection
highlight:
  value: '0.274'
  label: { zh: 'Private mAP@0.4', en: 'Private mAP@0.4' }
  detail: { zh: '7 源 YOLO26l WBF · 淨增 +23%', en: '7-way YOLO26l WBF · +23% gain' }
tagline:
  zh: >-
    單一偵測器架構內做七源異質融合：VinBigData 胸腔 X 光異常偵測 private mAP@0.4 0.274。
  en: >-
    Seven-way heterogeneous fusion inside one detector architecture: 0.274 private mAP@0.4 on VinBigData
    chest X-ray abnormality detection.
problem:
  zh: >-
    VinBigData 要的是「異常在哪裡」而非「有沒有異常」，評分包在影像級別的 AUC 之外還要求框的 IoU；
    3,000 張測試圖裡有 1,999 張屬於 class 14（No finding）而沒有任何 ground-truth 框，必須輸出佔位列，
    而競賽又限制只能使用三個模型架構——既不能靠異質架構堆疊取勝，也經不起在公開榜單上過度擬合。
  en: >-
    The task is localisation rather than image-level screening: the metric rewards box IoU on top of
    presence, 1,999 of the 3,000 test images belong to class 14 ("No finding") and have no ground-truth
    box so they must emit placeholder rows, and the competition caps entries at three model
    architectures — so the score cannot come from stacking unrelated detectors, and it cannot survive
    overfitting to the public leaderboard.
approach:
  zh: >-
    三層嚴格分工：RAD-DINO（凍結特徵＋線性分類器）只當 gate 判斷「這張有沒有異常」、從不產生框；
    YOLO26l 是唯一輸出框／類別／置信度的模型；SAM3 只在規劃中做細化，不進 FINAL 鏈。FINAL submission
    是七條 YOLO26l 子模型的 Weighted Box Fusion（`--iou 0.25`、每條 `--conf 0.005`、1024 px），
    異質性來自三個正交軸：訓練子集（全集／R11–R17 稀有標註者／class 0&2 專科）×
    檢查點世系（best／last）× 推論視圖（end2end／NMS+TTA）。所有文件以 private 榜單與獨立驗證集為錨，
    公開榜單只當噪聲參考。
  en: >-
    Three layers with strictly separated duties: RAD-DINO (frozen features plus a linear classifier) only
    gates whether an image has any abnormality and never produces boxes; YOLO26l is the sole source of
    box, class and confidence; SAM3 refinement stayed out of the FINAL chain. The FINAL submission is a
    Weighted Box Fusion of seven YOLO26l sub-models (`--iou 0.25`, `--conf 0.005` per branch, 1024 px),
    with heterogeneity drawn from three orthogonal axes: training subset (full / R11–R17 rare annotators /
    class 0&2 specialist) x checkpoint lineage (best / last) x inference head (end2end / NMS+TTA). Every
    document is anchored to the private leaderboard and an independent validation set, treating the public
    leaderboard as noise.
outcome:
  zh: >-
    mAP@IoU>0.4 從單偵測器基線 0.222（public 0.209）逐段累到 FINAL 的 **private 0.274／public 0.253**，
    淨增益 +0.052（+23%）；距第一名 0.314 還差 −0.040，那道差距需要跨架構異質 ensemble，被三模型上限擋住。
    最重要的負結果也留在檔：f1 gate 版本在公開榜上看起來 +0.038，private 卻**退步** 0.015，
    pub／priv 差距從 0.006 擴大到 0.040（6.7 倍），獨立驗證集 mAP@0.4 ≈ 0.1993 證明該跟的是 private。
    倉庫不含任何 DICOM／PNG（競賽規則禁止再散佈），程式碼 89 項測試通過、23 項因本機無資料或無 torch
    而跳過，CI 全綠；權重以 AGPL-3.0 發佈在 Hugging Face，成果另以零依賴免費靜態結果板展示。
  en: >-
    mAP@IoU>0.4 climbs stage by stage from the single-detector baseline 0.222 (public 0.209) to the FINAL
    **private 0.274 / public 0.253**, a net +0.052 (+23%); the 1st-place 0.314 remains −0.040 away and
    needs a cross-architecture ensemble that the three-model limit forbids. The most important negative
    result is on record too: the f1-gate variant looked like +0.038 on the public leaderboard while
    **regressing** 0.015 in private, widening the public/private gap from 0.006 to 0.040 (6.7x), and the
    independent validation set (mAP@0.4 ≈ 0.1993) shows which one to follow. The repository ships no DICOM
    or PNG images because competition rules prohibit redistribution, 89 tests pass with 23 skipped for
    absent local data or torch, CI is green, the weights are published on Hugging Face under AGPL-3.0, and
    the results also live on a dependency-free static board.
role:
  zh: >-
    單一研究者的獨立參賽實作，無團隊分工：資料管線、三層架構決策、七條子模型訓練與融合、評估協定、
    證據鏈與公開發布全部自己完成；其他參賽者僅以名次指稱，不使用個人識別資訊。
  en: >-
    Independent single-researcher competition work with no team division of labour: the data pipeline, the
    three-layer architecture decisions, training all seven sub-models, the fusion, the evaluation protocol,
    the evidence chain and the release were all done personally; other participants are referred to by rank
    only, never by personal identifier.
stack: [PyTorch, Ultralytics YOLO26l (ultralytics 8.4.83), RAD-DINO, ensemble-boxes, scikit-learn, pydicom, pytest, GitHub Actions]
links:
  - label: { zh: GitHub, en: GitHub }
    url: https://github.com/NextBai/chesteye
  - label: { zh: 程式碼 v1.0.0, en: Code v1.0.0 }
    url: https://github.com/NextBai/chesteye/releases/tag/v1.0.0
  - label: { zh: 模型權重, en: Model weights }
    url: https://huggingface.co/LawrenceBai/chesteye
  - label: { zh: 結果板（免費靜態 Space）, en: Results board (free static Space) }
    url: https://huggingface.co/spaces/LawrenceBai/chesteye-results
---

## 補充說明 / Additional notes

這條線把「分數怎麼來的」寫成可以照著敲的指令：七條 `src.detect.yolo_infer` 一律 `--conf 0.005`，
提交端 `src.detect.wbf_ensemble --iou 0.25`——這個 0.25 是**覆寫**，腳本預設 0.55 屬於 GT 端的多醫師
標註融合，兩者無關，混寫是這條鏈最容易被抄錯的地方。`--threshold recall95` 的 Stage-1 gate 也必須在
七條之前先把 `data/processed/meta/stage1_threshold.json` 寫好，否則整條鏈會悄悄跑在 f1 gate 上，
也就是那個公開榜看起來比較好看、private 卻退步的版本。

This line documents how the score was produced as commands you can type: all seven
`src.detect.yolo_infer` runs use `--conf 0.005`, and the submission step uses
`src.detect.wbf_ensemble --iou 0.25` — that 0.25 is an **override**, since the script default of 0.55
belongs to the ground-truth-side multi-annotator fusion and has nothing to do with it. The
`--threshold recall95` Stage-1 gate must also write `data/processed/meta/stage1_threshold.json` before
those seven runs, otherwise the chain silently executes on the f1 gate: the variant that looks better on
the public leaderboard and worse in private.

授權邊界也劃清了：程式碼 **AGPL-3.0**（建於 Ultralytics YOLO 之上），RAD-DINO 為 MIT、DINOv2 為
Apache-2.0、SAM3 是自訂條款且需授權門檻；釋出權重**不**轉移原始競賽影像的授權，使用者仍要自己依
Kaggle 規則取得 DICOM。這是競賽研究，明確標注不得用於臨床診斷。

The licence boundaries are explicit: the code is **AGPL-3.0** because it builds on Ultralytics YOLO,
while RAD-DINO is MIT, DINOv2 is Apache-2.0 and SAM3 has custom gated terms; publishing the weights does
**not** transfer the competition images' licence, so users must still obtain the DICOMs under the Kaggle
rules. This is competition research and is labelled as unfit for clinical diagnosis.
