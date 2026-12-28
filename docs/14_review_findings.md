# 14 · Pre-submission review: report, slides, literature, materials

Reviewer stance: a strict course grader using the official rubric (Intro 15, Materials and methods 30, Results 20, Discussion and conclusion 20, Overall 15; materials access can cost marks).
Reviewed: `final_submission/BeltPulse_Report.pdf` (6 pages), `final_submission/paper/main.tex`, `final_submission/BeltPulse_Slides.pdf` (12 slides), `final_submission/README.md`, `literature/`, `outputs/`, repo links.

Severity: **H** = a grader is likely to notice it and take marks off (logic error, unsupported or contradicted claim). **M** = weakens a rubric section. **L** = polish.

---

## 1. Rubric scorecard (as submitted)

| Criterion | Max | Estimate | Main reasons |
|---|---|---|---|
| Introduction (motivation, prior work, context) | 15 | 12–13 | Clear motivation and a well-structured prior-work section with a stated gap. Loses marks for the over-strong "no conveyor-belt work fuses several frames" claim (only 4 belt papers cited) and a teaser figure (Fig. 1) that presents synthetic glare as real dataset frames. |
| Materials and methods | 30 | 23–25 | Very complete: dataset, split, physics, labels, sampling, network, equations, baselines, training, metrics. But the code shows three description errors: the 8-view test-glare protocol (F1), the 8-view step of 64 px rather than 96 (F2), and "labels corrected by hand", which nothing in the repo supports (F3). Also: label quality is never measured, the LLM is not named, the stopped-belt k = 12 cap is not mentioned, and Table II lists a 2-of-N vote that never appears in results. |
| Final results | 20 | 13–15 | Rich tables and figures, seeds reported, all table values verified. Loses marks for claims the tables contradict (H1–H4, H7), an attention-weight comparison over mismatched sets (H6/F7), no confidence intervals, and "real glare" evidence that mixes in synthetic glare. |
| Discussion and conclusion (incl. learning) | 20 | 16–17 | Explicit limitations and a strong "What I learned" list. Two learning bullets and the interpretation paragraph contradict the results (H2, H3, H4). |
| Overall impression | 15 | 12–13 | Professional, consistent IEEE report and clean deck. Some slide figures too small to read; slide highlights pick the attention model when a vote is best. |
| **Total** | **100** | **≈ 76–83** | Fixing the H and F items should move this to ≈ 86–90. Most are rewording; only the attention metric (F7) and the speed log (F8) need a short script, and nothing needs retraining. Separately, the two dead README links (A1, A2) risk negative marking for materials access. |

---

## 2. High-severity findings (fix before submitting)

### H1. "Every trained multi-view model beats the single frame" rests on margins that the report itself calls insignificant
- Where: abstract, §III-A heading and text, Conclusion, Slide 8 title, Slide 12.
- Problem: at 8 views `noalign` scores 0.626 vs `single` 0.622 (+0.004). Limitation (ii) says 8-view gaps below ≈0.03 are **not significant**, so by the report's own rule `noalign` does not beat `single`. Per video (Table V) `noalign` is *below* `single` on 3 of 4 object videos.
- Fix: "every trained multi-view model *with belt alignment* beats the single frame" (true by clear margins: 0.640–0.682 vs 0.622), or "every multi-view model matches or beats…".

### H2. Discussion says `noalign` "hurts", while the abstract says every multi-view model (including `noalign`) helps
- Where: §IV-A ("separates a multi-view model that helps (`beltpulse`) from one that hurts (`noalign`)"), Slide 11, learning bullet 1 ("difference between helpful and harmful fusion").
- Problem: pooled, `noalign` is above `single` at both 3 views (0.615 vs 0.583) and 8 views (0.626 vs 0.622). It only "hurts" per video (Table V). The two statements contradict each other.
- Fix: "…from one that gains almost nothing (`noalign`, +0.004 at 8 views) and falls below the single frame on three of four object videos".

