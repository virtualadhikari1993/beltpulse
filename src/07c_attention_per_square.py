"""Step 7c - Attention check, compared at the SAME square (inference only, uses the trained models).

07_evaluate.py pools the weight of a view into "glared" or "clean" over all (view, object-square) pairs. Those two pools
cover different squares (the clean pool is mostly squares with no glare at all, where every weight is ~1/T), so the two
averages do not add up to 1 and understate the effect.

Here we compare inside each glared object square: the mean weight of the glared view(s) there vs the mean weight of the
VALID clean views at that same square (a view whose whole window lies outside the image gets weight 0 and is left out).

Usage:  .venv\\Scripts\\python src\\07c_attention_per_square.py
Output: outputs/07_eval/attention_per_square.md
"""
import os
import json
import numpy as np
import torch
from torch.utils.data import DataLoader

from common import ROOT, run_tag, VARIANTS, GRID_H, GRID_W, frame_glare, glare_grid, CELL_W_ORIG
from dataset import FeatureSamples
from model import build_model

dev = "cuda" if torch.cuda.is_available() else "cpu"
RUNS = [("base", 0), ("base", 1), ("base", 2), ("T8w7", 0)]


def aligned_glare(s, slot):
    """Glare mask of view `slot`, moved into the target view's coordinates (same as 07_evaluate.py)."""
    g = frame_glare(s, slot)
    if not g:
        return np.zeros((GRID_H, GRID_W), bool)
    gg = glare_grid(g).astype(bool)
    sh = int(round(s["shift_px"][slot] / CELL_W_ORIG))
    out = np.zeros_like(gg)
    for c in range(GRID_W):
        if 0 <= c + sh < GRID_W:
            out[:, c] = gg[:, c + sh]
    return out


lines = ["# Attention weight at glared object squares, compared within the same square", "",
         "For every object square where at least one view is glared (and at least one valid view is clean): mean weight",
         "of a glared view there vs mean weight of a valid clean view at the same square. Ratio = glared / clean.",
         "Uniform weight = 1/T. The last column repeats the pooled numbers of 07_evaluate.py for comparison.", "",
         "| run | views | seed | glared squares | glared view | clean view (same square) | ratio | pooled glared / clean (07) |",
         "|---|---|---|---|---|---|---|---|"]
for variant, seed in RUNS:
    cfg = VARIANTS[variant]
    T = cfg["T"]
    data_tag = run_tag(0, variant)
    tag = data_tag + (f"_s{seed}" if seed else "")
    test = [s for s in json.load(open(os.path.join(ROOT, "data", "samples", f"subset_{data_tag}.json"))) if s["split"] == "test"]
    loader = DataLoader(FeatureSamples(test, with_white=True), batch_size=4)
    model = build_model("beltpulse", cfg).to(dev)
    model.load_state_dict(torch.load(os.path.join(ROOT, "data", "models", tag, "beltpulse.pt"), map_location=dev, weights_only=True))
    model.eval()
    truth, attn = [], []
    with torch.no_grad():
        for feats, shift, grid, _, white in loader:
            _, a = model(feats.to(dev), shift.to(dev), return_attn=True, white=white.to(dev))
            attn.append(a.cpu().numpy()); truth.append(grid.numpy() > 0.5)
    attn, truth = np.concatenate(attn), np.concatenate(truth)          # (N, H, W, T), (N, H, W)

    g_w, c_w, pooled_g, pooled_c = [], [], [], []
    for i, s in enumerate(test):
        ag = np.stack([aligned_glare(s, v) for v in range(T)], -1)    # (H, W, T)
        a = attn[i]
        valid = a > 1e-6
        for v in range(T):                                            # the pooled numbers of 07_evaluate.py
            pooled_g += list(a[..., v][truth[i] & ag[..., v]]); pooled_c += list(a[..., v][truth[i] & ~ag[..., v]])
        for r, c in zip(*np.nonzero(truth[i] & ag.any(-1))):
            gl, cl = ag[r, c] & valid[r, c], ~ag[r, c] & valid[r, c]
            if gl.any() and cl.any():
                g_w.append(a[r, c][gl].mean()); c_w.append(a[r, c][cl].mean())
    g, c = float(np.mean(g_w)), float(np.mean(c_w))
    lines.append(f"| {tag} | {T} | {seed} | {len(g_w)} | {g:.3f} | {c:.3f} | {g / c:.2f} | {np.mean(pooled_g):.3f} / {np.mean(pooled_c):.3f} |")
    print(lines[-1])

out = os.path.join(ROOT, "outputs", "07_eval", "attention_per_square.md")
open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("written", out)
