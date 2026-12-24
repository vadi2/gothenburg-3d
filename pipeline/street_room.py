"""Keep streets out of the houses beside them (T24).

Usage: python3 -I pipeline/street_room.py public/data/buildings.json public/data/roads.json   move them in place, then run pack.py
       ... roads.json NAME                                                                    only the streets of that name

The map has the middle of a street, and src/core/road-width.js a usual width for its class. Where the line was drawn a metre from a
wall, that puts the house in the lane. Mostly there is room on the other side: the line moves over there, by 3 m at most and with a
taper, and a junction takes all its streets along. A house that the street goes through stays as it is, but one whose corner the
line only just cuts off counts as beside it, and tracks beside the street are a limit like a wall. Between two walls the street goes to the middle and gets a width of its own ("w").
build_city.py calls fix().
"""
import collections, json, math, pathlib, sys

from shapely.geometry import LineString, Polygon
from shapely.strtree import STRtree

WIDTH = {"primary": 11, "secondary": 10, "tertiary": 8, "residential": 6.5, "unclassified": 6, "living_street": 5}  # as in road-width.js
DEEP = 0.7        # m that a wall may stand in the asphalt: less is left as it is
FAR = 3.0         # m that a street may move
TAPER = 7         # m along the street for each metre sideways
STEP = 3.0        # m between the places that are measured
SIGHT = 14.0      # m
NARROWEST = 3.6   # m
CLIP = 1.2        # m: a line that is no deeper inside a house than this only cuts off its corner


MOVED = {}        # what fix() moved: a point that streets share, in decimetres -> where it is now


def take_along(points):
    """Moves zebra crossings (x, y, x, y...) along with the point of the street they are on. Returns their number."""
    n = 0
    for i in range(0, len(points), 2):
        to = MOVED.get((points[i], points[i + 1]))
        if to:
            points[i:i + 2], n = to, n + 1
    return n


def outlines(buildings):
    shapes = []
    for b in buildings:
        if b.get("mh", 0) >= 30:  # it begins above the street
            continue
        rings = [[(r[i] / 10, r[i + 1] / 10) for i in range(0, len(r), 2)] for r in b["r"] if len(r) >= 6]
        if rings:
            p = Polygon(rings[0], rings[1:])
            shapes.append(p if p.is_valid else p.buffer(0))
    return shapes


def clips(line, q):
    """Whether the line passes just inside a corner of house q, in and out again."""
    cut = line.intersection(q)
    return cut.length > 0 and not any(q.contains(_P(line.coords[i])) for i in (0, -1)) and all(q.exterior.distance(_P(cut.interpolate(i / 8, normalized=True))) <= CLIP for i in range(9)) if cut.geom_type == "LineString" else False


