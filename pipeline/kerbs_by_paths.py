"""The kerb between a street and the cycle path beside it, where the city has measured it (T49).

Usage: python3 -I pipeline/kerbs_by_paths.py data-raw public/data    sets them in place; --list only says what it would do
Then level_streets.py, because the ground under a street follows it. Nothing else has to make room: no street gets wider to a side.
build_city.py calls fix() if data-raw has the file.
data-raw holds kerbs.json of extract_layout.py.

street_widths.py gives a street the width that it has along most of its length, the same to both sides of its middle. Where only one kerb is
known, where the edge has another code in the city's base map, or where there was no survey at all, the street then lay over the cycle path beside
it. Here the edge on the side of the path goes to where it was measured, or, where the city has not measured at all (Mölndal), to where the path begins.
The other edge stays, or comes nearer if it was measured there too. So the middle moves, and what is joined to it.
A path well inside the kerbs is a lane of the street, or drawn in the wrong place: there the kerb counts, and the path stays. Roundabouts are left alone.
"""
import json, math, pathlib, sys

from shapely import STRtree
from shapely.geometry import LineString, Point

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack
from cycle_paths import Lines, line_of, marks
from street_middles import ON_STREETS, move, points
from street_widths import KNOWN, LEAST, REACH, USUAL, beyond, rings

EDGES = {"3066", "3067", "3068", "0"}   # edge of a carriageway, of an island, of a yard, and those without a code
OVER = 0.3          # m of a path under the street: less is left alone
SHARE = 0.4         # of the places along a street that must have the path beside them
SURE = 0.6          # of them that must have an edge, before the side without a path comes nearer
INSIDE = 0.7        # m: a path that begins so far inside the kerb is not beside the street
NEAREST = 1.2       # m from the middle: a line closer than this lies in the street
ALONG = 0.3         # how much a path may turn away from the street and still go along it
NEAR_SIDE = 2.2     # m: the side without a path comes no nearer to the middle than this
SURVEYED = 25       # m: with a measured line so near a place, the city has been there
SHORT = 12          # m
BENT = 60           # degrees that a street turns in all, if it is a part of a ring
SAME = 0.2          # m: less is left alone


def above(s):
    return s.get("tu") or s.get("br") or s.get("lv")


