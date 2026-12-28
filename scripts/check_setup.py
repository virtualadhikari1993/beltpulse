"""Check that everything needed to run BeltPulse-Net is in place, and say what is missing.

Usage (from the project root):
  Windows:       .venv\\Scripts\\python scripts\\check_setup.py
  Linux / macOS: .venv/bin/python scripts/check_setup.py

Checks: Python version, packages, PyTorch + GPU, the raw dataset in data/raw/ironore/,
the committed labels / samples / weights, and which feature caches (step 05) already exist.
Nothing is changed or downloaded.
"""
import importlib
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw", "ironore")
ok_all = True


def report(ok, what, hint=""):
    global ok_all
    ok_all &= ok
    print(f"  [{'OK' if ok else '!!'}] {what}" + (f"\n       -> {hint}" if (hint and not ok) else ""))


print("1. Python and packages")
report(sys.version_info >= (3, 10), f"Python {sys.version.split()[0]} (need 3.10 or newer; tested with 3.11)",
       "install Python 3.11 from python.org and recreate the virtual environment")
for mod, pip_name in [("numpy", "numpy"), ("cv2", "opencv-python"), ("matplotlib", "matplotlib"), ("tqdm", "tqdm"),
                      ("torch", "torch"), ("torchvision", "torchvision")]:
    try:
        m = importlib.import_module(mod)
        report(True, f"{pip_name} {getattr(m, '__version__', '')}")
    except ImportError:
        report(False, f"{pip_name} missing", "see 'Install' in RUNNING.md")

print("\n2. GPU")
try:
    import torch
    if torch.cuda.is_available():
        report(True, f"CUDA GPU: {torch.cuda.get_device_name(0)} (PyTorch {torch.__version__})")
    else:
        print("  [--] no CUDA GPU visible to PyTorch: steps 05-08 run on the CPU (much slower), step 09 needs a GPU.\n"
              "       If you do have an NVIDIA GPU, reinstall torch with the CUDA index URL (RUNNING.md, Install step 3).")
except ImportError:
    pass

print("\n3. Raw dataset (data/raw/ironore/, not in git)")
img = os.path.join(RAW, "image-files")
anom = os.path.join(RAW, "split-ds-normal-filtered", "anomalous", "anomaly")
if not os.path.isdir(RAW):
    report(False, "data/raw/ironore/ not found",
           "download the Mendeley dataset and unpack it so that data/raw/ironore/image-files/ exists (RUNNING.md, step 2)")
else:
    vids = sorted(os.listdir(img)) if os.path.isdir(img) else []
    report(len(vids) == 19, f"image-files/: {len(vids)} video folders (expected 19)",
           "the folder layout is one level off? image-files/ must sit directly inside data/raw/ironore/")
    if vids:
        n = sum(len(os.listdir(os.path.join(img, v))) for v in vids)
        report(n >= 26000, f"{n:,} frames (expected about 26,460)", "the unpacking looks incomplete; unpack the zip again")
    report(os.path.isdir(anom), "split-ds-normal-filtered/anomalous/anomaly/ (frame-level flags used by steps 01-03)",
           "this folder is part of the same download; unpack the full zip")

print("\n4. Files committed in git")
for p, what in [("data/labels/boxes.json", "final labels"), ("data/meta/motion", "belt motion per video"),
                ("data/samples/samples.json", "3-view samples"), ("data/samples/samples_T8.json", "8-view samples"),
                ("data/models/full/beltpulse.pt", "trained weights, 3 views"),
                ("data/models/full_T8w7/beltpulse.pt", "trained weights, 8 views")]:
    report(os.path.exists(os.path.join(ROOT, p)), f"{p} ({what})", "run 'git pull' / clone the repository again")

print("\n5. Feature cache (data/features/all/, made by step 05)")
fdir = os.path.join(ROOT, "data", "features", "all")
n = len(os.listdir(fdir)) if os.path.isdir(fdir) else 0
print(f"  [--] {n:,} cached files" + ("  -> run step 05 before training or evaluating" if n == 0 else ""))

print("\nAll required parts are in place." if ok_all else "\nSome parts are missing: fix the lines marked [!!] above.")
sys.exit(0 if ok_all else 1)
