"""Reads the colour of every roof off the City of Gothenburg's aerial photo of 2025 (CC0) and writes it to buildings.json as `rc`.

Usage: python3 -I pipeline/roof_colours.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data; needs pillow and numpy)
Run after split_blocks.py. The photo goes to RAW_DIR/orto, 56 tiles of 1 km, about 400 MB, and is fetched once; nothing of it ships.
A roof too small or too shaded to read keeps the colour the map gives it, if any. Running it twice changes nothing.
"""
import json, math, pathlib, sys, time, urllib.request

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

WMS = "https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers=orto_2025&styles=&crs=CRS:84&format=image/png"
TILE, PX = 1000, 2000  # m, pixels
M_PER_DEG = 111_320.0  # as in build_city.py


def fetch(folder, meta):
    """The tiles that cover the map, {(east, north) in km: path}."""
    lon, lat = meta["origin"]
    kx = M_PER_DEG * math.cos(math.radians(lat))
    west, south, east, north = meta["bbox"]
    xs = range(math.floor((west - lon) * kx / TILE), math.ceil((east - lon) * kx / TILE))
    ys = range(math.floor((south - lat) * M_PER_DEG / TILE), math.ceil((north - lat) * M_PER_DEG / TILE))
    folder.mkdir(parents=True, exist_ok=True)
    tiles = {}
    for i in xs:
        for j in ys:
            path = tiles[i, j] = folder / f"orto2025_{i}_{j}.png"
            if path.exists():
                continue
            box = (lon + i * TILE / kx, lat + j * TILE / M_PER_DEG, lon + (i + 1) * TILE / kx, lat + (j + 1) * TILE / M_PER_DEG)
            with urllib.request.urlopen(f"{WMS}&width={PX}&height={PX}&bbox={','.join(f'{v:.8f}' for v in box)}", timeout=180) as r:
                data = r.read()
            if data[:4] != b"\x89PNG":
                sys.exit(f"no picture for tile {i},{j}: {data[:300]}")
            path.write_bytes(data)
            print(path.name, len(data), flush=True)
            time.sleep(1)
    return tiles


class Photo:
    def __init__(self, tiles):
        self.tiles, self.open = tiles, {}
        self.west, self.north = min(i for i, _ in tiles), max(j for _, j in tiles) + 1

    def crop(self, x0, y0, x1, y1):
        """Pixels of a box in metres, and the position of the box's corner in pixels from the photo's north-west corner."""
        k = PX / TILE
        a, b = math.floor((x0 - self.west * TILE) * k), math.floor((self.north * TILE - y1) * k)
        c, d = math.ceil((x1 - self.west * TILE) * k), math.ceil((self.north * TILE - y0) * k)
        out = Image.new("RGB", (c - a, d - b))
        for i in range(a // PX, (c - 1) // PX + 1):
            for j in range(b // PX, (d - 1) // PX + 1):
                key = (i + self.west, self.north - 1 - j)
                if key in self.tiles:
                    if key not in self.open:
                        self.open[key] = Image.open(self.tiles[key]).convert("RGB")
                    out.paste(self.open[key], (i * PX - a, j * PX - b))
        return np.asarray(out, dtype=np.float32), a, b


def roof_mask(b, a, c, shape, photo):
    k = PX / TILE
    im = Image.new("L", (shape[1], shape[0]))
    d = ImageDraw.Draw(im)
    for n, r in enumerate(b["r"]):
        d.polygon([((r[i] / 10 - photo.west * TILE) * k - a, (photo.north * TILE - r[i + 1] / 10) * k - c) for i in range(0, len(r), 2)], fill=0 if n else 255)
    # Tall houses lean away from the camera: stay clear of the edge, as far as the house allows.
    best = np.asarray(im) > 0
    for _ in range(5 if b["h"] > 100 else 3):
        im = im.filter(ImageFilter.MinFilter(3))
        m = np.asarray(im) > 0
        if m.sum() < 30:
            break
        best = m
    return best


def dominant(px):
    """The colour most of the roof has, sunny and shaded sides taken together, or None."""
    light = px.max(1)
    lit = light > 48
    green = (px[:, 1] > px[:, 0] * 1.04) & (px[:, 1] > px[:, 2] * 1.12)  # grass and leaves; verdigris is bluer
    use = px[lit & ~green] if (lit & ~green).sum() > 0.35 * len(px) else px[lit]
    if len(use) < 12 or len(use) < 0.25 * len(px):
        return None
    # Hue without brightness: two slopes of one roof differ in light only.
    s = use.sum(1, keepdims=True)
    tone = np.floor(use[:, [0, 2]] / s / 0.03).astype(int)
    keys, back, n = np.unique(tone, axis=0, return_inverse=True, return_counts=True)
    back = back.ravel()
    near = [n[np.abs(keys - k).max(1) <= 1].sum() for k in keys]
    k = keys[int(np.argmax(near))]
    pick = use[np.abs(tone - k).max(1) <= 1]
    bright = pick.max(1)
    lo, hi = np.percentile(bright, [45, 85])
    return pick[(bright >= lo) & (bright <= hi)].mean(0)


def main(raw, data):
    path = data / "buildings.json"
    obj = json.loads(path.read_text())
    photo = Photo(fetch(raw / "orto", json.loads((data / "meta.json").read_text())))
    read = 0
    for b in obj["buildings"]:
        r = b["r"][0]
        px, a, c = photo.crop(min(r[::2]) / 10 - 1, min(r[1::2]) / 10 - 1, max(r[::2]) / 10 + 1, max(r[1::2]) / 10 + 1)
        col = dominant(px[roof_mask(b, a, c, px.shape[:2], photo)])
        if col is None:
            continue
        # Steps of 8: fewer different colours pack smaller, and the photo is no more exact than that.
        b["rc"] = "#" + "".join(f"{min(255, int(v / 8 + 0.5) * 8):02x}" for v in col)
        read += 1
    path.write_text(json.dumps(obj, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, obj)
    print(f"{read} of {len(obj['buildings'])} roofs read")


if __name__ == "__main__":
    a = sys.argv[1:]
    main(pathlib.Path(a[0] if a else "data-raw"), pathlib.Path(a[1] if len(a) > 1 else "public/data"))
