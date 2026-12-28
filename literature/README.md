# Literature

The 15 papers I read for BeltPulse-Net. **Every PDF link below downloads the paper with one click**, and none needs a login.
★ marks the eight core papers covered in the [literature review](literature_review.md).

| # | Paper | PDF (one click) | Source |
|---|---|---|---|
| 01 ★ | de Sousa et al. 2025, iron-ore conveyor foreign-object dataset, *Data in Brief* | [PDF](https://pmc.ncbi.nlm.nih.gov/articles/PMC12175246/pdf/) | [doi](https://doi.org/10.1016/j.dib.2025.111537) · [dataset](https://data.mendeley.com/datasets/s25x2bnshz/1) |
| 02 | Luo et al. 2023, faster and lighter coal-belt foreign-object detection, *Sensors* | [PDF](https://github.com/virtualadhikari1993/beltpulse/raw/main/literature/02_Luo2023_FasterLighter_CoalBelt_FOD_Sensors.pdf) | [doi](https://doi.org/10.3390/s23146276) |
| 03 ★ | Fan et al. 2024, coal-flow foreign objects under occlusion, *Sensors* | [PDF](https://github.com/virtualadhikari1993/beltpulse/raw/main/literature/03_Fan2024_Occlusion_CoalFlow_FOD_Sensors.pdf) | [doi](https://doi.org/10.3390/s24165251) |
| 04 | Chen et al. 2022, YOLOv4 for belts in low illumination, *Sensors* | [PDF](https://github.com/virtualadhikari1993/beltpulse/raw/main/literature/04_Chen2022_YOLOv4_LowIllumination_Belt_FOD.pdf) | [doi](https://doi.org/10.3390/s22186851) |
| 05 ★ | Jin et al. 2026, semantic-deviation anomaly detection on conveyor coal, arXiv | [PDF](https://arxiv.org/pdf/2602.07694) | [arXiv](https://arxiv.org/abs/2602.07694) |
| 06 ★ | Ren et al. 2010, sub-pixel motion estimation (phase correlation), *IEEE TIP* | [PDF](https://strathprints.strath.ac.uk/29259/1/subpixel_r4.pdf) (author copy) | [doi](https://doi.org/10.1109/TIP.2009.2039056) |
| 07 | He et al. 2016, ResNet, *CVPR* | [PDF](https://arxiv.org/pdf/1512.03385) | [arXiv](https://arxiv.org/abs/1512.03385) |
| 08 ★ | Zhu et al. 2017, FGFA flow-guided feature aggregation, *ICCV* | [PDF](https://arxiv.org/pdf/1703.10025) | [arXiv](https://arxiv.org/abs/1703.10025) |
| 09 ★ | Bertasius et al. 2018, STSN spatiotemporal sampling, *ECCV* | [PDF](https://arxiv.org/pdf/1803.05549) | [arXiv](https://arxiv.org/abs/1803.05549) |
| 10 | Wu et al. 2019, SELSA sequence-level aggregation, *ICCV* | [PDF](https://arxiv.org/pdf/1907.06390) | [arXiv](https://arxiv.org/abs/1907.06390) |
| 11 | Vaswani et al. 2017, Attention is all you need, *NeurIPS* | [PDF](https://arxiv.org/pdf/1706.03762) | [arXiv](https://arxiv.org/abs/1706.03762) |
| 12 ★ | Wang et al. 2018, Non-local neural networks, *CVPR* | [PDF](https://arxiv.org/pdf/1711.07971) | [arXiv](https://arxiv.org/abs/1711.07971) |
| 13 ★ | Roth et al. 2022, PatchCore industrial anomaly detection, *CVPR* | [PDF](https://arxiv.org/pdf/2106.08265) | [arXiv](https://arxiv.org/abs/2106.08265) |
| 14 | Huang et al. 2022, M2-Net specular highlight removal, arXiv | [PDF](https://arxiv.org/pdf/2207.09965) | [arXiv](https://arxiv.org/abs/2207.09965) |
| 15 | Milletari et al. 2016, V-Net and Dice loss, *3DV* | [PDF](https://arxiv.org/pdf/1606.04797) | [arXiv](https://arxiv.org/abs/1606.04797) |

**Where the PDFs live.** Papers 02–04 are CC BY 4.0, so their PDFs are stored in this folder.
The others are linked at their official open source: arXiv, the PubMed Central copy of 01 (CC BY-NC-ND), and the author's repository copy of 06 (IEEE copyright).
Their licences don't allow a copy to be stored here.

## The eight core papers

**01. de Sousa et al. (2025). Image dataset for foreign object detection in iron ore conveyor belt systems.** *Data in Brief.*
[doi](https://doi.org/10.1016/j.dib.2025.111537) · [dataset](https://data.mendeley.com/datasets/s25x2bnshz/1)

This is the paper behind our dataset: a lab conveyor carrying hematite, filmed from above at 120 fps, with wood, plastic, tools and other minerals added by hand.
Frames are only marked normal or anomalous, with no object positions, which is why we had to make our own labels.

**03. Fan et al. (2024). A fast and high-accuracy foreign object detection method for belt conveyor coal flow images with target occlusion.** *Sensors.*
[doi](https://doi.org/10.3390/s24165251)

This paper uses a YOLOv5s tuned for coal belts where objects are partly buried or hidden by dust. It is the clearest statement of the problem we care about: one frame often doesn't show enough of the object. They fix it within the frame. We fix it with other frames.

**05. Jin et al. (2026). Semantic-deviation-anchored multi-branch fusion for unsupervised anomaly detection and localization in unstructured conveyor-belt coal scenes.** arXiv.
[arXiv](https://arxiv.org/abs/2602.07694)

This is the closest recent paper. It works on a conveyor belt, outputs a localisation map, and makes the point that ore piles break the assumptions of standard defect detectors. It is unsupervised and single-frame, so it is a good comparison point rather than a competitor.

**06. Ren et al. (2010). High-accuracy sub-pixel motion estimation from noisy images in Fourier domain.** *IEEE TIP.*
[doi](https://doi.org/10.1109/TIP.2009.2039056) · [open copy](https://strathprints.strath.ac.uk/29259/1/subpixel_r4.pdf)

The paper explains phase correlation, which is how step 02 measures belt speed, and how to get sub-pixel accuracy when the images are noisy.
(The paper usually cited for this, Guizar-Sicairos et al. 2008, isn't open access: https://doi.org/10.1364/OL.33.000156.)

**08. Zhu et al. (2017). Flow-guided feature aggregation for video object detection (FGFA).** *ICCV.*
[arXiv](https://arxiv.org/abs/1703.10025)

The original "warp the neighbouring frames' features onto this frame and average them" idea, using optical flow. BeltPulse does the same thing, but with the belt shift instead of a flow network.

**09. Bertasius et al. (2018). Object detection in video with spatiotemporal sampling networks (STSN).** *ECCV.*
[arXiv](https://arxiv.org/abs/1803.05549)

This paper learns where to look in neighbouring frames (deformable convolutions) instead of computing flow. It is the learned version of our search window, and a likely fix for rolling objects.

**12. Wang et al. (2018). Non-local neural networks.** *CVPR.*
[arXiv](https://arxiv.org/abs/1711.07971)

Attention over every position in space and time in a video. Our cross-frame attention is a cut-down version of this: physics tells each square where to look, which keeps it fast.

**13. Roth et al. (2022). Towards total recall in industrial anomaly detection (PatchCore).** *CVPR.*
[arXiv](https://arxiv.org/abs/2106.08265)

It uses frozen ResNet patch features and flags patches that look unlike anything normal, with no labels needed. The setup is very close to ours, and it is the obvious baseline to run against.

## Background papers (not in the review)

| # | Paper | Why it's here |
|---|---|---|
| 02 | Luo et al. 2023, lighter YOLOv5 for coal-belt foreign objects, *Sensors* ([doi](https://doi.org/10.3390/s23146276)) | another single-frame belt detector |
| 04 | Chen et al. 2022, YOLOv4 for belts in low light, *Sensors* ([doi](https://doi.org/10.3390/s22186851)) | fixes lighting per image; GridMask is like our fake glare |
| 07 | He et al. 2016, ResNet, *CVPR* ([arXiv](https://arxiv.org/abs/1512.03385)) | our feature extractor |
| 10 | Wu et al. 2019, SELSA, *ICCV* ([arXiv](https://arxiv.org/abs/1907.06390)) | fuses frames by similarity instead of position |
| 11 | Vaswani et al. 2017, Attention is all you need, *NeurIPS* ([arXiv](https://arxiv.org/abs/1706.03762)) | the transformer blocks |
| 14 | Huang et al. 2022, M2-Net highlight removal, arXiv ([arXiv](https://arxiv.org/abs/2207.09965)) | removing glare instead of working around it |
| 15 | Milletari et al. 2016, V-Net, *3DV* ([arXiv](https://arxiv.org/abs/1606.04797)) | the Dice part of our loss |
