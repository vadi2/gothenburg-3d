"""Reads the colour of every roof off the City of Gothenburg's aerial photo of 2025 (CC0) and writes it to roofs.json: [{p: middle of the house in m, k: colour}].

Usage: python3 -I pipeline/roof_colours.py [RAW_DIR] [DATA_DIR] [new]   (defaults: data-raw public/data; needs pillow and numpy)
With `new`, for after houses have changed: every row there is stays as it is, also what was put right by hand, the rows of houses that are gone go, and only houses without one get theirs.
Run after split_blocks.py and set_heights.py: tall houses lean in the photo, so their heights matter. The photo goes to RAW_DIR/orto, 64 tiles of 1 km, about 600 MB, and is fetched once; nothing of it ships.
src/buildings/roof-colours.js gives the colours to the houses. It changes nothing in buildings.json, so it can run again whenever houses have changed.
A roof too small or too shaded to read is left out and keeps the colour the map gives it, if any. Running it twice changes nothing.
"""
import json, math, pathlib, sys, time, urllib.request

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

WMS = "https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers=orto_2025&styles=&crs=CRS:84&format=image/png"
TILE, PX = 1000, 2000  # m, pixels
M_PER_DEG = 111_320.0  # as in build_city.py
# The plane flew east and west, and from its path the houses lean outwards: north of it to the north. Found by fitting the outlines of
# the 4,262 houses with measured eaves over 8.5 m to the edges in the photo: the first line's northing, the distance between lines, and the height that gives the lean.
LINE, LINES, FLIGHT = 520, 1060, 1450  # m
# Houses, by middle_m(), that stand on the far side of a seam that suits their neighbours, or whose outline takes in a white wall or misses the roof there. Looked at in the photo.
OTHER_STRIP = {(950, -1049), (-219, -1101), (2095, -1008), (2101, -1025), (2460, -1036), (175, -1063), (1072, -2899),
               (4544, 1099), (4012, 1133), (4525, 1255), (4027, 1157), (4488, 1124), (3837, 1141),  # Kålltorp's east
               (4040, 1270), (4048, 1271), (4032, 1269), (4055, 1272), (4015, 1276), (3992, 1272), (4007, 1274), (4000, 1273)}
BLANK_SOUTH = -3100  # m north: about where the photo ends, at the border of Mölndal
XS, OFFS = np.arange(-4000, 4001, 25), np.arange(-300, 301, 10)  # m: where the seams between the strips are looked for, see strips()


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


def leans(north):
    """How far roofs may be moved north in the photo, in metres per metre of height: from the line of flight south of the nearest seam, and from the one north of it."""
    off = (north - LINE) % LINES
    return [off / FLIGHT, (off - LINES) / FLIGHT]


def edges(px, ring):
    """How well an outline, in pixels, lies on edges in the picture."""
    p = np.array(ring)
    d = np.roll(p, -1, 0) - p
    n = np.maximum(1, np.hypot(*d.T).astype(int))
    q, step = np.repeat(p, n, 0), np.repeat(d, n, 0)
    q = q + step * ((np.arange(len(q)) - np.repeat(np.cumsum(n) - n, n) + 0.5) / np.repeat(n, n))[:, None]
    side = np.stack([step[:, 1], -step[:, 0]], 1) / np.maximum(np.hypot(*step.T), 1e-6)[:, None] * 1.5
    at = lambda v: px[np.clip(v[:, 1].astype(int), 0, px.shape[0] - 1), np.clip(v[:, 0].astype(int), 0, px.shape[1] - 1)].mean(1)
    return np.minimum(np.abs(at(q + side) - at(q - side)), 60).mean()


def middle(b):
    r = b["r"][0]
    return (min(r[::2]) + max(r[::2])) / 20, (min(r[1::2]) + max(r[1::2])) / 20


def middle_m(b):
    """As middle() in src/buildings/roof-colours.js: whole metres, the key of a house in roofs.json."""
    r = b["r"][0]
    return (min(r[::2]) + max(r[::2])) // 20, (min(r[1::2]) + max(r[1::2])) // 20


def roof_pixels(b, photo, choose=None):
    """The roof's pixels with the house moved by leans()[choose]; without `choose`, how well each of the leans fits."""
    k, r, tall = PX / TILE, b["r"][0], b["h"] / 10
    top = tall * 0.46 + 1
    px, a, c = photo.crop(min(r[::2]) / 10 - 1, min(r[1::2]) / 10 - top, max(r[::2]) / 10 + 1, max(r[1::2]) / 10 + top)
    rings = lambda lean: [[((q[i] / 10 - photo.west * TILE) * k - a, (photo.north * TILE - q[i + 1] / 10 - lean * tall) * k - c) for i in range(0, len(q), 2)] for q in b["r"]]
    if choose is None:
        return [edges(px, rings(v)[0]) for v in leans(middle(b)[1])]
    placed = rings(leans(middle(b)[1])[choose])
    im = Image.new("L", (px.shape[1], px.shape[0]))
    d = ImageDraw.Draw(im)
    for n, q in enumerate(placed):
        d.polygon(q, fill=0 if n else 255)
    best = np.asarray(im) > 0
    for _ in range(3 if tall > 10 else 2):  # clear of the eaves and of what is left of the lean, as far as the house allows
        im = im.filter(ImageFilter.MinFilter(3))
        m = np.asarray(im) > 0
        if m.sum() < 30:
            break
        best = m
    return px[best]


