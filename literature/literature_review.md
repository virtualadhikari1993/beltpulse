# Literature review

This review covers all 14 papers in this folder. The numbers in brackets, such as [07], are the paper numbers used in the [literature README](README.md) and in the reference list at the end.
The shorter review of the seven core papers is kept in [top_papers/literature_review.md](top_papers/literature_review.md).

## 1. The problem on real belts

Most work on foreign objects on conveyor belts comes from coal mining. In coal mines, a stray anchor rod or wooden bar can tear a belt lengthwise, and a torn belt is costly.
Three recent papers show where that work stands. All three use a single-frame YOLO detector, and each one adds a different fix for poor images.

Luo et al. (2023) [01] work with images from an inspection robot in a dusty mine. They first clear the haze with the dark-channel dehazing method, then make YOLOv5s lighter: the C3 modules in the backbone are rebuilt with partial convolutions (PConv), and a parameter-free attention module (SimAM) is added.
They report 94.9 % detection accuracy on their own dataset, 2.5 points above YOLOv5s, with 43.1 % fewer parameters and 54.1 % less inference time.
The paper is useful to us mainly as a reminder that speed matters. A belt detector has to keep up with the belt, which is why we also report BeltPulse's speed (about 7 ms per frame on a laptop GPU).

Fan et al. (2024) [02] detect foreign objects in coal flow with a heavily modified YOLOv5s: soft-NMS for crowded scenes, SimOTA label assignment for ambiguous samples, Slide Loss to focus on hard samples, Inner-SIoU for box regression, and Group-Taylor pruning down to a 1.2 MB model.
They report 91.3 % mAP@0.5 on their own data, at 33 to 66 fps depending on the device.
What makes the paper useful to us is the problem it starts from more than its numbers. The authors point out that most foreign objects are partly covered by coal, dust or poor light, and that this is the main reason detectors miss them.
That is the problem we have with glare. Their answer stays inside a single frame: tune the detector until it copes with partial evidence. Ours is to look at other frames where the object is not covered.
The two approaches do not compete. A better single-frame detector would also make a better input to our fusion.

Chen et al. (2022) [03] deal with a different kind of bad image: belts filmed in low light. They brighten each frame with the KinD++ enhancement network before detection, and they re-fit YOLOv4's anchor boxes to the sizes of their objects with K-means clustering.
For training they use GridMask, which blacks out a grid of patches on each image so that the detector learns to recognise objects that are partly hidden.
GridMask is close to our synthetic glare. Both hide part of the object at training time. The difference is that GridMask teaches one frame to cope with the missing part, while our glare teaches the model to fetch the missing part from another frame.

Jin et al. (2026) [04] is the closest recent paper to ours. They also work on a conveyor belt, they also produce a localisation map instead of boxes, and they also argue that belt scenes are hard for standard methods.
Piles of coal and gangue have no regular pattern, so the "normal looks regular" assumption most industrial anomaly detectors rely on does not hold.
They build a benchmark with pixel-level masks (CoalAD) and combine three kinds of evidence: what objects are present, how far the image deviates from normal globally, and fine texture matching.
The main difference from BeltPulse is that their method is unsupervised and works on single images. We train with labels and use several frames. Their texture-matching branch works in a PatchCore-like way, as the authors say themselves (section 4), which makes PatchCore a fair baseline for us.

## 2. Our data

