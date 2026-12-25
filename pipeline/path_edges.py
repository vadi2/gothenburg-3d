"""Cycle paths between the edges that the city has measured (T49).

Usage: python3 -I pipeline/path_edges.py data-raw public/data/roads.json     moves them in place
Then path_room.py, for the houses beside them. data-raw holds kerbs.json of extract_layout.py.

OpenStreetMap's line of a path is up to 2.5 m beside its middle. On a street that puts half of the path on the carriageway. Göteborgs Stad has the edges
of its paths and carriageways, from aerial photos, to 0.3 m. Where there is an edge on both sides, about as far apart as the path is wide, the line goes to the middle between them; where only the kerb of
the street is known, the path goes behind it. Everywhere else, and at points that a path shares with a street, it stays. build_city.py calls fix().
"""
import json, pathlib, statistics, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack, path_room
from cycle_paths import CARS, Lines, line_of

EDGE = "3066"    # the code of the edge of a carriageway
ALIKE = 0.8      # m: the edges are as far apart as the path is wide, give or take this
LEAST = 0.25     # m: a path that is off by less than this everywhere stays
SAME = 0.3       # m: two lines this close are one kerb, drawn for the street and for the path
WIDE = 9.0       # m from the middle of a path to that of the street beside it
STEADY = 5       # places in a row, of which the middle value counts: an edge is broken by driveways and stairs


def fix(segs, kerbs):
    """Returns how many paths it moved."""
    edges = Lines([line_of(g) for code, _, g in kerbs if not str(code).startswith(EDGE)])
    lanes = Lines([line_of(g) for code, _, g in kerbs if str(code).startswith(EDGE)])
    stones = Lines([line_of(g) for code, stone, g in kerbs if str(code).startswith(EDGE) and stone])
    streets = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "road" and s["c"] in CARS and path_room.ground(s)])
    plans = {}
    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] != "cycleway" and not (s["c"] == "path" and "w" in s) or not path_room.ground(s) or tuple(s["p"][:2] + s["p"][-2:]) in path_room.WIDTHS:
            continue
        line, half = path_room.line_of(s), s.get("w", 26) / 20
        if line.length < 2 * path_room.STEP:
            continue
        at, rows = path_room.along_it(line)
        want = [middle(edges, lanes, stones, streets, (p.x, p.y, *left), half) for p, left in rows]
        want = [statistics.median_low([o for o in want[max(0, i - STEADY // 2):i + STEADY // 2 + 1] if o is not None] or [0.0]) for i in range(len(want))]
        if max(map(abs, want)) >= LEAST:
            plans[k] = line, at, rows, path_room.steps(want, [None] * len(want))
    return path_room.move(segs, plans)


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
    d = stones.beside(mark, to, half)
    return to * (d - half) if d else None


def main(raw, path):
    data = json.loads(path.read_text(encoding="utf-8"))
    print("%d cycle paths moved to the middle between their edges" % fix(data["segments"], json.loads((raw / "kerbs.json").read_text(encoding="utf-8"))))
    pack.write_layer(path, data)


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]))
