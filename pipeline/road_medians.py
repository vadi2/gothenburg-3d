"""Asphalt between the carriageways of the main roads, where the game had a lawn, and in the chinks of junctions: public/data/road-asphalt.json, which car-park-ground.js lays like the ground of car parks (T16).

Usage: python3 -I pipeline/road_medians.py [RAW_DIR] [DATA_DIR] [--chinks]    (defaults: data-raw public/data; needs numpy, scipy, pillow, rasterio, shapely; --chinks: only those, not the fields between main roads)
The map has a line for every carriageway and slip road, and between them the game grows grass. Often there is none: the lanes lie side by side on one field of asphalt with a barrier or hatching between them.
So this looks at the gaps between such roads on the city's aerial photo, and keeps the parts that are grey. Grass is green or, in early spring, brown. Gravel is as grey as asphalt from above, and counts as such.
Where streets meet, their ribbons leave small holes in which the ground below shows, as pale scraps in the middle of the junction. They are "chinks", laid as high as a street and without kerbs.
Run it again after roads.json has changed. Running it twice changes nothing.

Source: Ortofoto 2025 by Göteborgs Stad, CC0; that of 2021 where it is blank, in Mölndal.
"""
import functools, json, math, pathlib, re, sys, urllib.request

import numpy as np
import shapely
from PIL import Image
from rasterio.features import rasterize, shapes
from rasterio.transform import Affine
from scipy import ndimage
from shapely.ops import substring

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_city import dm
from car_park_ground import line, polygons, shape
from crowns import PHOTO
from inner_yards import GREEN, M_LAT, M_LON, ORIGIN

CELL, SIDE = 0.5, 1000         # m, of the photo and of its tiles
MAIN = {"motorway": 9, "trunk": 8.5, "primary": 11, "secondary": 10}  # usual widths, m, as in src/core/road-width.js
GAP = 20                       # m between two roads: over wider ones there is a real lawn or a slope
GREY = 0.13                    # (red - blue) / brightness from which on it is earth or withered grass
DARK = 0.13                    # brightness below which the photo tells nothing: that takes after what lies round it
THIN = 0.8                     # m: narrower strips are only the rim of the road in the photo
UNDER = 0.6                    # m that a field reaches under the roads beside it
SCRAP = 80, 5                  # m2, m: a smaller and narrower rest of lawn at a field is the shade of a tree or a sign
LEAST, HOLE = 25, 40           # m2: smaller fields are left out, smaller islands filled
SUNK = 130                     # m before a tunnel: there the road lies in a cutting
BUSH = 0.47, 0.15, 1.75        # bare bushes are as grey as asphalt, but darker than this, with branches and shade in turn (deviation / mean of the brightness), and reach at least so far, m, to every side: a barrier and its shade don't
USUAL = {**MAIN, "tertiary": 8, "residential": 6.5, "unclassified": 6, "living_street": 5, "service": 4, "cycleway": 2.6, "layby": 3, "pedestrian": 5}  # m, as there
TRAM = 1.4                     # m from the middle of a tram track to the edge of its bed
IN_STREET, UNDER_TRAM = 0.6, 1.6  # m beside a street: a track whose middle lies so near gets no bed (src/features/track-beds.js), so the asphalt has to reach this far, m from its middle
WITHIN, BETWEEN = 1.15, 1.6    # m inside its edge: a track whose middle lies further in has its bed in the street, and asphalt that reached out of it would take the kerb there away; but not where it is at most so far, m, to the next street or track
PIECE = 10                     # m of such a track that are looked at on the photo in one go
CHINK, SLIT = 30, 0.8          # m2: larger holes may be islands or squares; m: so far apart two streets still count as touching
ASPHALT = 0.7                  # of a chink's edge lies at asphalt, not at setts or tracks
PATHS = 0.35                   # of it at cycle paths: with more, and too little at streets, the hole is the verge or the corner between a street and a path
FIELDS = {  # x, z, m: places that are one field of asphalt on the photo, whatever lies between their lanes in the map
    "Heden's bus station": [(462, 499), (497, 476), (503, 477), (506, 488), (514, 500), (528, 513), (515, 523), (498, 540), (492, 539), (463, 511)],
    "Parkgatan and Viktoriagatan": [(-142, 805), (-128, 805), (-119, 827), (-116, 850), (-135, 850), (-139, 843), (-161, 848), (-161, 837), (-151, 831), (-146, 820)],
}
JUNCTIONS = {  # the same for junctions: holes too large for a chink are filled too, and the bus lanes across it get no kerb
    "Engelbrektsgatan and Södra Vägen": [(744, 823), (756, 818), (772, 826), (768, 836), (757, 845), (743, 834)],
}
MOUTHS = [(743, 838), (2287, -1242), (1986, 2587), (-2494, 1205), (1591, -247)]  # x, z of holes at the mouth of a side street, between it and a cycle crossing: carriageway on the photo
AMONG_TRACKS = [  # x, z, m: open to a tram track that lies in the asphalt of a junction on the photo, so no hole between streets: Avenyn and Vasagatan, and below
    [(451, 719), (456, 723), (458.5, 727), (456.5, 730), (453, 726), (450, 721.5)],
    [(446, 710.5), (450, 716), (449, 718.5), (445, 712)],
    [(1103.5, 571.4), (1108, 570.8), (1113.2, 567.9), (1114.5, 569), (1114, 577), (1108, 577)],  # Skånegatan, at the tip of the grass between its tracks
]
CAR = 2.5                      # m: what is not grey but smaller than this is a car or a painted line


