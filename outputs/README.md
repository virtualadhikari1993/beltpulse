# Results (`outputs/`)

Everything the pipeline produced, one folder per step (the step numbers match `src/`).
Final report: [final_submission/BeltPulse_Report.pdf](../final_submission/BeltPulse_Report.pdf).

## Run names

| run folder | what it is |
|---|---|
| `full` | 3 views, 3 × 3 window, seed 0: **the main 3-view run** |
| `full_s1`, `full_s2` | same as `full`, seeds 1 and 2 (`avg` and `beltpulse` only) |
| `full_T8w7` | 8 views, 7 × 7 window, seed 0: **the main 8-view run** |
| `smoke*` | small debug runs on a subset (not reported) |

## Where each number in the report comes from

| report item | file |
|---|---|
| Table I (split, sample counts) | `logs/` (not in git) and [07_eval/full/metrics.md](07_eval/full/metrics.md), [07_eval/full_T8w7/metrics.md](07_eval/full_T8w7/metrics.md) |
| Table III (main results), Fig. 5 | [07_eval/full/metrics.md](07_eval/full/metrics.md) (3 views), [07_eval/full_T8w7/metrics.md](07_eval/full_T8w7/metrics.md) (8 views) |
| Table IV (seeds) | `07_eval/full`, [07_eval/full_s1](07_eval/full_s1/metrics.md), [07_eval/full_s2](07_eval/full_s2/metrics.md) |
| Table V (per video, 8 views) | [07_eval/full_T8w7/metrics.md](07_eval/full_T8w7/metrics.md), section "Per test video" |
| Fig. 6 (glare example) | [07_eval/full/examples_02.jpg](07_eval/full/examples_02.jpg) |
| Fig. 7 (attention at the same square) | [07_eval/attention_per_square.md](07_eval/attention_per_square.md) (`src/07c_attention_per_square.py`) |
| Speed (Sec. III-F) | [09_speed/speed.txt](09_speed/speed.txt) (`src/09_speed.py`) |
| Belt motion (Sec. II-C) | [02_belt_motion/summary.txt](02_belt_motion/summary.txt), one `dx_*.png` per video |
| Labels (Sec. II-D) | [03_labeling/](03_labeling/): contact sheets, keyframe boxes, propagation videos, rolling corrections |
| Regions per object (Lim. v) | [07_eval/full/multi_object.md](07_eval/full/multi_object.md) |
| Training curves | `06_train/<run>/curves.png` |
| Attention inside the window | [08_attention/full_T8w7/](08_attention/full_T8w7/) |

## Folders

| folder | content |
|---|---|
| `01_explore` | first look at the dataset |
| `02_belt_motion` | belt shift per frame pair (phase correlation) |
| `03_labeling` | LLM keyframes, contact sheets, propagated and corrected labels |
| `04_samples` | multi-view samples and synthetic glare examples |
| `05_features` | feature-cache checks (the features themselves are not in git) |
| `06_train` | training curves and logs per run |
| `07_eval` | test metrics, per-video tables, votes, PR curves, example pictures |
| `08_attention` | attention maps per square |
| `09_speed` | timing on the laptop RTX 3050 |
| `10_per_object` | smoke test only, not part of the reported pipeline |

Trained weights: [../data/models/](../data/models/) (same run names). Labels: [../data/labels/](../data/labels/).