### H3. "Feature fusion beat every vote with 3 views" is false for some fusion models, and false on the slide's own chart
- Where: §III-A ("Fusing features also beats voting… (best vote 0.620)"), learning bullet 6, Slide 11 card 6.
- Problem: at 3 views `noalign` 0.615 < mean vote 0.620 and = majority vote 0.615; `median` 0.621 vs 0.620 is a tie. On **Slide 8**, the 3-view feature-average bar is the 3-seed mean, **0.620**, exactly equal to the mean-vote bar, 0.620. At 8 views the mean vote (0.671) beats `beltpulse` (0.666), `median`, `glareskip` and `noalign`; only `avg` is above it.
- Fix: "With three views, aligned feature averaging (0.658, seed 0) and attention (0.635) beat every vote; with eight views, the mean vote overtakes every fusion model except averaging." Make the learning bullet "…*often* beats…" or "beats *when the fusion is aligned*".

### H4. "Attention gives fewer false alarms" contradicts Table V
- Where: §IV-A ("earns its place through… fewer false alarms"), §III-C, Slide 10, Slide 11.
- Problem: on the ore-only video (Table V, 8 views) `beltpulse` has **518** false-alarm squares, the **most of any model**: 20× `avg` (25) and 2.4× `single` (220). The "fewer false alarms" evidence is 3-view, object videos, seeds 1–2 of `avg` only (things_3).
- Fix: qualify it: "fewer false alarms on the object videos at 3 views; on the ore-only video at 8 views it has the most (518 squares, still 0.3%)". Do not list false alarms as a reason attention "earns its place" without that qualifier.

### H5. Fig. 1 (and Slides 1, 2, 9) shows synthetic glare as if it were real
- Where: Fig. 1 caption: "Frames from the dataset with foreign objects among the ore and a glare spot"; Slide 2: "a lamp reflection washes out the stick"; Slide 9 title "real glare is handled" above an example with synthetic glare.
- Problem: the white discs in `figs/glare_examples.jpg` and in the slide example strips are the painted Gaussian glare from §II-E, not lamp reflections. A grader who reads §II-E will see the mismatch, and it can read as overselling. Two of the six Fig. 1 panels show no visible foreign object, and the caption's "a few frames later the same object is visible again" is not shown in the figure.
- Fix: caption "Dataset frames with *synthetic* glare (§II-E) painted over foreign objects…", or use real-glare frames from `jaspilito_4`. Slide 2: "a glare spot (here synthetic, as used in training)". Slide 9: retitle "Result 2: alignment matters; robust on the real-glare video", and label the image strip "synthetic glare example".

### H6. Attention-weight numbers do not sum to one, so the "half the weight" claim is unclear
- Where: §III-E, Fig. 7, Slide 10, abstract ("about half the weight of clean ones").
- Problem: with 3 views and one glared view, 0.160 + 2 × 0.340 = **0.84**, and seed 1 gives 0.126 + 2 × 0.342 = 0.81, yet §II-H says the weights sum to one. A careful grader will spot this. Also, at 8 views the ratio is 0.088/0.128 = 0.69, not "about half", but the abstract and Slide 10 state "about half" without saying it holds at 3 views only.
- Fix: state exactly how the averages are computed (see the code check in §4), and say "about half (3 views) and two-thirds (8 views)".

### H7. Real-glare result: the best model on `jaspilito_4` is a vote, but the text and slide credit learned fusion
- Where: §III-D, Slide 9 (table highlights cross-frame attention 0.751 in bold).
- Problem: Table V's best value on `jaspilito_4` is the **mean vote, 0.756**, above `beltpulse` (0.751) and `avg` (0.747). The sentence "Learned fusion avoids this" is fine against `glareskip`, but the slide's highlight suggests attention is best. The 3-view figure "+0.11 (0.628 to 0.735 for median)" picks the best model; give the range for all aligned models.
- Fix: bold the mean vote on Slide 9 (or highlight none), and add one sentence: "a mean vote on aligned views does as well (0.756), so the gain on real glare comes mainly from alignment plus several views, not from learned weights".

### H8. Goals G1 (motion blur) and G2 (rolling) are claimed but not measured separately
- Where: Contribution 4 ("beats a single frame under… motion blur and rolling"), §III-D title "(G1, G2)", Conclusion ("glare, motion blur and rolling in one frame no longer hide a foreign object"), Slide 9 ("The 7×7 window follows objects that roll off the belt path").
- Problem: blur and rolling are only evidenced by one video-level number on `jaspilito_4`, which mixes real glare, blur, rolling *and* synthetic glare on half its samples. There is no rolling-interval metric (Future work (2) admits this) and no window-size ablation, so "the 7×7 window lets attention follow an object that drifts" is an untested explanation.
- Fix: either compute IoU on the two rolling intervals and on clean vs synthetic-glare samples of `jaspilito_4` (the outputs may already allow it), or soften: "is *consistent with* coping with blur and rolling; a separate rolling-interval score is future work". Mark the 7×7 sentence as a hypothesis.

