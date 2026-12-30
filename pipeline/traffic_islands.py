"""The traffic islands with a kerb that the game's streets pave over: refuges at crossings, wedges between lanes, the middle of small roundabouts. public/data/traffic-islands.json, which street-islands.js builds (T16).

Usage: node tests/lib/car-ways.mjs data-raw/car-ways.json, after npm run build; then
       python3 -I pipeline/traffic_islands.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pillow, pyshp, rasterio, scipy, shapely)
RAW_DIR/survey-kerbs holds kommunikation.shp of the city's base map, as pipeline/extract_layout.py unpacks it.
Our lanes don't always lie where the real ones do. So the ways of the game's cars, buses, trams and bikes are cut out of every island, and one of which little is left stays away.
Run both again after the streets have changed. tests/traffic-islands.mjs says when that is needed.

Sources: Baskarta and Ortofoto 2025 by Göteborgs Stad, CC0.
"""
import json, math, pathlib, sys

import numpy as np
import shapefile
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import road_medians as medians
from car_park_ground import line, polygons, shape
from extract_layout import back, sweref

CODES = {"3066", "3067", "0"}  # of the lines round islands; the others are the edges of streets
SIZE = 1.5, 600                # m2: smaller ones are the feet of posts, larger ones have grass in the game already
PAVED = 0.5                    # of an island lies under streets, or it shows as something else already
BODY = 0.3                     # m between the side of a car and a kerb
TRAM, TRAIN, BIKE = 1.6, 3, 0.1  # m from the middle of the track; m beside a cycle path
THIN = 0.7                     # m: what is left must be as wide as this
KEPT, LEAST = 0.45, 1.2        # of the island, and m2
LAWN = 1.2, 3                  # m of stone round a lawn on an island, m2 of the lawn


def survey(folder):
    """The islands of the base map, each as the outline of its kerb. Where one lies inside another, the outer one."""
    reader = shapefile.Reader(str(folder / "kommunikation"), encoding="utf-8")
    e0, n0 = sweref(0.0, 0.0)
    found = []
    for sr in reader.iterShapeRecords(bbox=[e0 - 12000, n0 - 9000, e0 + 12000, n0 + 9000]):
        if sr.record["typ"] != "Vägkant, med kantsten" or (sr.record["obkod"][:4].strip() or "0") not in CODES:
            continue
        cuts = [*sr.shape.parts, len(sr.shape.points)]
        for a, b in zip(cuts, cuts[1:]):
            if b - a > 3 and sr.shape.points[a] == sr.shape.points[b - 1]:
                ring = shapely.Polygon(np.stack(back(*np.array([p[:2] for p in sr.shape.points[a:b]]).T), 1))
                found += [p for p in polygons(shapely.make_valid(ring)) if SIZE[0] < p.area]
    return [p for p in polygons(shapely.union_all(found)) if p.area < SIZE[1]]


class Near:
    def __init__(self, shapes):
        self.tree = shapely.STRtree(shapes)

    def __call__(self, p):
        return shapely.union_all(self.tree.geometries[self.tree.query(p, predicate="intersects")])


def lawn(raw, p):
    """The lawn of an island behind its rim of stone, if that part is green or brown on the photo, or None."""
    side, cell = medians.SIDE, medians.CELL
    i, j = (math.floor(v / side) for v in (p.centroid.x, p.centroid.y))
    inner = max(polygons(p.buffer(-LAWN[0], quad_segs=3)), key=lambda q: q.area, default=None)
    if inner is None or inner.area < LAWN[1]:
        return None
    if (i, j) not in lawn.seen:
        lawn.seen[i, j] = medians.grey(medians.look(raw, i, j))
    hard = lawn.seen[i, j]
    x0, y0, x1, y1 = inner.bounds
    at = [(x, y) for x in np.arange(x0, x1, cell) for y in np.arange(y0, y1, cell) if i * side <= x < (i + 1) * side and j * side < y <= (j + 1) * side and inner.contains(shapely.Point(x, y))]
    return inner.simplify(0.02) if len(at) > 4 and np.mean([hard[int(((j + 1) * side - y) / cell), int((x - i * side) / cell)] for x, y in at]) < 0.4 else None


lawn.seen = {}


def cm(p):
    """The outline in cm: in dm its short sides would zigzag."""
    return [round(v * 100) for xy in p.normalize().exterior.coords[:-1] for v in xy]


def main(raw, data):
    read = lambda name: json.loads((data / f"{name}.json").read_text(encoding="utf-8"))
    paved, tracks, away = [], [], []
    for s in read("roads")["segments"]:
        if len(s["p"]) < 4:
            continue
        g = line(s)
        if s.get("br") or s.get("tu") or s.get("lv"):
            away.append(g.buffer(medians.width(s) / 2 + 1 if s["c"] in medians.USUAL else 4))
        elif s["t"] == "rail":
            tracks.append(g.buffer(TRAM if s["c"] == "tram" else TRAIN))
        elif s["c"] == "cycleway":
            tracks.append(g.buffer(medians.width(s) / 2 + BIKE, cap_style="flat"))
        elif s["c"] in medians.USUAL and s["c"] != "pedestrian":
            paved.append(g.buffer(medians.width(s) / 2, cap_style="flat"))
    ground = read("road-asphalt")
    paved += [shape(a) for key in ("areas", "chinks") for a in ground[key]]
    away += [shape(b["r"]).buffer(0.3) for b in read("buildings")["buildings"]] + [shape(w["r"]) for w in read("water")["water"] if w.get("r")]
    ways = [shapely.LineString(np.array(p).reshape(-1, 2) * (1, -1)).buffer(half + BODY, cap_style="flat", quad_segs=3) for half, p in json.loads((raw / "car-ways.json").read_text()) if p[:2] != p[-2:] or len(p) > 4]
    paved, taken, away = Near(paved), Near(ways + tracks), Near(away)
    islands, lost = [], {"on a bridge or in a house": 0, "in a lane": 0}
    for p in survey(raw / "survey-kerbs"):
        if paved(p).intersection(p).area < PAVED * p.area:
            continue
        if not away(p).is_empty:
            lost["on a bridge or in a house"] += 1
            continue
        left = [q.simplify(0.02) for q in polygons(p.difference(taken(p)).buffer(-THIN / 2).buffer(THIN / 2, quad_segs=3)) if q.area > LEAST]
        if sum(q.area for q in left) < KEPT * p.area:
            lost["in a lane"] += 1
            continue
        islands += [{"r": cm(q), **({"g": cm(g)} if (g := lawn(raw, q)) else {})} for q in left]
    islands.sort(key=lambda o: o["r"])
    (data / "traffic-islands.json").write_text('{"islands":[\n' + ",\n".join(json.dumps(o, separators=(",", ":")) for o in islands) + "\n]}\n", encoding="utf-8")
    print(f"{len(islands)} islands, {sum('g' in o for o in islands)} of them with a lawn; left out: {lost}")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "data-raw"), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data"))
