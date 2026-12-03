# Square fields for the lab's cards, cut from GTEx slides (CC BY 4.0).
#   (tissue, container, centre on the ~3.8k overview level, side in px of the
#    level used, level: 'overview' = 16x down, 'x4' = 4x down)
import json, os, subprocess, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
J = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
PY = sys.executable
FIELDS = [
    ("Adipose tissue", "GTEX-14DAR-1925", (984, 1097), 1300, "x4", "conjonctif"),
    ("Skeletal muscle", "GTEX-139YR-2525", (1571, 1202), 1300, "x4", "musculaire"),
    ("Tibial nerve", "GTEX-117XS-2625", (1253, 866), 1400, "x4", "nerveux"),
]
os.makedirs(OUT, exist_ok=True)
for tissue, cid, (cx, cy), side, level, name in FIELDS:
    r = next(x for x in J[tissue] if x["ContainerIdentifier"] == cid)
    lv = sorted([l for l in r["levels"] if "VOLUME" in l["ImageType"]], key=lambda l: l["TotalPixelMatrixColumns"])
    over = next(l for l in lv if l["TotalPixelMatrixColumns"] >= 3000)
    x4 = next(l for l in lv if l["TotalPixelMatrixColumns"] >= 10000)
    k = x4["TotalPixelMatrixColumns"] / over["TotalPixelMatrixColumns"]
    x, y = int(cx * k - side / 2), int(cy * k - side / 2)
    raw = f"{OUT}/{name}-raw.jpg"
    subprocess.run([PY, "-I", os.path.join(HERE, "wsi.py"), "roi", r["crdc_series_uuid"], x4["crdc_instance_uuid"], str(x), str(y), str(side), str(side), raw], check=True)
    im = Image.open(raw); im.thumbnail((480, 480)); im.save(f"{OUT}/{name}.jpg", quality=86)
    os.remove(raw)
    print(name, "ok")