---

## 3. Medium-severity findings

| # | Where | Issue | Suggested fix |
|---|---|---|---|
| M1 | §I-B "Gap", Slide 3 | "We found no conveyor-belt work that fuses several frames" is absolute and based on 4 belt papers. Graders often know video-based belt monitoring (tear, deviation, coal-flow) work. | "Among the belt foreign-object detectors we reviewed, none fuses several frames…". |
| M2 | Abstract, §III-C, Table IV, Slide 10 | "Three times more stable" comes from 2 sd estimates with n = 3 each; a variance ratio of 9 with (2,2) d.o.f. is not significant (p ≈ 0.1). | "about three times smaller seed spread (sd 0.011 vs 0.033, three seeds; more seeds needed to confirm)". |
| M3 | All results | No uncertainty on test numbers. Samples within a video are highly correlated, so n = 508 overstates the evidence. | Add a video-level bootstrap or per-video spread for the main comparison, or one sentence saying gaps under ≈0.02–0.03 should be read as ties. |
| M4 | §II-D labels | Label quality is never quantified: how many boxes human review changed, which LLM, accuracy against a hand-labelled subset. "±30–50 px" (Lim. i) has no stated source. | Name the LLM and version, give the share of boxes changed in review, and say where ±30–50 px comes from. |
| M5 | §II-D vs §III | Possible circularity: labels are propagated with the same phase-correlation shift the aligned models use, so ground truth may favour aligned models where objects roll. Human review reduces this, but the report does not discuss it. | One sentence in Limitations. |
| M6 | §II-B, §II-D | 2,990 frames are flagged "has object", but 2,949 frames are labelled. The 41-frame gap is not explained. | Explain (no visible object, out of belt region, …). |
| M7 | §II-E | k is "the smallest gap over which the belt moved ≥ 96 px", but some videos have speed 0 (belt stopped), where k is undefined. | State how stopped-belt frames are handled (skipped, k capped, …). |
| M8 | §II-E, §II-I | Test protocol: synthetic glare on the target view in half the test samples, generated by the same process as training. This favours models trained on it (and `glareskip`, which was designed for it), and the "real-glare" video also receives synthetic glare. | State the test-glare seed and that it is identical for all models; in §III-D say whether `jaspilito_4` numbers include the synthetic-glare half. |
| M9 | Table III | The `single` model differs a lot between the 3-view and 8-view settings (IoU 0.583 vs 0.622, Rg 0.637 vs 0.808). The paper never says why (different glare training regime? different test samples?). | One sentence explaining it. Otherwise readers wonder whether the baselines are comparable. |
| M10 | §III-F, G4, Slide 4 | "7 ms per frame… well above the rate needed for a live belt". The camera runs at 120 fps; 140–158 fps is only 17–30% headroom. It is also unclear whether 7 ms includes the ResNet-18 backbone and phase correlation (features are "cached once"). | Say what the timing includes; replace "well above" with "above the 120 fps camera rate". |
| M11 | §IV-B (iv) | The validation–test gap is put down to harder test videos, but the checkpoint is *chosen* on validation IoU, which also biases validation upward. | Add "and the checkpoint is selected on validation". |
| M12 | Contribution 3, Table II, Table III | Contribution 3 says "six trained fusion models … plus four voting baselines". `single` is not a fusion model, and Table II lists a 2-of-N vote that appears in no result table (Table III and the slides have 3 votes). | "five fusion models and a single-frame reference … plus three voting rules", or add the 2-of-N row. |
| M13 | §III-B, Slide 9 | The canga3 false-alarm figures (1,500 vs 3,800) do not say which views or which model, and the "+0.12" on Slide 9 lacks the 3-view figure. | "(8 views, `beltpulse` vs `noalign`)". |
| M14 | Fig. 6 | Caption: "the multi-view model ignores [the glare]". In the image the BeltPulse map still has red squares at the edge of the glare and stray blobs. | "largely ignores it" / "marks far fewer glare squares". |

