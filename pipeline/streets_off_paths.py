"""Streets that lie over the cycle path beside them on a part of their length: which of the two is off there, and back to its place (T49).

Usage: python3 -I pipeline/streets_off_paths.py data-raw public/data [--list]     moves them in place, once; then seen_streets.py again, and level_streets.py. --list: only say which
After ride_side.py and kerbs_by_paths.py. data-raw holds kerbs.json of extract_layout.py.

street_middles.py moves a street by one distance, or leaves it, where it is off by less than 0.7 m, and kerbs_by_paths.py goes by the usual place of the kerb along the whole street. Where the middle
wanders on the way, the street then still covers up to 3 m of a path that lies where the city measured it. Here every part of such a street goes to the middle between the kerbs there, or away
from the path as far as it covers it, and keeps its width: fix(). Where the street then has its edge at the measured kerb and still covers the path, the path lies too far in: it moves out until
it begins at that kerb, as far as the houses let it and no more than 0.3 m past its own measured edge: paths_out(). So does a path that begins on the carriageway, short of a kerb further out. build_city.py calls both.
Streets that are too wide on a part of their length come first, in street_parts.py, and what seen_streets.py has drawn stays.
"""
import json, pathlib, statistics, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import kerbs_by_paths, lay_bys, pack, path_edges, path_room, seen_streets, street_parts
from cycle_paths import Lines, line_of
from shapely import STRtree
from shapely.geometry import LineString, Point
from street_room import outlines
from street_middles import ON_STREETS, move, room_for_trams
from street_widths import KNOWN, REACH, USUAL, beyond, rings

COVERED = 0.3     # m of a path under the street: less is left alone
SHORT = 8.0       # m along a street over which it has to be that much
MEETS = 0.6       # m between the measured kerb and where the path beside it begins
ALIKE = 0.8       # m by which the kerbs may be further apart, or less far, than the street is wide
BLIND = 1.0       # m: without a kerb the street goes no further away from the path than this
MOST = 4.0        # m
WALL = 0.3        # m between the street and a house
SLANT = 12.0      # m along the street for each metre that it moves to the side
BAY = 3.0         # m from the edge of the street to the middle of a lay-by beside it
HALF_BAY = 1.0    # m from that middle to where the cars stand, on the side of the street
AT_KERB = 0.6     # m between a kerb and the edge of the street that lies right there
OWN_EDGE = ("3071", "3072")  # the edges of footpaths and cycle paths in the city's survey
PAST = 0.3        # m that a path may go past its own measured edge: the lines are no better than that
INSIDE = 1.2      # m by which that edge may lie inside the path as it is drawn: further in it is the line between bikes and walkers
STRIP = 1.0       # m from the kerb within which a line is the near edge of the path, not the far one
ALONG = 0.3       # how much a path may turn away from the street and still go along it
ON_STREET = {"Kungsportsavenyen"}  # there bikes ride on the carriageway along the kerb, and behind the kerb stand the trees (aerial photo of 2025)
STEADY = 5        # places along a street of which the middle one counts


