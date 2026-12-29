"""Parking bays that lie away from the aisles of car parks: beside streets, and where the map has no aisle -> public/data/bays.json (T16).

Usage: python3 -I pipeline/extract_overture.py data-raw infrastructure
       python3 -I pipeline/bays.py data-raw public/data          after car_parks.py, which marks the aisles in roads.json; painted_court.py comes after it
Needs pyarrow and shapely. The bays along an aisle are worked out by the game itself (src/traffic/parked.js).

A strip of places beside a street that the map only has as one area, without its bays, is divided into bays here. traced_bays.py has rows of car parks that neither the map nor the game has.

Bays side by side make a row: [x, y of the middle of the first bay, x, y of the middle of the last one, number of bays,
length of a bay, width of a bay, all in dm (x east, y north), and which way the bays point: degrees from east to north, along their length].
"""
import json, math, pathlib, sys
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build_city import CLIP, proj_geom
from traced_bays import ROWS

AISLE = 8.5            # m from an aisle to the middle of a bay: the game has these already, see car_parks.py
LONG, WIDE = (3.8, 7.5), (1.7, 3.8)  # m: what a bay for a car can measure
OFF, TURN = 0.35, 5    # m sideways and degrees that a bay may differ from the row
SLANT = 2.7            # m that a slanted bay may lie further along than the one beside it

DEEP, NARROW = (3.8, 7.5), (1.7, 4.4)  # m across a strip: cars side by side, or one behind the other
CLEAR = 3.3                            # m: up to here they stand one behind the other, also where the map does not say it
PLACE, IN_LINE = (2.2, 2.5, 3.5), (5, 6, 7.5)  # m of its length for each: least, usual, most
CAR = 4.8                              # m: length of a slanted bay
STRAIGHT, SQUARE = 0.8, 1.3            # how much of the rectangle round it a strip fills (less: it follows a bend); length to depth from which on its direction is clear
# The map says that these strips have slanted bays, not which way they slant. Read off the city's aerial photo of 2025, by eye: x, y of the middle in m,
# and the direction of the bays in degrees from east to north. A slanted strip that is not here gets no bays: too shallow on the map, or hidden on the photo.
SLANTS = [
    (-3578, -2013, 120), (-3511, -843, 62), (-3505, -908, 62), (-3490, -1041, 65), (-3433, -92, 172), (-2956, -612, 176),
    (-2894, -591, 179), (-2832, -574, 171), (-1900, -2775, 176), (-1807, -1688, 118), (-1681, -855, 135), (-1303, -3170, 129),
    (-1006, -1495, 124), (511, -856, 158), (593, -1072, 150), (595, -1041, 150), (597, -1016, 149), (991, -2127, 139),
    (1031, -608, 108), (1048, -2246, 139), (1052, -670, 12), (1083, 189, 35), (1084, 113, 36), (1160, -1988, 60),
    (1402, -2463, 91), (1426, -2019, 42), (1514, 437, 109), (1690, -2396, 48), (1896, -2935, 86), (2077, 394, 102),
    (2739, -825, 73), (3000, -451, 175), (3035, 1256, 132), (3040, 1228, 134), (3560, 1185, 123),
]
# Rows that lie beside their real place on the map: as found, and as they are. None: gone, or right in traced_bays.py.
MOVED = {
    (-25511, -38777, -25749, -38766, 11, 43, 24, 87.1): (-25511, -38789, -25749, -38771, 11, 43, 24, 85.7),  # Riksdalersgatan: along the north wall of the parking deck, not through it
    (8884, 12456, 8513, 12223, 17, 49, 27, 122.2): None,  # Gullbergsvass: a new car park with other rows (T42)
    (9155, 12619, 8907, 12469, 12, 49, 26, 123.8): None,
}


def turned(a, b):
    """Degrees between two directions that have no front or back."""
    return abs((a - b + 90) % 180 - 90)


def ground_level(r, tags):
    return not r["level"] and tags.get("level", "0") == "0" and tags.get("layer", "0") == "0"  # not in a garage, or on its roof


def sides(g):
    """The long and the short side of the rectangle round g, as pairs of points."""
    c = list(g.minimum_rotated_rectangle.exterior.coords)
    return sorted(((c[0], c[1]), (c[1], c[2])), key=lambda s: -math.dist(*s))


def places(length, usual, capacity):
    """How many bays go into this length, and the distance from one to the next. usual: least, usual, most. capacity: the number the map gives, or 0."""
    n = capacity if capacity and usual[0] <= length / capacity <= usual[2] else int(length / usual[1] + 0.1)
    return n, min(length / max(n, 1), usual[2])


def divided(g, tags):
    """The bays (as in find) of a strip along a street."""
    a, b = sides(g)
    length, deep = math.dist(*a), math.dist(*b)
    m, along = g.minimum_rotated_rectangle.centroid, math.atan2(a[1][1] - a[0][1], a[1][0] - a[0][0])
    if g.area < STRAIGHT * length * deep or length < SQUARE * deep:
        return []
    capacity = int(tags["capacity"]) if tags.get("capacity", "").isdigit() else 0
    lies = tags.get("orientation") or ("perpendicular" if deep >= DEEP[0] else "parallel" if deep <= CLEAR else "")
    if lies == "diagonal":
        way = next((w for x, y, w in SLANTS if math.dist((x, y), (m.x, m.y)) < 3), None)
        if way is None:
            return []
        lean = math.radians(turned(way, math.degrees(along)))
        spare = CAR * math.cos(lean)  # the ends of the strip, that no slanted bay can use
        n, step = places(length - spare, [v / math.sin(lean) for v in PLACE], capacity)
        size = CAR, step * math.sin(lean)
    elif lies == "perpendicular" and DEEP[0] <= deep <= DEEP[1]:
        n, step = places(length, PLACE, capacity)
        size, way = (deep, step), math.degrees(along) + 90
    elif length >= LONG[0] and NARROW[0] <= deep <= NARROW[1] and (lies == "parallel" or length <= LONG[1]):  # a single bay lies along its strip either way
        n, step = (1, length) if length <= LONG[1] else places(length, IN_LINE, capacity)
        size, way = (step, min(deep, PLACE[1])), math.degrees(along)
    else:
        return []
    return [(m.x + math.cos(along) * step * k, m.y + math.sin(along) * step * k, *size, way % 180) for k in (i - (n - 1) / 2 for i in range(n))]


