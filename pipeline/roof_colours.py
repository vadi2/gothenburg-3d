"""Reads the colour of every roof off the city's own aerial photo and writes it down as the house's roof colour ("rc").

Usage: python3 -I pipeline/roof_colours.py [DATA_DIR] [PHOTO_DIR]   (default: public/data data-raw/ortho)
Run after build_city.py and split_blocks.py. Needs numpy, pillow and shapely. Roofs that already have a colour keep it, so running it twice
changes nothing. Another district: add its outline to AREAS.

The photo: "Ortofoto 2025", Göteborgs Stad, open data, CC0 (https://opengeodata.goteborg.se/services/ortofoto/wms/v2).
Fetched in squares of 800 m at 25 cm to the pixel, about 2 MB each, and kept in PHOTO_DIR.
"""
import colorsys, io, json, math, pathlib, sys, urllib.request

import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import Point, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

# Metres, x east, y north.
AREAS = {
    "Hisingen between Tolered and Ringön": [(-2600, -120), (-1500, -150), (-600, 330), (150, 820), (560, 1010), (1250, 2100), (1250, 2560), (-2600, 2560)],
}
WMS = ("https://opengeodata.goteborg.se/services/ortofoto/wms/v2?service=WMS&version=1.3.0&request=GetMap&layers=orto_2025&styles="
       "&crs=EPSG:3007&bbox={n},{e},{n1},{e1}&width=3200&height=3200&format=image/jpeg")
TILE, PER_M = 800, 4
SMALLEST = 25  # m2: under that the photo shows a tree or a gutter as often as the roof
DARKEST = 45   # a roof where even the lighter parts are darker lies in the shadow of its neighbour
HUE, SATURATION, LIGHT = 1 / 72, 0.1, 0.045  # colours are rounded to these steps, to keep the file small


def sweref(x, y):
    """Metres in the game to SWEREF 99 12 00 (EPSG:3007), east and north. Gauss-Krüger as Lantmäteriet publishes it."""
    lon = np.radians(-0.0332 + x / (111320 * math.cos(math.radians(57.7072))))  # 11.9668 - 12
    lat = np.radians(57.7072 + y / 111320)
    f = 1 / 298.257222101
    n, e2 = f / (2 - f), f * (2 - f)
    r = 6378137 / (1 + n) * (1 + n**2 / 4 + n**4 / 64)
    s = np.sin(lat)
    lat = lat - s * np.cos(lat) * (e2 + (5 * e2**2 - e2**3) / 6 * s**2 + (104 * e2**3 - 45 * e2**4) / 120 * s**4)
    xi, eta = np.arctan2(np.tan(lat), np.cos(lon)), np.arctanh(np.cos(lat) * np.sin(lon))
    east, north = eta, xi
    for k, b in enumerate((n / 2 - 2 * n**2 / 3 + 5 * n**3 / 16, 13 * n**2 / 48 - 3 * n**3 / 5, 61 * n**3 / 240), 1):
        north = north + b * np.sin(2 * k * xi) * np.cosh(2 * k * eta)
        east = east + b * np.cos(2 * k * xi) * np.sinh(2 * k * eta)
    return 150000 + r * east, r * north