def wishes(segs, kerbs, solid, rows=()):
    """{index of a street: [(m along it, m to the left)]} for those that cover a path. rows: of bays.json."""
    was, kerbs, own = kerbs, Lines([line_of(g) for code, _, g in kerbs if str(code) in kerbs_by_paths.EDGES]), Lines([line_of(g) for code, _, g in kerbs if str(code) in OWN_EDGE])
    streets = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "road" and s["c"] in USUAL and not s.get("tu")])
    rails = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "rail" and not s.get("tu")])
    walls = Lines([line_of(list(r) + list(r[:2]), 0.1) for r in solid if len(r) >= 6])
    bays = Lines([line_of(s["p"], 0.1) for s in segs if s["c"] == "layby"] or [line_of(s["p"], 0.1) for s in lay_bys.fix(list(segs), was, solid, rows)])
    path, out, stay = kerbs_by_paths.path_edges(segs), {}, seen_streets.by_eye(segs)

    def kerb(mark, side, begins):
        d, o = kerbs.beside(mark, side, REACH), beyond(streets, mark, side)
        if begins is not None and (d is None or d > begins + MEETS):  # a kerb beyond the path is not this street's: that one may be in the survey as the edge of the path
            x, y, nx, ny = mark
            start = begins - MEETS
            edge = own.beside((x + nx * side * start, y + ny * side * start, nx, ny), side, 2 * MEETS)
            if edge is not None and (o is None or o > start + edge):
                return start + edge
        lies = d and (d > kerbs_by_paths.NEAREST or begins is not None and abs(d - begins) <= MEETS)
        return d if lies and (o is None or o > d) else None

    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] not in USUAL or kerbs_by_paths.above(s) or s.get("n") in KNOWN or id(s) in stay:
            continue
        line = line_of(s["p"], 0.1)
        if line.length < kerbs_by_paths.SHORT or kerbs_by_paths.ring(s, line):
            continue
        half, at = s.get("w", USUAL[s["c"]] * 10) / 20, kerbs_by_paths.marks(line)
        paths = [(path(m, 1), path(m, -1)) for m in at]
        covered = [[d is not None and half - d > COVERED for d in p] for p in paths]
        if sum(map(any, covered)) * line.length / len(at) < SHORT:
            continue
        want, room = [], []
        for m, p, over in zip(at, paths, covered):
            d = kerb(m, 1, p[0]), kerb(m, -1, p[1])
            off = None
            # not over the kerb on the other side: there the street is drawn too wide
            left, right = (max(0, q - half + ALIKE / 2) if q else MOST for q in d)
            room.append((left, right))
            cars = [bays.beside(m, way, half + BAY) for way in (1, -1)]
            bay = [v is not None for v in cars]
            left, right = (min(q, max(0, v - HALF_BAY - half)) if v is not None else q for q, v in zip((left, right), cars))  # not onto the cars
            room[-1] = left, right
            if any(b and (o or not any(over)) for b, o in zip(bay, over)):
                want.append(None)  # there the kerb is that of the lay-by
                continue
            if not any(bay) and all(d) and abs(sum(d) - 2 * half) <= ALIKE:
                off = (d[0] - d[1]) / 2
            elif sum(over) == 1:
                i = over.index(True)
                near = d[i] is not None and abs(d[i] - p[i]) <= MEETS
                far = half - (d[i] if near else p[i])
                # with the kerb on the other side it is known how much room there is. A kerb beyond the path is not this street's
                if near or d[1 - i] and (not d[i] or d[i] > p[i]) or not d[i] and far <= BLIND:
                    off = min(far, left) if i else -min(far, right)
            if off is not None:
                off = room_for_trams(max(-MOST, min(MOST, off)), half, [m], rails)
                for i, way in enumerate((1, -1)):  # not into a house or onto a cycle path on the other side
                    wall = walls.beside(m, way, half + MOST + WALL)
                    free = min(wall - half - WALL if wall else MOST, p[i] - half if p[i] is not None else MOST)
                    if off * way > max(0, free):
                        off = way * max(0, free)
            want.append(off)
        want = path_edges.bridged([path_edges.median(want[max(0, i - STEADY // 2):i + STEADY // 2 + 1]) for i in range(len(want))])
        step = line.length / len(at)
        # once more: a place without a wish of its own took that of its neighbours
        want = eased([max(-right, min(left, v)) for v, (left, right) in zip(eased(want, step), room)], step)
        if any(abs(v) >= COVERED for v in want):
            out[k] = [(line.project(Point(m[:2])), v) for m, v in zip(at, want)]
    return out


def eased(want, step):
    """The same without peaks that the street would have to swerve for."""
    def low(v):
        return [min(x + abs(i - j) * step / SLANT for j, x in enumerate(v)) for i in range(len(v))]
    return [a - b for a, b in zip(low([max(0, v) for v in want]), low([max(0, -v) for v in want]))]


def fix(segs, kerbs, solid=(), rows=()):
    """Returns what wishes() found and the function of street_middles.move()."""
    off = wishes(segs, kerbs, solid, rows)
    mine = {p for k in off for p in kerbs_by_paths.points(segs[k])}
    held = {}  # what move() would leave where it is: these streets themselves, and those that meet them
    for k, s in enumerate(segs):
        if k in off or s["c"] in USUAL and not kerbs_by_paths.above(s) and any(p in mine for p in kerbs_by_paths.points(s)):
            held[k] = {key: s.pop(key) for key in ("w", "sc") if key in s and (key == "w" or k in off and s[key] == "link")}
    _, along = move(segs, off, {}, solid)
    for k, was in held.items():
        segs[k].update(was)
    return off, along


def paths_out(segs, kerbs, buildings, slid):
    """Moves the paths out from under the streets that lie right. Returns {path: m that it moves to the left at every place}. slid: as in path_edges.fix()."""
    edges = Lines([line_of(g) for code, _, g in kerbs if str(code) in OWN_EDGE])
    kerbs = Lines([line_of(g) for code, _, g in kerbs if str(code) in kerbs_by_paths.EDGES])
    walls = Lines([q.boundary for q in outlines(buildings)])
    streets = [(s["w"] / 20, line_of(s["p"], 0.1)) for s in segs if s["t"] == "road" and s["c"] in USUAL and s.get("w") and not kerbs_by_paths.above(s)]
    tree, plans, done, stay = STRtree([line for _, line in streets]), {}, {}, seen_streets.by_eye(segs)

    def own_near(p, left, half, to):
        """How far from the middle the path's own measured edge towards the street is, if it is drawn there."""
        start = half - MEETS
        return edges.beside((p.x + left[0] * to * start, p.y + left[1] * to * start, *left), to, 2 * MEETS)

    def beside(p, left, w):
        """[(how far away the middle of a street along the path is, m to the left of it, half its width, does its edge lie at a kerb there, m from its middle to that kerb or its edge)]"""
        out, ray = [], LineString([(p.x - left[0] * REACH, p.y - left[1] * REACH), (p.x + left[0] * REACH, p.y + left[1] * REACH)])
        for i in tree.query(ray, predicate="intersects"):
            half, line = streets[i]
            q = line.interpolate(line.project(p))
            a, b = line.interpolate(max(0, line.project(p) - 1)), line.interpolate(min(line.length, line.project(p) + 1))
            if abs((b.x - a.x) * left[0] + (b.y - a.y) * left[1]) > ALONG * a.distance(b):
                continue
            away = (q.x - p.x) * left[0] + (q.y - p.y) * left[1]
            to = -1 if away > 0 else 1  # from the street to the path, along `left`
            d = kerbs.beside((q.x, q.y, *left), to, REACH)
            # the path begins on the carriageway, short of its kerb. If it ends there, it may be a lane on the carriageway, or the kerb is that of its far side
            short = d is not None and d > half + AT_KERB and abs(abs(away) + w / 2 - d) > MEETS and own_near(p, left, w / 2, -to) is None
            # the kerb nearest to the edge counts: an island or a lay-by may lie nearer to the middle
            if d is not None and d < half - AT_KERB:
                further = kerbs.beside((q.x + left[0] * to * (d + 0.1), q.y + left[1] * to * (d + 0.1), *left), to, REACH)
                d = further and d + 0.1 + further
            right = d is not None and abs(d - half) <= AT_KERB
            if short:
                right, half = True, d
            out.append((away, half, right, d if right else half))
        return out

    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] != "cycleway" or not path_room.ground(s) or s.get("n") in ON_STREET or id(s) in stay:
            continue
        line, w = path_room.line_of(s), s.get("w", 24) / 10
        if line.length < 2 * path_room.STEP:
            continue
        at, rows = path_room.along_it(line)
        want, own = [], []
        for p, left in rows:
            here = [(away, half + w / 2 - abs(away), right, edge) for away, half, right, edge in beside(p, left, w)]
            over = [h for h in here if h[1] > COVERED]
            others = [-h[1] for h in here if h[1] <= COVERED and over and h[0] * over[0][0] < 0]  # room towards a street on the other side
            off = None
            if len(over) == 1 and over[0][2] and over[0][1] <= MOST:
                off = min(over[0][1], *(max(0, o) for o in others)) if others else over[0][1]
                off = -off if over[0][0] > 0 else off
            elif not over:
                off = 0.0
            low, high = -MOST, MOST
            if len(over) == 1:  # no further than its own edge on the side away from the street, also where its neighbours make it move
                away, _, _, edge = over[0]
                to = -1 if away > 0 else 1
                start = max(edge - abs(away) + STRIP, w / 2 - INSIDE)
                d = edges.beside((p.x + left[0] * to * start, p.y + left[1] * to * start, *left), to, MOST)
                free = max(0, start + d + PAST - w / 2) if d is not None else MOST
                low, high = (low, free) if to > 0 else (-free, high)
            own.append((low, high))
            want.append(off)
        if sum(v is not None and abs(v) > COVERED for v in want) * path_room.STEP < SHORT:
            continue
        want = path_edges.bridged([path_edges.median(want[max(0, i - STEADY // 2):i + STEADY // 2 + 1]) for i in range(len(want))])
        want = eased(want, line.length / max(1, len(at) - 1))
        near = [path_edges.room(walls, (p.x, p.y, *left), w / 2) for p, left in rows]
        near = [(max(a, c), min(b, d)) for (a, b), (c, d) in zip(near, own)]
        limits = [(max(low for low, _ in near[max(0, i - 1):i + 2]), min(high for _, high in near[max(0, i - 1):i + 2])) for i in range(len(near))]
        off = path_room.steps(want, limits)
        if max(map(abs, off)) >= COVERED:
            plans[k] = line, at, rows, off
            done[k] = list(off)
    path_room.move(segs, plans, slid)
    return done


def main(raw, folder, only_list=False):
    roads, furniture, houses, water = (json.loads((folder / f"{name}.json").read_text(encoding="utf-8")) for name in ("roads", "furniture", "buildings", "water"))
    rows = json.loads((folder / "bays.json").read_text(encoding="utf-8"))["rows"]
    segs, kerbs = roads["segments"], json.loads((raw / "kerbs.json").read_text(encoding="utf-8"))
    solid = rings(houses["buildings"], water["water"])
    many = len(segs)
    parts, along_parts = street_parts.fix(segs, kerbs, solid)
    for k, (left, right) in parts.items():
        p = line_of(segs[k]["p"], 0.1)
        x, y = p.interpolate(0.5, normalized=True).coords[0]
        print(f"part {segs[k].get('n')} ({x:.0f}, {-y:.0f}), {p.length:.0f} m: now {left + right:.1f} m wide")
    print(f"{len(parts)} parts, {len(segs) - many} cuts")
    lines = {k: line_of(s["p"], 0.1) for k, s in enumerate(segs) if s["t"] == "road" and s["c"] in USUAL}
    off, along = fix(segs, kerbs, solid, rows)
    for k, v in sorted(off.items(), key=lambda i: -max(abs(q) for _, q in i[1])):
        x, y = lines[k].interpolate(0.5, normalized=True).coords[0]
        print(f"{k} {segs[k].get('n')} ({x:.0f}, {-y:.0f}): up to {max((q for _, q in v), key=abs):+.1f} m to the left, {statistics.median(q for _, q in v):+.1f} as a rule")
    print(f"{len(off)} streets, {sum(lines[k].length for k in off) / 1000:.1f} km")
    slid, was = {}, {k: line_of(s["p"], 0.1).interpolate(0.5, normalized=True) for k, s in enumerate(segs) if s["c"] == "cycleway"}
    out = paths_out(segs, kerbs, houses["buildings"], slid)
    for k, v in sorted(out.items(), key=lambda i: -max(map(abs, i[1]))):
        print(f"path {k} ({was[k].x:.0f}, {-was[k].y:.0f}): up to {max(v, key=abs):+.1f} m to the left, {statistics.median(v):+.1f} as a rule")
    print(f"{len(out)} paths, {sum(sum(abs(q) >= COVERED for q in v) for v in out.values()) * path_room.STEP / 1000:.1f} km; {len(slid)} places where they cross a street")
    if only_list:
        return
    kerbs_by_paths.bays_along(segs, [k for k in off if segs[k].get("w")], kerbs, solid, rows)
    for name in ON_STREETS:
        along_parts(furniture["points"].get(name, []))
        along(furniture["points"].get(name, []))
    path_edges.take_along(furniture["points"], slid)
    pack.write_layer(folder / "roads.json", roads)
    pack.write_layer(folder / "furniture.json", furniture)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--list"]
    main(*map(pathlib.Path, args), only_list="--list" in sys.argv)
