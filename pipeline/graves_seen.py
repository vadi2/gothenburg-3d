"""The graves of Västra and Mariebergs kyrkogård that OpenStreetMap has not drawn yet, though it has their neighbours (T46): read off the aerial photo.

Usage: python3 -I pipeline/graves_seen.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pillow, shapely and what crowns.py needs)
Every frame that is mapped is a hole in a lawn of landuse.json (src/yards/mapped-graves.js). From each of them this looks to both sides along the
row: is there another field of gravel or stone of a grave's size, in the same lawn? Then on from that one, until grass, shade or the end comes.
Source: Ortofoto 2025 by Göteborgs Stad, CC0, no account needed, taken before the leaves came out.
Writes graves-seen.json: {graves: [x, y, long, wide, turn, ...]}: the middle and the size in dm, y north; turn: degrees from east to the long side, counterclockwise.
"""
import json, math, pathlib, sys, urllib.request

import numpy as np
import shapely
from PIL import Image

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from crowns import M_LAT, M_LON, ORIGIN, PHOTO

LAND = {"cemetery", "grave_yard"}
WEST = shapely.box(-3600, -3500, -2400, -1400)  # m, Västra and Mariebergs; under Stampens' trees the photo cannot tell a grave from bare earth
TILE = 250               # m, the pieces in which the photo is read, finer than in crowns.py
SIDES = (1, 4)           # m, the sides of a grave
WIDTHS = (2.4, 1.9, 1.45)  # m, the widths to try, the widest first
GAPS = [0.1 + 0.2 * i for i in range(16)]  # m from frame to frame
FIELD, RIM = 0.7, 0.4   # share of a frame's inside that is not green, and least share in each of its quarters
LIGHT = 82               # brightness from which ground is told from shade and wet leaves
GRASS = 0.25             # least share of green in the lawn just beyond its foot or its head, or it is a path or bare earth


def frame(x, y, long, wide, turn):
    s, c = math.sin(turn), math.cos(turn)
    return shapely.Polygon([(x + c * a * long / 2 - s * b * wide / 2, y + s * a * long / 2 + c * b * wide / 2) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])


def holes(landuse):
    """[(lawn, [(x, y, long, wide, turn)])], m, of the lawns in cemeteries with graves cut out."""
    ring = lambda r: np.reshape(r, (-1, 2)) / 10
    yards = shapely.union_all([shapely.Polygon(ring(a["r"][0])).buffer(0) for a in landuse if a["c"] in LAND])
    for a in landuse:
        if a["c"] != "grass" or len(a["r"]) < 2:
            continue
        found = []
        for r in map(ring, a["r"][1:]):
            if len(r) != 4 or not yards.contains(shapely.Point(r.mean(0))):
                continue
            one, two = (r[1] + r[2] - r[0] - r[3]) / 2, (r[2] + r[3] - r[0] - r[1]) / 2
            (long, way), (wide, _) = sorted(((float(np.hypot(*v)), v) for v in (one, two)), key=lambda v: -v[0])
            if wide >= SIDES[0] and long <= SIDES[1]:
                found.append((*r.mean(0), long, wide, math.atan2(way[1], way[0])))
        if found and WEST.contains(shapely.Point(found[0][:2])):
            yield shapely.Polygon(ring(a["r"][0])).buffer(0), found


class Ground:
    """What the photo shows: 1 where the ground is neither green nor dark, 2 where it is green, 0 in the shade."""

    def __init__(self, raw):
        self.folder, self.read = raw / "orto-graves", {}
        self.folder.mkdir(parents=True, exist_ok=True)

    def tile(self, i, j):
        if (i, j) not in self.read:
            path = self.folder / f"2025_{i}_{j}.jpg"
            if not path.exists():
                box = (ORIGIN[0] + i * TILE / M_LON, ORIGIN[1] + j * TILE / M_LAT, ORIGIN[0] + (i + 1) * TILE / M_LON, ORIGIN[1] + (j + 1) * TILE / M_LAT)
                data = urllib.request.urlopen(PHOTO + ",".join(f"{v:.8f}" for v in box), timeout=120).read()
                if data[:2] != b"\xff\xd8":
                    sys.exit(f"no picture for tile {i}, {j}: {data[:200]}")
                path.write_bytes(data)
            r, g, b = np.moveaxis(np.asarray(Image.open(path).convert("RGB")).astype(np.int16), 2, 0)
            green = (g > r) & (g > b + 12)
            self.read[i, j] = np.where((r + g + b) / 3 < LIGHT, 0, np.where(green, 2, 1)).astype(np.uint8)
        return self.read[i, j]

    def at(self, x, y):
        i, j = int(x[0] // TILE), int(y[0] // TILE)
        t = self.tile(i, j)
        n = len(t) / TILE
        return t[np.clip(((j + 1) * TILE - y) * n, 0, len(t) - 1).astype(int), np.clip((x - i * TILE) * n, 0, len(t) - 1).astype(int)]


def looks(ground, x, y, long, wide, turn):
    """Whether a frame lies there: bare all over inside, and green somewhere just beyond one of its ends."""
    s, c = math.sin(turn), math.cos(turn)
    a, b = np.meshgrid(np.linspace(-0.45, 0.45, 12) * long, np.linspace(-0.42, 0.42, 8) * wide)
    seen = ground.at((x + c * a - s * b).ravel(), (y + s * a + c * b).ravel()).reshape(a.shape) == 1
    if seen.mean() < FIELD or min(seen[i:i + 4, j:j + 6].mean() for i in (0, 4) for j in (0, 6)) < RIM:
        return 0
    b = np.linspace(-0.4, 0.4, 8) * wide
    beyond = [ground.at(x + c * e - s * b, y + s * e + c * b) for d in (0.25, 0.45, 0.65) for e in (long / 2 + d, -long / 2 - d)]
    return seen.mean() if max((v == 2).mean() for v in beyond) > GRASS else 0


def main(raw, out):
    landuse = json.loads((out / "landuse.json").read_text())["landuse"]
    ground, more, known = Ground(raw), [], 0
    for lawn, queue in holes(landuse):
        known += len(queue)
        lying = [frame(*f) for f in queue]
        inside = lawn.buffer(-0.1)
        while queue:
            x, y, long, wide, turn = queue.pop()
            for side in (-1, 1):
                best = (0, None)
                for w in WIDTHS:
                    for gap in GAPS:
                        d = side * (wide / 2 + gap + w / 2)
                        f = (x - math.sin(turn) * d, y + math.cos(turn) * d, long, w, turn)
                        shape = frame(*f)
                        if inside.contains(shape) and not any(shape.intersects(o) and shape.intersection(o).area > 0.05 for o in lying):
                            best = max(best, (looks(ground, *f) * (1 - 0.03 * gap) + 0.04 * w, f), key=lambda v: v[0])
                if best[1] and looks(ground, *best[1]):
                    lying.append(frame(*best[1]))
                    queue.append(best[1])
                    more.append(best[1])
    more.sort()
    flat = [round(v) for x, y, long, wide, turn in more for v in (x * 10, y * 10, long * 10, wide * 10, math.degrees(turn) % 180)]
    lines = ",\n".join(",".join(map(str, flat[i:i + 50])) for i in range(0, len(flat), 50))
    (out / "graves-seen.json").write_text(f'{{"graves":[\n{lines}\n]}}\n')
    print(f"{known} mapped, {len(more)} more seen")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "data-raw"), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data"))