def dominant(px):
    """The colour most of the sunlit part of the roof has, or None."""
    lit = px.max(1) > 48
    green = (px[:, 1] > px[:, 0] * 1.04) & (px[:, 1] > px[:, 2] * 1.12)  # grass and leaves; verdigris is bluer
    use = px[lit & ~green] if (lit & ~green).sum() > 0.35 * len(px) else px[lit]
    if len(use) < 12 or len(use) < 0.25 * len(px):
        return None
    # The slope away from the sun is half as bright and bluer: an eighth of the roof in the sun is enough to go by.
    sunny = np.percentile(use.max(1), 87, method="nearest")
    use = use[(use.max(1) > sunny * 0.72) & (use.max(1) < sunny * 1.15)]
    tone = np.floor(use[:, [0, 2]] / use.sum(1, keepdims=True) / 0.03).astype(int)
    keys, back, n = np.unique(tone, axis=0, return_inverse=True, return_counts=True)
    near = [n[np.abs(keys - k).max(1) <= 1].sum() for k in keys]
    col = use[np.abs(tone - keys[int(np.argmax(near))]).max(1) <= 1].mean(0)
    return None if col[0] < 0.6 * col[2] and col[2] < 130 else col  # dark and as blue as that is the shade of a taller house; brighter ones are blue roofs


def seam_line(x, off, votes):
    """Where a seam runs: metres north of the middle between two lines of flight, for each of XS. votes > 0: the house at x, off is from the northern photo."""
    pull = np.exp(-(((XS[:, None] - x) / 35) ** 2) / 2)
    pull[pull < 0.05] = 0
    gain = pull @ (np.where(OFFS[:, None] <= off, 1, -1) * votes).T  # [place along the seam, offset]: how many votes it would meet there
    turn = 0.1 * np.abs(OFFS[:, None] - OFFS)  # what a jump from one offset to another costs
    best, back = gain[0], []
    for g in gain[1:]:
        sums = best - turn
        back.append(sums.argmax(1))
        best = sums.max(1) + g
    path = [int(best.argmax())]
    for b in back[::-1]:
        path.append(int(b[path[-1]]))
    return OFFS[path[::-1]]


def strips(buildings, photo):
    """Which of the leans each house has. The photos meet along lines that wander up to about 300 m from the middle between two lines of flight. One house can be
    mistaken about its lean, so each seam is laid as one line across the city that suits as many houses as possible, those of 10 m and more above all."""
    mid = np.array([middle(b) for b in buildings])
    seam = np.floor((mid[:, 1] - LINE) / LINES).astype(int)
    off = (mid[:, 1] - LINE) % LINES - LINES / 2
    votes = np.zeros(len(mid))
    for i, b in enumerate(buildings):
        if abs(off[i]) < OFFS[-1] and b["h"] >= 35:
            south, north = roof_pixels(b, photo)
            votes[i] = np.clip(north - south, -15, 15) * min(b["h"], 100) / 100
    out = np.zeros(len(mid), int)
    for s in np.unique(seam):
        here, use = seam == s, (seam == s) & (votes != 0)
        out[here] = off[here] >= np.interp(mid[here, 0], XS, seam_line(mid[use, 0], off[use], votes[use]))
    return np.where([middle_m(b) in OTHER_STRIP for b in buildings], 1 - out, out)


def main(raw, data, new=False):
    obj = json.loads((data / "buildings.json").read_text())
    photo = Photo(fetch(raw / "orto", json.loads((data / "meta.json").read_text())))
    strip = strips(obj["buildings"], photo)
    roofs = {}
    for i, b in enumerate(obj["buildings"]):
        col = dominant(roof_pixels(b, photo, strip[i]))
        x, y = middle_m(b)
        if col is None or (y < BLANK_SOUTH and min(col) > 251):  # white there is no photo at all: roof_colours_molndal.py reads those
            continue
        # Steps of 8: fewer different colours pack smaller, and the photo is no more exact than that.
        roofs[x // 256, y, x] = {"p": [x, y], "k": "#" + "".join(f"{min(255, int(v / 8 + 0.5) * 8):02x}" for v in col)}
    path = data / "roofs.json"
    standing = {middle_m(b) for b in obj["buildings"]}
    there = [r for r in json.loads(path.read_text())["roofs"] if tuple(r["p"]) in standing] if new else []
    rows = {**roofs, **{(r["p"][0] // 256, r["p"][1], r["p"][0]): r for r in there}}
    pack.write_layer(path, {"roofs": [rows[k] for k in sorted(rows)]})  # in strips 256 m wide: neighbours pack smaller
    print(f"{len(roofs)} of {len(obj['buildings'])} roofs read")


if __name__ == "__main__":
    a = sys.argv[1:]
    data = pathlib.Path(a[1] if len(a) > 1 else "public/data")
    new = "new" in a[2:]
    main(pathlib.Path(a[0] if a else "data-raw"), data, new)
    if not new:
        import toltorp_roofs  # south of the city's border, where this one's photo is blank
        toltorp_roofs.main(data)
