"""Cycle paths between the edges that the city has measured (T49).

Usage: python3 -I pipeline/path_edges.py data-raw public/data     moves them in place, once: from the roads.json and furniture.json of before, a second run moves some 300 of them again, by up to 2 m
After street_middles.py; then path_room.py, for the houses beside them. data-raw holds kerbs.json of extract_layout.py.

OpenStreetMap's line of a path is up to 2.5 m beside its middle. On a street that puts half of the path on the carriageway. Göteborgs Stad has the edges
of its paths and carriageways, from aerial photos, to 0.3 m. Where there is an edge on both sides, about as far apart as the path is wide, the line goes to the middle between them; where only the kerb of
the street is known, the path goes behind it. Everywhere else it stays, and no house gets into its way (at points where paths meet, one may a little). A point that it shares with a street slides along that street. build_city.py calls fix().
"""
import json, pathlib, statistics, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack, path_room
from cycle_paths import CARS, Lines, line_of
from street_room import outlines

EDGE = "3066"    # the code of the edge of a carriageway
ALIKE = 0.8      # m: the edges are as far apart as the path is wide, give or take this
LEAST = 0.25     # m: a path that is off by less than this everywhere stays
SAME = 0.3       # m: two lines this close are one kerb, drawn for the street and for the path
WIDE = 9.0       # m from the middle of a path to that of the street beside it
GAP = 15         # places without an edge, a side street say, over which the path goes straight on
SLANT = 0.5      # m that a kerb may come nearer over 2 m of a path that it runs along
ON_STREETS = "crossing", "bike_crossing", "red_crossing", "plain_crossing", "traffic_signals"   # points of furniture.json
STEADY = 5       # places in a row, of which the middle value counts: an edge is broken by driveways and stairs


def fix(segs, kerbs, buildings, slid=None):
    """Returns how many paths it moved. slid gets the crossings that moved along their street with the path, old -> new: see take_along()."""
    edges = Lines([line_of(g) for code, _, g in kerbs if not str(code).startswith(EDGE)])
    lanes = Lines([line_of(g) for code, _, g in kerbs if str(code).startswith(EDGE)])
    stones = Lines([line_of(g) for code, stone, g in kerbs if str(code).startswith(EDGE) and stone])
    streets = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "road" and s["c"] in CARS and path_room.ground(s)])
    walls = Lines([q.boundary for q in outlines(buildings)])
    plans = {}
    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] != "cycleway" and not (s["c"] == "path" and "w" in s) or not path_room.ground(s) or tuple(s["p"][:2] + s["p"][-2:]) in path_room.WIDTHS:
            continue
        line, half = path_room.line_of(s), s.get("w", 26) / 20
        if line.length < 2 * path_room.STEP:
            continue
        at, rows = path_room.along_it(line)
        want = [middle(edges, lanes, stones, streets, (p.x, p.y, *left), half) for p, left in rows]
        want = bridged([median(want[max(0, i - STEADY // 2):i + STEADY // 2 + 1]) for i in range(len(want))])
        if max(map(abs, want)) >= LEAST:
            near = [room(walls, (p.x, p.y, *left), half) for p, left in rows]
            free = [(max(low for low, _ in near[max(0, i - 1):i + 2]), min(high for _, high in near[max(0, i - 1):i + 2])) for i in range(len(near))]  # also past a corner between two places
            plans[k] = line, at, rows, path_room.steps(want, free)
    return path_room.move(segs, plans, {} if slid is None else slid)


def room(walls, mark, half):
    """How far the path can move to its right (below 0) and to its left before it touches a house. No way towards one that it touches now."""
    l, r = (walls.beside(mark, side, half + path_room.FAR) or half + path_room.FAR for side in (1, -1))
    return min(0, half - r), max(0, l - half)


def median(near):
    """Of the known among them, if those are most."""
    known = [o for o in near if o is not None]
    return statistics.median_low(known) if 2 * len(known) > len(near) else None


def bridged(want):
    """Stretches that are too short to trust left out, and between the others straight on; far from any the path stays."""
    runs, i = [], 0
    while i < len(want):
        j = i
        while j < len(want) and want[j] is not None:
            j += 1
        if j - i >= STEADY - 1 or 0 < j - i == len(want):
            runs.append((i, j))
        i = j + 1
    out = [0.0] * len(want)
    for i, j in runs:
        out[i:j] = want[i:j]
    for (_, a), (b, _) in zip(runs, runs[1:]):
        if b - a <= GAP:
            for i in range(a, b):
                out[i] = out[a - 1] + (out[b] - out[a - 1]) * (i - a + 1) / (b - a + 1)
    return out


def middle(edges, lanes, stones, streets, mark, half):
    """How far to the left the middle of the path is, or None. Between two edges of carriageways alone there is a lane, not a path."""
    far = half + path_room.FAR
    own, cars = ([lines.beside(mark, side, far) for side in (1, -1)] for lines in (edges, lanes))
    l, r = (min((d for d in pair if d), default=None) for pair in zip(own, cars))
    if l and r and abs(l + r - 2 * half) <= ALIKE and any(d and d <= near + SAME for d, near in zip(own, (l, r))):
        return (l - r) / 2
    l, r = (streets.beside(mark, side, WIDE) or WIDE for side in (1, -1))
    if l == r:
        return None
    to = 1 if l < r else -1   # the side of the street
    x, y, nx, ny = mark
    a, d, b = (stones.beside((x + ny * m, y - nx * m, nx, ny), to, half + SLANT) for m in (-1, 0, 1))
    return to * (d - half) if d and d < half and a and b and abs(a - b) < SLANT else None   # one that rounds a corner here says nothing


def take_along(pts, slid):
    """Moves the crossings and signals of furniture.json with the points of the streets on which they lie."""
    for name in ON_STREETS:
        p = pts.get(name, [])
        for i in range(0, len(p), 2):
            p[i], p[i + 1] = slid.get((p[i], p[i + 1]), (p[i], p[i + 1]))


def main(raw, folder):
    roads, furniture, houses = (json.loads((folder / f"{name}.json").read_text(encoding="utf-8")) for name in ("roads", "furniture", "buildings"))
    slid = {}
    moved = fix(roads["segments"], json.loads((raw / "kerbs.json").read_text(encoding="utf-8")), houses["buildings"], slid)
    take_along(furniture["points"], slid)
    print(f"{moved} cycle paths moved to the middle between their edges, and {len(slid)} places where they cross a street")
    pack.write_layer(folder / "roads.json", roads)
    pack.write_layer(folder / "furniture.json", furniture)


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]))
