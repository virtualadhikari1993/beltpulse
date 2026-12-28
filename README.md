# BeltPulse-Net

**Finding foreign objects under glare and rolling on an iron-ore conveyor belt, using the belt's own motion.**
IITH MTech term project · final evaluation, December 2026

**[Final report (PDF)](final_submission/BeltPulse_Report.pdf)** ·
**[Slides (PDF)](final_submission/BeltPulse_Slides.pdf)** ([PPTX](final_submission/BeltPulse_Slides.pptx)) ·
[Submission folder and links](final_submission/README.md) ·
[Results index](outputs/README.md) ·
**[How to run it yourself](RUNNING.md)** ·
[Repository guide](#repository-guide)

<img src="docs/report/img/glare_examples.jpg" alt="Conveyor frames with synthetic glare spots and foreign objects among the ore" width="100%">

*Dataset frames with synthetic glare spots of the kind used in training.*

---

## Summary

A single top camera watches an iron-ore belt for foreign objects: wood, plastic, tools and wrong ore types (canga, jaspilito).
A glare spot or motion blur can wipe out an object in one frame. The belt moves at a measurable speed, though, so the same object shows up in many frames
at a predictable position. **BeltPulse-Net lines those frames up using the belt's motion and combines them**, so one bad frame matters less.

| | result (test set: 5 videos never seen in training) |
|---|---|
| **Goal met** | Objects are detected under glare, motion blur and rolling. **Every belt-aligned multi-view model beats the single-frame model.** |
| Best object IoU | **0.682** (8 views, feature average) vs **0.622** for one frame |
| Object squares hidden under glare that are found | **0.88** vs 0.81 (8 views) · 0.85 vs 0.64 (3 views) |
| Belt alignment | **+0.02 to +0.04** IoU overall, **+0.12** on one video (`canga3`), at no training cost |
| Cross-frame attention | **Same accuracy as feature averaging** (0.626 vs 0.620 over 3 seeds) with a **3× smaller seed spread** (sd 0.011 vs 0.033); a glared view gets about a third of a clean view's weight at the same square |
| Speed | ≈ 10 ms per frame (≈ 100 fps) for 3 views, 15–18 ms (55–68 fps) for 8 views, on a laptop RTX 3050: enough for every second frame of the 120 fps camera ([outputs/09_speed](outputs/09_speed/speed.txt)) |

---

## 1. The problem

- **What we look for:** wood, plastic, tools and wrong ore types among iron ore.
- **Why one frame is not enough:** a glare spot or motion blur can wipe out the object in that frame.
- **What we can use:** the belt moves steadily along X, so the same object appears in many frames at a predictable position.
- **Complication:** rocks roll and sticks rotate, so they don't move exactly with the belt.
- **Output:** for each frame, which squares of the image contain an impurity (a 22 × 40 grid).

## 2. Data

[Mendeley *In-lab Image Dataset of Foreign Objects and Anomalies in Iron Ore Conveyor Belts*](https://data.mendeley.com/datasets/s25x2bnshz/1) (CC BY 4.0):
**19 videos**, 1280 × 720, **26,460 frames**; the authors flag 2,990 frames as "has object" but give **no object locations**.
The dataset does include a small YOLO set with hand-drawn boxes, but those boxes mark the belt region (one class, `conveyor`), used for cropping. They do not mark the foreign objects.

| split | videos | 3-view samples | 8-view samples |
|---|---|---|---|
| train | 11 videos (iron_ore 1/2/5/6, 7_wood 1/2, canga2, jaspilito 1/3, things 1/2) | 2,716 | 2,644 |
| validation | canga, jaspilito_2, iron_ore_3 | 470 | 458 |
| test (never seen) | 7_wood_3, canga3, **jaspilito_4** (real glare + rolling), things_3, iron_ore_4 (ore only) | 508 | 490 |

<img src="docs/report/img/anomaly_samples.jpg" alt="Frames with foreign objects" width="100%">

---

## 3. Method

<img src="docs/report/img/pipeline.png" alt="Pipeline: raw frames, belt motion, labels, samples, frozen ResNet features, training of six models, evaluation, attention analysis, impurity map per frame" width="100%">

*Teal = trained · amber = fixed physics or rule (no learning) · grey = data or frozen pretrained network.*

### 3.1 Belt motion
Phase correlation between consecutive frames gives the belt shift in pixels. The vertical shift is ≈ 0 in all 19 videos, so the belt moves along X only.
The speed ranges from ~0 (belt stopped) to 48 px per frame. The shift is used twice: to copy labels between frames, and to line up views inside the model.

<img src="docs/report/img/belt_speed.png" alt="Median belt speed per video" width="80%">

### 3.2 Labels: drawn by an LLM, propagated by physics, reviewed by a human
No location labels existed, so they were built in four steps:
1. **LLM keyframe boxes:** an LLM (Claude) drew boxes on 67 keyframes read from contact sheets.
2. **Belt-physics propagation:** the boxes were copied to neighbouring frames using the measured belt shift (2,858 more frames).
3. **Rolling correction:** two-keyframe blending, plus 24 extra LLM keyframes where objects roll (flagged when the copied box is > 60 px off). Flagged intervals dropped from 14 to 7.
4. **Human review:** all labels were reviewed by eye before the final training runs and kept as the final labels.

Result: **2,949 labelled frames, 3,355 object boxes.**

<img src="docs/report/img/label_correction.jpg" alt="Rolling correction: red is the plain physics copy, green is the two-keyframe correction" width="100%">

*A rolling canga rock: red = plain physics copy, green = two-keyframe correction.*

### 3.3 From a camera frame to a training sample
Frames are resized from 1280 × 720 to 640 × 352, which is 40 × 22 squares of 16 px. A frozen ResNet-18 (up to layer3) gives 256 numbers per square.
A square counts as "object" if at least 25 % of it lies inside a box.

<img src="docs/report/img/sample.png" alt="Camera frame to model photo to features to one training sample with answer grid" width="100%">

| | 3-view variant | 8-view variant (T8w7) |
|---|---|---|
| views per sample | t − k, t, t + k | t − 3k … t + 4k |
| k | smallest gap where the belt moved ≥ 96 px (at most 12) | ≥ 64 px (at most 12) |
| attention search window | 3 × 3 squares | 7 × 7 squares (meant to follow objects that roll off the belt path) |
| simulated glare | one random view (train); view t in half of test | each view with p = 0.3 (train and test); view t forced in half of test, so 65 % of test targets are glared |

### 3.4 The per-frame model (269k trainable parameters; 274k with 8 views)
<img src="docs/report/img/model.png" alt="Bottleneck and belt alignment, then two paths: fixed fusion into one map followed by local attention (avg, median, glareskip, single), or all views kept for cross-frame attention (beltpulse, noalign); both continue into spatial attention over all 880 squares and the head" width="100%">

Every model has the same two attention blocks; only what block 1 sees differs:
- **Block 1** (4 heads × 24, then a feed-forward network). In `beltpulse` and `noalign` it is **cross-frame attention**: each square of view t looks at the same 3 × 3 / 7 × 7 window in every view and weighs the views. In `avg`, `median` and `glareskip` the views are first combined by a fixed rule into one map (in `single` there is only view t), so block 1 is **local attention**: each square looks at its neighbours in that one map.
- **Block 2, spatial attention** (a standard transformer layer). Every square attends to all 880 squares of the frame, for object shape and context. It is identical in all six models; its own contribution was not measured (next step E16).

| block | parameters |
|---|---|
| position embeddings (880 squares × 96, used by block 2) | 84,480 |
| block 2: spatial attention + its feed-forward | 74,784 |
| block 1: attention (q/k/v/o, 4 heads × 24) | 38,400 |
| block 1: feed-forward + norms | 37,536 |
| bottleneck 256 → 96 | 34,176 |
| head | 97 |

### 3.5 Kinematic alignment
Each view is slid by the belt shift, so the object sits in the same square in every view. This is fixed physics with no parameters.
A search window around each square absorbs rolling and labelling error.

<img src="docs/report/img/alignment.png" alt="Before alignment the rock is in different columns; after alignment it is in the same column in every view" width="100%">

### 3.6 Cross-frame attention: a learned trust weight per view
This is block 1 in `beltpulse` and `noalign`. The learned matrices W_q and W_k turn patches into queries and keys. A softmax over the match scores gives weights that sum to 1.
A glared view gets a low weight, so the blend relies on the clean views.

<img src="docs/report/img/trust.png" alt="Query and key matrices give match scores 4.0, 0.0 and 3.6; softmax gives weights 0.59, 0.01 and 0.40" width="100%">

### 3.7 Six trained models and four voting baselines
All models share the backbone, bottleneck, both attention blocks, head, loss and training schedule (the same 269k parameters). **Only the fusion step differs:** a fixed rule before block 1 (then block 1 attends locally), or learned weights inside block 1 (cross-frame).

<img src="docs/report/img/baselines.png" alt="Combine-then-decide (trained fusion) versus decide-then-combine (votes)" width="100%">

| model | how the views are combined |
|---|---|
| `single` | target frame only (reference) |
| `avg` | aligned feature average |
| `median` | aligned feature median |
| `glareskip` | average, skipping washed-out views (fixed rule) |
| `noalign` | cross-frame attention, no belt alignment |
| `beltpulse` | cross-frame attention with belt alignment |
| votes | `single` answers aligned, then OR / 2-of-N / majority / mean (no training) |

**BeltPulse-Net is the whole system:** belt motion, physics labels, aligned multi-view samples and the fusion models. Cross-frame attention is one of its fusion options.

### 3.8 Training
| setting | value |
|---|---|
| loss | BCE (object squares weighted × 5) + Dice |
| optimiser | AdamW, lr 5e-4, weight decay 1e-2, cosine schedule, 30 epochs |
| batch | 8 (3 views), 4 (8 views) |
| checkpoint | best validation object IoU |
| hardware / time | laptop RTX 3050 4 GB · 94 min for 6 models (3 views) · 6.2 h for 6 models (8 views) |

<img src="docs/report/img/curves_8view.png" alt="Training loss and validation IoU per epoch, 8-view run" width="100%">

---

## 4. Results

Metric: **object IoU**, the overlap between predicted and true impurity squares, pooled over all test samples.
**Recall under glare** is the share of object squares hidden by glare in the target frame that are still found.

### 4.1 Three views: every trained multi-view model beats the single frame
<img src="docs/report/img/bench_3view.png" alt="3-view test IoU per model" width="80%">

- Feature averaging gains **+0.075 IoU** over the single frame at seed 0 (0.658 vs 0.583; +0.037 averaged over 3 seeds). Recall under glare rises from 0.64 to 0.85.
- **Combine-then-decide wins when aligned:** `avg`, `beltpulse` and `glareskip` beat every vote on single-frame answers (best vote 0.620); `median` ties it and `noalign` falls just below. The OR vote finds the most hidden squares (0.91) but raises false alarms 1.7×.

### 4.2 Eight views: the gains grow, and alignment matters more
<img src="docs/report/img/bench_8view.png" alt="8-view test IoU per model" width="80%">

- Best: **0.682** (feature average, AP 0.892). Cross-frame attention reaches 0.666.
- Belt alignment adds **+0.040** (attention 0.666 vs noalign 0.626).
- Voting catches up: with 8 views the few glared views of a sample are outvoted by the clean ones, and the mean vote (0.671) beats every fusion model except averaging.
- Without alignment, `noalign` is only level with the single frame (0.626 vs 0.622).

### 4.3 More views help every trained multi-view model
<img src="docs/report/img/views_3_vs_8.png" alt="3 views vs 8 views per model" width="100%">

The 3-view numbers for feature average and cross-frame attention are 3-seed means. Test sets differ slightly (508 vs 490 samples), so compare trends.
The single frame only ever sees one view, so its change reflects the slightly different test set.

### 4.4 Cross-frame attention ≈ feature averaging, with a 3× smaller seed spread
<img src="docs/report/img/seeds.png" alt="Test IoU by training seed" width="70%">

| test object IoU (3 views) | seed 0 | seed 1 | seed 2 | mean ± sd |
|---|---|---|---|---|
| feature average (`avg`) | 0.658 | 0.599 | 0.604 | 0.620 ± 0.033 |
| cross-frame attention (`beltpulse`) | 0.635 | 0.629 | 0.614 | **0.626 ± 0.011** |

- **Equivalent accuracy:** the 0.006 gap is far inside the seed-to-seed spread.
- **More reliable to train:** any single run lands close to the mean (three seeds: indicative, not proven).
- **False alarms:** fewer on four of five test videos for seeds 0–1 (e.g. `things_3`: ~2,900 vs 5,400–6,300 squares on seeds 1–2), but not for seed 2, and more than averaging with 8 views.
- Trade-off: averaging keeps slightly higher recall under glare (0.85–0.87 vs 0.77–0.83).

### 4.5 Under (synthetic) glare, the object is kept and far less glare is marked
Columns: three input views · truth (green) · single-frame prediction (red) · multi-view (cross-frame attention) prediction (red).
The single-frame model marks much of the glare blob as an object; the multi-view model far less.

<img src="docs/report/img/example_glare_1.jpg" alt="Example under glare 1" width="100%">
<img src="docs/report/img/example_glare_2.jpg" alt="Example under glare 2" width="100%">
<img src="docs/report/img/example_glare_3.jpg" alt="Example under glare 3, 8 views" width="100%">

### 4.6 Real glare, motion blur and rolling: the hardest test video
`jaspilito_4` is the only test video with real (not simulated) glare, strong motion blur and two rolling intervals. About half of its test samples also carry simulated glare.

<img src="docs/report/img/real_glare_rolling.png" alt="jaspilito_4 IoU per model, 3 vs 8 views" width="100%">

- **Detected under real glare and rolling:** with 8 views `avg`, `median` and `beltpulse` reach 0.73–0.75 IoU and the mean vote 0.76 on this video (single frame: 0.63 with 3 views, 0.70 with 8). So here the gain comes from aligning several views, not from learned weights.
- With 3 views the trained fusion models reach 0.70–0.74 vs 0.628 (best: `median`, 0.735).
- The **7 × 7 search window** may help attention follow an object that drifts off the belt path (not tested separately).
- **Alignment is decisive on `canga3`:** attention 0.730 vs noalign 0.612 (3 views), 0.726 vs 0.607 (8 views), with about 1,600 vs 3,800 false-alarm squares (8 views).

### 4.7 What cross-frame attention learned: distrust glared views
<img src="docs/report/img/attention_weights.png" alt="Attention weight of the glared view vs clean views at the same glared object square" width="70%">

Compared at the same square: at every glared object square, the glared view's weight vs the mean weight of the valid clean views there ([outputs/07_eval/attention_per_square.md](outputs/07_eval/attention_per_square.md), `src/07c_attention_per_square.py`).
- **3 views:** a glared view gets about a third of a clean view's weight (seed 0: 0.160 vs 0.490; seeds 1–2: 0.126 vs 0.510, 0.194 vs 0.467; equal weights would be 0.33).
- **8 views:** glared 0.087 vs clean 0.158, about half (equal weights would be 0.125). With many clean views available, the model needs to single out glare less.
- **Learned, not hand-coded:** no glare label was given; the model found this from the detection task alone.

<img src="docs/report/img/attention_square.jpg" alt="Attention inside each 7 by 7 window for one square across eight views" width="60%">

*One square under glare, 8 views: yellow = where attention looks inside each 7 × 7 window; cyan dot = its centre of mass.*

### 4.8 Per test video (8 views)
Each cell is object IoU / false-alarm squares. `iron_ore_4` is ore only, so any detection there is a false alarm; about 152,200 squares were scored on it.

| model | 7_wood_3 | canga3 | jaspilito_4 | things_3 | iron_ore_4 false alarms |
|---|---|---|---|---|---|
| single frame | 0.555 | 0.679 | 0.705 | 0.654 | 220 |
| single + mean vote | 0.587 | 0.759 | **0.756** | 0.702 | 53 |
| median | 0.564 | 0.717 | 0.730 | 0.685 | 29 |
| glareskip | 0.581 | 0.723 | 0.538 | 0.702 | 21 |
| noalign | **0.614** | 0.607 | 0.678 | 0.638 | **0** |
| cross-frame attention | 0.601 | 0.726 | 0.751 | 0.707 | 518 |
| feature average | 0.595 | **0.769** | 0.747 | **0.731** | 25 |

- Every aligned multi-view model beats the single frame on `canga3`, `things_3` and `7_wood_3`, and all except `glareskip` do on `jaspilito_4`. `noalign` (no belt alignment) falls below the single frame on `canga3`, `jaspilito_4` and `things_3`.
- False alarms stay small: even the highest, 518 squares, is 0.3 % of the ore-only video.
- `glareskip`'s fixed whiteness rule breaks down on `jaspilito_4` with 8 views (0.538, vs 0.716 with 3 views): with several glared views per sample it drops views that still show the object.

---

## 5. Conclusions

1. **The goal is met.** Foreign objects are detected under glare, motion blur and rolling by fusing belt-aligned views. Every belt-aligned multi-view model beats the single frame
   (8 views: 0.682 vs 0.622 IoU; recall under glare 0.88 vs 0.81).
2. **Belt alignment works.** The physics shift adds +0.02 (3 views) to +0.04 (8 views) IoU, and +0.12 on `canga3`, at no training cost.
3. **More views help.** 8 views with a 7 × 7 window beat 3 views for every trained multi-view model.
4. **Cross-frame attention ≈ feature averaging in accuracy, with a 3× smaller seed spread.** It gives a readable trust weight per view; its false alarms are not lower in general.
5. **Speed:** ≈ 100 fps (3 views) and 55–68 fps (8 views) on a laptop GPU, so every second frame of the 120 fps camera can be scored.

## 6. Limitations

- **Labels:** LLM boxes are about ±30–50 px (a visual estimate). They were reviewed by eye, but square-level IoU is still limited by box precision. Labels are copied with the same belt shift the aligned models use.
- **Seeds:** there are 3 seeds for `avg` and `beltpulse` at 3 views; the 8-view run is one seed, so gaps under ~0.03 there are not significant.
- **Counting:** counting objects by connected blobs is weak (1.63 regions per object, exact count 55 %), so the output is a per-square impurity map, not an object count.
- **Validation vs test:** validation IoU (0.71–0.77) is above test (~0.65). The test videos are harder, validation has only 3 videos, and the checkpoint is chosen on validation.
- **Rolling:** rolling is covered by the test video and the wide window, but there is no separate rolling-only score yet.
- **Simulated glare:** most glare is painted on, by the same generator in training and test. `jaspilito_4` is the only real-glare test video (half its samples also carry simulated glare), and multi-view still gains +0.03 to +0.11 IoU there.
- **Speed:** the network does not keep up with every frame of the 120 fps camera; phase correlation and decoding are not included in the timing.

## 7. Next steps

1. **Live use:** estimate the belt shift from past frames only; the future views add about 4k frames of latency, or use only past views (needs retraining).
2. **Rolling score (E15):** score the flagged rolling intervals separately.
3. **More 8-view seeds** for averaging and attention.
4. **Stronger backbone (E14):** DINOv2 features instead of frozen ResNet-18.
5. **Spatial-transformer test (E16):** train without the spatial transformer to measure what it adds (with its position embeddings, 59 % of the parameters).
6. **Operating point:** tune the decision threshold for high recall vs few false alarms.

---

## Repository guide

**New here?** Start with [docs/00_simple_overview.md](docs/00_simple_overview.md), the whole project in plain words.
Per-video numbers are in [docs/data_inventory.md](docs/data_inventory.md), the full evaluation write-up is in [docs/07_evaluation.md](docs/07_evaluation.md),
and ideas beyond the core pipeline are in [docs/extensions.md](docs/extensions.md).

| # | Activity | Script(s) | Notes |
|---|----------|-----------|-------|
| 01 | Look at the data | `src/01_explore.py` | [docs/01_data_exploration.md](docs/01_data_exploration.md) |
| 02 | Measure belt motion | `src/02_belt_motion.py` | [docs/02_belt_motion.md](docs/02_belt_motion.md) |
| 03 | Labels: LLM keyframes, physics propagation, rolling correction, human review | `src/03a`–`03f` | [docs/03_labeling.md](docs/03_labeling.md) |
| 04 | 3-view samples + simulated glare | `src/04_build_samples.py` | [docs/04_build_samples.md](docs/04_build_samples.md) |
| 04b | 8 views + 7 × 7 window (variant `T8w7`) | `src/04b_build_samples_multi.py` | [docs/04b_multiview.md](docs/04b_multiview.md) |
| 05 | Extract & cache ResNet features | `src/05_extract_features.py` | [docs/05_features.md](docs/05_features.md) |
| 06 | Train the six models (`--seed N` for extra seeds) | `src/model.py`, `src/dataset.py`, `src/06_train.py` | [docs/06_model_and_training.md](docs/06_model_and_training.md) |
| 07 | Evaluate (+ votes, AP, per video; attention at the same square) | `src/07_evaluate.py`, `src/07b_multi_object.py`, `src/07c_attention_per_square.py` | [docs/07_evaluation.md](docs/07_evaluation.md) |
| 08 | Look inside the attention | `src/08_explain_attention.py` | [docs/08_attention_explained.md](docs/08_attention_explained.md) |
| 09 | Speed check | `src/09_speed.py` | ≈ 10 ms/frame (3 views), 15–18 ms (8 views) on RTX 3050: [outputs/09_speed/speed.txt](outputs/09_speed/speed.txt) |
| 10 | One decision per object (smoke test only; not part of the reported pipeline) | `src/10_per_object.py` | [docs/10_per_object.md](docs/10_per_object.md) |
| 11 | Final report: slides + this page | `reports/final_report/` | [docs/11_final_report.md](docs/11_final_report.md) |
| 12 | Literature review (14 papers, one-click PDF links + summaries) | `literature/` | [docs/12_literature_review.md](docs/12_literature_review.md) |

### Quick start
**Full step-by-step instructions (install, dataset, every variant, troubleshooting): [RUNNING.md](RUNNING.md).**

```powershell
git clone https://github.com/virtualadhikari1993/beltpulse.git; cd beltpulse
python -m venv .venv; .venv\Scripts\Activate.ps1          # Linux/macOS: source .venv/bin/activate
python -m pip install -r requirements.txt
python -m pip install torch==2.5.1 torchvision==0.20.1 --index-url https://download.pytorch.org/whl/cu121   # or the CPU build
# download https://data.mendeley.com/datasets/s25x2bnshz/1 and unpack it so that data/raw/ironore/image-files/ exists
python scripts/check_setup.py                             # says what is missing

python src/05_extract_features.py                         # ResNet features (once, ~15-30 min)
python src/07_evaluate.py                                 # evaluate the committed weights -> outputs/07_eval/full/metrics.md
python scripts/run_full.py                                # or retrain: 3 views, 05 -> 06 -> 07 -> 07b -> 08 (~95 min)
python scripts/run_full.py --variant T8w7                 # 8 views + 7x7 window (~6.5 h)
```
Labels, belt motion, samples and trained weights are committed; only the raw dataset (6 GB) and the feature cache are not.

### Folder layout
```
data/raw/ironore/   original dataset (not in git)
data/labels/        keyframes, keyframe boxes, propagated boxes
src/                one script per step, numbered; common.py = shared helpers
scripts/            unattended runner (run_full.py), setup check (check_setup.py) and queues
outputs/<step>/     pictures and metrics produced by each step
docs/               one note per activity; docs/index.html = older web version of the report
reports/            earlier slide decks and the builders of the figures
final_submission/   submitted report (PDF + LaTeX) and slides (PPTX + PDF)
```
