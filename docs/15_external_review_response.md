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
