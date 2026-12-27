"""Paved ground in the gardens of villas: drives, forecourts and patios, read off five of the city's aerial photos (T57). src/features/garden-paving.js lays it.

Usage: python3 -I pipeline/garden_paving.py [RAW_DIR] [DATA_DIR] [DISTRICT ...] [--within=WEST,SOUTH,EAST,NORTH]    (defaults: data-raw public/data, all districts; needs numpy, scipy, pillow, shapely, and for the scripts it imports pyarrow, pyproj, pyshp and tifffile; two minutes)
Source: Ortofoto 2017, 2019, 2021, 2023 and 2025 by Göteborgs Stad, CC0, all taken in spring, before the leaves came out.
Writes garden-paving.json: {areas: [[x, y, x, y, ...]], paved: [[kind, outer ring, holes...]]} in decimetres; kind 0: asphalt, 1: slabs or concrete, 2: reddish slabs (pond_terraces.py), 3: reddish asphalt (grimmered_grounds.py), 4: paths to front doors (garden_paths.py, always the last to run).
A pixel counts as paved if it is neither green nor brown over the years: a lawn that is worn in one spring is green in another, and a car stands on a
drive only now and then. The photos are too coarse for the edges, so rectangles square to the house are fitted to these pixels, as large as pays:
each has to begin at a house, a street or a cycle path, or at another one. To add a district of src/ui/map/districts.js, put its name in DISTRICTS and run this
with that name: the others then stay as they are; with --within (m east and north) so does what lies outside that box. Always run kalltorp_drives.py (after a run without names), toltorp_yards.py, pond_terraces.py, grimmered_grounds.py and grimmereds_by.py afterwards, in this order: they lay what is traced by eye, which this script does not know. If two pull requests that did so conflict, keep the names of both in DISTRICTS and PART, take the .json from main and do the same again.
Between Hagen and Tynnered the file also has 208 narrow strips that close gaps between paved areas (T70, see src/yards/far/grimmered-joints.js). No script lays them: a new run there loses them, so take them over from the file before it.
"""
import gzip, json, math, pathlib, sys, urllib.request

import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from car_park_ground import line, polygons, shape
import far_layers
from measure_heights import M_LAT, M_LON, ORIGIN, SITE
from outlines import outlines
from pack import in_lines

DISTRICTS = ["Grimmered", "Högsbohöjd", "Högsbotorp", "Skår", "West of Grimmered", "Grimmereds by and eastern Påvelund", "Kålltorp to Utby, beyond the outlines"]  # the last three are in outlines.py
PART = {"Skår": (1700, -1700, 3900, 0)}  # only what lies in this box, m east and north: west, south, east, north
BARE = [(-4138, 3900), (-4096, 4518), (-4230, 4220), (-4131, 3937), (-4114, 3916), (-4108, 3933),
        (4740.5, -2498.9), (4729.8, -2465.1), (4700.9, -2441.1),  # ballast
        (4302.6, -1430.4), (4552.9, -1826.0), (4682.7, -2018.1), (4741.8, -499.8), (4671.0, -2000.5), (4057.7, 1474.5), (4722.3, -2445.7), (4700.1, -1891.8), (4003.2, 1423.4), (4070.9, 3415.2), (4694.7, -111.7), (4662.7, -1993.2), (4080.0, 3413.6), (3943.6, 3157.4), (4594.5, -2245.8), (4058.0, 1469.8), (4407.1, -1071.2), (4594.9, -1120.9), (4589.4, -1103.6), (4621.7, -1770.6), (3956.0, 3161.4), (4307.0, 3294.9), (4561.0, -1820.7), (4392.9, -1032.5), (4607.7, -1211.8), (3915.7, -444.1), (3967.5, -931.0), (4090.1, 260.9),
        (4095.7, 1035.9), (4109.7, 1048.8)]  # the gravel and the lawn by the club house of the allotments. All of these: x, z in m: rock, undergrowth, shade, garden beds or ballast that the pixels take for paving, seen in the photo of 2025
