# 13 · Final submission plan (term project, final evaluation)

Source: `instructions.txt` and the `HealthCom2024.zip` template (IEEE conference paper, `IEEEtran.cls`).

## What must be submitted (Google form)

| Form field | What we give | Status |
|---|---|---|
| Final title | "BeltPulse-Net: Belt-Aligned Multi-Frame Foreign-Object Detection on Iron-Ore Conveyor Belts" | fixed |
| Link: downloaded literature | Google Drive folder (https://drive.google.com/drive/folders/1qKQjC6lns9W2oE3kEQQw-povBJxNtSt7); also `literature/` on GitHub (CC BY PDFs committed, others linked) | done |
| Link: dataset | Mendeley DOI (raw, 6 GB, CC BY 4.0) + our labels/metadata (`data/meta`, `data/labels`, `data/samples`) | labels in git |
| Link: code | GitHub repo `virtualadhikari1993/beltpulse` (`src/`, `scripts/`) | pushed, but many changes not committed |
| Link: results | `outputs/` + trained weights `data/models/**/*.pt` (~34 MB), all on GitHub | done |
| Report PDF | IEEE template, LaTeX, **4–7 pages** | to do |
| Slides | **≤ 12 slides**, 7 required sections | 11-slide concise deck exists, needs restructuring |

Missing access to any of these is marked **negatively**.

## Decisions (2026-12-28)

- Author: **Rampukar Adhikari**, Roll **AI26MTECH12002**, IIT Hyderabad.
- Title kept as above.
- LaTeX compiled locally with MiKTeX (IEEEtran class from MiKTeX, not copied from the template).
- Everything shared through GitHub; where a licence forbids redistribution, only the link is given.
- `instructions.txt` and `HealthCom2024.zip` are **not** committed.
- New deliverables go in `final_submission/`: `paper/` (LaTeX → PDF), `slides/` (≤ 12-slide deck).

## Marking scheme (same for report and slides)

| Part | Marks | Report section | Slides |
|---|---|---|---|
| Introduction: motivation, prior work, context | 15 | I. Introduction (+ prior work) | 1 Motivation, (prior work on same/next slide) |
| Materials and methods: problem, goals, dataset, approach | 30 | II. Materials and methods | 2 Problem, 3 Dataset, 4 Method |
| Final results | 20 | III. Results | 5 Results |
| Discussion and conclusion, incl. **learning** | 20 | IV. Discussion, V. Conclusion | 6 Discussion/Learning, 7 Future work |
| Overall impression | 15 | figures, tables, consistency | same |

## Report: page budget (IEEE two-column, target ≈ 6 pages)

| Section | Pages | Content (already written in README / docs) | Figures / tables |
|---|---|---|---|
| Title, abstract, keywords | 0.4 | Summary of README | Fig 1: glare examples |
| I. Introduction | 0.8 | Problem, why glare/blur defeats single-frame, contributions list; prior work: belt FOD detectors (Luo, Fan, Chen, Jin), video aggregation (FGFA, STSN, SELSA), attention (Vaswani, non-local), anomaly detection (PatchCore), motion (Ren phase correlation) | — |
| II. Materials and methods | 2.2 | A. dataset (Mendeley, videos, splits); B. labels (LLM-drawn, human-reviewed); C. belt motion; D. samples/grid; E. per-frame model; F. kinematic alignment; G. cross-frame attention; H. baselines and training; I. metrics | Fig 2 pipeline, Fig 3 model, Fig 4 alignment; Table I dataset/splits |
| III. Results | 1.5 | 3-view and 8-view results, alignment gain, attention vs averaging + seed stability, glare recall, per-video, speed | Table II main results, Fig 5 baselines, Fig 6 trust weights, Table III per video |
| IV. Discussion | 0.6 | What worked and why; what did not (attention ≈ averaging); limitations; **learning** (explicit list) | — |
| V. Conclusion and future work | 0.3 | | — |
| References | 0.5 | 14 papers, IEEE style | — |

## Slides: 12 slides max

| # | Slide | Section required |
|---|---|---|
| 1 | Title (name, roll no, course) | — |
| 2 | Motivation: glare and blur hide objects on the belt | 1 Motivation |
| 3 | Prior work and the gap | 1 Motivation / context |
| 4 | Problem statement and specific goals | 2 Problem |
| 5 | Dataset and labels | 3 Dataset |
| 6 | Method: pipeline overview | 4 Method |
| 7 | Method: alignment and cross-frame attention | 4 Method |
| 8 | Results: 3 views vs 8 views vs single frame | 5 Results |
| 9 | Results: glare, alignment, what attention learned | 5 Results |
| 10 | Discussion and learning | 6 Discussion/Learning |
| 11 | Future work | 7 Future work |
| 12 | Links: literature, data, code, results + thank you | — |

## Phases

1. **Freeze the content.** Commit and push the work in progress; check that numbers in README, docs and decks agree; decide on the final title.
2. **LaTeX setup.** Install a LaTeX distribution (or use Overleaf); use the `IEEEtran` class shipped with MiKTeX; compile the template once.
3. **Write the report** in `final_submission/paper/main.tex`, section by section, reusing the README text in shortened form; export figures as PDF/PNG at column width.
4. **Compile and check**: 4–7 pages, figures readable, every figure and table referenced, references complete.
5. **Slides**: new deck in `final_submission/slides/`, built from the 12-slide outline above (reusing `build_short.js` styling), export `.pptx` (+ PDF copy).
6. **Shareable links**: GitHub repo public (code, outputs, labels); literature (CC BY PDFs + links), trained weights; add a links section to README.
7. **Final check and submit**: open every link in a private browser window, fill the form.