def photo(raw, i, j, year):
    path = raw / "orto-jpg" / f"{year}_{i}_{j}.jpg"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        box = (ORIGIN[0] + i * SIDE / M_LON, ORIGIN[1] + j * SIDE / M_LAT, ORIGIN[0] + (i + 1) * SIDE / M_LON, ORIGIN[1] + (j + 1) * SIDE / M_LAT)
        data = urllib.request.urlopen(PHOTO.replace("orto_2025", f"orto_{year}") + ",".join(f"{v:.8f}" for v in box), timeout=120).read()
        if data[:2] != b"\xff\xd8":
            sys.exit(f"no picture for tile {i}, {j}: {data[:200]}")
        path.write_bytes(data)
    return np.asarray(Image.open(path).convert("RGB")).astype(np.float32) / 255


@functools.lru_cache(maxsize=8)
def look(raw, i, j):
    now = photo(raw, i, j, 2025)
    blank = now.min(axis=2) > 0.98
    return np.where(blank[..., None], photo(raw, i, j, 2021), now) if blank.mean() > 0.02 else now


def colour(r, g, b):
    """How bright it is, and whether it is as grey as asphalt."""
    bright = (r + g + b) / 3 + 1e-4
    return bright, ((g - (r + b) / 2) / bright < GREEN) & ((r - b) / bright < GREY)


