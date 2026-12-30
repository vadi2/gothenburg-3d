"""Divided cycle paths that are wider than the two measured edges beside their line (T49).

Usage: python3 -I pipeline/whole_paths.py data-raw public/data [--list]     moves them in place, once; then level_streets.py and fine_change.py. --list: only say which
After ride_side.py, and before walk_sides.py. data-raw holds kerbs.json of extract_layout.py.

cycle_paths.py takes the nearest edge on either side for those of the whole path. Where a line divides the path, one of them is often that line, or the other edge of the side for bikes, and
then the game has bikes and walkers share what is meant for bikes alone: 1.8 m and 1.4 m. Two signs of it, and one of a path drawn too narrow:
- the city has measured a third edge beside the two. The path goes from the first to the last, and the one between is the line;
- the two edges are less than 3 m apart. No divided path is that narrow: people walk beside it, as far as there is room.
- the two edges are both of the path and more than half a metre farther apart than it is drawn: the whole path is as wide as that.
A long path is cut where this changes. First come the two signs, then the wider paths among all that is left. build_city.py calls fix().
"""
import json, pathlib, statistics, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack, path_room
from cycle_paths import Lines, line_of
from path_edges import bridged, median, take_along, STEADY
from ride_side import LEAST_WALK, REACH, WALK, parts, side
from shapely import STRtree
from shapely.geometry import LineString, Point
from street_room import outlines

PATH, KERBS = "3072", ("3066", "3071")   # the codes of edges
WIDE = 38                # dm: a divided path of this width has room for both
SAME = 0.5               # m between two lines that are one edge: the path's own and the kerb beside it
RIDE, BESIDE = (1.8, 3.7), (1.2, 2.7)  # m of a side for bikes and of one to walk on, between two edges
MORE, MOST_WIDE = 6, 60  # dm that the two edges of the whole path must be farther apart than it is drawn, and the most
NARROW = 3.0             # m: less than this is the side for bikes alone
NEAR = 4.0               # m: a cut goes to a point of the path that is so near, and leaves no short bend beside it
LEAST = 30               # m from a cut to the end of a path or the next cut
SHORT = LEAST - NEAR     # m that a path must be long: a cut may have gone that much nearer to its end
LONG = 10                # places before and after one that say whether the whole path is wider there: it does not change with every gap in the measured edges
MOST = 0.5               # of the places along a part that must have the same edges
# x, z of places where the city's aerial photo of 2025 shows grass, planting or a crossing between the edges, or where trees and shadow leave it open: these stay as they are
NOT = [Point(x, -z) for x, z in [
    (-3765, -45), (-3891, -1), (-152, 2603), (1387, -93), (2256, 1987), (3669, -420), (3532, -422), (3491, -423), (1523, -272), (1910, 890), (1428, -683),
    (-2883, 164), (-2775, 119), (-2946, 571), (-3352, 678), (2387, -1071), (2354, 266),
    (230, 1619), (1704, 1043), (313, -661), (275, -636), (628, -112), (600, -126), (544, -153), (-1585, -392), (-1132, -676), (-1331, -1518), (-1827, 1437), (-1507, -274), (-1474, -309)]]
BY_HAND = {(11596, -7924, 11014, -3364)}  # Skånegatan, from end to end in dm as in roads.json: seen_streets.py has it


def edges_at(place, edges, tree, to):
    """[(m towards the side to walk on, is it the edge of a path)] of the measured edges at this place."""
    p, (nx, ny) = place
    ray = LineString([(p.x - nx * to * REACH, p.y - ny * to * REACH), (p.x + nx * to * REACH, p.y + ny * to * REACH)])
    out = []
    for d, own in sorted((ray.project(q) - REACH, edges[i][1]) for i in tree.query(ray, predicate="intersects") for q in parts(edges[i][0].intersection(ray))):
        if out and d - out[-1][0] < SAME:
            out[-1] = (d if own and not out[-1][1] else out[-1][0], own or out[-1][1])
        else:
            out.append((d, own))
    return out


def sides_at(found):
    """(from, line, to) in m towards the side to walk on. to is None: only the side for bikes is measured. line is None: the whole path is. False: the edge of something else. None: nothing to go by."""
    below, above = [e for e in found if e[0] < 0], [e for e in found if e[0] >= 0]
    if not below or not above:
        return None
    (a, own), (b, too) = below[-1], above[0]
    if too and len(above) > 1 and above[1][1] and BESIDE[0] <= above[1][0] - b <= BESIDE[1] and RIDE[0] <= b - a <= RIDE[1]:
        return a, b, above[1][0]
    if own and too and len(below) > 1 and RIDE[0] <= a - below[-2][0] <= RIDE[1] and b - a <= RIDE[1]:
        return below[-2][0], a, b
    return (a, b, None) if (own or too) and RIDE[0] <= b - a < NARROW else own and too and (a, None, b)


