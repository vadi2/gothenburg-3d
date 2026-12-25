"""Parking bays that lie away from the aisles of car parks: beside streets, and where the map has no aisle -> public/data/bays.json (T16).

Usage: python3 -I pipeline/extract_overture.py data-raw infrastructure
       python3 -I pipeline/bays.py data-raw public/data          after car_parks.py, which marks the aisles in roads.json; painted_court.py comes after it
Needs pyarrow and shapely. The bays along an aisle are worked out by the game itself (src/traffic/parked.js).

A strip of places beside a street that the map only has as one area, without its bays, is divided into bays here.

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

AISLE = 8.5            # m from an aisle to the middle of a bay: the game has these already, see car_parks.py
LONG, WIDE = (3.8, 7.5), (1.7, 3.8)  # m: what a bay for a car can measure
OFF, TURN = 0.35, 5    # m sideways and degrees that a bay may differ from the row
SLANT = 2.4            # m that a slanted bay may lie further along than the one beside it

DEEP, NARROW = (4, 7.5), (1.7, 3.3)  # m across a strip: cars side by side, or one behind the other
PLACE, IN_LINE = 2.5, 6              # m of its length for each
STRAIGHT = 0.8                       # how much of the rectangle round it a strip fills; less: it follows a bend


def turned(a, b):
    """Degrees between two directions that have no front or back."""
    return abs((a - b + 90) % 180 - 90)


def ground_level(r, tags):
    return not r["level"] and tags.get("level", "0") == "0" and tags.get("layer", "0") == "0"  # not in a garage, or on its roof


def sides(g):
    """The long and the short side of the rectangle round g, as pairs of points."""
    c = list(g.minimum_rotated_rectangle.exterior.coords)
    return sorted(((c[0], c[1]), (c[1], c[2])), key=lambda s: -math.dist(*s))


def divided(g):
    """The bays (as in find) of a strip along a street."""
    a, b = sides(g)
    length, deep = math.dist(*a), math.dist(*b)
    beside = DEEP[0] <= deep <= DEEP[1]
    n = int(length / PLACE + 0.1) if beside else round(length / IN_LINE)
    if not n or not (beside or NARROW[0] <= deep <= NARROW[1]) or g.area < STRAIGHT * length * deep:
        return []
    m, ux, uy, step = g.minimum_rotated_rectangle.centroid, (a[1][0] - a[0][0]) / length, (a[1][1] - a[0][1]) / length, length / n
    if not beside:
        step = min(step, LONG[1])
    way = math.degrees(math.atan2(*((ux, -uy) if beside else (uy, ux)))) % 180
    return [(m.x + ux * step * k, m.y + uy * step * k, *((deep, step) if beside else (step, deep)), way) for k in (i - (n - 1) / 2 for i in range(n))]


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
                strips.append(g)
            continue
        a, b = sides(g)
        long, wide = math.dist(*a), math.dist(*b)
        if not (LONG[0] <= long <= LONG[1] and WIDE[0] <= wide <= WIDE[1]):
            odd += 1
            continue
        m = g.minimum_rotated_rectangle.centroid
        bays.append((m.x, m.y, long, wide, math.degrees(math.atan2(a[1][1] - a[0][1], a[1][0] - a[0][0])) % 180))
    mapped = STRtree(seen)
    ours = [b for g in strips if not len(mapped.query(g, predicate="dwithin", distance=0.5)) for b in divided(g)]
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
    text = ",\n".join(json.dumps(r, separators=(",", ":")) for r in sorted(rows))
    (pathlib.Path(out) / "bays.json").write_text(f'{{"rows":[\n{text}\n]}}\n')


def main(raw, out):
    write(out, find(raw, out, CLIP.contains))


if __name__ == "__main__":
    main(*sys.argv[1:3])