---

## 4. Low-severity findings (readability, polish)

| # | Where | Issue | Suggested fix |
|---|---|---|---|
| L1 | §II-A vs §II-G vs Slide 4 | Square size is given three ways: "16-pixel squares on 352×640", "one grid column is 32 px", "32 × 32-px square". All are correct at different scales, which confuses readers. Rows are 720/22 ≈ 32.7 px, so "32 × 32" is approximate. | Say once: "each square is 16 px in the resized 640×352 image, i.e. ≈32 px in the original frame". |
| L2 | Table I | Column "example videos" lists *all* videos. | Rename to "videos". |
| L3 | Table V caption | `\texttt{iron\_ore\_4}` inside the small-caps IEEE caption renders as "I R O N_O R E_4". | Use plain text "iron\_ore\_4" in the caption or `\textnormal{\texttt{…}}`. |
| L4 | Fig. 2 / Slide 6 | Jargon in the pipeline figure: "photos", "white-pixel grids", "6 per-frame models", "PR curves" (no PR curve appears in the report). "04 Samples" shows only t−k, t, t+k. | Change to "frames", "glare masks", "6 models", drop "PR curves" or add one. |
| L5 | Fig. 4a vs 4b | Two illustrations of the same square show different example weights (0.45/0.10/0.45 vs 0.59/0.01/0.40), and 4b caption says the glared view "gets almost none", while the measured value is 0.16. | Use one set of numbers, close to the measured ones (e.g. 0.42/0.16/0.42). |
| L6 | Fig. 5 / Slide 8 | Mixes seed-0 bars (single, votes, median, glareskip, noalign) with 3-seed means (avg, attention); the model names differ from the tables (`avg` vs "feature average", `beltpulse` vs "cross-frame attention"). | Use the same names as the tables, or add "(avg)", "(beltpulse)"; mark seed-mean bars with an asterisk. |
| L7 | Title | The PDF title wraps with "Belts" alone on line 3. | Shorten, e.g. "BeltPulse-Net: Belt-Aligned Multi-Frame Foreign-Object Detection on Iron-Ore Conveyors". |
| L8 | Abstract | 11 numbers in one paragraph; hard to read. | Keep 4–5 headline numbers. |
| L9 | Slide 7 | The network and attention diagrams are pasted at a size where their labels (≈6 pt) cannot be read when projected. | Enlarge one diagram per slide, or simplify the labels. |
| L10 | Slide 10 | The speed result is attached to the attention bullet. | Move "≈7 ms per frame" to its own bullet or to Slide 12. |
| L11 | Slide 9 | In the example strip the single-frame and attention predictions look almost identical, so it does not show the benefit the slide claims. | Use a sample where the difference is visible (as in Fig. 6), or drop the strip. |
| L12 | §IV-B (vi) | "about 4k frames of latency": give milliseconds for a typical k (e.g. k = 2 at 48 px/frame → 8 frames ≈ 67 ms). | Add the number. |
| L13 | §II-H | `\hat{x}_t(r,c)` in the query and `\hat p` in the keys use two different notations for embedded patches. | Use the same symbol. |

---

## 5. What is already strong (keep it)

- A clear story: physics alignment versus learned motion, set against the video-detection literature.
- A video-level split, a hard real-glare test video and an ore-only false-alarm video: graders reward this.
- A controlled comparison: same network and budget for every model, voting baselines, three seeds where it matters.
- An honest limitations list and a concrete "What I learned" section, which is directly what the 20-mark Discussion criterion asks for.
- Every figure and table is referenced; the LaTeX build has no warnings except one harmless underfull vbox; 6 pages (inside 4–7), 12 slides (≤12).

---

## 6. Materials access and literature (risk of negative marking)

The repo is public. `origin/main` equals local HEAD. Code (`src/`, 22 files), labels (`data/labels`, `data/meta`, `data/samples`), results (`outputs/01–08, 10`), trained weights (`data/models/**/*.pt`) and `final_submission/` are all pushed. All 14 bib entries map one-to-one onto `literature/01–14_*.pdf`, and authors, titles and years match each PDF's first page.