YEARS = [2017, 2019, 2021, 2023, 2025]
PHOTO = SITE + "/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers=orto_%d&styles=&crs=CRS:84&format=image/jpeg&width=1000&height=1000&bbox=%s"
TILE, PX = 250, 4            # m; pixels per metre
SHADE = 0.68                 # brightness, as a share of the middle one of its square, below which a pixel says nothing: in the shade all is grey
SEEN = 3                     # in so many photos it must lie in the light
GREEN, EVER_GREEN = 0.036, 0.1  # (green - the mean of red and blue) / brightness: in the middle photo, and in the greenest
BLUE, BROWN = -0.1, 0.17     # (red - blue) / brightness: a pool; earth, dry leaves, and gravel, which looks the same
HOUSE = 0.35                 # m round a house where its walls and eaves are seen
VILLAS = {"detached", "house", "semidetached_house", "terrace", "bungalow"}
HOME, TALL = (70, 320), 90   # m2 and decimetres: a house the map has no kind for is a home if it is this large and not a tower; smaller ones are sheds and garages
WIDTH = {"primary": 6, "secondary": 5.5, "tertiary": 5.7, "residential": 2.9, "unclassified": 2.9, "living_street": 2.4, "service": 1.6}  # m from the middle of a street, with its pavement
PLOT, STEP = 16, 0.5         # m from the walls of a house that are looked at, and how closely
GAIN = {"paved": 1, "not": -1.7, "unknown": -0.35, "taken": -0.6, "never": -6}  # for each m2
WORTH, NARROW, MOST = 9, 2, 6  # m2 of gain, m, and rectangles for each house, at least or at most
TOUCH = 1.5                  # m
PATH, WALK = 10, 13          # the kinds of a path of gravel and one of asphalt in outskirts.bin; those before them are streets for cars, 11 and 12 are hedges and beds
LEAST = 5                    # m2 of a piece


def photo(raw, year, i, j):
    path = raw / f"orto-{year}" / f"{i}_{j}.jpg"  # squares of 250 m, counted east and south
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        west, north = ORIGIN[0] + i * TILE / M_LON, ORIGIN[1] - j * TILE / M_LAT
        box = f"{west:.8f},{north - TILE / M_LAT:.8f},{west + TILE / M_LON:.8f},{north:.8f}"
        path.write_bytes(urllib.request.urlopen(PHOTO % (year, box), timeout=180).read())
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.float32) / 255


def read(raw, i, j):
    """For one square: is it paved (1), not (0) or unknown (2), and its brownness and brightness in the middle photo, one value per pixel."""
    green, brown, light = [], [], []
    for year in YEARS:
        a = ndimage.gaussian_filter(photo(raw, year, i, j), (1.2, 1.2, 0))
        m = a.mean(2)
        blank = m > 0.998  # there the photo ends
        lit = ~blank & (m > SHADE * np.median(m[~blank] if (~blank).any() else m))
        r, g, b = np.moveaxis(a, 2, 0)
        for values, v in ((green, (g - (r + b) / 2) / np.maximum(m, 0.05)), (brown, (r - b) / np.maximum(m, 0.05)), (light, m / np.median(m[lit] if lit.any() else m))):
            values.append(np.where(lit, v, np.nan))
    many = np.sum(np.isfinite(green), 0)
    pick = lambda v, n: np.take_along_axis(np.sort(np.array(v, np.float32), 0), np.maximum(n, 0)[None], 0)[0]  # nan sorts last
    half = (many - 1) // 2
    brown = pick(brown, half)
    paved = (pick(green, half) < GREEN) & (pick(green, many - 1) < EVER_GREEN) & (brown > BLUE) & (brown < BROWN)
    return np.where(many < SEEN, 2, paved).astype(np.int8), brown, pick(light, half)


def drawn(area, size, west, north):
    """An area as pixels."""
    picture = Image.new("1", size[::-1])
    pen = ImageDraw.Draw(picture)
    for p in polygons(area):
        if not p.is_empty:
            for ring, fill in [(p.exterior, 1), *((hole, 0) for hole in p.interiors)]:
                pen.polygon([((x - west) * PX - 0.5, (north - y) * PX - 0.5) for x, y in ring.coords], fill=fill)
    return np.asarray(picture)


def best(gain):
    """The rectangle with the largest sum, NARROW wide at least: (sum, row, row after, column, column after)."""
    n, m = gain.shape
    least = round(NARROW / STEP)
    rows = np.vstack([np.zeros(m), np.cumsum(gain, 0)])
    a, b = np.triu_indices(n + 1, least)
    along = np.hstack([np.zeros((len(a), 1)), np.cumsum(rows[b] - rows[a], 1)])
    low = np.minimum.accumulate(along[:, :-least], 1)
    sums = along[:, least:] - low
    k, end = np.unravel_index(np.argmax(sums), sums.shape)
    return sums[k, end], a[k], b[k], int(np.argmin(along[k, :end + 1])), end + least


