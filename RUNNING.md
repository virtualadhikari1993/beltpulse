# How to run BeltPulse-Net on your own computer

This guide takes you from a fresh clone to the numbers in the report. Follow it top to bottom.
Every command is run from the **project root** (the folder that contains this file).

- [0. What you need](#0-what-you-need)
- [1. Install](#1-install)
- [2. Get the dataset](#2-get-the-dataset)
- [3. Check the setup](#3-check-the-setup)
- [4. Choose what to run](#4-choose-what-to-run)
  - [A. Smoke test (about 5 min)](#a-smoke-test-about-5-min)
  - [B. Reproduce the report from the committed weights (no training)](#b-reproduce-the-report-from-the-committed-weights-no-training)
  - [C. Train the 3-view models](#c-train-the-3-view-models)
  - [D. Train the 8-view models (T8w7)](#d-train-the-8-view-models-t8w7)
  - [E. Extra seeds and selected models](#e-extra-seeds-and-selected-models)
  - [F. Attention analysis, speed and the per-object test](#f-attention-analysis-speed-and-the-per-object-test)
  - [G. Rebuild labels and samples from scratch](#g-rebuild-labels-and-samples-from-scratch)
  - [H. Rebuild the report and slides](#h-rebuild-the-report-and-slides)
- [5. Where the results go](#5-where-the-results-go)
- [6. Troubleshooting](#6-troubleshooting)

---

## 0. What you need

| | minimum | what was used |
|---|---|---|
| OS | Windows 10/11, Linux or macOS | Windows 11 |
| Python | 3.10 or newer | 3.11.9 |
| GPU | optional for evaluation; strongly advised for training. 4 GB of GPU memory is enough. | NVIDIA RTX 3050 Laptop, 4 GB |
| Disk | about 25 GB free: 6 GB zip + 6 GB unpacked dataset + up to 9 GB feature cache | |
| Internet | to download the dataset, PyTorch, and the ImageNet ResNet-18 weights (45 MB, downloaded once by step 05) | |
| Git | to clone the repository (or download the ZIP from GitHub) | |

Without an NVIDIA GPU everything except step 09 (speed test) still runs on the CPU, but feature extraction
and training are many times slower. macOS has no CUDA, so it runs on the CPU.

## 1. Install

**Step 1: clone the repository**
```bash
git clone https://github.com/virtualadhikari1993/beltpulse.git
cd beltpulse
```
The trained weights (`data/models/`), labels (`data/labels/`), belt motion (`data/meta/`) and samples (`data/samples/`)
come with the clone. Only the raw dataset and the feature cache are not in git.

**Step 2: create a virtual environment and install the packages**

Windows (PowerShell):
```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```
If PowerShell refuses to run `Activate.ps1`, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once and try again.

Linux / macOS:
```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

**Step 3: install PyTorch.** Pick the command that fits your machine
(or get the exact command for your setup from [pytorch.org/get-started](https://pytorch.org/get-started/locally/)):

| your machine | command |
|---|---|
| NVIDIA GPU (the tested setup) | `python -m pip install torch==2.5.1 torchvision==0.20.1 --index-url https://download.pytorch.org/whl/cu121` |
| NVIDIA RTX 50-series (Blackwell) | `python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu128` |
| no NVIDIA GPU, Windows or Linux | `python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu` |
| macOS | `python -m pip install torch torchvision` |

For a CUDA build you need a recent NVIDIA driver. You do **not** need to install the CUDA toolkit; the PyTorch wheel includes it.

From here on, every command assumes the virtual environment is **active**: your prompt starts with `(.venv)`.
In a new terminal, activate it again (`.venv\Scripts\Activate.ps1` or `source .venv/bin/activate`).
The commands use forward slashes (`src/06_train.py`), which work in PowerShell too.

## 2. Get the dataset

The videos come from the public Mendeley dataset
[In-lab Image Dataset of Foreign Objects and Anomalies in Iron Ore Conveyor Belts](https://data.mendeley.com/datasets/s25x2bnshz/1)
(Sousa et al., 2025, CC BY 4.0, doi 10.17632/s25x2bnshz.1). It is about 6 GB and cannot be stored in git.

1. Open the link and click **Download All**.
2. Unpack the zip into `data/raw/ironore/`:
   - Windows: `tar -xf <downloaded file>.zip -C data/raw/ironore` (create the folder first with `mkdir data/raw/ironore`),
     or use 7-Zip. Windows Explorer's "Extract all" also works but is slow for 26,000 files.
   - Linux / macOS: `mkdir -p data/raw/ironore && unzip <downloaded file>.zip -d data/raw/ironore`
3. If the zip contains inner zip files, unpack those in place as well.
4. Move the folders so that the layout is **exactly** this. `image-files/` must sit directly inside `data/raw/ironore/`,
   not one folder deeper:

```
data/raw/ironore/
├── image-files/                      <- REQUIRED: 19 folders, one per video, 26,460 .jpeg frames
│   ├── boardcamera_iron_ore/
│   │   ├── 25886-boardcamera_iron_ore.jpeg
│   │   └── ...
│   └── ... (18 more)
├── split-ds-normal-filtered/         <- REQUIRED for steps 01-03 (anomalous/anomaly/ = frames with an object)
├── original-raw-videos/              (the 19 MP4s; not used by the code)
├── image-files-manual-split/         (not used)
├── yolo-dataset-center/              (belt-region boxes; not used)
├── yolo-v8-weights/                  (not used)
└── scripts/                          (the dataset authors' scripts; not used)
```

After unpacking you can delete the zip to free 6 GB.

## 3. Check the setup

```bash
python scripts/check_setup.py
```
It checks the Python version, the packages, the GPU, the dataset layout and the committed files, and prints what to fix
for every line marked `[!!]`. Continue when it ends with `All required parts are in place.`

## 4. Choose what to run

The pipeline is a chain of numbered scripts in `src/`. Each step writes files that the next step reads:

```
raw frames ─► 02 belt motion ─► 03 labels ─► 04 / 04b samples ─► 05 ResNet features ─► 06 train ─► 07 evaluate ─► 08 attention
              (committed)        (committed)  (committed)          (NOT committed)        (weights committed)
```

Steps 01–04 are already done, and their results are in git, so most people start at **step 05**.
There are two **variants**, chosen with `--variant`:

| variant | views per sample | attention window | samples file | run name |
|---|---|---|---|---|
| `base` (default) | 3 (t − k, t, t + k) | 3 × 3 squares | `data/samples/samples.json` | `full` |
| `T8w7` | 8 (t − 3k … t + 4k) | 7 × 7 squares | `data/samples/samples_T8.json` | `full_T8w7` |

and six models (`--modes`): `single`, `avg`, `median`, `glareskip`, `noalign`, `beltpulse`
(see the [README, section 3.7](README.md#37-six-trained-models-and-four-voting-baselines)).

Times below are for the RTX 3050 Laptop GPU.

### A. Smoke test (about 5 min)

A tiny run on 100 training samples (plus their validation and test samples) that goes through the whole chain. Use it to see that everything works
before starting a long run. The numbers it gives mean nothing.

```bash
python src/05_extract_features.py --limit 100
python src/06_train.py --limit 100
python src/07_evaluate.py --limit 100
```
Results: `outputs/07_eval/smoke100/metrics.md`. Add `--variant T8w7` to all three commands for the 8-view smoke test.

### B. Reproduce the report from the committed weights (no training)

The trained weights are in `data/models/`, so you only need the features (step 05) and the evaluation (step 07).

```bash
# 3 views
python src/05_extract_features.py                 # ResNet features of every photo, ~15-30 min, once
python src/07_evaluate.py                         # ~1 min  -> outputs/07_eval/full/metrics.md
python src/07_evaluate.py --seed 1                # seeds 1 and 2 (models avg + beltpulse) -> outputs/07_eval/full_s1/
python src/07_evaluate.py --seed 2
python src/07b_multi_object.py                    # several objects per frame -> outputs/07_eval/full/multi_object.md
python src/08_explain_attention.py                # attention pictures -> outputs/08_attention/full/

# 8 views
python src/05_extract_features.py --variant T8w7  # extra photos for the 8-view samples
python src/07_evaluate.py --variant T8w7          # ~2 min -> outputs/07_eval/full_T8w7/metrics.md
python src/08_explain_attention.py --variant T8w7
```
`outputs/07_eval/full/metrics.md` and `full_T8w7/metrics.md` should then match the committed files.
Check with `git diff --stat outputs/07_eval`. [outputs/README.md](outputs/README.md) says which file holds which table of the report.

### C. Train the 3-view models

One command runs steps 05 → 06 → 07 → 07b → 08 unattended and keeps the computer awake (on Windows):

```bash
python scripts/run_full.py                        # ~95 min (training: 6 models x 30 epochs)
```
Follow the progress from a second terminal:
```powershell
Get-Content outputs\logs\full_base.log -Wait -Tail 20      # Windows
tail -f outputs/logs/full_base.log                          # Linux / macOS
```
If a step fails, fix the cause and continue from that step: `python scripts/run_full.py --from 06`
(choices: `05`, `06`, `07`, `07b`, `08`).

> **Training overwrites the committed weights** in `data/models/full/`. To get the original weights back:
> `git checkout -- data/models`.

### D. Train the 8-view models (T8w7)

```bash
python scripts/run_full.py --variant T8w7         # 05 -> 06 -> 07 -> 08, ~6.5 h
```
Log: `outputs/logs/full_T8w7.log`. Batch size is 4 here (8 for 3 views), so that it fits in 4 GB of GPU memory.

### E. Extra seeds and selected models

```bash
# seeds 1 and 2 for avg + beltpulse (as in the report's seed table); the features already exist, so skip 05
python scripts/run_full.py --seed 1 --modes avg beltpulse --from 06     # ~30 min -> data/models/full_s1/
python scripts/run_full.py --seed 2 --modes avg beltpulse --from 06

# train only some models, or change the settings, with the training script directly
python src/06_train.py --modes beltpulse single
python src/06_train.py --variant T8w7 --modes avg --epochs 10 --batch 4 --lr 5e-4
python src/07_evaluate.py --variant T8w7
```
`06_train.py` options: `--variant`, `--modes`, `--epochs` (default 30, 25 for smoke tests), `--batch` (default 8 for 3 views, 4 for 8 views),
`--lr` (default 5e-4), `--seed` (seed N > 0 saves to `<run>_sN`, so seed 0 is kept), `--limit N` (smoke test on N training samples).
`07_evaluate.py` evaluates every model it finds in the run folder.

### F. Attention analysis, speed and the per-object test

```bash
python src/07c_attention_per_square.py    # glared vs clean view weight at the same square -> outputs/07_eval/attention_per_square.md
                                          # needs the features of both variants and the runs full, full_s1, full_s2, full_T8w7
python src/09_speed.py                    # ms per frame, 3 and 8 views -> outputs/09_speed/speed.txt  (needs a CUDA GPU)
python src/10_per_object.py --smoke       # one decision per object (smoke test only; uses the smoke100 detector from A)
```

### G. Rebuild labels and samples from scratch

Only needed if you change the belt-motion measurement, the labels or the sample rules. Run in this order:

```bash
python src/01_explore.py                  # pictures of the dataset -> outputs/01_explore/
python src/02_belt_motion.py              # belt shift per frame pair -> data/meta/motion/*.csv (reads all 26,460 frames)
python src/03c_propagate_labels.py        # keyframe boxes -> labels for every frame -> data/labels/boxes.json
python src/03d_view_labels.py             # draw the labels (pictures + one video per recording) -> outputs/03_labeling/
python src/03e_data_inventory.py          # per-video table -> docs/data_inventory.md
python src/04_build_samples.py            # 3-view samples + synthetic glare -> data/samples/samples.json
python src/04b_build_samples_multi.py     # 8-view samples -> data/samples/samples_T8.json
```
Then continue with B, C or D. Steps 03c, 04 and 04b are seeded, so they give exactly the committed files.

The **labelling steps themselves** (`03a_select_keyframes.py`, `03b_llm_label_sheets.py`, `03f_extra_keyframes.py`) make the
keyframe pictures and contact sheets that were labelled by hand (an LLM drew boxes, a human reviewed them).
The boxes are stored in `data/labels/keyframe_boxes_llm.json`. You do not need these steps unless you label new keyframes.
How the labelling works: [docs/03_labeling.md](docs/03_labeling.md).

### H. Rebuild the report and slides

Not needed to run the project. The submitted PDFs are in `final_submission/`.

- Report: MiKTeX or TeX Live. In `final_submission/paper/`, run `pdflatex main.tex` twice.
- Slides: Node.js. Run `npm install` once in `reports/final_report/`, then `node final_submission/slides/build.js` from the project root.

## 5. Where the results go

| path | content |
|---|---|
| `outputs/07_eval/<run>/metrics.md` | **the main numbers**: object IoU, F1, AP, recall under glare, votes, per test video |
| `outputs/07_eval/<run>/examples_XX.jpg`, `pr_curves.png`, `attention.png` | pictures for the report |
| `outputs/06_train/<run>/curves.png`, `log.json` | training loss and validation IoU per epoch |
| `outputs/08_attention/<run>/` | where attention looks, per square |
| `outputs/logs/` | logs of `run_full.py` (not in git) |
| `data/models/<run>/<mode>.pt` | trained weights |
| `data/features/all/` | ResNet feature cache, shared by all runs (not in git; safe to delete, step 05 rebuilds it) |

Run names: `full` (3 views, seed 0), `full_s1` and `full_s2` (seeds 1 and 2), `full_T8w7` (8 views), `smoke<N>` (smoke tests).
The full map from report tables to files is in [outputs/README.md](outputs/README.md).

## 6. Troubleshooting

| problem | fix |
|---|---|
| `FileNotFoundError: ...data/raw/ironore/image-files` | the dataset is missing or one folder too deep. See [section 2](#2-get-the-dataset), then run `scripts/check_setup.py`. |
| `FileNotFoundError: ...data/features/all/....npy` | step 05 has not been run for this variant / limit. Run `05_extract_features.py` with the same `--variant` and `--limit`. |
| `check_setup.py` says "no CUDA GPU" although you have one | you installed the CPU build of PyTorch. Reinstall with the CUDA command from Install step 3. Check with `python -c "import torch; print(torch.cuda.is_available())"`. |
| `CUDA out of memory` | lower the batch size: `python src/06_train.py --batch 4` (3 views) or `--batch 2` (8 views); for step 05: `--batch 8`. |
| downloading the ResNet-18 weights fails | step 05 needs internet once. The file is cached in `~/.cache/torch/hub/checkpoints/`. |
| a long run stops when the laptop sleeps | `run_full.py` keeps Windows awake, but closing the lid still sleeps the laptop unless the lid action is "Do nothing". Run long jobs from a normal terminal window rather than inside an editor, so that closing the editor does not end them. |
| `Activate.ps1 cannot be loaded because running scripts is disabled` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or skip activation and call `.venv\Scripts\python` directly. |
| you want the committed results back after experimenting | `git checkout -- data/models outputs` |