We use the public *In-lab Image Dataset of Foreign Objects and Anomalies in Iron Ore Conveyor Belts* on Mendeley Data (https://data.mendeley.com/datasets/s25x2bnshz/1, CC BY 4.0).
Hematite runs on a lab conveyor, filmed from above at 120 fps and 1280 × 720. Wood, plastic, tools and other minerals (canga, jaspilito) were placed on the belt by hand.
The frames are sorted into normal and anomalous folders and grouped by object type.

For us, the dataset matters most for what it does not provide. There are no object locations on the raw video frames, so we had to build our own labels: LLM keyframes, belt-physics propagation and human review.
The recording setup (a fixed overhead camera on a belt of variable speed) is also what makes our whole approach possible.

## 3. Using the belt's motion

Everything in BeltPulse depends on one number per frame: how far the belt moved. We measure it with phase correlation. Ren et al. (2010) [05] is a clear account of the method and its weak points.
If one image is a shifted copy of the other, their Fourier transforms differ only by a phase term. Normalising the cross-power spectrum and taking its inverse gives a single sharp peak at the shift.
Ren et al. study how to read that peak to a fraction of a pixel. Common schemes fit a curve (quadratic, Gaussian or sinc) through the peak and its two neighbours, and Ren et al. show that these get biased when noise spreads energy into the side peaks.
They propose a linear weighting of the main peak's height and the difference between its two side peaks, which is more accurate on noisy images.

This matters to us in two ways. First, phase correlation normalises out image brightness, which is why it still works on frames with glare spots. It looks at the structure of the whole frame, not at one bright patch.
Second, OpenCV's `phaseCorrelate`, which we use, refines the peak with a weighted centroid around it. That is simpler than the schemes Ren et al. compare, and they do not test it.
If alignment error ever shows up in the results, their method is the first thing to try.

## 4. Frozen features for finding objects

BeltPulse does not train its own image features. Each frame goes through a ResNet-18 trained on ImageNet, cut after `layer3`, and the weights stay frozen.
ResNet comes from He et al. (2016) [06]. Their observation was that simply stacking more layers made networks worse, even on the training set, because deep networks are hard to optimise.
They let each block learn a correction to its input (a residual) and add the input back through a shortcut. With that change, networks of 152 layers trained well, and ResNet won the ImageNet 2015 classification challenge.
For us, ResNet-18 at `layer3` is a practical choice. It turns a 640 × 352 frame into a 22 × 40 grid of 256-channel features, one per 32 × 32 px square of the original frame. That grid is the "square" every later step works on.
The features are computed once and cached, which is why all six models train on a 4 GB laptop GPU.

Roth et al. (2022) [12], PatchCore, comes from industrial inspection rather than video, but its design is very close to ours. It takes mid-level features (blocks 2 and 3) from a frozen ImageNet WideResNet-50, treats each spatial position as a patch, and makes a decision per patch.
The difference is in what it learns: PatchCore stores only normal patches in a memory bank and flags anything far from them, so it needs no defect labels.
It was state of the art on the MVTec AD benchmark (up to 99.6 % image-level AUROC), and it supports our choice to cut the ResNet at layer3 rather than use the final layer.

For us PatchCore has two uses. It is the obvious label-free baseline: build the memory bank from the ore-only videos and score our test grid (extension E17).
It also gives a fair test of our labelling work. If a method with no labels came close to BeltPulse, the effort spent on LLM keyframes and physics propagation would be harder to justify.

## 5. Fusing frames in video

Our model's main idea, aligning features from neighbouring frames and then combining them, was not invented for belts. Zhu et al. (2017) [07] introduced it for general video object detection under the name FGFA.
They estimate optical flow between frames with a FlowNet and use it to warp each neighbour's feature map onto the current frame. They then average the warped maps, weighting each by how similar it looks to the current frame.
On ImageNet VID this helps most where single frames fail: fast motion, motion blur and odd poses.

BeltPulse is FGFA adapted to a conveyor. In ordinary video, every object moves differently, so you need a flow network to find out how. On a belt, almost everything moves together, so one phase-correlation shift does the job of the flow field.
That is cheaper, needs no flow training, and does not break on frames where glare would confuse a flow network. Our `avg` model is roughly FGFA with equal weights. Our attention model plays the role of FGFA's adaptive weights.

The weak spot of a single shift is anything that does not move with the belt, such as rocks that roll or sticks that turn. Bertasius et al. (2018) [08] addressed the same issue from the other direction with STSN.
Instead of computing flow, they let deformable convolutions learn where to sample in the neighbouring frames. On ImageNet VID they slightly beat FGFA (78.9 vs 78.8 % mAP) without needing any flow data.
Our search window (3 × 3 or 7 × 7 squares around where physics says the object should be) is a coarse, discrete version of that idea. A learned offset on top of the belt shift is the natural next step for the rolling cases (extension E18).

Wu et al. (2019) [09], SELSA, drop position altogether. They argue that methods built on nearby frames miss useful evidence, so they gather object proposals from frames picked at random across the whole video and combine them by how similar they look.
They show that this is closely related to spectral clustering, and with a ResNet-101 Faster R-CNN it reaches 80.25 % mAP on ImageNet VID, 6.6 points above their single-frame baseline, without any post-processing across frames.
Similarity alone would not work well on a belt, because one piece of hematite looks much like the next. A square of ore would match hundreds of other ore squares. On a belt, position (where the belt has carried the object) is the stronger clue, and similarity is only useful within the small window that physics points to.
SELSA's idea of spreading the views out does carry over, though. We space our views at least 96 px of belt travel apart, so that a glare spot does not cover the same part of the object in every view.

## 6. Attention over space and time

The attention we use to pick the right square within that window is a restricted form of the non-local block of Wang et al. (2018) [11]. There, each position in a video feature map gathers information from every other position in space and time, weighted by similarity.
Full non-local attention over eight frames of 880 squares would be slow, and most of those links would join unrelated pieces of ore. Physics tells us where to look, so each square attends only to a small window in each view.
This is a large part of why the model runs at about 7 ms per frame.

The attention itself is the scaled dot-product, multi-head attention of Vaswani et al. (2017) [10]. In the Transformer, every token is turned into a query, a key and a value, and each token's output is a softmax-weighted sum of the values, with weights from query-key match scores divided by the square root of the key width.
Several such heads run side by side, and each attention layer is followed by a small feed-forward network. Without any recurrence, the Transformer set a new state of the art in machine translation (28.4 BLEU on WMT 2014 English–German).
BeltPulse uses this machinery twice. In block 1, each square of the target frame is the query and the patches of its window in all aligned views are the keys and values (4 heads of width 24). Because the weights sum to one, the total weight given to a view works as a learned trust value, and a glared view can be given almost none.
Block 2 is a standard Transformer layer over all 880 squares of the fused map, with learned position embeddings instead of the fixed sine waves of the original paper (the paper found the two work about equally well). It gives each square some context about the object's shape around it.

## 7. Glare: remove it or work around it

The glare in our data comes from specular highlights: light bouncing off shiny ore or plastic straight into the camera. Huang et al. (2022) [13], M2-Net, tackle this by removing the highlight from the image itself.
Their network has three stages. A highlight feature extractor separates highlight from non-highlight features, a coarse network removes the highlight, and a refinement network with contextual highlight attention cleans up the result. They test it on synthetic, face, text and natural images, and are the first to try it on video.
The approach differs from ours. M2-Net has to guess what lies under the highlight from the pixels around it. On a moving belt, the true pixels are often visible in another frame, so BeltPulse fetches them from there instead of guessing.
M2-Net's first stage is still useful to us. Our `glareskip` baseline leaves a view out of the average at a square when at least half of that square's pixels are near-white, which is a crude rule. A learned highlight detector like M2-Net's could replace that rule and give a soft weight per view (extension E19).

## 8. Training with rare objects

Foreign objects cover only a small share of the 880 squares in a frame, so a model that always answers "ore" would already be right almost everywhere. Milletari et al. (2016) [14] met the same imbalance in medical images.
Their V-Net is a 3D fully convolutional network for segmenting the prostate in MRI volumes, where the organ occupies only a small region of the scan. Instead of re-weighting the samples, they train directly on a loss built from the Dice coefficient, which measures the overlap between the predicted and true foreground.
Dice loss does not count the many easy background voxels, so the network cannot lower it by ignoring the foreground.
We combine both remedies: binary cross-entropy with object squares weighted five times, plus Dice loss. The cross-entropy term gives smooth per-square gradients, and the Dice term rewards overlap with the object as a whole. It is also close to our main metric, object IoU.

## 9. Where this leaves BeltPulse

Putting these together, the mining papers (Luo, Fan, Chen, Jin) work one frame at a time and try to make that frame good enough, by cleaning the image, by tuning the detector, or both. The video papers (Zhu, Bertasius, Wu, Wang) combine frames, but they pay for it by learning how things move, or by matching on looks alone.
A conveyor sits in between. Its motion is cheap to measure (Ren) and close to rigid, so the alignment that general video methods must learn comes almost for free, and the model only has to learn the leftovers.
The remaining building blocks are standard: frozen ResNet features (He, Roth), Transformer attention (Vaswani), and a Dice term for rare objects (Milletari). M2-Net (Huang) shows the alternative we chose not to take, which is to repair glare inside a single image.
As far as we found, no published belt-inspection work uses the belt's own motion to fuse frames, and that is the gap BeltPulse fills.

## References

1. B. Luo, Z. Kou, C. Han, J. Wu, S. Liu. A faster and lighter detection method for foreign objects in coal mine belt conveyors. *Sensors* 23(14):6276, 2023. https://doi.org/10.3390/s23146276
2. H. Fan, J. Liu, X. Yan, C. Zhang, X. Cao, Q. Mao. A fast and high-accuracy foreign object detection method for belt conveyor coal flow images with target occlusion. *Sensors* 24(16):5251, 2024. https://doi.org/10.3390/s24165251
3. Y. Chen, X. Sun, L. Xu, S. Ma, J. Li, Y. Pang, G. Cheng. Application of YOLOv4 algorithm for foreign object detection on a belt conveyor in a low-illumination environment. *Sensors* 22(18):6851, 2022. https://doi.org/10.3390/s22186851
4. W. Jin, Y. Tang, L. Zhu. Semantic-deviation-anchored multi-branch fusion for unsupervised anomaly detection and localization in unstructured conveyor-belt coal scenes. arXiv:2602.07694, 2026. https://arxiv.org/abs/2602.07694
5. J. Ren, J. Jiang, T. Vlachos. High-accuracy sub-pixel motion estimation from noisy images in Fourier domain. *IEEE Trans. Image Processing* 19(5):1379–1384, 2010. https://doi.org/10.1109/TIP.2009.2039056
6. K. He, X. Zhang, S. Ren, J. Sun. Deep residual learning for image recognition. *CVPR*, 2016. https://arxiv.org/abs/1512.03385
7. X. Zhu, Y. Wang, J. Dai, L. Yuan, Y. Wei. Flow-guided feature aggregation for video object detection. *ICCV*, 2017. https://arxiv.org/abs/1703.10025
8. G. Bertasius, L. Torresani, J. Shi. Object detection in video with spatiotemporal sampling networks. *ECCV*, 2018. https://arxiv.org/abs/1803.05549
9. H. Wu, Y. Chen, N. Wang, Z. Zhang. Sequence level semantics aggregation for video object detection. *ICCV*, 2019. https://arxiv.org/abs/1907.06390
10. A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, Ł. Kaiser, I. Polosukhin. Attention is all you need. *NeurIPS*, 2017. https://arxiv.org/abs/1706.03762
11. X. Wang, R. Girshick, A. Gupta, K. He. Non-local neural networks. *CVPR*, 2018. https://arxiv.org/abs/1711.07971
12. K. Roth, L. Pemula, J. Zepeda, B. Schölkopf, T. Brox, P. Gehler. Towards total recall in industrial anomaly detection. *CVPR*, 2022. https://arxiv.org/abs/2106.08265
13. Z. Huang, K. Hu, X. Wang. M2-Net: Multi-stages specular highlight detection and removal in multi-scenes. arXiv:2207.09965, 2022. https://arxiv.org/abs/2207.09965
14. F. Milletari, N. Navab, S.-A. Ahmadi. V-Net: Fully convolutional neural networks for volumetric medical image segmentation. *3DV*, 2016. https://arxiv.org/abs/1606.04797
