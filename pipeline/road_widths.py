"""Give highways and ramps a width that fits what is beside them (T24).

Usage: python3 -I pipeline/road_widths.py public/data/roads.json           set the widths in place
       python3 -I pipeline/road_widths.py public/data/roads.json --lanes data-raw/osm_ways.json    first the lanes of the ramps, from extract_layout.py
       python3 -I pipeline/road_widths.py public/data/roads.json --check   exit 1 if they are out of date

Overture has no widths or lane counts. src/core/road-width.js knows a usual width per class; this adds "w" (dm) to
motorways, trunk roads and all ramps. A carriageway is two lanes of 3.5 m with 1 m of asphalt outside the edge line on
either side, a ramp one lane, or as many as "ln" says. Where the opposite carriageway is close, both get narrower so that a median is left.
The E6 has three lanes, narrower ones where it is 11 m wide, in the places listed in E6 below, wherever there is room for them between its carriageways for LASTS or more.
build_city.py calls fix(), again after ramp_lanes(), and beside_ramps() once the streets have their measured widths.
"""
import collections, json, math, pathlib, sys

from shapely import STRtree
from shapely.geometry import LineString

STUB = 150                            # dm: a street shorter than this takes the width of the one it goes on from
STREETS = ("tertiary", "unclassified")
ISLAND, LANE = 10, 30                 # dm: the island between two one-way streets that lead to ramps, and the least they keep for a lane (a single one half as much again)
WANT = {"motorway": 9.0, "trunk": 8.5}
LEAST = {"motorway": 7.0, "trunk": 6.5}
RAMP = {"motorway": 5.0, "trunk": 5.0, "primary": 4.5, "secondary": 4.5, "tertiary": 4.5}
RAMP_LANES = {"motorway": (1.0, 3.5), "trunk": (1.0, 3.5)}, (0.3, 3.4)  # m beside the lanes, and for each, where a ramp has several: by the city's survey two take 8.4 m, off highways 7.2 m
LASTS = 300             # m; a third lane that ends sooner is no lane
MEDIAN = 1.6            # m between the asphalt of both directions
# Where the E6 has three lanes: x0, z0, x1, z1 in m, z to the south, and how wide a carriageway is there. Through Mölndal it is narrower:
# 11 m between the guard rails on the city's photo of 2021. In between, south of Kallebäck, it has two.
E6 = [((1500, -1700, 2150, 2100), 12.5), ((2380, 2880, 2800, 4150), 11.0)]
STEP, REACH, CELL = 10.0, 30.0, 30.0
ON_WAY = 1.5           # m: a ramp of ours and a way of OpenStreetMap so near to each other are the same


