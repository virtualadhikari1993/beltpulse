"""Step 9 - How fast is the model on this laptop? (live / real-time check)

In live use, every new camera frame goes through ResNet ONCE; its features are kept in memory and reused
as neighbouring views for later decisions. So the cost per frame = ResNet on 1 frame + BeltPulse (transformer) on 1 sample.
Camera: 120 frames per second -> budget of 8.3 ms per frame.

What is timed: ResNet-18 up to layer3 on one 640x352 frame + the BeltPulse head, for the 3-view (3x3 window) and the
8-view (7x7 window) model, on random tensors, batch 1. NOT timed: phase correlation, JPEG decoding, resizing, copying to the GPU.

Usage:  .venv\\Scripts\\python src\\09_speed.py
Output: outputs/09_speed/speed.txt
"""
import os
import time
import torch
import torchvision

from common import ROOT, VARIANTS
from model import build_model

dev = "cuda"
resnet = torchvision.models.resnet18(weights=None)
backbone = torch.nn.Sequential(resnet.conv1, resnet.bn1, resnet.relu, resnet.maxpool,
                               resnet.layer1, resnet.layer2, resnet.layer3).eval().to(dev)
frame = torch.randn(1, 3, 352, 640, device=dev)


def timeit(fn, n=200):
    with torch.no_grad():
        for _ in range(20):
            fn()
        torch.cuda.synchronize()
        t = time.perf_counter()
        for _ in range(n):
            fn()
        torch.cuda.synchronize()
    return (time.perf_counter() - t) / n * 1000


lines = [f"GPU: {torch.cuda.get_device_name(0)}, torch {torch.__version__}",
         "Timed: ResNet-18 (to layer3) on 1 frame + BeltPulse head on 1 sample, batch 1.",
         "Not timed: phase correlation, decoding, resizing, I/O. Camera budget at 120 fps: 8.33 ms per frame.", ""]
for variant in ["base", "T8w7"]:
    cfg = VARIANTS[variant]
    T = cfg["T"]
    model = build_model("beltpulse", cfg).eval().to(dev)
    n_par = sum(p.numel() for p in model.parameters() if p.requires_grad)
    feats = torch.randn(1, T, 256, 22, 40, device=dev)
    shift = torch.linspace(3.0, -3.0, T, device=dev).unsqueeze(0)
    for half in [False, True]:
        ctx = torch.autocast("cuda", dtype=torch.float16) if half else torch.autocast("cuda", enabled=False)
        with ctx:
            a = timeit(lambda: backbone(frame))
            b = timeit(lambda: model(feats, shift))
        total = a + b
        lines.append(f"{T} views, {cfg['win']}x{cfg['win']} window ({n_par:,} params), {'float16' if half else 'float32'}: "
                     f"ResNet {a:5.1f} ms + BeltPulse {b:5.1f} ms = {total:5.1f} ms/frame -> {1000 / total:5.0f} frames/s "
                     f"({'keeps up with' if total < 8.33 else 'slower than'} the 120 fps camera)")
        print(lines[-1])

out = os.path.join(ROOT, "outputs", "09_speed")
os.makedirs(out, exist_ok=True)
open(os.path.join(out, "speed.txt"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("written", os.path.join(out, "speed.txt"))