class Photo:
    def __init__(self, folder):
        self.folder, self.tiles = folder, {}
        folder.mkdir(parents=True, exist_ok=True)

    def tile(self, e, n):
        if (e, n) not in self.tiles:
            path = self.folder / f"{e}_{n}.jpg"
            if not path.exists():
                with urllib.request.urlopen(WMS.format(e=e, n=n, e1=e + TILE, n1=n + TILE), timeout=90) as got:
                    data = got.read()
                Image.open(io.BytesIO(data)).verify()  # an error comes as text
                path.write_bytes(data)
            self.tiles[e, n] = np.asarray(Image.open(path).convert("RGB"))
        return self.tiles[e, n]

    def under(self, shapes):
        """Every pixel inside the polygons (in metres of the game), as rows of r, g, b."""
        out = []
        for p in shapes:
            rings = [np.stack(sweref(*np.array(r.coords).T), -1) for r in (p.exterior, *p.interiors)]
            lo, hi = rings[0].min(0), rings[0].max(0)
            for e in range(int(lo[0]) // TILE * TILE, int(hi[0]) + 1, TILE):
                for n in range(int(lo[1]) // TILE * TILE, int(hi[1]) + 1, TILE):
                    at = [np.c_[(r[:, 0] - e) * PER_M, (n + TILE - r[:, 1]) * PER_M] for r in rings]
                    side = TILE * PER_M
                    x0, y0 = np.clip(np.floor(at[0].min(0)), 0, side - 1).astype(int)
                    x1, y1 = np.clip(np.ceil(at[0].max(0)), 0, side - 1).astype(int) + 1
                    mask = Image.new("1", (int(x1 - x0), int(y1 - y0)))
                    draw = ImageDraw.Draw(mask)
                    for i, r in enumerate(at):
                        draw.polygon([tuple(v) for v in r - [x0, y0]], fill=int(i == 0))
                    out.append(self.tile(e, n)[y0:y1, x0:x1][np.asarray(mask)])
        return np.concatenate(out).astype(float) if out else np.zeros((0, 3))


def light(c):
    return c @ [0.299, 0.587, 0.114]


def roof_colour(pixels):
    """The colour of the material that covers most of the roof, between its sunlit and its shaded side. None: too dark to tell."""
    bright = light(pixels)
    if np.percentile(bright, 75) < DARKEST:
        return None
    lit = pixels[(bright > max(DARKEST * 0.7, np.percentile(bright, 20))) & (bright < np.percentile(bright, 97))]
    if len(lit) < 40:
        lit = pixels
    # Two kinds of material by hue (a house with new tiles, the next with old ones): the more common one counts.
    total = lit.sum(1)
    warm = (lit[:, 0] - lit[:, 2]) / np.maximum(total, 1)
    a, b = np.percentile(warm, [15, 85])
    for _ in range(8):
        near = np.abs(warm - a) < np.abs(warm - b)
        if near.all() or not near.any():
            break
        a, b = warm[near].mean(), warm[~near].mean()
    if abs(a - b) > 0.07 and near.any() and not near.all():
        lit = lit[near] if near.mean() >= 0.5 else lit[~near]
    level = light(lit)
    rgb = (np.median(lit, 0) + np.median(lit[level >= np.median(level)], 0)) / 2
    h, l, s = colorsys.rgb_to_hls(*(rgb / 255))
    # Verdigris is clearly green. A grey roof with a tinge of the sky is grey.
    if s < 0.05 or 0.22 < h < 0.8 and s < (0.12 if h < 0.53 else 0.16):
        s = 0
    if h > 0.85:
        h -= 1
    if h < 0.045:  # brown tiles look purple through the haze below the plane; red sheet is much stronger in colour
        h += (0.045 - h) * min(1, max(0, (0.47 - s) / 0.25))
    h, s, l = round(h / HUE) * HUE, round(s / SATURATION) * SATURATION, round(l / LIGHT) * LIGHT
    return "#" + "".join(f"{round(255 * v):02X}" for v in colorsys.hls_to_rgb(h % 1, min(1, l), min(1, s)))


def main(data, photos):
    path = data / "buildings.json"
    doc = json.loads(path.read_text())
    photo = Photo(photos)
    areas = [Polygon(a) for a in AREAS.values()]
    done = dark = 0
    for b in doc["buildings"]:
        at = Point(b["r"][0][0] / 10, b["r"][0][1] / 10)
        if b.get("rc") or not any(a.contains(at) for a in areas):
            continue
        rings = [np.array(r).reshape(-1, 2) / 10 for r in b["r"]]
        shape = Polygon(rings[0], rings[1:]).buffer(0)
        if shape.area < SMALLEST:
            continue
        inner = shape.buffer(-1.2)  # without gutters, and the photo and the map are not quite in the same place
        if inner.area < 12:
            inner = shape.buffer(-0.5)
        parts = [p for p in getattr(inner, "geoms", [inner]) if not p.is_empty]
        pixels = photo.under(parts)
        colour = roof_colour(pixels) if len(pixels) >= 60 else None
        if colour:
            b["rc"] = colour
            done += 1
        else:
            dark += 1
    path.write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")))
    pack.write_bin(path, doc)
    print(f"{done} roofs coloured from the photo, {dark} too dark or too small to tell")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "data-raw/ortho"))
