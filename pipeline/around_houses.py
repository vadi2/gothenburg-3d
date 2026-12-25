"""Takes streets out of the houses the map draws them through.

Usage: python3 -I pipeline/around_houses.py [DATA_DIR]   (default: public/data; twice changes nothing; then run pack.py)

The aisles of a car park in a house, on its roof or in its cellar, are on the map as if they lay on the ground: fix() cuts them off at the wall.
Single lanes the map puts on top of a row of garages go where the city's base map and its aerial photo of 2025 (both CC0) have them.
build_city.py calls fix(); it runs once more after krokslatt_sheds.py, which adds a car park the map misses.
"""
import itertools, json, pathlib, sys

from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import road_ends

INSIDE = 40    # dm: an aisle that is in a house for less than this only cuts a corner of it
LEAST = 50     # dm: a shorter piece outside is not worth keeping
OPEN = {"roof", "canopy", "shelter", "carport"}  # you drive under these
DECKS = [(15087, -28892)]  # dm, a point on each open parking deck that the game lets one drive on: src/features/landmarks/krokslatt-deck.js

# Corners that move, in dm: the lanes beside the two rows of garages at (1852,2572).
MOVED = {(18315, -25749): (18306, -25740), (18520, -25695): (18515, -25685), (18760, -25636): (18756, -25623),
         (18319, -25811): (18319, -25799), (18536, -25759): (18530, -25746), (18747, -25705): (18746, -25689), (18765, -25693): (18766, -25676), (18769, -25680): (18772, -25660)}
# How wide those lanes are, by their two ends, in dm: between the garages and the kerb.
WIDE = {((18515, -25685), (18306, -25740)): 23, ((18515, -25685), (18756, -25623)): 23, ((18319, -25799), (18756, -25623)): 25}
# Trappgången: the path behind the garages by Ormgatan, not a street on top of them. From its far end on the map.
PATHS = {(17392, -30749): [17252, -31077, 17355, -31092, 17386, -31075, 17429, -30801, 17434, -30760]}


def ring(p):
    return list(zip(p[::2], p[1::2]))


def points(s):
    return ring(s["p"])


def flat(ps):
    return [round(v) for p in ps for v in p]


def rounded(ps):
    """In whole dm. A cut right beside a corner falls on it: once is enough, or the loose end looks like a junction."""
    return [q for q, _ in itertools.groupby((round(x), round(y)) for x, y in ps)]


def fix(segs, houses, ends=True):
    """Changes segs in place. Returns the number of aisles cut. ends=False: leave the marks of road_ends.py to the caller."""
    lanes(segs)
    walls = [Polygon(ring(b["r"][0]), [ring(r) for r in b["r"][1:]]).buffer(0) for b in houses if not b.get("mh") and b.get("c") not in OPEN]
    walls = [w for w in walls if not any(w.contains(Point(d)) for d in DECKS)]
    near, cut = STRtree(walls), {}
    for k, s in enumerate(segs):
        if s.get("sc") != "parking_aisle" or s.get("lv") or s.get("tu") or s.get("br"):
            continue
        line, rest = LineString(points(s)), None
        for j in near.query(line):
            if line.intersection(walls[j]).length > INSIDE:
                rest = (line if rest is None else rest).difference(walls[j])
        if rest is not None:
            cut[k] = [g for g in getattr(rest, "geoms", [rest]) if g.length >= LEAST]
    # What is left stays only if a car can still get there: a car park in a cellar goes on under the lawn.
    aisles = {(k, 0): points(s) for k, s in enumerate(segs) if s.get("sc") == "parking_aisle"}
    left = {key: ps for key, ps in aisles.items() if key[0] not in cut}
    left.update({(k, i): rounded(g.coords) for k, gs in cut.items() for i, g in enumerate(gs)})
    streets = {q for s in segs if s["t"] == "road" and s["c"] in road_ends.CARS and s.get("sc") != "parking_aisle" for q in points(s)}
    before, after = reached(streets, aisles), reached(streets, left)
    out = []
    for k, s in enumerate(segs):
        if k in cut:
            out += [{**s, "p": flat(left[k, i])} for i in range(len(cut[k])) if (k, i) in after]
        elif (k, 0) in after or (k, 0) not in before:
            out.append(s)
    segs[:] = out
    if ends:
        road_ends.fix(segs)
    return len(cut)


def reached(places, lines):
    """The keys of the lines that touch these places, or each other from there."""
    places, found, grown = set(places), set(), True
    while grown:
        grown = {key for key, ps in lines.items() if key not in found and places.intersection(ps)}
        found |= grown
        places.update(q for key in grown for q in lines[key])
    return found


def lanes(segs):
    for s in list(segs):
        ps = points(s)
        path = PATHS.get(ps[-1])
        if path:
            s.pop("w", None)
            s.update(c="footway", p=[*ps[0], *path])
            continue
        if any(q in MOVED for q in ps):
            ps = [MOVED.get(q, q) for q in ps]
            s["p"] = flat(ps)
        for (a, b), w in WIDE.items():
            if ps[-1] != b or a not in ps or s["c"] != "service":
                continue
            i = ps.index(a)
            if i:  # the end of a longer lane: a piece of its own
                s["p"] = flat(ps[:i + 1])
                segs.insert(next(k for k, o in enumerate(segs) if o is s) + 1, {**s, "p": flat(ps[i:]), "w": w})
            else:
                s["w"] = w


if __name__ == "__main__":
    folder = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data")
    path = folder / "roads.json"
    data, houses = json.loads(path.read_text(encoding="utf-8")), json.loads((folder / "buildings.json").read_text(encoding="utf-8"))["buildings"]
    print(f"{fix(data['segments'], houses)} aisles cut off at the wall of their house")
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
