"""Cycle paths that a line divides: the side for bikes between the two edges that the city has measured (T49).

Usage: python3 -I pipeline/ride_side.py data-raw public/data [--list]     moves them in place, once; then level_streets.py. --list: only say which
After path_edges.py. data-raw holds kerbs.json of extract_layout.py.

Where a path has one side for bikes and one to walk on, the city's edges of a "cycle path" (3072) often lie round the side for bikes alone, 2.4 m apart as a rule: between it and the kerb there
is half a metre of paving, and the pavement on its other side has edges of its own or none. cycle_paths.py found no two edges as far apart as the whole path should be, and guessed 4.6 m; path_edges.py
then laid that at the kerb, or with its middle on the side for bikes. Here the side for bikes comes to lie between those edges, and people walk beside it. build_city.py calls fix().
"""
import json, pathlib, statistics, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack, path_room
from cycle_paths import Lines, line_of
from path_edges import bridged, median, room, take_along, STEADY
from shapely import STRtree
from shapely.geometry import LineString
from street_room import outlines

EDGE = "3072"            # the code of the edge of a cycle path
GUESSED = 46             # "w" of a path that nobody has measured, as in cycle_paths.py
RIDE = 1.9, 3.3          # m between the edges of a side for bikes
WALK, LEAST_WALK = 2.0, 1.2  # m beside it: as the city builds it, and with less it is no side to walk on
FAR = 1.6                # m from the middle of the side for bikes, as the game has it, to the measured one
MOST = 0.5               # of the places along a path that must have such edges
STEADY_WIDTH = 0.4       # m by which half of them may differ from the usual width
REACH = 7                # m to either side in which edges are looked for
NEXT = 0.4               # m that the middle of the lane may move from one place to the next
LEAST = 0.2              # m: a path that is off by less than this everywhere, and as wide, stays
# By their ends, dm, as the city's aerial photo of 2025 shows them. The two edges are those of the whole path:
WHOLE = {
    (-29880, -34410, -29874, -34268): 1,   # by (-2957, 3440), grass on both sides: everybody shares it
    (-36525, -1144, -36089, -1561): 1,   # by (-3628, 133), the same
    (17846, 8053, 17854, 8871): None,   # by (1782, -835), a row of trees and the pavement behind it: for bikes only
}
NOT = {  # stay as they are
    (15043, -7506, 15021, -7554),   # by (1503, 753), a corner of 15 m: what lies beside the side for bikes is planting
    (-5940, -14908, -4608, -12423),   # Sprängkullsgatan, by (-540, 1400): no side for bikes to be seen in the photo, only slabs from wall to kerb
}
# One edge, and it is the line between the two sides: (m to ride, m to walk on), as wide as the photo shows them. "wk" in roads.json is the side to walk on, in dm, where it is not as usual.
DIVIDER = {
    (-8321, -16180, -8846, -12320): (1.9, 2.4),   # Linnégatan, by (-859, 1415): 1.2 m of setts with trees and lamps by the kerb, grey asphalt up to 3.1 m, and reddish asphalt up to the gardens
}


def side(s):
    """1: people walk on the left of the line, -1: on its right."""
    return 1 if s["f"] == 2 else -1


def lane(edges, tree, place, middle, both=False):
    """(from, to) of the measured side for bikes, in m to the left of the line at this place, or None. middle: where the game has its middle. both: only between two edges of cycle paths, not a kerb."""
    p, (nx, ny) = place
    ray = LineString([(p.x - nx * REACH, p.y - ny * REACH), (p.x + nx * REACH, p.y + ny * REACH)])
    met = sorted((ray.project(q) - REACH, edges[i][1]) for i in tree.query(ray, predicate="intersects") for q in parts(edges[i][0].intersection(ray)))
    pairs = [(a, b) for (a, own), (b, too) in zip(met, met[1:]) if (own and too if both else own or too) and RIDE[0] <= b - a <= RIDE[1] and abs((a + b) / 2 - middle) <= FAR]
    return min(pairs, key=lambda q: abs((q[0] + q[1]) / 2 - middle), default=None)


def beside_line(edges, tree, place, line, ride, to):
    """As lane(), where the measured edge is the line itself, `line` m to the left of the middle in the game: people walk on the side `to` of it."""
    p, (nx, ny) = place
    ray = LineString([(p.x + nx * (line - FAR), p.y + ny * (line - FAR)), (p.x + nx * (line + FAR), p.y + ny * (line + FAR))])
    met = [line - FAR + ray.project(q) for i in tree.query(ray, predicate="intersects") if edges[i][1] for q in parts(edges[i][0].intersection(ray))]
    at = min(met, key=lambda d: abs(d - line), default=None)
    return None if at is None else (at - ride, at) if to > 0 else (at, at + ride)