def ribbons(out, path=2.5):
    """The streets beyond those of roads.json, which outskirts.js draws: the lines of outskirts.bin, see build_outskirts.py, as wide as they are drawn;
    a path wider, for some are little streets in truth: `path` m to either side."""
    data = gzip.decompress((out / "outskirts.bin").read_bytes())
    text, columns = data.split(b"\n", 1)
    head = json.loads(text)
    streets, points = head["streets"], head["points"]
    last = np.frombuffer(columns, np.uint8)[-2 * streets - 4 * points:]  # they come last in the file
    kinds, many, rest = last[:streets] & 15, last[streets:2 * streets], last[2 * streets:].reshape(4, points).astype(np.uint16)
    zigzag = rest[[0, 2]] | rest[[1, 3]] << 8
    x, z = np.cumsum((zigzag >> 1).astype(np.int64) ^ -(zigzag & 1).astype(np.int64), 1) & 65535
    xy = np.c_[head["x0"] + x * head["unit"], -head["z0"] - z * head["unit"]]
    return [shapely.LineString(p).buffer(path if k in (PATH, WALK) else head["widths"][k] / 2, cap_style="flat") for k, p in zip(kinds, np.split(xy, np.cumsum(many)[:-1])) if (k <= PATH or k == WALK) and len(p) > 1]


