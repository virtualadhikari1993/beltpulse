# Literature review

This review covers the eight papers that bear most directly on BeltPulse-Net. One-click PDF links for all of them are in [README.md](README.md).
The other seven papers in this folder are background (ResNet, the Transformer, Dice loss and so on) and are listed in [README.md](README.md).

## 1. The problem on real belts

Most work on foreign objects on conveyor belts comes from coal mining. In coal mines, a stray anchor rod or wooden bar can tear a belt lengthwise, and a torn belt is costly.
Fan et al. (2024) is a good example of where that work stands. They detect foreign objects in coal flow with a heavily modified YOLOv5s: soft-NMS for crowded scenes, SimOTA label assignment, a loss that focuses on hard samples, and pruning down to a 1.2 MB model.
They report 91.3 % mAP@0.5 at 33 to 66 fps on their own data.

What makes the paper useful to us is the problem it starts from more than its numbers. The authors point out that most foreign objects are partly covered by coal, dust or poor light, and that this is the main reason detectors miss them.
That is the problem we have with glare. Their answer stays inside a single frame: tune the detector until it copes with partial evidence. Ours is to look at other frames where the object is not covered.
The two approaches do not compete. A better single-frame detector would also make a better input to our fusion.

Jin et al. (2026) is the closest recent paper to ours. They also work on a conveyor belt, they also produce a localisation map instead of boxes, and they also argue that belt scenes are hard for standard methods.
Piles of coal and gangue have no regular pattern, so the "normal looks regular" assumption most industrial anomaly detectors rely on does not hold.
They build a benchmark with pixel-level masks (CoalAD) and combine three kinds of evidence: what objects are present, how far the image deviates from normal globally, and fine texture matching.
The main difference from BeltPulse is that their method is unsupervised and works on single images. We train with labels and use several frames. Their texture-matching branch is close to PatchCore (section 4), which makes PatchCore a fair baseline for us.

## 2. Our data

We use the dataset of de Sousa et al. (2025). Hematite runs on a 35 cm × 1.10 m lab conveyor, filmed from above by a Jetson TX2 at 120 fps and 1280 × 720.
Wood, plastic, tools and other minerals (canga, jaspilito) were placed on the belt by hand. The frames are sorted into normal and anomalous folders and grouped by object type.
The paper argues that a public iron-ore dataset fills a gap, since the coal and gold datasets in this area are only available on request. It suggests the data for anomaly detection, YOLO-style detection and segmentation.

For us, the paper matters most for what it does not provide. There are no object locations on the raw video frames, so we had to build our own labels: LLM keyframes, belt-physics propagation and human review.
The recording setup (a fixed overhead camera on a belt of variable speed) is also what makes our whole approach possible.

## 3. Using the belt's motion

Everything in BeltPulse depends on one number per frame: how far the belt moved. We measure it with phase correlation. Ren et al. (2010) is a clear account of the method and its weak points.
If one image is a shifted copy of the other, their Fourier transforms differ only by a phase term. Normalising the cross-power spectrum and taking its inverse gives a single sharp peak at the shift.
Ren et al. study how to read that peak to a fraction of a pixel, and show that common interpolation schemes get biased by noise. They propose a weighting of the main peak and its two side peaks that holds up better.

This matters to us in two ways. First, phase correlation normalises out image brightness, which is why it still works on frames with glare spots. It looks at the structure of the whole frame, not at one bright patch.
Second, OpenCV's `phaseCorrelate`, which we use, refines the peak with a weighted centroid. That is one of the schemes Ren et al. compare.
If alignment error ever shows up in the results, their method is the first thing to try.

## 4. Fusing frames in video

Our model's main idea, aligning features from neighbouring frames and then combining them, was not invented for belts. Zhu et al. (2017) introduced it for general video object detection under the name FGFA.
They estimate optical flow between frames with a FlowNet and use it to warp each neighbour's feature map onto the current frame. They then average the warped maps, weighting each by how similar it looks to the current frame.
On ImageNet VID this helps most where single frames fail: fast motion, motion blur and odd poses.

BeltPulse is FGFA adapted to a conveyor. In ordinary video, every object moves differently, so you need a flow network to find out how. On a belt, almost everything moves together, so one phase-correlation shift does the job of the flow field.
That is cheaper, needs no flow training, and does not break on frames where glare would confuse a flow network. Our `avg` model is roughly FGFA with equal weights. Our attention model plays the role of FGFA's adaptive weights.

