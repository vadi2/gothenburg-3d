"""Give motorways and trunk roads the lanes they have, three to five each way, and room for them (T45).

Usage: python3 -I pipeline/highway_lanes.py public/data/roads.json data-raw/osm_ways.json     in place; a second run changes nothing

"ln" comes from OpenStreetMap (extract_layout.py); road_widths.py makes the width of it. A carriageway is cut in two where its lanes change.
The map draws both lines so close together that the wider carriageways would lie on each other: there each moves out, as on the city's photo
of 2025, until a barrier fits between them or it reaches a path or a street beside it, and the ramps that begin on it come along. Tunnels and long bridges are built as models: they keep their two lanes.
Run it before road_widths.py, and again after beyond_edge_streets.py.
"""
import collections, json, math, pathlib, sys

from shapely import STRtree
from shapely.geometry import LineString

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack, road_widths

CLASSES = {"motorway", "trunk"}
MOST = 5                # lanes
ON_WAY = 4.0            # m: a carriageway of ours and a way of the map so near to each other are the same
STEP = 5.0              # m between the places that are looked at
SHORTEST = 80.0         # m: lanes that change for less are left out, and nothing shorter is cut off
LONG_BRIDGE = 120.0     # m
REACH = 25.0            # m to the other carriageway
FARTHEST = 3.0          # m that a line moves
FREE = 20.0             # m along it over which no path or street beside it may be reached
SMOOTH = 60.0           # m along the road over which it moves alike
USUAL = {"tertiary": 8, "residential": 6.5, "unclassified": 6, "living_street": 5, "service": 4}  # m: a street beside it without a width, as in src/core/road-width.js
FADE = 70.0             # m of a ramp that come along less and less


def line_of(s):
    return LineString([(x / 10, y / 10) for x, y in zip(s["p"][::2], s["p"][1::2])])


def carriageways(segs):
    return [s for s in segs if s["t"] == "road" and s["c"] in CLASSES and s.get("sc") != "link" and s.get("ow") and not s.get("tu")]


def bridges(segs):
    """The id() of the pieces of long bridges."""
    at = collections.defaultdict(list)
    some = [s for s in carriageways(segs) if s.get("br")]
    for s in some:
        for p in (tuple(s["p"][:2]), tuple(s["p"][-2:])):
            at[p].append(s)
    out, seen = set(), set()
    for first in some:
        if id(first) in seen:
            continue
        run, todo = {id(first): first}, [first]
        while todo:
            s = todo.pop()
            for p in (tuple(s["p"][:2]), tuple(s["p"][-2:])):
                for o in at[p]:
                    if id(o) not in run:
                        run[id(o)] = o
                        todo.append(o)
        seen |= run.keys()
        if sum(line_of(s).length for s in run.values()) > LONG_BRIDGE:
            out |= run.keys()
    return out


def lanes(segs, ways):
    """Sets "ln" where there are three lanes or more, and cuts carriageways where their number changes. Returns those that changed."""
    ways = [w for w in ways if w["t"].get("highway") in CLASSES and w["t"].get("lanes", "").isdigit()]
    shapes = [LineString(list(zip(w["g"][::2], w["g"][1::2]))) for w in ways]
    tree, long, changes = STRtree(shapes), bridges(segs), []
    for s in carriageways(segs):
        line = line_of(s)
        n = max(1, round(line.length / STEP))
        found = []
        for j in range(n):
            p = line.interpolate((j + 0.5) / n, normalized=True)
            i = tree.nearest(p)
            found.append(min(MOST, int(ways[i]["t"]["lanes"])) if shapes[i].distance(p) < ON_WAY else 0)
        found = [max(2, k) for k in steady(found, SHORTEST / (line.length / n))]
        if id(s) in long:
            found = [2] * n
        cuts = [j for j in range(1, n) if found[j] != found[j - 1]]
        had, parts = s.pop("ln", None), cut(s, [j * line.length / n for j in cuts])
        s.update(parts[0])
        for part, j in zip([s, *parts[1:]], [0, *cuts]):
            if found[j] > 2:
                part["ln"] = found[j]
            if had != part.get("ln"):
                changes.append(part)
        segs.extend(parts[1:])
    return changes


def steady(found, least):
    """The same list without runs shorter than `least`: they take the number of the longer neighbour; and what the map does not know (0), that of its neighbour."""
    while True:
        runs = []
        for k in found:
            if runs and runs[-1][0] == k:
                runs[-1][1] += 1
            else:
                runs.append([k, 1])
        small = [i for i, (k, n) in enumerate(runs) if (n < least or not k) and len(runs) > 1]
        if not small:
            return found
        i = min(small, key=lambda i: (runs[i][0] > 0, runs[i][1]))
        beside = [runs[j] for j in (i - 1, i + 1) if 0 <= j < len(runs)]
        runs[i][0] = max(beside, key=lambda r: r[1])[0]
        found = [k for k, n in runs for _ in range(n)]


def cut(s, places):
    """Pieces of s, cut at these places (m along it), each on a point of the line that is there or a new one. What is counted along it is shared out."""
    if not places:
        return [dict(s)]
    pts, along = list(zip(s["p"][::2], s["p"][1::2])), [0.0]
    for a, b in zip(pts, pts[1:]):
        along.append(along[-1] + math.dist(a, b) / 10)
    out, line = [], line_of(s)
    ends = [0.0]
    for d in places:
        near = min(along[1:-1], key=lambda a: abs(a - d), default=None)
        ends.append(near if near is not None and abs(near - d) < 15 else d)
    ends.append(along[-1])
    point = lambda d: pts[along.index(d)] if d in along else tuple(round(v * 10) for v in line.interpolate(d).coords[0])
    for a, b in zip(ends, ends[1:]):
        inner = [p for p, d in zip(pts, along) if a < d < b]
        part = {**s, "p": [v for p in [point(a), *inner, point(b)] for v in p]}
        assert not part.keys() & {"np", "bs"}, "counted along the road"
        out.append(part)
    return out