def kind(at, w):
    """w: how wide the path is drawn, in dm. "drawn": the two edges of the whole path are about as far apart as that."""
    return at and ("bikes" if at[2] is None else "third" if at[1] is not None else "whole" if (at[2] - at[0]) * 10 >= w + MORE else "drawn")


def looked_at(s, edges, tree):
    line = path_room.line_of(s)
    at, rows = path_room.along_it(line)
    return line, at, rows, [sides_at(edges_at(row, edges, tree, side(s))) for row in rows]


def lasting(kinds):
    """At which places the path is wider than drawn: between the first and the last such edges, if most of what is measured round about says so."""
    out = []
    for i in range(len(kinds)):
        before, after = kinds[max(0, i - LONG):i + 1], kinds[i:i + LONG + 1]
        known = [q for q in before[:-1] + after if q]
        out.append("whole" in before and "whole" in after and known.count("whole") * 2 > len(known))
    return out


def cut(segs, edges, tree, sign):
    """Cuts the paths where a third edge begins or ends (sign: "third"), or where the whole path becomes wider than it is drawn ("whole"). Returns [(part, the next, is the point between them one of the path's own)]."""
    k, pairs = 0, []
    while k < len(segs):
        s = segs[k]
        if wanted(s):
            line, at, rows, found = looked_at(s, edges, tree)
            kinds = [kind(f, s.get("w", 0)) for f in found]
            if sign == "whole":
                there = lasting(kinds)
            else:
                there = [kinds[max(0, i - 3):i + 4] for i in range(len(kinds))]
                there = [near.count(sign) * 2 > len(near) for near in there]
            for i in range(1, len(at)):
                if there[i] != there[i - 1] and at[i - 1] >= LEAST and line.length - at[i] >= LEAST:
                    d, flat = (at[i] + at[i - 1]) / 2, s["p"]
                    along = [line.project(Point(x / 10, y / 10)) for x, y in zip(flat[2:-2:2], flat[3:-2:2])]
                    near = [j for j, a in enumerate(along) if abs(a - d) < NEAR and SHORT <= a <= line.length - SHORT]
                    if near:  # a point of the path itself, else a new one
                        n = 2 * min(near, key=lambda j: abs(along[j] - d)) + 2
                        new, rest = flat[n:n + 2], flat[n + 2:]
                    else:
                        p, n = line.interpolate(d), 2 * sum(a < d for a in along) + 2
                        new, rest = [round(p.x * 10), round(p.y * 10)], flat[n:]
                    s["p"] = flat[:n] + new  # the same object: a pair may name it already
                    segs.insert(k + 1, {**s, "p": new + rest})
                    pairs.append((s, segs[k + 1], bool(near)))
                    break
        k += 1
    return pairs


def join(segs, pairs, changed):
    """Puts the parts together again of which neither has changed. changed: their id()."""
    gone = set()
    for a, b, own in reversed(pairs):
        if not {id(a), id(b)} & changed:
            a["p"] = a["p"][:None if own else -2] + b["p"][2:]
            gone.add(id(b))
    segs[:] = [s for s in segs if id(s) not in gone]


def wanted(s):
    return s["t"] == "road" and s["c"] == "cycleway" and s.get("f", 0) > 1 and s.get("w", WIDE) < WIDE and path_room.ground(s) and line_of(s["p"], 0.1).length >= SHORT and (
        tuple(s["p"][:2] + s["p"][-2:]) not in (*path_room.WIDTHS, *BY_HAND))


def fix(segs, kerbs, buildings, slid=None):
    """Returns [(segment, width before and now, side to walk on in dm, "third", "bikes" or "whole")]. slid: as in path_room.move()."""
    slid = {} if slid is None else slid
    edges = [(line_of(g), str(code).startswith(PATH)) for code, _, g in kerbs if str(code).startswith((PATH, *KERBS))]
    tree = STRtree([line for line, _ in edges])
    walls = Lines([q.boundary for q in outlines(buildings)])
    done = widened(segs, edges, tree, walls, "third", slid)
    again = {}
    done += widened(segs, edges, tree, walls, "whole", again)
    slid.update({**again, **{was: again.get(now, now) for was, now in slid.items()}})
    return done