The weak spot of a single shift is anything that does not move with the belt, such as rocks that roll or sticks that turn. Bertasius et al. (2018) addressed the same issue from the other direction with STSN.
Instead of computing flow, they let deformable convolutions learn where to sample in the neighbouring frames, and they match flow-based methods without needing flow at all.
Our search window (3 × 3 or 7 × 7 squares around where physics says the object should be) is a coarse, discrete version of that idea. A learned offset on top of the belt shift is the natural next step for the rolling cases (extension E18).

The attention we use to pick the right square within that window is a restricted form of the non-local block of Wang et al. (2018). There, each position in a video feature map gathers information from every other position in space and time, weighted by similarity.
Full non-local attention over eight frames of 880 squares would be slow, and most of those links would join unrelated pieces of ore. Physics tells us where to look, so each square attends only to a small window in each view.
This is a large part of why the model runs at about 7 ms per frame.

## 5. Frozen features for finding defects

Roth et al. (2022), PatchCore, comes from industrial inspection rather than video, but its design is very close to ours. It takes mid-level features (layers 2 and 3) from a frozen ImageNet ResNet, treats each spatial position as a patch, and makes a decision per patch.
The difference is in what it learns: PatchCore stores only normal patches in a memory bank and flags anything far from them, so it needs no defect labels.
It was state of the art on MVTec AD, and it supports our choice to cut the ResNet at layer3 rather than use the final layer.

For us PatchCore has two uses. It is the obvious label-free baseline: build the memory bank from the ore-only videos and score our test grid (extension E17).
It also gives a fair test of our labelling work. If a method with no labels came close to BeltPulse, the effort spent on LLM keyframes and physics propagation would be harder to justify.

## 6. Where this leaves BeltPulse

Putting these together, the mining papers (Fan, Jin) work one frame at a time and try to make that frame good enough. The video papers (Zhu, Bertasius, Wang) combine frames, but they pay for it by learning how things move.
A conveyor sits in between. Its motion is cheap to measure (Ren) and close to rigid, so the alignment that general video methods must learn comes almost for free, and the model only has to learn the leftovers.
As far as we found, no published belt-inspection work uses the belt's own motion to fuse frames, and that is the gap BeltPulse fills.

## References

1. F. L. Martins de Sousa, T. E. Alves de Oliveira, S. E. Delabrida Silva, B. N. Coelho. Image dataset for foreign object detection in iron ore conveyor belt systems. *Data in Brief*, 2025. https://doi.org/10.1016/j.dib.2025.111537
2. H. Fan, J. Liu, X. Yan, C. Zhang, X. Cao, Q. Mao. A fast and high-accuracy foreign object detection method for belt conveyor coal flow images with target occlusion. *Sensors* 24(16):5251, 2024. https://doi.org/10.3390/s24165251
3. W. Jin, Y. Tang, L. Zhu. Semantic-deviation-anchored multi-branch fusion for unsupervised anomaly detection and localization in unstructured conveyor-belt coal scenes. arXiv:2602.07694, 2026. https://arxiv.org/abs/2602.07694
4. J. Ren, J. Jiang, T. Vlachos. High-accuracy sub-pixel motion estimation from noisy images in Fourier domain. *IEEE Trans. Image Processing* 19(5):1379–1384, 2010. https://doi.org/10.1109/TIP.2009.2039056
5. X. Zhu, Y. Wang, J. Dai, L. Yuan, Y. Wei. Flow-guided feature aggregation for video object detection. *ICCV*, 2017. https://arxiv.org/abs/1703.10025
6. G. Bertasius, L. Torresani, J. Shi. Object detection in video with spatiotemporal sampling networks. *ECCV*, 2018. https://arxiv.org/abs/1803.05549
7. X. Wang, R. Girshick, A. Gupta, K. He. Non-local neural networks. *CVPR*, 2018. https://arxiv.org/abs/1711.07971
8. K. Roth, L. Pemula, J. Zepeda, B. Schölkopf, T. Brox, P. Gehler. Towards total recall in industrial anomaly detection. *CVPR*, 2022. https://arxiv.org/abs/2106.08265