def median(v):
    return sorted(v)[len(v) // 2]


def ring(s, line):
    """Is it a piece of a roundabout? Short, one-way and bent."""
    p = points(s)
    turns = [math.atan2(b[1] - a[1], b[0] - a[0]) for a, b in zip(p, p[1:])]
    return s.get("ow") and line.length < 60 and sum(abs(math.remainder(b - a, 2 * math.pi)) for a, b in zip(turns, turns[1:])) > math.radians(BENT)


def path_edges(segs):
    """A function: how far away the near edge of the cycle path is on that side of a mark, or None."""
    paths = [s for s in segs if s["t"] == "road" and not above(s) and (s["c"] == "cycleway" or s["c"] == "path" and s.get("w"))]
    lines = [line_of(s["p"], 0.1) for s in paths]
    tree = STRtree(lines)

    def beside(mark, side):
        x, y, nx, ny = mark
        ray, found = LineString([(x + nx * side * d, y + ny * side * d) for d in (NEAREST, REACH)]), []
        for i in tree.query(ray, predicate="intersects"):
            line, at = lines[i], lines[i].intersection(ray).centroid
            d = line.project(at)
            a, b = line.interpolate(max(0, d - 0.5)), line.interpolate(min(line.length, d + 0.5))
            if abs((b.x - a.x) * nx + (b.y - a.y) * ny) < ALONG * a.distance(b):
                found.append(at.distance(Point(x, y)) - paths[i].get("w", 24) / 20)
        return min(found, default=None)
    return beside


def edges_of(segs, kerbs):
    """{index of a street: how far its edges are from its middle, to the left and to the right, m}, for those that lie over a path beside them."""
    kerbs = Lines([line_of(g) for code, _, g in kerbs if str(code) in EDGES])
    streets = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "road" and s["c"] in USUAL and not s.get("tu")])
    path, out = path_edges(segs), {}

    def kerb(mark, side):
        d, o = kerbs.beside(mark, side, REACH), beyond(streets, mark, side)
        return d if d and d > NEAREST and (o is None or o > d) else None

    def surveyed(at):
        return sum(len(kerbs.tree.query(Point(m[:2]), predicate="dwithin", distance=SURVEYED)) > 0 for m in at) >= SHARE * len(at)

    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] not in USUAL or above(s) or s.get("n") in KNOWN:
            continue
        line = line_of(s["p"], 0.1)
        if line.length < SHORT or ring(s, line):
            continue
        half, at, new, over = s.get("w", USUAL[s["c"]] * 10) / 20, marks(line), [], False
        for side in (1, -1):
            beside = [d for m in at if (d := path(m, side)) is not None]
            kerbed = [d for m in at if (d := kerb(m, side)) is not None]
            begins = median(beside) if len(beside) >= SHARE * len(at) else None
            there = median(kerbed) if len(kerbed) >= SHARE * len(at) else None
            if begins is not None and half - begins > OVER:
                if there is None and surveyed(at):
                    break
                edge = begins if there is None else there if there - begins > INSIDE else min(begins, there)
                over |= half - edge > OVER
                new.append(min(half, edge))
            else:
                new.append(min(half, max(there, NEAR_SIDE)) if there is not None and len(kerbed) >= SURE * len(at) else half)
        else:
            least = LEAST * (s.get("ln") or 1 if s.get("ow") else 2)
            if over and sum(new) >= least and 2 * half - sum(new) >= SAME:
                out[k] = new
    return out


def fix(segs, kerbs, solid=()):
    """Moves the edges. Returns {index of a street: its new edges, as edges_of()}, and the function of street_middles.move()."""
    new = edges_of(segs, kerbs)
    mine = {p for k in new for p in points(segs[k])}
    stay = {p for s in segs if s["t"] == "road" and not (s["c"] in USUAL and "w" not in s) for p in points(s)} - mine
    for k in new:
        segs[k].pop("w", None)  # or move() would leave it where it is
    _, take_along = move(segs, {k: (left - right) / 2 for k, (left, right) in new.items()}, {}, solid, stay)
    for k, edges in new.items():
        segs[k]["w"] = round(sum(edges) * 10)
    return new, take_along


def main(raw, folder, only_list=False):
    def load(name):
        return json.loads((folder / f"{name}.json").read_text(encoding="utf-8"))
    roads, furniture = load("roads"), load("furniture")
    segs, kerbs = roads["segments"], json.loads((raw / "kerbs.json").read_text(encoding="utf-8"))
    was = [s.get("w", USUAL.get(s["c"], 0) * 10) for s in segs]
    new, take_along = fix(segs, kerbs, rings(load("buildings")["buildings"], load("water")["water"]))
    for k, (left, right) in sorted(new.items(), key=lambda i: i[1][0] + i[1][1] - was[i[0]] / 10):
        x, y = line_of(segs[k]["p"], 0.1).interpolate(0.5, normalized=True).coords[0]
        print(f"{k} {segs[k].get('n')} ({x:.0f}, {-y:.0f}): {was[k] / 10} m wide, now {left + right:.1f}; the middle {(left - right) / 2:+.1f} m to the left")
    print(f"{len(new)} pieces, {sum(line_of(segs[k]['p'], 0.1).length for k in new) / 1000:.1f} km")
    if only_list:
        return
    for name in ON_STREETS:
        take_along(furniture["points"].get(name, []))
    for name, data in (("roads", roads), ("furniture", furniture)):
        pack.write_layer(folder / f"{name}.json", data)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--list"]
    main(*map(pathlib.Path, args), only_list="--list" in sys.argv)