| # | Sev | Where | Issue | Fix |
|---|---|---|---|---|
| A1 | **H** | root `README.md` header | "Web version of this report" (`virtualadhikari1993.github.io/beltpulse/`) and "Architecture walkthrough" (`…/pipeline_architecture.html`) return **404**. These are the first links a grader clicks. | Enable GitHub Pages (Settings → Pages → `main`, `/docs`; `docs/index.html` and `.nojekyll` exist), or remove both links. |
| A2 | **H** | root `README.md` | "Slides (PPTX)" links the **old** deck `reports/BeltPulse_Final_Report.pptx`. The submitted report PDF is not linked at the top. The folder-layout line also names the old deck as "final". | Point the header to `final_submission/BeltPulse_Report.pdf`, `BeltPulse_Slides.pdf` and `final_submission/README.md`. |
| A3 | M | `outputs/`, `data/` | The form links land on bare folders with run names like `full`, `full_s1`, `full_T8w7`, `smoke40_T8w7`, with no README. A grader cannot tell which file backs which table. | Add `outputs/README.md` (`full` = 3-view seed 0, `full_s1/_s2` = extra seeds, `full_T8w7` = 8-view, `smoke*` = debug runs; which `metrics.md` backs Tables III–V and Figs. 5 and 7) and a short `data/README.md`. |
| A4 | M | `outputs/` | The speed result (7 ms, 140–158 fps) has no output file; there is no `outputs/09_speed`. "All results" access is incomplete. | Save the output of `src/09_speed.py` to `outputs/09_speed/speed.txt` and commit it. |
| A5 | M | `literature/README.md`, report Resources line | Only PDFs 01–03 are on GitHub (licence); 04–14 are only in the Drive folder, which neither the literature README nor the report links. Drive opens signed-out and lists all files, but "anyone with the link" could not be confirmed. | Add "All 14 PDFs: \<Drive link\>" at the top of `literature/README.md` and in `main.tex` line 330. Check Drive sharing in a private window. |
| A6 | **H** (easy) | `main.tex` line 65, Slide 3, `literature/literature_review.md` line 110 | Gap claim too absolute (see M1). Luo and Fan both cite a *video*-based belt foreign-object paper (Wang et al., "Video detection of foreign objects… improved SSD"). Laser coal-flow volume measurement registers profiles by belt speed, which undercuts "none uses the belt's own motion to align them". | "The belt detectors we reviewed decide from a single frame; where belt video is used, it serves tracking or frame differencing rather than feature fusion. We are not aware of a foreign-object detector that aligns frames by the measured belt motion before fusing features." Optionally add 1–2 video/tracking belt papers. |
| A7 | M | `main.tex` line 345 | Roth et al. (PatchCore) pages "14298–14308" are probably wrong; the CVPR 2022 proceedings give **14318–14328** (from memory; the CVF site blocked automated fetching). | Check against the CVF open-access BibTeX. |
| A8 | M | `main.tex` lines 59, 95 | The dataset is cited only by a footnote URL, with no authors. | Add a `\bibitem` with the Mendeley citation (authors, title, Mendeley Data V1, DOI 10.17632/s25x2bnshz.1) and cite it. |
| A9 | L | `main.tex` line 120 | Ren et al. is cited for phase correlation, but the code uses OpenCV's centroid refinement, not Ren's estimator. | "(OpenCV's implementation with centroid sub-pixel refinement)". |
| A10 | L | `main.tex` lines 59, 63 | Jin et al. discuss randomly piled coal and gangue, not "ore piles". PatchCore uses a WideResNet-50. Chen et al.'s main low-light fix is KinD++ enhancement, which is not mentioned. | Reword as indicated. |
| A11 | L | root `README.md` | The Run section needs the raw data and features that are not in git; "November 2026" date. | Add a download step and an "evaluate committed weights" shortcut; check the date. |

## 7. Fact-check of numbers against `outputs/` and the code

Sources: `outputs/07_eval/{full, full_s1, full_s2, full_T8w7}/metrics.md`, `outputs/logs/full_base.log`, `full_T8w7.log`, `outputs/02_belt_motion/summary.txt`, `data/labels/boxes.json`, and `src/04_build_samples.py`, `04b_build_samples_multi.py`, `06_train.py`, `07_evaluate.py`, `09_speed.py`, `model.py`.

