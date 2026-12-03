# Reads GTEx whole-slide images straight from the Imaging Data Commons' open
# bucket, without downloading a 600 MB level for a 4 mm field:
#   overview <series_uuid> <instance_uuid> <out.jpg>
#       a whole (small) pyramid level, stitched
#   roi <series_uuid> <instance_uuid> <x> <y> <w> <h> <out.png>
#       a region of a level, fetching only the tiles it covers (HTTP ranges)
import io, math, struct, sys, urllib.request
import pydicom
from pydicom.encaps import generate_frames
from PIL import Image

BUCKET = "https://idc-open-data.s3.amazonaws.com"


def get(url, start=None, end=None):
    req = urllib.request.Request(url)
    if start is not None:
        req.add_header("Range", f"bytes={start}-{end}")
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read()


def grid(ds):
    tw, th = int(ds.Columns), int(ds.Rows)
    W, H = int(ds.TotalPixelMatrixColumns), int(ds.TotalPixelMatrixRows)
    org = getattr(ds, "DimensionOrganizationType", "TILED_FULL")
    if org != "TILED_FULL":
        raise SystemExit(f"tiles are {org}, not TILED_FULL")
    return tw, th, W, H, math.ceil(W / tw), math.ceil(H / th)


def overview(series, inst, out):
    data = get(f"{BUCKET}/{series}/{inst}.dcm")
    ds = pydicom.dcmread(io.BytesIO(data))
    tw, th, W, H, nx, ny = grid(ds)
    img = Image.new("RGB", (W, H), "white")
    for i, f in enumerate(generate_frames(ds.PixelData, number_of_frames=nx * ny)):
        img.paste(Image.open(io.BytesIO(f)).convert("RGB"), ((i % nx) * tw, (i // nx) * th))
    img.save(out, quality=88)
    print(f"{out}: {W}x{H}")


def pixel_data_offset(head):
    # (7FE0,0010) OB, undefined length, explicit VR little endian.
    tag = b"\xe0\x7f\x10\x00OB\x00\x00\xff\xff\xff\xff"
    at = head.rfind(tag)
    if at < 0:
        raise SystemExit("no encapsulated pixel data in the header")
    return at + len(tag)


def roi(series, inst, x, y, w, h, out):
    url = f"{BUCKET}/{series}/{inst}.dcm"
    head = get(url, 0, 4 * 1024 * 1024 - 1)
    ds = pydicom.dcmread(io.BytesIO(head), stop_before_pixels=True)
    tw, th, W, H, nx, ny = grid(ds)
    p = pixel_data_offset(head)
    # Basic offset table: an item whose value is one uint32 per frame.
    item, length = struct.unpack("<II", head[p:p + 8])
    assert item == 0xE000FFFE, "no offset table item"
    first = p + 8 + length
    if length:
        bot = struct.unpack(f"<{length // 4}I", head[p + 8:p + 8 + length])
    elif "ExtendedOffsetTable" in ds:
        bot = struct.unpack(f"<{len(ds.ExtendedOffsetTable) // 8}Q", ds.ExtendedOffsetTable)
    else:
        raise SystemExit("the file carries no offset table: download it whole")
    c0, c1 = x // tw, min(nx - 1, (x + w - 1) // tw)
    r0, r1 = y // th, min(ny - 1, (y + h - 1) // th)
    img = Image.new("RGB", ((c1 - c0 + 1) * tw, (r1 - r0 + 1) * th), "white")
    for r in range(r0, r1 + 1):
        a, b = r * nx + c0, r * nx + c1
        start = first + bot[a]
        end = first + (bot[b + 1] if b + 1 < len(bot) else bot[b] + 4 * 1024 * 1024) - 1
        chunk = get(url, start, end)
        for c in range(c0, c1 + 1):
            o = bot[r * nx + c] - bot[a]
            tag, n = struct.unpack("<II", chunk[o:o + 8])
            assert tag == 0xE000FFFE, "frame item expected"
            tile = Image.open(io.BytesIO(chunk[o + 8:o + 8 + n])).convert("RGB")
            img.paste(tile, ((c - c0) * tw, (r - r0) * th))
    img = img.crop((x - c0 * tw, y - r0 * th, x - c0 * tw + w, y - r0 * th + h))
    img.save(out, quality=92)
    print(f"{out}: {w}x{h} from a {W}x{H} level, tiles {tw}x{th}, {(r1 - r0 + 1) * (c1 - c0 + 1)} fetched")


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "overview":
        overview(*sys.argv[2:5])
    elif cmd == "roi":
        s, i = sys.argv[2:4]
        x, y, w, h = map(int, sys.argv[4:8])
        roi(s, i, x, y, w, h, sys.argv[8])
