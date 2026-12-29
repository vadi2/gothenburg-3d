"""The asphalt between works and halls beyond the city's height grid, read off the city's aerial photo of 2025 (T61).

Usage: python3 -I pipeline/works_ground.py RAW_DIR DATA_DIR PLACE [look.jpg]     (needs numpy, scipy, pillow, shapely, and what western_villas.py needs; some 10 seconds)
Source: Ortofoto 2025 by Göteborgs Stad, CC0, in the tiles that western_villas.py keeps in RAW_DIR. Run that and far_houses.py first, and far_tanks.py where there are tanks: no asphalt lies in a house, no car stands in one.
For a place of pipeline/far/ (see western_villas.py). pipeline/works/<place>.json says what the colours cannot: {"rest": [class, words], what every house of 45 m2 and more is there that "seen" does not name (western_villas.py reads it), "tanks": true for a place full of them, see far_tanks.py, "in": [boxes where to read, if not all of them], "paved": [rings that are, however full of goods they stand], "bare": [rings that are not asphalt, whatever they
look like], "lines": [streets and drives that are too narrow for the colours: how wide, then x, z of each point], "rows": [rows of parked cars: x, z of the middle of the first and of the last one, how many of 100 bays are taken, and the way they point if it is not square to the row, degrees from east to north]}, m east and south. Writes src/yards/far/<place>-ground.js, which far-yards.js finds by itself; what is traced by eye goes into src/yards/far/<place>.js. Never write into the first by hand.
Asphalt is what is neither green nor brown when the photo is blurred to the size of a car. The shade of houses is left out, for its blue light says nothing: the ground there is taken from what lies beside it.
The rows are cut where a bay would reach into a house, a street or a bed; those that lose much are named: look why.
With look.jpg it draws what it found over the photo: look at that before you believe it.
"""
import gzip, json, math, pathlib, re, sys

import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from far_gardens import outskirts
from western_villas import PER_M, PLACES, YEAR, Photo

PX = 4                   # pixels to a metre here
BLUR = 1.2               # m
BLUE, LEAF, RUST = 8, 3.4, 25  # how much more red than blue, and more green than the mean of both, asphalt has at most; what has more red than green than RUST is a car or a container on it, not earth
SHADE = 70               # darker than this is shade
LEAST, HOLE = 150, 60    # m2: smaller pieces of asphalt, and smaller beds in it, are left out
CLOSE = 1.2              # m: gaps in the asphalt up to twice this wide are a line, a kerb or a trunk
EASE = 1                 # m: how far the outline may lie from the pixels
BAY = 2.55               # m from one car to the next
ENDS = 2.4               # m from the middle of a bay to where its car ends
PUSH = 0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8  # m along its cars that a row may be moved if more of it is left there


def outlines(mask, x0, y1):
    """The areas of a mask as polygons, m east and north."""
    rows = []
    for y in range(mask.shape[0]):
        line = np.flatnonzero(np.diff(np.concatenate(([0], mask[y].view(np.int8), [0]))))
        rows += [shapely.box(x0 + a / PX, y1 - (y + 1) / PX, x0 + b / PX, y1 - y / PX) for a, b in zip(line[::2], line[1::2])]
    return shapely.union_all(rows)


def pieces(shape):
    return [p for p in getattr(shape, "geoms", [shape]) if p.geom_type == "Polygon"]


def ends(line):
    """The first and the last bay of a row, m east and north, how many there are, the way they point, and from the middle of a bay to where its car ends."""
    x0, z0, x1, z1, _, *turn = line
    a, b = np.array([x0, -z0]), np.array([x1, -z1])
    turn = turn[0] if turn else -math.degrees(math.atan2(*(b - a))) % 180  # square to the row
    return a, b, max(2, round(math.dist(a, b) / BAY) + 1), turn, np.array([math.cos(math.radians(turn)), math.sin(math.radians(turn))]) * ENDS


def strip(line):
    """The ground that a row of cars stands on."""
    a, b, _, _, end = ends(line)
    side = (b - a) / math.dist(a, b) * BAY / 2
    return shapely.Polygon([a - side - end, b + side - end, b + side + end, a - side + end])