**These match the outputs exactly:** all of Table III; Table IV and its mean ± sd (recomputed); all Table V values and bold marks; Table I splits; the canga3 IoUs; +0.020 / +0.040 from alignment; things_3 false alarms (2,979 / 2,843 vs 5,363 / 6,269); recall under glare across seeds; training times (93.8 min, 371.2 min); 269,473 parameters (3 views); 0.5 threshold; checkpoint chosen on validation IoU; pooled IoU and AP; label counts (67 + 24 keyframes, 2,858, 2,949, 3,355); belt motion (|dy| ≤ 0.25 px, 0.01–47.8 px/frame); rolling intervals 14 → 7; test glare fixed by `random.seed(0)` and stored, so it is identical for every model.

**Statements that are wrong or need changing** (new findings are marked ★; the others confirm the H and M items above):

| # | Sev | Claim in report/slides | What the outputs and code show | Fix |
|---|---|---|---|---|
| F1 ★ | **H** | §II-E, Slide 6: "At test time half the samples have glare on the target view and half are clean" | True at 3 views (263/508). **False at 8 views**: half the samples are forced to have target glare, *and* every view (target included) also gets glare with p = 0.3. Result: 319/490 (65%) have target glare, with 1,361 glared views (≈2.8 per sample). "Clean" 8-view samples can have glared neighbours. | Describe the 8-view test protocol separately: "with 8 views, half the samples get forced glare on t, and every view additionally gets glare with probability 0.3 (65% of targets glared, ≈2.8 glared views per sample)". |
| F2 ★ | **H** | §II-E, Slide 6: "k is the smallest gap over which the belt has moved at least 96 px" | 96 px is for V = 3 only; **V = 8 uses 64 px** (`STEP_PX = 64` in `04b`). | "≥96 px for V = 3 and ≥64 px for V = 8". |
| F3 ★ | **H** | §II-D step (4) "All labels were reviewed **and corrected** by hand"; Slide 5 "Every label checked and corrected by hand"; Lim. (i) "Human review corrected them" | Nothing records a correction. `docs/full_run_plan.md` l.46: "reviewed by hand and kept as the final labels. Report them as … reviewed by eye." All `data/labels/` files were last written 17-11-2026 (before the 19-11 decision), in a single commit. | If no boxes were changed, write "reviewed by eye and accepted". If some were changed, give the count. A claim the repo contradicts is risky. |
| F4 ★ | M | Table V caption: "of about 162,800 scored squares" | 162,800 = 185 × 880 is the **3-view** count. The 8-view table has 173 iron_ore_4 samples, i.e. **152,240** squares. (518 / 152,240 = 0.34%, so "0.3%" still holds.) | Change to "about 152,200". |
| F5 ★ | M | §III-D: "`glareskip` fails on real glare (0.538)" | 0.538 is an 8-view result only. At **3 views glareskip scores 0.716 on jaspilito_4**, well above single (0.628). The 8-view jaspilito_4 samples also carry 101 synthetic-glared views. The failure is therefore not cleanly a real-glare effect. | "With 8 views, glareskip drops to 0.538 on jaspilito_4 (0.716 with 3 views): with several glared views per sample, its whiteness rule discards views that still show the object." |
| F6 ★ | M | §III-D: "with 3 views the gain is +0.11 (0.628 to 0.735 for median)" | Correct, but at 3 views the **OR vote is best on jaspilito_4 (0.742)**, `beltpulse` is only 0.699, and `noalign` 0.704 is *above* `beltpulse`. 20 of 42 samples also have synthetic glare. | Give the range (0.699–0.735 for trained fusion; OR vote 0.742) and say the video contains synthetic glare on about half its samples. |
| F7 | **H** (= H6) | Attention weights 0.160 vs 0.340 | Explains the sum ≠ 1. The two numbers are averaged over **different sets of squares**. "Glared" = the glare-covered object squares of the glared view (n = 4,388). "Clean" = every other (view, object-square) pair (n = 111,190): mostly squares with no glare at all, where each weight is ≈1/3, plus zero-weight masked views. At the glared squares themselves, the glared view gets 0.160 and the two neighbours ≈0.42 each, so the glared view gets **≈0.38× a clean neighbour's weight**. Seed 2 (0.194 vs 0.339) is left out of Fig. 7 and Slide 10. | Recompute per glared square: glared-view weight vs the mean weight of *valid* non-glared views at the same square (≈0.16 vs ≈0.42). This gives a stronger, correct claim ("less than half"). Show all three seeds, or say why seed 2 is omitted. |
| F8 | M (= M10) | "≈7 ms per frame (140–158 fps)" | No output file. `09_speed.py` times the ResNet-18 plus the **3-view, 3×3** head on random tensors. It excludes phase correlation, decoding and resizing, and the **8-view 7×7 model** behind the headline 0.682. 120 fps allows 8.33 ms, so the headroom is ≈17%. | "≈7 ms per frame for backbone + 3-view head (phase correlation and I/O not included)". Time the 8-view model too, and save the log to `outputs/09_speed/`. |
| F9 ★ | M | §II-F, Table II caption "same 269k-parameter network"; Future work "spatial transformer holds 59% of the parameters" | 8-view model ≈273.8k (larger embeddings). 59% holds only if the 84,480 position-embedding parameters are counted; the transformer layer alone is 28%. | "≈270k parameters"; "the spatial transformer and its position embeddings (59%)". |
| F10 ★ | L | Lim. (iv) "Validation IoU (≈0.75)" | Best validation IoU per model: 0.713–0.748 (3 views), 0.716–0.765 (8 views). | "≈0.73 (0.71–0.77)". |
| F11 | M (= H3) | "Moving from 3 to 8 views helps every multi-view model" | False for the OR vote (0.585 → 0.579). | "every trained multi-view model". |
| F12 | M | "OR vote roughly doubles the false alarms" (3-view paragraph) | 3 views: 17,448 vs 10,384 = **1.7×**; 8 views: 2.2×. | "raises false alarms by 1.7× (3 views) and 2.2× (8 views)". |
| F13 ★ | M | "+0.075 IoU (0.658 vs 0.583)" next to the seed analysis | Seed 0 only; using the 3-seed mean of `avg` the gain is **+0.037**. Fig. 5 mixes seed means and seed 0. | Give both: "+0.075 at seed 0, +0.037 averaged over seeds". |
| F14 | M (= H4) | "Attention gives fewer false alarms on most test videos" | 3 views: true for seeds 0 and 1 (4/5 videos), but only 2/5 for seed 2. Seed-0 totals tie (7,461 vs 7,499). On ore-only, beltpulse has more false alarms on seeds 1–2. At 8 views beltpulse has more on 4/5 videos (7,863 vs 6,828). | Drop "fewer false alarms" as an advantage of attention, or limit it to "3 views, seeds 0–1". |
| F15 ★ | M | Table II lists a 2-of-N vote | It exists only at 8 views: **IoU 0.643, AP 0.878, Rg 0.910**. It is omitted from Table III, and at 3 views it would equal the majority vote. | Add the 8-view row (with "= majority" at 3 views), or remove 2-of-N from Table II. |
| F16 ★ | M | Not mentioned | Stopped-belt videos: when 96 px is never reached, `choose_k` returns k = 12. Train videos iron_ore (685/950 samples), iron_ore_6 (347/374) and jaspilito (325/330), and val iron_ore_3 (152/304), have nearly identical views, but synthetic glare is still painted on just one view. On a stopped belt real glare would sit on the same spot in every view, so this cue is unrealistic. | Add to Methods ("k capped at 12; on a stopped belt the views barely differ") and to Limitations. |
| F17 | L | Lim. (i) "LLM boxes are accurate to about ±30–50 px"; "An LLM drew boxes" | The LLM is **Claude** (`src/03b_llm_label_sheets.py`, `docs/03_labeling.md`); no version is recorded. ±30–50 px is an eyeball estimate in `docs/03_labeling.md`, not a measurement. | Name the model; write "estimated ±30–50 px (visual check)". |
| F18 | L | Lim. (vi) "about 4k frames of latency" | True at 8 views; at 3 views the latency is k frames. | "k (3 views) or 4k (8 views) frames". |
| F19 | L | Slide 9 "about 1,500 vs 3,800" | 8 views: 1,584 vs 3,842; 3 views: 1,469 vs 4,098. | "≈1,600 vs 3,800 (8 views)". |
| F20 | L | Limitation (v) "1.63 regions per object" | Measured on samples with exactly one true object, 3-view `beltpulse` only. | Add that qualifier. |
| F21 | L | repo docs (not submitted) | `docs/03_labeling.md` says 3,323 boxes (stale; the real count is 3,355). `docs/data_inventory.md` split 2,699 / 470 / 525 is stale (logs: 2,716 / 470 / 508). | Update, since graders may open the docs. |