def fix(segs, buildings, only=None):
    """Returns (streets moved, streets that got a width). only: the name of the streets to look at."""
    shapes = outlines(buildings)
    tree = STRtree(shapes)
    # Tracks on the ground, 1.3 m to each side.
    rails = [LineString([(s["p"][i] / 10, s["p"][i + 1] / 10) for i in range(0, len(s["p"]), 2)]).buffer(1.3) for s in segs if s["t"] == "rail" and not s.get("tu") and not s.get("br")]
    tracks = STRtree(rails)
    users = collections.defaultdict(set)
    for k, s in enumerate(segs):
        for i in range(0, len(s["p"]), 2):
            users[s["p"][i], s["p"][i + 1]].add(k)
    fixed = {pt for pt, ks in users.items() if any(segs[k]["t"] != "road" or segs[k].get("br") or segs[k].get("tu") for k in ks)}

    def room(line, d, near, beside):
        """Metres to the walls on the left and on the right, d m along the line; None inside a house."""
        p, a, b = line.interpolate(d), line.interpolate(max(0, d - 0.5)), line.interpolate(min(line.length, d + 0.5))
        l = math.hypot(b.x - a.x, b.y - a.y) or 1
        nx, ny = -(b.y - a.y) / l, (b.x - a.x) / l
        out = []
        inside = next((q for q in near if q.contains(p)), None)  # inside a corner: the way out is the shorter side, the house is on the other
        if inside:
            near = [q for q in near if q is not inside]
        for side in (1, -1):
            ray = LineString([(p.x, p.y), (p.x + nx * SIGHT * side, p.y + ny * SIGHT * side)])
            out.append(min((ray.intersection(q).distance(p) for q in near if ray.intersects(q)), default=SIGHT))
        if min(out) == 0:
            return None
        if inside:
            deep = [LineString([(p.x, p.y), (p.x + nx * SIGHT * side, p.y + ny * SIGHT * side)]).intersection(inside).length for side in (1, -1)]
            out[1 if deep[0] < deep[1] else 0] = -min(deep)
        # Where the house is on one side, a track on the other one counts too.
        for i, side in enumerate((1, -1)):
            ray = LineString([(p.x, p.y), (p.x + nx * SIGHT * side, p.y + ny * SIGHT * side)])
            if out[1 - i] < out[i]:
                out[i] = max(out[1 - i], min([out[i]] + [ray.intersection(q).distance(p) for q in beside if ray.intersects(q)]))
        return (*out, nx, ny, p)

    plans, moves = {}, {}  # moves: junction -> (dx, dy)
    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] not in WIDTH or s.get("tu") or s.get("br") or (only and s.get("n") != only):
            continue
        half = (s["w"] / 10 if s.get("w") else WIDTH[s["c"]]) / 2
        line = LineString([(s["p"][i] / 10, s["p"][i + 1] / 10) for i in range(0, len(s["p"]), 2)])
        near = [q for i in tree.query(line.buffer(SIGHT)) if not line.intersects(q := shapes[i]) or clips(line, q)] if line.length else []
        if not any(line.distance(q) < half - DEEP for q in near):
            continue
        beside = [rails[i] for i in tracks.query(line.buffer(SIGHT))]
        marks = sorted({line.project(q) for q in map(_point(line), range(0, len(s["p"]) // 2))} | {line.length * i / max(1, round(line.length / STEP)) for i in range(max(1, round(line.length / STEP)) + 1)})
        rows = [(d, room(line, d, near, beside)) for d in marks]
        want = []
        tight = 99.0
        for d, r in rows:
            if r is None:
                want.append(0.0)
                continue
            left, right = min(q[1][0] for q in rows if q[1] and abs(q[0] - d) <= STEP), min(q[1][1] for q in rows if q[1] and abs(q[0] - d) <= STEP)
            o = 0.0  # to the left
            if min(left, right) < half - DEEP:
                o = (left - right) / 2 if left + right < 2 * half else (half - right if right < left else left - half)
                if left + right < 2 * half - 2 * DEEP:
                    tight = min(tight, left + right)
            want.append(max(-FAR, min(FAR, o)))
        plans[k] = (line, rows, want, half, tight)
        for end in (0, -1):
            i = 0 if end == 0 else len(s["p"]) - 2
            pt = (s["p"][i], s["p"][i + 1])
            r = rows[end][1]
            if pt in fixed or r is None or not want[end]:
                continue
            m = (r[2] * want[end], r[3] * want[end])
            if math.hypot(*m) > math.hypot(*moves.get(pt, (0, 0))):
                moves[pt] = m

    moved = narrowed = 0
    for k, (line, rows, want, half, tight) in plans.items():
        s = segs[k]
        ends = []
        for end, i in ((0, 0), (-1, len(s["p"]) - 2)):
            m, r = moves.get((s["p"][i], s["p"][i + 1]), (0, 0)), rows[end][1]
            ends.append((rows[end][0], m[0] * r[2] + m[1] * r[3] if r else 0.0))
        pts = []
        for j, (d, r) in enumerate(rows):
            # The strongest wish nearby, less with the distance; and at the ends what the junction does.
            o = 0.0
            for (e, _), w in zip(rows, want):
                v = math.copysign(max(0, abs(w) - abs(e - d) / TAPER), w)
                if abs(v) > abs(o):
                    o = v
            for e, v in ends:
                o = max(v - abs(e - d) / TAPER * 2.5, min(v + abs(e - d) / TAPER * 2.5, o))
            if r is None:
                p = line.interpolate(d)
                pts.append((p.x, p.y))
                continue
            if abs(o) > 0.05:  # not into the house on the other side
                o = min(o, max(0, r[0] - half, (r[0] - r[1]) / 2)) if o > 0 else max(o, -max(0, r[1] - half, (r[1] - r[0]) / 2))
            pts.append((r[4].x + r[2] * o, r[4].y + r[3] * o))
        before = s["p"]
        # No little loops on the inside of a bend.
        kept = pts[:1]
        for j in range(1, len(pts)):
            a, b, q = line.interpolate(max(0, rows[j][0] - 0.5)), line.interpolate(min(line.length, rows[j][0] + 0.5)), pts[j]
            ahead = lambda c: (q[0] - c[0]) * (b.x - a.x) + (q[1] - c[1]) * (b.y - a.y) > 0.1
            if j < len(pts) - 1 and not ahead(kept[-1]):
                continue
            while j == len(pts) - 1 and len(kept) > 1 and not ahead(kept[-1]):
                kept.pop()
            kept.append(q)
        new = LineString(kept).simplify(0.12)
        flat = [round(v * 10) for c in new.coords for v in c]
        for end, i in ((0, 0), (-2, len(before) - 2)):  # junctions exactly where all their streets have them
            pt = (before[i], before[i + 1])
            m = moves.get(pt, (0, 0))
            q = (pt[0] + round(m[0] * 10), pt[1] + round(m[1] * 10))
            if end == 0: flat[0:2] = q
            else: flat[-2:] = q
        s["_p"] = flat
        if tight < 2 * half - 2 * DEEP:
            s["w"] = round(max(NARROWEST, tight) * 10)
            narrowed += 1
        moved += 1

    # A junction in the middle of a street that moves: whatever joins there goes along.
    for k in plans:
        s = segs[k]
        line = LineString([(s["_p"][i], s["_p"][i + 1]) for i in range(0, len(s["_p"]), 2)])
        for i in range(2, len(s["p"]) - 2, 2):
            pt = (s["p"][i], s["p"][i + 1])
            if len(users[pt]) < 2 or pt in moves:
                continue
            q = line.interpolate(line.project(_P(pt)))
            if pt not in fixed:
                moves[pt] = (q.x / 10 - pt[0] / 10, q.y / 10 - pt[1] / 10)
            at = pt if pt in fixed else (round(q.x), round(q.y))
            s["_p"] = _through(s["_p"], at)
            line = LineString([(s["_p"][j], s["_p"][j + 1]) for j in range(0, len(s["_p"]), 2)])
    for pt, m in moves.items():
        q = MOVED[pt] = (pt[0] + round(m[0] * 10), pt[1] + round(m[1] * 10))
        for k in users[pt]:
            if k in plans:
                continue
            p = segs[k]["p"]
            for i in range(0, len(p), 2):
                if (p[i], p[i + 1]) == pt:
                    p[i:i + 2] = q
    for k in plans:
        segs[k]["p"] = segs[k].pop("_p")
    return moved, narrowed


def _P(pt):
    from shapely.geometry import Point
    return Point(pt)


def _point(line):
    from shapely.geometry import Point
    return lambda i: Point(line.coords[i])


def _through(p, at):
    """p with the point `at` put in where it is nearest, unless it is there already."""
    best, k = None, 0
    for i in range(0, len(p) - 2, 2):
        if (p[i], p[i + 1]) == at or (p[i + 2], p[i + 3]) == at:
            return p
        d = LineString([(p[i], p[i + 1]), (p[i + 2], p[i + 3])]).distance(_P(at))
        if best is None or d < best:
            best, k = d, i
    return p[:k + 2] + list(at) + p[k + 2:]


def main(blds, roads, only=None):
    data = json.loads(roads.read_text(encoding="utf-8"))
    moved, narrowed = fix(data["segments"], json.loads(blds.read_text(encoding="utf-8"))["buildings"], only)
    print(f"{moved} streets moved out of the houses beside them, {narrowed} of them narrower")
    beside = roads.with_name("furniture.json")
    if beside.exists():
        layer = json.loads(beside.read_text(encoding="utf-8"))
        if take_along(layer["points"].get("crossing", [])):
            beside.write_text(json.dumps(layer, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    roads.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), *sys.argv[3:4])
