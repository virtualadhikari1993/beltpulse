# 15 · External review (8.5/10): what was changed

An external review of the 7-page report and 12-slide deck (2026-12-28) found the project sound and asked for tighter, more precise claims, not new experiments. Every item in its checklist was addressed by rewording; no numbers changed and nothing was retrained.

| # | Review comment | Change in the report (`final_submission/paper/main.tex`) | Change in the slides (`final_submission/slides/build.js`) |
|---|---|---|---|
| 0 | State the research question explicitly | New subsection *Research question* at the end of the introduction, quoting the reviewer's question; the goals G1–G4 now "break the research question down"; the Discussion and Conclusion answer it | Slide 4 opens with the research question (the task is a smaller second line); slide 12 starts with "Research question answered: yes, on this dataset" |
| 1 | Label generation and alignment share the belt shift (circularity) | Limitation (vii) rewritten in full; an independently annotated subset is added to future work; learning point 4 mentions it | Slide 11: first limitation |
| 2 | Don't claim attention is better | "comparable accuracy", "lower *observed* seed spread", "three seeds are too few to show stability" (abstract, Sec. III-C, Discussion) | Slide 10 title "attention ≈ averaging in accuracy"; bullets reworded; slide 12 card |
| 3 | Throughput is not latency | Sec. III-F renamed "False alarms, speed and latency": 60 fps stream, look-ahead of up to 12/48 frames (0.1/0.4 s), phase correlation and decoding excluded; abstract qualified | Slide 12 card "Model throughput … excludes preprocessing and look-ahead latency" |
| 4 | Rolling-object claims overstated | G2 is now "tolerate"; Sec. III-D adds the reviewer's qualification; the Conclusion no longer says rolling "no longer hides" objects | Title slide subtitle drops "rolling"; slide 9 title "real glare is encouraging" and a rolling bullet |
| 5 | "Physics is cheaper and more reliable" too general | Discussion: "In this conveyor-belt setting, the dominant motion can be estimated with a simple, parameter-free technique" | Slide 11 notes and interpretation bullet |
| 6 | Six learning points → four | Exploit domain knowledge; establish strong baselines; validate experimental robustness; understand data limitations | Slide 11: 2 × 2 grid |
| 7 | Discussion and Conclusion repeat each other | Conclusion cut to the answer and two main numbers | Slide 12 simplified |
| 8 | Future work in four groups | Real-time deployment; robustness; model improvements; experimental validation (+ independent annotation) | Slide 12 |
| 9 | Three explicit contributions | Contributions list: Data, Method, Experiments | — |
| 10 | Results framework, 8-view single seed | One-paragraph intro to Sec. III: pooled / per video / ore-only false alarms; 8-view = one seed | Slide 8 bullet |
| 11 | "Every belt-aligned multi-view model wins" | "every trained belt-aligned fusion model … on pooled test IoU" (the OR vote at 8 views is below the single frame, so votes are excluded) | Slide 8 title, slide 12 |
| 12 | Slide 3: less literature inventory, more gap | — | Columns cut to three items each; gap card larger with a bold one-line summary |

Not done: moving implementation details into a configuration table. The reviewer suggested it only if space was needed; the report is at the 7-page limit but fits.

Result: report 7 pages (limit 4–7), deck still 12 slides. New idea for later: E20 in `docs/extensions.md`.

## Second external review (2026-12-28): checked claim by claim

Each claim was checked against `main.tex`, `build.js`, `outputs/07_eval/*/metrics.md` and the sample files before anything was changed.

**Not real (no change):**
- "Recall under glare 0.64 → 0.85 contradicts Table III (0.813 / 0.868)": 0.813 and 0.868 are the AP column; Rg is 0.637 → 0.850, as the text says. The abstract and slide 8 quote 0.81 → 0.88 *for 8 views*, which matches.
- "Fig. 5 / slide 8 show avg 0.620, Table III 0.658": intended. Table III is seed 0; the figure caption says its 3-view avg/attention bars are three-seed means.
- "Training-time typo", "Table III header misaligned", "references [13]/[14] merged": artefacts of the reviewer's PDF text extraction; the source and the LaTeX log are clean.

**Real, fixed:**

| # | Issue | Report | Slides |
|---|---|---|---|
| 1 | 3-view `jaspilito_4` number 0.628 not in any table | Sec. III-D: "(seed 0) … 0.628 for the single frame; these 3-view per-video numbers are in the repository results" | Slide 9: "3 views (seed 0): … vs 0.628 for one frame" |
| 2 | Ore-only false alarms include synthetic glare (8 views: 108 of 173 target views glared, 2.75 glared views per sample; 3 views: 98 of 185), never stated | Table V caption and Sec. III-F say so | Slide 11 limitation: "most glare is synthetic, also on the ore-only video (false alarms include glare spots)" |
| 3 | No reason given for leaving out learned-flow fusion (FGFA, STSN) | New limitation (viii); old (viii) is now (ix) | — |

**Already covered:** label/alignment circularity (limitation vii), the "illustrative numbers" note on slide 6, the 65 % synthetic test-glare share (Sec. II-F). Per-class and rolling-interval scores remain future work.

Result: report still 7 pages, deck still 12 slides.