---

## 7b. Status (2026-12-28): text fixes applied, runs frozen

Applied to `final_submission/paper/main.tex` and `final_submission/slides/build.js`, then rebuilt (report: 7 pages, no overfull boxes; slides: 12). Only existing numbers were used; no new runs.
- Fixed: H1–H5, H7, H8 (softened), F1–F6, F9–F15, F17–F20, M1, M2, M7, M8, M11–M14, A6, A7 (pages 14318–14328, from memory, unverified), A9, A10, L1–L3, L5 (caption), L6, L11 (Slide 9 now uses the Fig. 6 example), L12.
- H6/F7: explained in the text (the averages cover different squares) and seed 2 added; **not** recomputed per square (runs frozen).
- F8 (speed): wording now says "backbone + 3-view model, network only". **Open:** the committed `src/09_speed.py` measured 9.9 ms (101 fps) on 2026-12-28, not ≈7 ms. Either re-measure and update the number, or keep it with that caveat.
- Labels: changed to "reviewed by eye" (as in `docs/full_run_plan.md`). If boxes were actually corrected, change it back and give a count.
- Still open (outside the paper and slides): A1–A5 (README links, `outputs/README.md`, speed log, Drive link in `literature/README.md`), A8 (dataset `\bibitem`; authors not known here), M3, M4 (review counts), F16 (k-cap noted in methods and limitations only), F21, L4, L7–L10, L13.