def fix(segs):
    """Sets "w" on every segment that needs one. Returns the number of changes."""
    big = [s for s in segs if s["t"] == "road" and s["c"] in WANT and s.get("sc") != "link" and not s.get("tu")]
    lines = [[(s["p"][i] / 10, -s["p"][i + 1] / 10) for i in range(0, len(s["p"]), 2)] for s in big]
    grid = collections.defaultdict(set)
    for k, line in enumerate(lines):
        for i, (a, b) in enumerate(zip(line, line[1:])):
            n = int(math.dist(a, b) / 10) + 1
            for j in range(n + 1):
                grid[int((a[0] + (b[0] - a[0]) * j / n) // CELL), int((a[1] + (b[1] - a[1]) * j / n) // CELL)].add((k, i))

    def opposite(k, x, z, ux, uz):
        """Distance to the carriageway in the other direction on the same level."""
        best = None
        cx, cz = int(x // CELL), int(z // CELL)
        for o, i in {e for u in (-1, 0, 1) for v in (-1, 0, 1) for e in grid.get((cx + u, cz + v), ())}:
            if o == k or big[o].get("lv", 0) != big[k].get("lv", 0):
                continue
            a, b = lines[o][i], lines[o][i + 1]
            dx, dz = b[0] - a[0], b[1] - a[1]
            l = math.hypot(dx, dz)
            if not l or (dx * ux + dz * uz) / l > -0.95:
                continue
            t = ((x - a[0]) * dx + (z - a[1]) * dz) / (l * l)
            d = math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)
            if -0.02 <= t <= 1.02 and 4 < d < REACH and (best is None or d < best[0]):
                best = (d, o)
        return best

    gaps = []
    for k, line in enumerate(lines):
        found = []
        for a, b in zip(line, line[1:]):
            l = math.dist(a, b)
            if not l:
                continue
            n = max(1, round(l / STEP))
            for j in range(n):
                t = (j + 0.5) / n
                q = opposite(k, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l)
                if q:
                    found.append(q[0])
        found.sort()
        gaps.append(found[len(found) // 10] if found else None)  # the narrowest place, but for a tenth

    def three(k):
        """The width that three lanes take here, or None where there are two."""
        x, z = lines[k][len(lines[k]) // 2]
        w = next((w for (x0, z0, x1, z1), w in E6 if x0 < x < x1 and z0 < z < z1), None)
        return w if w and big[k]["c"] == "motorway" and gaps[k] and gaps[k] >= w + MEDIAN else None

    wide = lasting([k for k in range(len(big)) if three(k)], lines)
    widths = {}
    for k, (s, gap) in enumerate(zip(big, gaps)):
        w = WANT[s["c"]]
        if k in wide:
            w = three(k)
        elif gap:
            w = max(LEAST[s["c"]], min(w, gap - MEDIAN))
        widths[id(s)] = round(w * 2) * 5
    changes = 0
    for s in segs:
        w = widths.get(id(s))
        if w is None and s["t"] == "road":
            w = ramp(s) if s.get("sc") == "link" and s["c"] in RAMP else round(WANT[s["c"]] * 10) if s["c"] in WANT else None
        if w is not None and s.get("w") != w:  # other streets have theirs from street_room.py and cycle_paths.py
            changes += 1
            s["w"] = w
    return changes


def ramp(s):
    """How wide a ramp is, dm."""
    highways, streets = RAMP_LANES
    beside, each = highways.get(s["c"], streets)
    return round((beside + each * s["ln"] if s.get("ln", 1) > 1 else RAMP[s["c"]]) * 10)


def ramp_lanes(segs, ways):
    """Sets "ln" on the ramps that have more than one lane in OpenStreetMap: street_widths.py does the other streets. Before fix(). Returns their number."""
    ways = [w for w in ways if w["t"]["highway"].endswith("_link")]
    shapes = [LineString(list(zip(w["g"][::2], w["g"][1::2]))) for w in ways]
    tree, count = STRtree(shapes), 0
    for s in segs:
        if s["t"] != "road" or s.get("sc") != "link" or s["c"] not in RAMP:
            continue
        s.pop("ln", None)
        line = LineString([(x / 10, y / 10) for x, y in zip(s["p"][::2], s["p"][1::2])])
        votes = collections.Counter()
        for f in (0.1, 0.3, 0.5, 0.7, 0.9):
            p = line.interpolate(f, normalized=True)
            i = tree.nearest(p)
            if shapes[i].distance(p) < ON_WAY:
                votes[ways[i]["t"].get("lanes", "")] += 1
        lanes, sure = votes.most_common(1)[0] if votes else ("", 0)
        if sure >= 3 and lanes in ("2", "3", "4"):
            s["ln"] = int(lanes)
            count += 1
    return count


def beside_ramps(segs):
    """Two one-way streets of one name that run against each other, 4 to 18 m apart, and lead to ramps (and the next piece of each) get narrower
    where they overlap, so that ISLAND is left between them: the survey of kerbs often took both as one. On the map, the street between the end of
    one ramp and the start of the next is no link. Returns the changes."""
    ends = lambda s: (tuple(s["p"][:2]), tuple(s["p"][-2:]))
    ramps = {e for s in segs if s["t"] == "road" and s.get("sc") == "link" and s["c"] in RAMP for e in ends(s)}
    ways = [s for s in segs if s["t"] == "road" and s["c"] in STREETS and s.get("sc") != "link" and s.get("ow") and s.get("w") and s.get("n") and not s.get("tu")]
    names = collections.defaultdict(list)
    for s in ways:
        names[s["n"]].append(s)
    changes = 0
    for same in names.values():
        touch = {e for s in same if any(e in ramps for e in ends(s)) for e in ends(s)}
        lines = [LineString(list(zip(s["p"][::2], s["p"][1::2]))) for s in same]
        for s, line in zip(same, lines):
            if not any(e in touch for e in ends(s)):
                continue
            others = [l for o, l in zip(same, lines) if o is not s and o.get("lv", 0) == s.get("lv", 0)]
            apart = []
            for d in range(25, int(line.length), 50):
                p, q = line.interpolate(d), line.interpolate(d + 10)
                for other in others:
                    away, on = other.distance(p), other.project(p)
                    if not 40 < away < 180:
                        continue
                    a, b = other.interpolate(max(on - 10, 0)), other.interpolate(on + 10)
                    if (b.x - a.x) * (q.x - p.x) + (b.y - a.y) * (q.y - p.y) < -0.9 * a.distance(b) * p.distance(q):
                        apart.append(away)
            if len(apart) < 2:
                continue
            room = max(round(sorted(apart)[len(apart) // 4] - ISLAND), round(LANE * max(s.get("ln", 1), 1.5)))
            if s["w"] > room:
                s["w"] = room
                changes += 1
                for o, l in zip(same, lines):  # a few metres that go on from it would make a square step in the kerb
                    if o["w"] > room and l.length < STUB and set(ends(o)) & set(ends(s)):
                        o["w"] = room
                        changes += 1
    return changes


def lasting(some, lines):
    """Those of the lines numbered in `some` that together, end to end, go on for LASTS or more."""
    at = collections.defaultdict(list)
    for k in some:
        for p in (lines[k][0], lines[k][-1]):
            at[p].append(k)
    out, seen = set(), set()
    for first in some:
        if first in seen:
            continue
        run, todo = {first}, [first]
        while todo:
            k = todo.pop()
            more = {o for p in (lines[k][0], lines[k][-1]) for o in at[p]} - run
            run |= more
            todo += more
        seen |= run
        if sum(math.dist(*q) for k in run for q in zip(lines[k], lines[k][1:])) >= LASTS:
            out |= run
    return out


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1])
    data = json.loads(path.read_text(encoding="utf-8"))
    if "--lanes" in sys.argv:
        ways = json.loads(pathlib.Path(sys.argv[sys.argv.index("--lanes") + 1]).read_text(encoding="utf-8"))
        print(ramp_lanes(data["segments"], ways), "ramps with more than one lane")
    changes = fix(data["segments"]) + beside_ramps(data["segments"])
    count = collections.Counter((s["c"], s.get("sc", ""), s["w"]) for s in data["segments"] if "w" in s)
    print(f"{changes} changes", *(f"{c} {sc} {w / 10} m: {n}" for (c, sc, w), n in sorted(count.items())), sep="\n")
    if "--check" in sys.argv:
        sys.exit(1 if changes else 0)
    sys.path.insert(0, str(pathlib.Path(__file__).parent))
    import pack
    pack.write_layer(path, data)