def widened(segs, edges, tree, walls, sign, slid):
    """What fix() returns, for the paths cut by this sign."""
    pairs = cut(segs, edges, tree, sign)
    plans, done = {}, []
    for k, s in enumerate(segs):
        if not wanted(s):
            continue
        line, at, rows, found = looked_at(s, edges, tree)
        if any(line.distance(p) < REACH and 0 < line.project(p) < line.length for p in NOT):
            continue
        kinds, to = [kind(f, s.get("w", 0)) for f in found], side(s)
        known = [q for q in kinds if q is not None]
        what = max(("third", "bikes", "whole", "drawn"), key=kinds.count) if sign == "whole" else max(("third", "bikes"), key=kinds.count)
        if what == "drawn" or len(known) < 4 or kinds.count(what) < MOST * len(known) or kinds.count(what) < MOST / 2 * len(kinds):
            continue
        found = [f if q == what else None for f, q in zip(found, kinds)]
        have = [f for f in found if f]
        if what == "whole":
            wide = statistics.median(c - a for a, _, c in have)
            if wide * 10 > MOST_WIDE:
                continue
            walk = None  # as wide as dividedPath in src/core/road-width.js has it
            middle = [f and (f[0] + f[2]) / 2 for f in found]
        else:
            ride = statistics.median(b - a for a, b, _ in have)
        if what == "third":
            walk = statistics.median(c - b for _, b, c in have)
        elif what == "bikes":
            free = [walls.beside((p.x, p.y, *left), to, 9) for p, left in rows]
            beside = sorted(min(WALK, d - path_room.WALL - f[1]) if d else WALK for d, f in zip(free, found) if f)
            walk = beside[len(beside) // 5]  # as in ride_side.py
            if walk < LEAST_WALK:
                continue
        near = [[(walls.beside((p.x, p.y, *left), way, REACH) or REACH) - path_room.WALL for way in (1, -1)] for p, left in rows]
        near = [[min(n[way] for n in near[max(0, i - 1):i + 2]) for way in (0, 1)] for i in range(len(near))]  # m free to the left and to the right
        if what != "whole":
            wide, middle = ride + walk, [f and f[1] + (walk - ride) / 2 for f in found]
        want = [m if m is None else to * m for m in middle]
        want = bridged([median(want[max(0, i - STEADY // 2):i + STEADY // 2 + 1]) for i in range(len(want))])
        limits = [(wide / 2 - r, l - wide / 2) for l, r in near]  # away from a wall that it would touch
        plans[k] = line, at, rows, path_room.steps(want, limits)
        done.append((s, s["w"], round(wide * 10), walk and round(walk * 10), what))
        s["w"] = done[-1][2]
        if walk:
            s["wk"] = done[-1][3]
    index, changed = {id(s): k for k, s in enumerate(segs)}, {id(d[0]) for d in done}
    for a, b, _ in pairs:  # the part that stays as it is bends gently to the end of the other
        for s, other in ((a, b), (b, a)):
            k = index[id(s)]
            if k not in plans and id(other) in changed:
                line = path_room.line_of(segs[k])
                at, rows = path_room.along_it(line)
                plans[k] = line, at, rows, [0.0] * len(at)
    path_room.move(segs, plans, slid)
    join(segs, pairs, changed)
    return done


def main(raw, folder, only_list=False):
    roads, furniture, houses = (json.loads((folder / f"{name}.json").read_text(encoding="utf-8")) for name in ("roads", "furniture", "buildings"))
    segs, slid = roads["segments"], {}
    before = len(segs)
    done = fix(segs, json.loads((raw / "kerbs.json").read_text(encoding="utf-8")), houses["buildings"], slid)
    long = lambda s: line_of(s["p"], 0.1).length
    for s, was, now, walk, what in sorted(done, key=lambda d: -long(d[0])):
        p = line_of(s["p"], 0.1).interpolate(0.5, normalized=True)
        print(f"({p.x:.0f}, {-p.y:.0f}): {long(s):.0f} m, {was / 10} m wide, now {now / 10}{walk and f", {walk / 10} of it to walk on" or ""}; {what}")
    print(f"{len(done)} paths, {sum(long(d[0]) for d in done) / 1000:.1f} km; {len(segs) - before} cuts; {len(slid)} places where they cross a street")
    if only_list:
        return
    take_along(furniture["points"], slid)
    pack.write_layer(folder / "roads.json", roads)
    pack.write_layer(folder / "furniture.json", furniture)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--list"]
    main(*map(pathlib.Path, args), only_list="--list" in sys.argv)