def bays(line, free):
    """What is left of a row of cars where a bay may be: [x, y of the first, x, y of the last, how many, the way they point, how many of 100 are taken]."""
    a, b, n, turn, end = ends(line)
    best = []
    for push in PUSH:  # a row at a wall was traced a little too close to it, or the photo leans
        rows, run = [], []
        for k in range(n + 1):
            c = a + (b - a) * k / (n - 1) + end / ENDS * push
            if k < n and free.contains(shapely.LineString([c - end, c + end]).buffer(0.9, cap_style="flat")):
                run.append(c)
                continue
            if len(run) > 1:
                rows.append((*run[0], *run[-1], len(run), turn, line[4]))
            run = []
        if sum(r[4] for r in rows) > sum(r[4] for r in best):
            best = rows
    return best


def lanes(data):
    """The streets of outskirts.bin: each line, m east and north, and half the width that the game gives it."""
    widths = json.loads(gzip.decompress((data / "outskirts.bin").read_bytes()).split(b"\n", 1)[0])["widths"]
    return [(line, widths[kind] / 2) for kind, _, line in outskirts(data / "outskirts.bin")[0] if kind < 10]  # from 10 on: paths, hedges and beds


def main(raw, data, name, look=None):
    place = json.loads((PLACES / f"{name}.json").read_text())
    works = PLACES.parent / "works" / f"{name}.json"
    said = json.loads(works.read_text()) if works.exists() else {}
    photo = Photo(raw / "west", place.get("year", YEAR))
    houses = [shapely.make_valid(shapely.Polygon(np.array(b["r"][0]).reshape(-1, 2) / 10)) for f in ("far-houses", "buildings") for b in json.loads((data / f"{f}.json").read_text())["buildings"]]
    if said.get("tanks"):  # as far_tanks.py wrote them
        houses += [shapely.Point(float(x), -float(z)).buffer(float(r)) for x, z, r in re.findall(r"^  \[([-\d.]+), ([-\d.]+), ([\d.]+)", (ROOT.parent / "src" / "landmarks" / "tanks" / f"{name}.js").read_text(), re.M)]
    tree, streets = shapely.STRtree(houses), lanes(data)
    water = shapely.union_all([shapely.make_valid(shapely.Polygon(np.array(w["r"][0]).reshape(-1, 2) / 10, [np.array(h).reshape(-1, 2) / 10 for h in w["r"][1:]])) for w in json.loads((data / "water.json").read_text())["water"] if w.get("r")])  # a ship is as grey as asphalt
    yards, rows, seen = [], [], []
    for x0, z0, x1, z1 in said.get("in", place["boxes"]):
        box = shapely.box(x0, -z1, x1, -z0)
        px = photo.crop(x0, -z1, x1, -z0)
        k = PER_M // PX
        px = px.reshape(px.shape[0] // k, k, px.shape[1] // k, k, 3).mean((1, 3))
        built = shapely.union_all([houses[i] for i in tree.query(box)])
        paint = Image.new("L", px.shape[1::-1])
        draw = ImageDraw.Draw(paint)
        for p in pieces(built):
            draw.polygon([((x - x0) * PX, (-z0 - y) * PX) for x, y in p.exterior.coords], fill=1)
        wall = np.asarray(paint) > 0
        light = px.mean(2)
        sure = ~wall & (light > SHADE)
        weight = ndimage.gaussian_filter(sure.astype(np.float32), BLUR * PX)
        soft = np.stack([ndimage.gaussian_filter(px[..., c] * sure, BLUR * PX) / np.maximum(weight, 1e-3) for c in range(3)], 2)
        grey = ((soft[..., 0] - soft[..., 2] < BLUE) | (soft[..., 0] - soft[..., 1] > RUST)) & (soft[..., 1] - (soft[..., 0] + soft[..., 2]) / 2 < LEAF)
        known = weight > 0.25
        nearest = ndimage.distance_transform_edt(~known, return_distances=False, return_indices=True)
        grey = grey[tuple(nearest)] | wall  # under a house it does not matter, and the outline is simpler
        disc = np.hypot(*np.mgrid[-5:6, -5:6]) <= CLOSE * PX
        grey = ndimage.binary_opening(ndimage.binary_closing(np.pad(grey, 8, mode="edge"), disc), disc, iterations=2)[8:-8, 8:-8]
        shape = outlines(grey, x0, -z0)
        shape = shapely.union_all([shape, *(shapely.Polygon([(x, -z) for x, z in ring]) for ring in said.get("paved", []))])
        shape = shape.difference(water)
        for ring in said.get("bare", []):
            shape = shape.difference(shapely.Polygon([(x, -z) for x, z in ring]))
        shape = shapely.union_all([shape, *(shapely.LineString([(x, -z) for x, z in points]).buffer(wide / 2, cap_style="flat", join_style="mitre") for wide, *points in said.get("lines", []))]).intersection(box)
        cars = [r for r in said.get("rows", []) if box.contains(shapely.Point(r[0], -r[1]))]
        shape = shapely.union_all([shape, *(strip(r).buffer(0.5) for r in cars)]).simplify(EASE)  # where cars stand in a row the ground is paved, whatever it looks like
        mine = [shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > HOLE and shapely.Polygon(h).difference(built).area > HOLE / 2]) for p in pieces(shape) if p.area > LEAST and p.difference(built).area > LEAST / 2]
        yards += mine
        lane = shapely.union_all([s.buffer(max(half - 0.4, 0.1)) for s, half in streets if s.intersects(box)])
        free = shapely.union_all(mine).buffer(0.2).difference(built.buffer(0.1)).difference(lane)
        for line in cars:
            there, asked = bays(line, free), ends(line)[2]
            if sum(r[4] for r in there) < 0.6 * asked:
                print(f"of the {asked} bays of {line[:4]} {sum(r[4] for r in there)} are left")
            rows += there
            free = free.difference(shapely.union_all([strip((r[0], -r[1], r[2], -r[3], 0, r[5])).buffer(-0.1) for r in there]))
        seen.append((box, px))
    text = ["// The asphalt and the rows of parked cars there, read off the city's aerial photo of 2025 (CC0) by pipeline/works_ground.py: run it again, never edit this by hand (T61).", "export const YARDS = ["]
    ring = lambda r: "[" + ", ".join(f"[{x:.10g}, {-y + 0:.10g}]" for x, y in np.round(r.coords[:-1], 1)) + "]"
    text += [f"  [{', '.join(ring(r) for r in (p.exterior, *p.interiors))}]," for p in yards] + ["];", "export const ROWS = ["]
    text += [f"  [{', '.join(f'{v:.10g}' for v in (round(a, 1), round(-b, 1), round(c, 1), round(-d, 1), n, round(turn), full))}]," for a, b, c, d, n, turn, full in rows] + ["];", ""]
    path = ROOT.parent / "src" / "yards" / "far" / f"{name}-ground.js"
    path.write_text("\n".join(text))
    print(f"{path.name}: {len(yards)} pieces of asphalt, {sum(p.area for p in yards) / 1e4:.1f} ha, {sum(len(r.coords) for p in yards for r in (p.exterior, *p.interiors))} corners; {len(rows)} rows, {sum(r[4] for r in rows)} bays")
    if look:
        for i, (box, px) in enumerate(seen):
            im = Image.fromarray(px.astype(np.uint8)); d = ImageDraw.Draw(im)
            to = lambda x, y: ((x - box.bounds[0]) * PX, (box.bounds[3] - y) * PX)
            for p in yards:
                for r in (p.exterior, *p.interiors):
                    d.line([to(*c) for c in r.coords], fill="magenta", width=3)
            for a, b, c, e, n, turn, full in rows:
                d.line([to(a, b), to(c, e)], fill="yellow", width=3)
            im.save(look if len(seen) == 1 else f"{look[:-4]}-{i}.jpg", quality=88)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