def carry_on(found, kerbed):
    """Where one of the two edges ends and the kerb takes its place, the lane goes on beside the last one found. kerbed(i, middle): as lane(), with a kerb."""
    for order in range(len(found)), range(len(found) - 1, -1, -1):
        last = None
        for i in order:
            if last and not found[i]:
                next_ = kerbed(i, sum(last) / 2)
                if next_ and abs(sum(next_) - sum(last)) / 2 <= NEXT:
                    found[i] = next_
            last = found[i] or last


def parts(shape):
    return [q.centroid for q in getattr(shape, "geoms", [shape])]


def fix(segs, kerbs, buildings, slid=None):
    """Returns {segment: (width before and now in dm, m that its middle moves to the left at every place)}. slid: as in path_edges.fix()."""
    edges = [(line_of(g), str(code).startswith(EDGE)) for code, _, g in kerbs]  # one side can be the kerb itself
    tree = STRtree([line for line, _ in edges])
    walls = Lines([q.boundary for q in outlines(buildings)])
    plans, done = {}, {}
    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] != "cycleway" or s.get("f", 0) < 2 or s.get("w") != GUESSED or not path_room.ground(s) or tuple(s["p"][:2] + s["p"][-2:]) in path_room.WIDTHS:
            continue
        line = path_room.line_of(s)
        ends = tuple(s["p"][:2] + s["p"][-2:])
        if line.length < 2 * path_room.STEP or ends in NOT:
            continue
        at, rows = path_room.along_it(line)
        to, w = side(s), GUESSED / 10
        walk = min(WALK, w * 0.43)
        divided = DIVIDER.get(ends)
        for both in () if divided else (True, False):  # where a path has two edges of its own, what lies between it and the kerb is something else
            found = [lane(edges, tree, row, -to * walk / 2, both) for row in rows]
            known = [b - a for a, b in filter(None, found)]
            if len(known) >= MOST * len(rows):
                break
        else:
            if not divided:
                continue
            both, found = False, [beside_line(edges, tree, row, to * (w / 2 - walk), divided[0], to) for row in rows]
            known = [b - a for a, b in filter(None, found)]
        if both:
            carry_on(found, lambda i, middle: lane(edges, tree, rows[i], middle))
            known = [b - a for a, b in filter(None, found)]
        ride = statistics.median(known)
        if statistics.median(abs(v - ride) for v in known) > STEADY_WIDTH:
            continue
        if ends in WHOLE:
            walk = 0
        elif divided:
            walk = divided[1]
            s["wk"] = round(walk * 10)
        else:  # as wide as there is room for beside the measured lane
            free = [walls.beside((p.x, p.y, *left), to, 9) for p, left in rows]
            beside = sorted(min(WALK, d - path_room.WALL - to * (f[1] if to > 0 else f[0])) if d else WALK for d, f in zip(free, found) if f)
            walk = beside[len(beside) // 5]  # a corner of a house here and there does not count
            if walk < LEAST_WALK:
                continue
        wide = ride + walk
        want = [None if f is None else sum(f) / 2 + to * walk / 2 for f in found]
        want = bridged([median(want[max(0, i - STEADY // 2):i + STEADY // 2 + 1]) for i in range(len(want))])
        if max(map(abs, want)) < LEAST and abs(wide - w) < LEAST:
            continue
        near = [room(walls, (p.x, p.y, *left), wide / 2) for p, left in rows]
        limits = [(max(low for low, _ in near[max(0, i - 1):i + 2]), min(high for _, high in near[max(0, i - 1):i + 2])) for i in range(len(near))]
        plans[k] = line, at, rows, path_room.steps(want, limits)
        s["w"] = round(wide * 10)
        if ends in WHOLE:
            s.pop("f")
            if WHOLE[ends]:
                s["f"] = WHOLE[ends]
        done[k] = GUESSED, s["w"], list(plans[k][3])
    path_room.move(segs, plans, {} if slid is None else slid)
    return done


def main(raw, folder, only_list=False):
    roads, furniture, houses = (json.loads((folder / f"{name}.json").read_text(encoding="utf-8")) for name in ("roads", "furniture", "buildings"))
    segs, slid = roads["segments"], {}
    done = fix(segs, json.loads((raw / "kerbs.json").read_text(encoding="utf-8")), houses["buildings"], slid)
    for k, (was, now, off) in sorted(done.items(), key=lambda i: -max(map(abs, i[1][2]))):
        x, y = line_of(segs[k]["p"], 0.1).interpolate(0.5, normalized=True).coords[0]
        print(f"{k} ({x:.0f}, {-y:.0f}): {was / 10} m wide, now {now / 10}; the middle moves up to {max(off, key=abs):+.1f} m to the left, {statistics.median(off):+.1f} as a rule")
    print(f"{len(done)} paths, {sum(line_of(segs[k]['p'], 0.1).length for k in done) / 1000:.1f} km; {len(slid)} places where they cross a street")
    if only_list:
        return
    take_along(furniture["points"], slid)
    pack.write_layer(folder / "roads.json", roads)
    pack.write_layer(folder / "furniture.json", furniture)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--list"]
    main(*map(pathlib.Path, args), only_list="--list" in sys.argv)