## 7c. Status (2026-12-28, later): inference-only fixes, no retraining

Two inference-only scripts were added and run on the committed weights; no model was retrained.
- **H6/F7, fixed.** `src/07c_attention_per_square.py` compares the glared and clean weights at the same squares (`outputs/07_eval/attention_per_square.md`). 3 views: 0.160 vs 0.490, 0.126 vs 0.510, 0.194 vs 0.467 (seeds 0–2), about a third. 8 views: 0.087 vs 0.158, about half. Paper §III-E, Fig. 7, Slide 10, README and `docs/index.html` now use these.
- **F8, fixed.** `src/09_speed.py` now times backbone + head for both variants (`outputs/09_speed/speed.txt`). 3 views: about 10 ms (≈100 fps); 8 views: 15–18 ms (55–68 fps). Both are slower than the 120 fps camera, so the text now says "every second frame". The ≈7 ms claim is removed everywhere.
- **A1–A5, fixed.** README header links the final PDFs; the dead Pages links and the old deck are gone. `outputs/README.md` and `data/README.md` added; `literature/README.md` links the Drive folder with all 14 PDFs. The paper and slides keep the GitHub literature link.
- **A8, fixed.** Dataset `\bibitem{sousa2025}` added (Mendeley Data, doi 10.17632/s25x2bnshz.1).
- **Also fixed:** F21, L13, the M6 label-gap sentence, and `docs/index.html` brought in line with the paper.
- **Still open:** M3 (no confidence intervals), M4 (no record of label corrections), A7 (PatchCore pages unverified), L4, L7–L10.

## 8. Recommended order of work (≈ 3–4 h, no retraining needed)

1. **Remove contradictions** (H1–H4, H7, F14): reword the abstract, §III-A, §III-D, §IV-A, the learning bullets, the conclusion and Slides 8–12. Text only.
2. **Correct the method description** (F1, F2, F3, F16, M7–M9): 8-view glare protocol, 64 px step, label review wording, k cap.
3. **Recompute the attention metric per glared square** (F7). This is a small script on the existing models; the result ("≈0.38× a clean neighbour") is a *stronger* claim.
4. **Fix the figures**: Fig. 1 / Slides 1–2 glare captions (H5); Slide 9 highlight and title (H7, L11); Fig. 7 with seed 2.
5. **Materials** (A1–A5): fix the root README links, add `outputs/README.md`, commit the speed log, link Drive from `literature/README.md`.
6. **Polish**: the gap claim (A6), the bibliography (A7, A8), the L items.
7. Rebuild the PDF and PPTX, re-check page count (≤7) and slide count (≤12), push, and open every form link in a private browser window.