def main(raw="data-raw", out="public/data", *names):
    far_layers.main(out)
    part = [shapely.box(*map(float, n.split("=")[1].split(","))) for n in names if n.startswith("--within=")]
    names = [n for n in names if not n.startswith("--")]
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    load = lambda name, key: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))[key]
    assert set(names) <= set(DISTRICTS), names
    land = {n: g for n, g in outlines().items() if n in DISTRICTS}
    land = {n: land[n] for n in DISTRICTS}
    for n, box in PART.items():
        land[n] &= shapely.box(*box)
    areas = [a for a in (shapely.intersection_all([land[n], *part]) for n in names or DISTRICTS) if not a.is_empty]
    kind_of = lambda b, g: b.get("c") or ("house" if HOME[0] < g.area < HOME[1] and b["h"] < TALL else None)
    houses = [(kind_of(b, g), g) for b in load("buildings", "buildings") + load("far-houses", "buildings") if b.get("c") != "roof" for g in [shape(b["r"])]]
    half = lambda s: s["w"] / 20 if s["c"] == "cycleway" and s.get("w") else WIDTH.get(s["c"])  # m; a cycle path has its own width, in decimetres
    lanes = [line(s).buffer(half(s), cap_style="flat") for s in load("roads", "segments") if half(s) and not s.get("tu") and len(s["p"]) >= 4] + ribbons(out)
    other = [shape(a) for a in load("car-parks", "areas")] + [shape(a["r"]) for a in load("landuse", "landuse") if a["c"] in {"pitch", "playground", "cemetery", "grave_yard"}] + [shape(a["r"]) for a in load("rocks", "rocks")] + [shape(a["r"]) for a in load("trees", "woods")]
    found = []
    for area in areas:
        x0, y0, x1, y1 = area.bounds
        i0, j0, i1, j1 = int(x0 // TILE), int(-y1 // TILE), int(x1 // TILE) + 1, int(-y0 // TILE) + 1
        squares = [[read(raw, i, j) for i in range(i0, i1)] for j in range(j0, j1)]
        seen, brown, light = (np.block([[q[n] for q in row] for row in squares]) for n in range(3))
        west, north = i0 * TILE, -j0 * TILE
        walls, ways, rest = (shapely.union_all([g for g in some if g.intersects(area)]) for some in ([g for _, g in houses], lanes, other))
        gain = np.select([seen == 1, seen == 0], [GAIN["paved"], GAIN["not"]], GAIN["unknown"]).astype(np.float32)
        for full in (walls.buffer(HOUSE), ways, rest):
            gain[drawn(full, gain.shape, west, north)] = GAIN["never"]
        gain = ndimage.uniform_filter(gain, 2)  # squares of STEP
        begin = shapely.union_all([walls, ways])
        shapely.prepare([begin, ways])
        for g in sorted((g for c, g in houses if c in VILLAS and area.contains(g.centroid)), key=lambda g: (g.centroid.x, g.centroid.y)):
            box = np.array(g.minimum_rotated_rectangle.exterior.coords)
            sides = np.diff(box[:3], axis=0)
            long = np.hypot(*sides.T)
            along = sides[np.argmax(long)]
            along = along / math.hypot(*along)
            across, middle = np.array([-along[1], along[0]]), box[:4].mean(0)
            reach = np.ceil((np.sort(long)[::-1] / 2 + PLOT) / STEP) * STEP
            u, v = (np.arange(-r + STEP / 2, r, STEP) for r in reach)
            x, y = (middle[k] + u[:, None] * along[k] + v[None] * across[k] for k in range(2))
            px, py = np.clip(((x - west) * PX).astype(int), 0, gain.shape[1] - 1), np.clip(((north - y) * PX).astype(int), 0, gain.shape[0] - 1)
            mine, laid = gain[py, px] * STEP * STEP, []
            for _ in range(MOST):
                worth, a, b, c, d = best(mine)
                if worth < WORTH:
                    break
                p = shapely.Polygon([middle + (s * STEP - reach[0]) * along + (t * STEP - reach[1]) * across for s, t in ((a, c), (b, c), (b, d), (a, d))])
                good = mine[a:b, c:d] > 0
                mine[a:b, c:d] = np.minimum(mine[a:b, c:d], GAIN["taken"] * STEP * STEP)
                if not (begin.dwithin(p, TOUCH) or any(p.dwithin(q, TOUCH) for q in laid)):
                    continue
                tone = [float(np.median(t[py, px][a:b, c:d][good])) for t in (light, brown)]
                gain[py[a:b, c:d], px[a:b, c:d]] = GAIN["never"]  # not for the neighbours
                found.append((p.difference(ways).intersection(area), *tone, ways.dwithin(p, TOUCH)))
                laid.append(p)
    bare = shapely.multipoints([(x, -z) for x, z in BARE])
    found = [f for f in found if not f[0].intersects(bare)]
    dm = lambda g: [int(v) for v in np.round(np.array(g.coords)[:-1] * 10).ravel()]
    kind = lambda light, brown, street: 0 if street and light < 1.45 and brown < 0.12 else 1  # a guess: a photo shows the tone, not the stuff
    rows, over, within = [], shapely.Polygon(), shapely.union_all(areas)
    for k in range(2):  # none lies on another
        of = shapely.union_all([p for p, *tone in found if kind(*tone) == k])
        full = shapely.make_valid(of.buffer(0.3, join_style="mitre").difference(over).buffer(-0.8, join_style="mitre").buffer(0.5, join_style="mitre"))
        for p in polygons(shapely.set_precision(full.intersection(within).simplify(0.2), 0.1)):  # valid in decimetres as well
            if p.area > LEAST:
                rows.append([k, dm(p.exterior), *(dm(r) for r in p.interiors if shapely.Polygon(r).area > 1)])
        over = over | of.buffer(0.1)
    ring = lambda r: np.reshape(r, (-1, 2))
    marks = [dm(a.exterior) for a in land.values()]
    if names or part:
        new, rows = sorted(rows), []
        before = load("garden-paving", "areas")  # other scripts add theirs
        marks = before + [mark for mark in (dm(land[n].exterior) for n in names) if mark not in before]
        for r in load("garden-paving", "paved"):
            old = shapely.Polygon(ring(r[1]) / 10, [ring(h) / 10 for h in r[2:]])
            if old.intersection(within).area < 0.5:
                rows.append(r)
                continue
            for p in polygons(shapely.set_precision(old - within, 0.1)):  # what lies on both sides keeps its outer part
                if p.area > LEAST:
                    rows.append([r[0], dm(p.exterior), *(dm(h) for h in p.interiors)])
        for r in new:  # what was there keeps its place, so that two pull requests can meet
            rows.insert(next((i for i, old in enumerate(rows) if old > r), len(rows)), r)
    else:
        rows.sort()
    assert all(shapely.Polygon(ring(r[1]), [ring(h) for h in r[2:]]).is_valid for r in rows)  # not shape(): that repairs them
    print(len(rows), "areas,", [round(sum(shapely.Polygon(ring(r[1]) / 10).area for r in rows if r[0] == k)) for k in range(2)], "m2")
    (out / "garden-paving.json").write_text(in_lines({"areas": marks, "paved": rows}))


if __name__ == "__main__":
    main(*sys.argv[1:])