def find(raw, out, wanted):
    """The rows of raw/infrastructure.parquet, of the bays that wanted() says yes to."""
    roads = json.loads((pathlib.Path(out) / "roads.json").read_text(encoding="utf-8"))["segments"]
    aisles = STRtree([LineString(zip([v / 10 for v in s["p"][::2]], [v / 10 for v in s["p"][1::2]])) for s in roads if s.get("sc") == "parking_aisle" and len(s["p"]) > 3])
    bays, strips, seen, odd = [], [], [], 0
    for r in pq.read_table(pathlib.Path(raw) / "infrastructure.parquet", columns=["class", "geometry", "level", "source_tags"]).to_pylist():
        if r["class"] not in ("parking_space", "parking"):
            continue
        g, tags = proj_geom(wkb.loads(r["geometry"])), dict(r["source_tags"] or [])
        if r["class"] == "parking_space":
            seen.append(g.centroid)
        if g.geom_type != "Polygon" or not wanted(g) or not ground_level(r, tags):
            continue
        if r["class"] == "parking":
            if tags.get("parking") == "street_side":
                strips.append((g, tags))
            continue
        a, b = sides(g)
        long, wide = math.dist(*a), math.dist(*b)
        if not (LONG[0] <= long <= LONG[1] and WIDE[0] <= wide <= WIDE[1]):
            odd += 1
            continue
        m = g.minimum_rotated_rectangle.centroid
        bays.append((m.x, m.y, long, wide, math.degrees(math.atan2(a[1][1] - a[0][1], a[1][0] - a[0][0])) % 180))
    mapped = STRtree(seen)
    ours = [b for g, tags in strips if not len(mapped.query(g, predicate="dwithin", distance=0.5)) for b in divided(g, tags)]
    near = lambda b: len(aisles.query(Point(b[:2]), predicate="dwithin", distance=AISLE))
    have, bays = sum(1 for b in bays if near(b)), [b for b in bays + ours if not near(b)]
    bays.sort()
    tree, free, rows = STRtree([Point(b[:2]) for b in bays]), set(range(len(bays))), []

    def next_to(k, ux, uz, step, slant, way, first):
        """The free bay beside bay k in direction (ux, uz) * way, and how far it is shifted along the other direction. slant: that of the row so far."""
        x, y = bays[k][:2]
        best = None
        for j in tree.query(Point(x + ux * step * way, y + uz * step * way), predicate="dwithin", distance=SLANT + 0.4):
            o = bays[j]
            if j not in free or turned(o[4], first[4]) > TURN or abs(o[2] - first[2]) > 0.6 or abs(o[3] - first[3]) > 0.4:
                continue
            dx, dy = (o[0] - x) * way, (o[1] - y) * way
            on, aside = dx * ux + dy * uz, -dx * uz + dy * ux
            if abs(on - step) > 0.4 or abs(aside) > SLANT or (slant is not None and abs(aside - slant) > 0.4):
                continue
            if best is None or abs(aside - (slant or 0)) < best[0]:
                best = (abs(aside - (slant or 0)), int(j), aside)
        return best and best[1:]

    while free:
        k = min(free)
        free.remove(k)
        first, line = bays[k], [k]
        a = math.radians(first[4])
        for ux, uz, step in ((-math.sin(a), math.cos(a), first[3]), (math.cos(a), math.sin(a), first[2])):  # beside each other, or else end to end
            slant = None
            for way in (1, -1):
                at = line[-1 if way > 0 else 0]
                while found := next_to(at, ux, uz, step, slant, way, first):
                    j, aside = found
                    q = [bays[i] for i in ((line + [j]) if way > 0 else ([j] + line))]
                    x0, y0, x1, y1 = *q[0][:2], *q[-1][:2]
                    n = len(q) - 1
                    if any(math.dist((x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n), b[:2]) > OFF for i, b in enumerate(q)):
                        break
                    free.remove(j)
                    slant = aside if slant is None else slant
                    line = line + [j] if way > 0 else [j] + line
                    at = j
            if len(line) > 1:
                break
        q = [bays[i] for i in line]
        mid = q[len(q) // 2]
        rows.append([round(v * 10) for v in (*q[0][:2], *q[-1][:2])] + [len(q), round(sum(b[2] for b in q) / len(q) * 10), round(sum(b[3] for b in q) / len(q) * 10), round(mid[4], 1)])
    print(f"{len(bays)} bays in {len(rows)} rows; {have} along aisles, {odd} of an odd size left out; {len(ours)} from {len(strips)} strips")
    return rows


def write(out, rows):
    text = ",\n".join(json.dumps(r, separators=(",", ":")) for r in rows)
    (pathlib.Path(out) / "bays.json").write_text(f'{{"rows":[\n{text}\n]}}\n')


def main(raw, out):
    found = [MOVED.get(tuple(r), r) for r in find(raw, out, CLIP.contains)]
    write(out, sorted([list(r) for r in found if r] + [list(r) for r in ROWS]))


if __name__ == "__main__":
    main(*sys.argv[1:3])
