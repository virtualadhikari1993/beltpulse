# Step 12: Literature review

**What:** 14 papers collected ([literature/README.md](../literature/README.md)). The 7 most relevant are reviewed in [literature/literature_review.md](../literature/literature_review.md). One-click PDF links for all 14 are in the table at the top of the literature README.

**In plain words:** the papers fall into two groups.
- Mining papers detect foreign objects on coal belts **one frame at a time** and clean up bad images (dust, darkness) before detecting.
- Video papers combine many frames, but they must **learn how things move** (optical flow), because in normal video everything moves freely.

On a conveyor, the motion is almost free to measure: the whole belt shifts by one number per frame (phase correlation). BeltPulse uses that number to line up the frames.
It is roughly FGFA (a video detector, paper 08) with optical flow replaced by belt physics, plus a small attention window for objects that roll.

**Groups:** A. problem and data (01–05) · B. belt motion (06) · C. features (07, 13) · D. fusing frames (08–10) · E. attention, glare, loss (11, 12, 14, 15).

**New ideas from the reading** were added to [extensions.md](extensions.md) as E17–E19.

**Download notes:** all open access. Paper 01 (the dataset article) was rendered to PDF from its open full text, because PubMed Central and ScienceDirect block scripts. That copy has no figures.
