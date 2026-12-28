# Final submission: BeltPulse-Net

**Rampukar Adhikari** · Roll AI26MTECH12002 · IIT Hyderabad · Term project 2026, final evaluation

| File | What it is |
|---|---|
| [BeltPulse_Report.pdf](BeltPulse_Report.pdf) | Final report: IEEE conference format, 6 pages |
| [BeltPulse_Slides.pptx](BeltPulse_Slides.pptx) | Slides: 12, one section each for motivation, prior work, problem, dataset, method (2), results (3), discussion and learning, conclusion and future work |
| [BeltPulse_Slides.pdf](BeltPulse_Slides.pdf) | PDF copy of the slides, easy to view on GitHub |
| [paper/](paper/) | LaTeX source of the report (`main.tex`) and its figures |
| [slides/](slides/) | Source of the slide deck |

## Links for the submission form

| Form field | Link |
|---|---|
| Downloaded literature | https://drive.google.com/drive/folders/1qKQjC6lns9W2oE3kEQQw-povBJxNtSt7 (Google Drive folder with the papers) · https://github.com/virtualadhikari1993/beltpulse/tree/main/literature (one-click PDF links and summaries) |
| Dataset | https://data.mendeley.com/datasets/s25x2bnshz/1 (raw videos) · https://github.com/virtualadhikari1993/beltpulse/tree/main/data (our labels and metadata) |
| Code | https://github.com/virtualadhikari1993/beltpulse/tree/main/src |
| Results | https://github.com/virtualadhikari1993/beltpulse/tree/main/outputs (all results) · https://github.com/virtualadhikari1993/beltpulse/tree/main/data/models (trained weights) |

## Rebuild

```powershell
node final_submission\slides\build.js   # slides (from the project root; uses reports/final_report/node_modules)
```

Report:

```powershell
cd final_submission\paper
pdflatex main.tex; pdflatex main.tex   # MiKTeX; IEEEtran class is included in MiKTeX
```
