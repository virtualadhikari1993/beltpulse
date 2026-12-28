# Data (`data/`)

The raw videos come from the public Mendeley dataset
[In-lab Image Dataset of Foreign Objects and Anomalies in Iron Ore Conveyor Belts](https://data.mendeley.com/datasets/s25x2bnshz/1)
(Sousa et al., 2025, CC BY 4.0, doi 10.17632/s25x2bnshz.1). They are not stored here: download the zip and unpack it into `data/raw/ironore/`, so that `data/raw/ironore/image-files/<video>/` exists
(exact layout and commands: [../RUNNING.md, section 2](../RUNNING.md#2-get-the-dataset); check with `python scripts/check_setup.py`).

What this folder holds (all made by this project):

| folder / file | content |
|---|---|
| `labels/keyframes.csv`, `labels/keyframes_extra.csv` | the 67 + 24 keyframes the LLM labelled |
| `labels/keyframe_boxes_llm.json` | LLM-drawn boxes on the keyframes |
| `labels/boxes_plain.json` | boxes copied along the belt by the measured shift (no rolling correction) |
| `labels/boxes.json` | **final labels**: 2,949 frames, 3,355 boxes (with rolling correction, reviewed by eye) |
| `labels/rolling_flags.csv` | keyframe pairs still flagged as rolling (7) |
| `meta/motion/` | belt shift per frame pair, per video |
| `samples/samples.json`, `samples/samples_T8.json` | 3-view and 8-view samples, including the stored synthetic glare |
| `samples/subset_<run>.json` | the samples used by each run (train / val / test split by video) |
| `models/<run>/*.pt` | trained weights for each run (see [../outputs/README.md](../outputs/README.md) for run names) |

Not in git: `raw/` (original videos, 6 GB) and `features/` (cached ResNet features, rebuilt by `src/05_extract_features.py`).
