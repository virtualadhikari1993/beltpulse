# 11 — Final report deck

**Output:** `reports/BeltPulse_Final_Report.pptx` (26 slides). The older intermediate decks (`reports/BeltPulse_Intermediate_Update*.pptx`, `src/11_make_report_ppt.py`) are unchanged.

**Rebuild:**
```
.venv\Scripts\python reports\final_report\render_figs.py   # SVG figures of docs/pipeline_architecture.html -> reports/final_report/figs/*.png (headless Chrome)
node reports\final_report\build.js                          # writes the deck (pptxgenjs, installed in reports/final_report/node_modules)
```
Numbers are typed into `build.js` from `outputs/07_eval/full*/metrics.md` and `docs/07_evaluation.md`. Change them there if results change.
`img_dims.json` holds the image sizes, so pictures keep their aspect ratio.

**Story of the deck**
1. Introduction: problem (glare, rolling), data (19 videos, no locations), summary of results.
2. Method: belt motion → labels (LLM keyframes, belt-physics propagation, rolling correction, human review and correction) → samples (3 or 8 views,
   simulated glare) → model (frozen ResNet-18 + 269k trained parameters) → kinematic alignment → cross-frame attention → six fusion models + votes → training.
3. Results: 3-view and 8-view benchmarks, 3 vs 8 views, three seeds, glare examples, the real-glare/rolling video `jaspilito_4`, alignment on `canga3`,
   attention weights, per-video table.
4. Conclusions, limitations (labels, seeds, counting, val/test gap, rolling score, simulated glare), next steps.

**Framing used:** BeltPulse-Net is the whole system (belt alignment + multi-view samples + fusion models), and cross-frame attention is one of its fusion options.
Cross-frame attention matches feature averaging in accuracy (0.626 vs 0.620, 3 seeds) and is about 3× more stable across seeds (sd 0.011 vs 0.033).

## Web version (GitHub)
- **Repo landing page:** `README.md` is the full report in Markdown (GitHub renders it on the repo page; it does not run custom HTML/CSS).
- **Styled web page:** `docs/index.html`, served by GitHub Pages at https://virtualadhikari1993.github.io/beltpulse/
  (Settings → Pages → Source: *Deploy from a branch*, branch `main`, folder `/docs`). `docs/.nojekyll` makes Pages serve the files as they are.
- Both use the pictures and charts in `docs/report/img/`, made by `reports/final_report/make_web_assets.py` (Pages can only serve files inside `docs/`).

## Concise submission deck (11 slides)
`reports/BeltPulse_Final_Report_Concise.pptx`, built by `node reports/final_report/build_short.js` (same theme, figures and numbers as the full deck).
Slides: title (name, roll number, GitHub link) · problem statement and objective · dataset and labels · architecture (four stages) · end-to-end flow ·
fusion vs baselines + training · finding 1 (more aligned views) · finding 2 (glare, blur, rolling) · finding 3 (attention ≈ averaging, 3× more stable) ·
against the proposal (challenges met, what changed) · conclusion (with limitations and next steps).

## Wording: the two attention steps (both decks)
The model has two attention blocks, and both are trained (269k parameters in total; only ResNet-18 is frozen):
1. **Cross-frame attention**: each square of frame t blends its aligned views (3×3 or 7×7 window), trusting clean views over glared ones. This is the fusion slot that differs between the six models.
2. **Spatial transformer** (the "belt context" box in the figure): every square attends to all 880 squares of frame t, for object shape and context. It is the **same block in every model**, so it does not affect the comparisons, but its own contribution was **never measured**. Together with its position embeddings it holds 159k of the 269k parameters (59 %).

The decks now say this explicitly (proposal-to-implementation slide, model slide, next steps in the full deck; architecture card and conclusion in the concise deck).
The ablation (train `beltpulse` and `avg` without the spatial transformer) is listed as next step E16.

## Per-object tracker removed from the report (code kept)
Step 10 (physics tracker + per-track sequence transformer) only ever ran as a smoke test, so it is no longer shown as part of the pipeline.
The reported system ends at the **impurity map: one score per square, 22 × 40 per frame**.
- `docs/pipeline_architecture.html`: pipeline figure now ends at "Impurity map"; the "One decision per object" figure and its run-plan rows are removed. `render_figs.py` no longer renders `per_object.png`.
- `README.md`, `docs/index.html`, both decks: tracker removed from the pipeline figure, limitations and next steps. Its next-step slot is now **live use** (past-frames-only belt shift; future views add about 4k frames of latency).
- The code (`src/10_per_object.py`) and its write-up (`docs/10_per_object.md`) stay in the repo, listed in the README as "smoke test only; not part of the reported pipeline".

## Model diagram redrawn: what block 1 does depends on the model
In `src/model.py`, every mode runs the same two attention blocks. For `avg`, `median` and `glareskip` the aligned views are combined first by a fixed rule (one map; `single` uses view t only), so block 1 (`LocalCrossFrameAttention` with Tn = 1) only attends to each square's 3 × 3 / 7 × 7 neighbours: **local attention**. For `beltpulse` and `noalign` all views are kept, so block 1 is **cross-frame attention**. Block 2 (spatial attention over all 880 squares) is identical everywhere.
- `docs/pipeline_architecture.html`: the model figure now branches after alignment (fixed fusion → block 1 local, or all views → block 1 cross-frame) and merges into block 2 and the head. The baselines figure and the parameter table use the same names.
- README §3.4/3.6/3.7, `docs/index.html`, both decks (proposal/architecture card, model slide bullets and parameter chart): blocks named "block 1" and "block 2: spatial attention" instead of "frame attention" and "belt context".
- `img_dims.json` refreshed (the model figure is taller now).