def room(segs, some):
    """Moves carriageways apart where one of `some` does not fit beside the other direction. Returns how many streets it moves."""
    big, some = carriageways(segs), {id(s) for s in some}
    shapes = [line_of(s) for s in big]
    tree, wants, clear = STRtree(shapes), {}, {}
    others = [s for s in segs if s["t"] == "road" and ("w" in s or s["c"] in USUAL) and not s.get("tu") and id(s) not in {id(o) for o in big}]
    beside = [line_of(s) for s in others]
    near_by = STRtree(beside)
    for k, (s, line) in enumerate(zip(big, shapes)):
        n, found, free = max(1, round(line.length / STEP)), [], []
        for j in range(n):
            d = (j + 0.5) * line.length / n
            p, q = line.interpolate(d), line.interpolate(min(d + 1, line.length))
            ux, uy = q.x - p.x, q.y - p.y
            short = 0.0
            for i in tree.query(p.buffer(REACH)):
                o = big[i]
                if i == k or o.get("lv", 0) != s.get("lv", 0) or not {id(s), id(o)} & some:
                    continue
                e = shapes[i].project(p)
                if not 0 < e < shapes[i].length:
                    continue
                a, b = shapes[i].interpolate(max(e - 1, 0)), shapes[i].interpolate(min(e + 1, shapes[i].length))
                c = shapes[i].interpolate(e)
                along, left = (b.x - a.x) * ux + (b.y - a.y) * uy, ux * (c.y - p.y) - uy * (c.x - p.x)
                if along < -0.9 * a.distance(b) and left > 0:  # comes the other way, on the left
                    short = max(short, (road_widths.wide(s) + road_widths.wide(o)) / 2 + road_widths.BARRIER - left)
            found.append(short / 2)
            rest = FARTHEST
            for i in near_by.query(p.buffer(REACH)):
                o, c = others[i], beside[i].interpolate(beside[i].project(p))
                ahead, right = (c.x - p.x) * ux + (c.y - p.y) * uy, (c.x - p.x) * uy - (c.y - p.y) * ux
                if o.get("lv", 0) == s.get("lv", 0) and right > abs(ahead) and not {tuple(s["p"][:2]), tuple(s["p"][-2:])} & {tuple(o["p"][:2]), tuple(o["p"][-2:])}:
                    rest = min(rest, right - (road_widths.wide(s) + (o["w"] / 10 if "w" in o else USUAL[o["c"]])) / 2)
            free.append(max(0, rest))
        wants[k], clear[k] = found, free
    move = {}
    for k, s in enumerate(big):
        pts = list(zip(s["p"][::2], s["p"][1::2]))
        for i, p in enumerate(pts):
            here = shapes[k].project(LineString([(p[0] / 10, p[1] / 10), (p[0] / 10 + 1e-6, p[1] / 10)]).centroid)
            each = shapes[k].length / len(wants[k])
            near = [w for j, w in enumerate(wants[k]) if abs((j + 0.5) * each - here) < max(SMOOTH, each)]
            by = min(max(near), *(w for j, w in enumerate(clear[k]) if abs((j + 0.5) * each - here) < max(FREE, each)))
            a, b = pts[max(i - 1, 0)], pts[min(i + 1, len(pts) - 1)]
            l = math.dist(a, b) or 1
            move.setdefault(p, []).append((by * (b[1] - a[1]) / l, -by * (b[0] - a[0]) / l))  # to the right
    move = {p: tuple(sum(v[c] for v in vs) / len(vs) * 10 for c in (0, 1)) for p, vs in move.items()}
    move = {p: v for p, v in move.items() if math.hypot(*v) >= 1}
    mine, changes = {id(s) for s in big}, 0
    for s in segs:
        if s["t"] != "road":
            continue
        pts = list(zip(s["p"][::2], s["p"][1::2]))
        if id(s) in mine:
            new = [moved(p, move.get(p)) for p in pts]
        else:
            first, last = move.get(pts[0]), move.get(pts[-1])
            if not first and not last:
                continue
            whole = line_of(s).length
            fade, new, d = min(FADE, whole), [], 0.0
            for i, p in enumerate(pts):
                d += math.dist(p, pts[i - 1]) / 10 if i else 0
                x = y = 0.0
                for v, far in ((first, d), (last, whole - d)):
                    if v:
                        k = max(0, 1 - far / fade)
                        x, y = x + v[0] * k, y + v[1] * k
                new.append(moved(p, (x, y)))
        if new != pts:
            s["p"] = [v for p in new for v in p]
            changes += 1
    return changes


def moved(p, v):
    return (round(p[0] + v[0]), round(p[1] + v[1])) if v else p


def fix(segs, ways):
    some = lanes(segs, ways)
    return len(some), room(segs, some)


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1])
    data = json.loads(path.read_text(encoding="utf-8"))
    ways = json.loads(pathlib.Path(sys.argv[2]).read_text(encoding="utf-8"))
    print("%d carriageways with other lanes, %d streets and ramps moved" % fix(data["segments"], ways))
    pack.write_layer(path, data)
