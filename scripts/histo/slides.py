# Writes lib/histo/slides.json: where each slide of the histology lab is, so
# a phone can read its tiles straight out of the NCI Imaging Data Commons.
#
# The slides are GTEx's (normal human tissue, H&E, CC BY 4.0), stored by the
# IDC as DICOM whole-slide images on a public Amazon bucket that answers
# byte ranges to any web page (CORS allows GET and the Range header). Every
# level of a slide's pyramid is one file of JPEG tiles, and the file's basic
# offset table says where each tile starts. So for each level this writes the
# file, its size, its tile grid, where the offset table sits and where the
# tiles begin; the phone fetches the table once, then one range per tile.
# Nothing is copied, stored or relayed by us.
#
#   python -m venv .venv-histo && .venv-histo/Scripts/pip install idc-index pydicom
#   .venv-histo/Scripts/python scripts/histo/slides.py
#
# A new slide: add it to SLIDES (its GTEx container id, which the IDC's
# sm_index lists by tissue), run this, then write its names in lib/histo/lab.js.
import io, json, os, struct, sys, urllib.request
import pydicom
from idc_index import IDCClient

SLIDES = {
    # id: GTEx container (the slide), chosen by eye for a clean, well-cut field
    "oesophage": "GTEX-14PJ3-0625",
    "peau": "GTEX-ZF2S-2325",
    "ileon": "GTEX-1RMOY-1525",
}
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "lib", "histo", "slides.json")


def get(url, a, b):
    req = urllib.request.Request(url, headers={"Range": f"bytes={a}-{b}"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def level(url, size):
    head = b""
    while True:
        head += get(url, len(head), len(head) + 262143)
        at = head.find(b"\xe0\x7f\x10\x00OB\x00\x00\xff\xff\xff\xff")
        if at >= 0 and len(head) >= at + 20:
            break
        if len(head) > 8 * 1024 * 1024:
            raise SystemExit(f"{url}: no encapsulated pixel data in the first 8 MB")
    ds = pydicom.dcmread(io.BytesIO(head[:at]), force=True)
    if getattr(ds, "DimensionOrganizationType", "TILED_FULL") != "TILED_FULL":
        raise SystemExit(f"{url}: tiles are not TILED_FULL")
    if int(getattr(ds, "NumberOfOpticalPaths", 1)) != 1 or int(getattr(ds, "TotalPixelMatrixFocalPlanes", 1)) != 1:
        raise SystemExit(f"{url}: more than one optical path or focal plane")
    p = at + 12
    item, length = struct.unpack("<II", head[p:p + 8])
    assert item == 0xE000FFFE, "offset table item expected"
    if not length:
        raise SystemExit(f"{url}: empty basic offset table (choose another slide)")
    tw, th = int(ds.Columns), int(ds.Rows)
    w, h = int(ds.TotalPixelMatrixColumns), int(ds.TotalPixelMatrixRows)
    frames = int(ds.NumberOfFrames)
    nx, ny = -(-w // tw), -(-h // th)
    assert frames == nx * ny, f"{frames} frames for a {nx}x{ny} grid"
    assert length == 4 * frames, "one offset per frame expected"
    return {"w": w, "h": h, "tw": tw, "th": th, "bot": [p + 8, length], "first": p + 8 + length, "size": size}


c = IDCClient()
c.fetch_index("sm_index")
c.fetch_index("sm_instance_index")
out = {}
for sid, cid in SLIDES.items():
    s = c.sql_query(f"""
      SELECT s.SeriesInstanceUID, s.primaryAnatomicStructure_CodeMeaning AS tissue, i.series_aws_url, i.license_short_name,
             i.crdc_series_uuid
      FROM sm_index s JOIN index i ON s.SeriesInstanceUID = i.SeriesInstanceUID
      WHERE i.collection_id = 'gtex' AND s.ContainerIdentifier = '{cid}'""").iloc[0]
    assert s.license_short_name == "CC BY 4.0", f"{cid}: {s.license_short_name}"
    bucket = s.series_aws_url.split("/")[2]
    base = f"https://{bucket}.s3.amazonaws.com/{s.crdc_series_uuid}/"
    inst = c.sql_query(f"""SELECT crdc_instance_uuid, ImageType, instance_size, TotalPixelMatrixColumns, PixelSpacing_0
                           FROM sm_instance_index WHERE SeriesInstanceUID = '{s.SeriesInstanceUID}'""")
    levels = []
    for _, x in inst.iterrows():
        if "VOLUME" not in str(x.ImageType):
            continue
        lv = level(base + x.crdc_instance_uuid + ".dcm", int(x.instance_size))
        lv["i"] = x.crdc_instance_uuid
        levels.append(lv)
    levels.sort(key=lambda l: l["w"])
    full = levels[-1]
    um = None
    for _, x in inst.iterrows():
        if x.TotalPixelMatrixColumns == full["w"]:
            um = round(float(x.PixelSpacing_0) * 1000, 4)
    out[sid] = {"gtex": cid, "tissue": s.tissue, "base": base, "um": um, "w": full["w"], "h": full["h"],
                "levels": [{k: l[k] for k in ("i", "w", "h", "tw", "th", "bot", "first", "size")} for l in levels]}
    print(sid, cid, s.tissue, f"{full['w']}x{full['h']}", f"{um} µm/px", f"{len(levels)} levels")

with open(OUT, "w", encoding="utf-8") as f:
    f.write("{\n" + ",\n".join(f'  "{k}": ' + json.dumps(v, separators=(",", ":")) for k, v in out.items()) + "\n}\n")
print("wrote", os.path.normpath(OUT))