def grey(p):
    """Where there is asphalt, by the photo alone."""
    bright, hard = colour(*(ndimage.gaussian_filter(p[..., k], 0.8) for k in range(3)))
    dark = bright < DARK
    if dark.any():
        near = ndimage.distance_transform_edt(dark, return_distances=False, return_indices=True)
        hard = np.where(dark, hard[tuple(near)], hard)
    n = round(CAR / CELL)
    plain = p.mean(axis=2)
    mean = ndimage.gaussian_filter(plain, 3)
    rough = np.sqrt(np.maximum(ndimage.gaussian_filter(plain * plain, 3) - mean * mean, 0)) / (mean + 1e-4)
    disc = np.hypot(*np.ogrid[-4:5, -4:5]) <= BUSH[2] / CELL
    bushes = ndimage.binary_opening((mean < BUSH[0]) & (rough > BUSH[1]), disc)
    return ndimage.median_filter(hard, 2 * (n // 2) + 1) & ~ndimage.binary_dilation(bushes, iterations=2)


def paved(raw, p):
    """Whether most of this small shape is as grey as asphalt on the photo. Shade counts for nothing; all shade counts as asphalt."""
    x0, y0, x1, y1 = (round(v / CELL) for v in p.bounds)
    at = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1) if p.contains(shapely.Point(x * CELL, y * CELL))]
    n = round(SIDE / CELL)
    seen = np.array([look(raw, x // n, y // n)[n - 1 - y % n, x % n] for x, y in at]).reshape(-1, 3)
    bright, hard = colour(*seen.T)
    lit = bright >= DARK * 1.5
    return lit.sum() < 3 or hard[lit].mean() > 0.5


def stone_names():
    """Streets that are paved from wall to wall, by name: src/core/street-stone.js."""
    code = (pathlib.Path(__file__).resolve().parents[1] / "src/core/street-stone.js").read_text(encoding="utf-8")
    return {n for k in ("HAGA", "SQUARES", "WALL_TO_WALL") for n in re.findall(r"'([^']+)'", re.search(rf"const {k} = new Set\(\[(.*?)\]\)", code, re.S)[1])}


def tram_lawns():
    """Where tram tracks lie in grass in the middle of a street: LAWNS in src/features/trams/street-tracks.js."""
    code = (pathlib.Path(__file__).resolve().parents[1] / "src/features/trams/street-tracks.js").read_text(encoding="utf-8")
    rows = re.findall(r"\[([-\d., ]+)\]", re.search(r"const LAWNS = \[(.*?)\n\];", code, re.S)[1])
    lines = [[float(v) for v in row.split(",")] for row in rows]
    return shapely.union_all([shapely.LineString([(x, -z) for x, z in zip(r[1::2], r[2::2])]).buffer(r[0]) for r in lines])


def plot(ring):
    return shapely.Polygon([(x, -z) for x, z in ring])


def flat(p):
    """A polygon as the layer has it: the outer ring and the holes, in dm."""
    p = p.normalize()
    return [dm(list(ring.coords)[:-1]) for ring in (p.exterior, *p.interiors)]


def width(s):
    return s["w"] / 10 if s.get("w") else USUAL[s["c"]]


def chinks(segments, raw):
    """The small holes that streets of asphalt leave between them where they meet, and the ground between the rails of trams along their edge."""
    named = stone_names()
    asphalt, other, drives, bikes, trams = [], [], [], [], []
    for s, g in segments:
        if s.get("tu") or s.get("br"):
            continue
        if s["t"] == "rail":
            if s["c"] == "tram":
                trams.append(g)
        elif s["c"] in USUAL:
            stone = s.get("s") in (2, 4, 5, 6) or s.get("no") == 1 or s["c"] == "pedestrian" or s.get("n") in named
            (bikes if s["c"] == "cycleway" else other if stone else asphalt).append(g.buffer(width(s) / 2, cap_style="flat"))
            if s["c"] == "service" and not stone:
                drives.append(asphalt[-1])
    carriageways = shapely.union_all(asphalt + other + [g.buffer(TRAM, cap_style="flat") for g in trams])
    ground = carriageways.union(shapely.union_all(bikes))
    close = lambda g: g.buffer(SLIT / 2, quad_segs=2).buffer(-SLIT / 2, quad_segs=2)
    closed = close(ground)
    tree, paths, found, seen = shapely.STRtree(asphalt), shapely.STRtree(bikes), [], [plot(ring) for ring in JUNCTIONS.values()]
    for hole in (shapely.Polygon(ring) for p in polygons(closed) for ring in p.interiors):
        if hole.area > CHINK and not any(p.contains(hole.centroid) for p in seen):
            continue
        streets, ways = ([t.geometries[k] for k in t.query(hole.buffer(1))] for t in (tree, paths))
        edge, (at_street, at_path, at_both) = hole.exterior.length, (hole.exterior.intersection(shapely.union_all(g).buffer(SLIT)).length for g in (streets, ways, streets + ways))
        if at_street > ASPHALT * edge or at_path < PATHS * edge and at_both > ASPHALT * edge or any(hole.contains(shapely.Point(x, -z)) for x, z in MOUTHS):
            found.append(hole.buffer(SLIT / 2, join_style="mitre"))  # a little under the streets, so that no line of ground stays along them
    found += [g.intersection(p) for p in seen for g in drives if g.intersects(p)] + [plot(ring) for ring in AMONG_TRACKS]
    # The thin ends of a hole count as closed; they belong to it. Not between a street and a cycle path: there stands the kerb.
    holes = shapely.STRtree(found)
    found += [slit.buffer(0.1) for slit in polygons(close(carriageways).difference(ground)) if slit.area > 0.3 and len(holes.query(slit, predicate="intersects"))]
    # A track along the edge of a street: the ground would show between its rails. Only where the photo has asphalt there, not ballast or grass.
    rails, aside = shapely.STRtree(trams), tram_lawns().union(shapely.union_all(other))
    for g in trams:
        for at in np.arange(0, g.length, PIECE):
            part = substring(g, at, at + PIECE)
            near = shapely.union_all([asphalt[k] for k in tree.query(part.buffer(IN_STREET))])
            reach = lambda line: line.buffer(UNDER_TRAM, cap_style="flat")
            beds = near.union(shapely.union_all([trams[k] for k in rails.query(part.buffer(5))]).buffer(TRAM, cap_style="flat"))
            gap = beds.buffer(BETWEEN / 2, quad_segs=2).buffer(-BETWEEN / 2, quad_segs=2).difference(beds).buffer(0.1)
            along = part.intersection(near.buffer(IN_STREET))
            under = reach(along.difference(near.buffer(-WITHIN))).union(reach(along).intersection(gap)).difference(near.buffer(-0.05)).difference(aside)
            under = [p for p in polygons(under.buffer(-0.05).buffer(0.05, join_style="mitre")) if p.area > 0.1]
            if under and paved(raw, part.buffer(TRAM, cap_style="flat")):
                found += under
    return polygons(shapely.union_all(found))


def main(raw, data, only_chinks=False):
    read = lambda name, key: json.loads((data / f"{name}.json").read_text(encoding="utf-8"))[key]
    segments = [(s, line(s)) for s in read("roads", "segments") if len(s["p"]) >= 4]
    roads = [(s, g) for s, g in segments if s["t"] == "road" and s["c"] in MAIN]
    level = [g.buffer(width(s) / 2, cap_style="flat") for s, g in roads if not (s.get("tu") or s.get("br"))]
    wide = shapely.union_all(level)
    gaps = wide.buffer(GAP / 2, quad_segs=4).buffer(-GAP / 2, quad_segs=4).difference(wide)
    away = [g.buffer(width(s) / 2 + 1.5, cap_style="flat") for s, g in roads if s.get("br")]
    away += [g.boundary.buffer(SUNK) for s, g in roads if s.get("tu")]
    tracks = [(s, g.buffer(2.2)) for s, g in segments if s["t"] == "rail" and not s.get("tu")]
    away += [g for _, g in tracks]
    rails = [g for s, g in tracks if s["c"] != "tram"]  # fields may reach under trams, not under trains
    solid = [shape(b["r"]).buffer(0.5) for b in read("buildings", "buildings")] + [shape(w["r"]) for w in read("water", "water") if w.get("r")]
    away += solid
    solids = shapely.STRtree(solid + rails)
    clear = lambda p: p.difference(shapely.union_all([solids.geometries[k] for k in solids.query(p)]))
    if only_chinks:
        return write(data, read("road-asphalt", "areas"), chinks(segments, raw), clear)
    tree = shapely.STRtree(away)
    found = []
    x0, y0, x1, y1 = (math.floor(v / SIDE) for v in gaps.bounds)
    for j in range(y0, y1 + 1):
        for i in range(x0, x1 + 1):
            tile = shapely.box(i * SIDE, j * SIDE, (i + 1) * SIDE, (j + 1) * SIDE)
            here = gaps.intersection(tile)
            if here.area < LEAST:
                continue
            here = here.difference(shapely.union_all([away[k] for k in tree.query(here)]))
            at = Affine(CELL, 0, i * SIDE, 0, -CELL, (j + 1) * SIDE)
            cells = (round(SIDE / CELL),) * 2
            parts = polygons(here)
            if not parts:
                continue
            inside = rasterize(parts, cells, transform=at, all_touched=True).astype(bool)
            hard = grey(look(raw, i, j)) & inside
            found += [shapely.geometry.shape(g) for g, _ in shapes(hard.astype(np.uint8), mask=hard, transform=at)]
    laid = shapely.union_all(found).buffer(CELL).buffer(-CELL - THIN / 2, join_style="mitre").buffer(THIN / 2, join_style="mitre")
    laid = laid.intersection(gaps)
    # Up to the roads, for a slit of grass would stay along them; then without holes that are cars and signs.
    laid = laid.union(gaps.intersection(laid.buffer(0.9))).buffer(0)
    rest = [p for p in polygons(gaps.difference(laid)) if p.area < SCRAP[0] and p.buffer(-SCRAP[1] / 2).is_empty and not p.disjoint(laid)]
    laid = laid.union(shapely.union_all(rest + [plot(ring) for ring in FIELDS.values()]))
    laid = laid.union(laid.buffer(UNDER, join_style="mitre").intersection(wide))
    out = []
    for p in polygons(laid):
        p = shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > HOLE])
        if p.area < LEAST:
            continue
        out += [flat(q) for q in polygons(clear(p.simplify(0.25).buffer(0)))]
    write(data, out, chinks(segments, raw), clear)


def write(data, areas, holes, clear):
    small = [flat(q.simplify(0.1)) for p in holes for q in polygons(clear(p))]
    small = [rings for rings in small if rings[0]]
    rows = lambda list_: ",\n".join(json.dumps(a, separators=(",", ":")) for a in sorted(list_))
    text = f'{{"areas":[\n{rows(areas)}\n],"chinks":[\n{rows(small)}\n]}}\n'
    (data / "road-asphalt.json").write_text(text, encoding="utf-8")
    print(f"{sum(shape(a).area for a in areas) / 1e4:.1f} ha of asphalt between the roads in {len(areas)} fields; {len(small)} chinks; {len(text) / 1e3:.0f} kB")


if __name__ == "__main__":
    dirs = [a for a in sys.argv[1:] if a != "--chinks"]
    main(pathlib.Path(dirs[0] if dirs else "data-raw"), pathlib.Path(dirs[1] if len(dirs) > 1 else "public/data"), "--chinks" in sys.argv)
