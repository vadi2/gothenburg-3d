"""Stairs in gardens and yards, from the City of Gothenburg's survey (T55). src/yards/garden-steps.js sets them out.

To add a district: put its name in DISTRICTS, then python3 -I pipeline/garden_steps.py data-raw public/data "Its Name". It has its own part of the file.

Usage: python3 -I pipeline/garden_steps.py [RAW_DIR] [DATA_DIR] [DISTRICT ...]    (defaults: data-raw public/data and every district below; needs numpy, pyproj, pyshp, shapely)
Source: Baskarta SHP by Göteborgs Stad, CC0, no account needed: lines of the type "Trappa": the outline of a stair and lines across it, not one for every step. How many steps there are is a guess.
Left out: stairs that the map has as a path (src/features/stairs.js), those that end at a wall (the game's doors are not where the real ones are), and what is under a house or in a carriageway.

Writes garden-steps.json: {district: [[x, y, x, y, width, from, to, ...], ...]}, one stair a line, seven numbers for each flight of it: the middle of its lower and of its upper edge and how
wide it is, in decimetres, and how high both edges are over the lowest one of the stair, in centimetres.
"""
import json, pathlib, re, sys

import numpy as np
import shapely

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from cemetery_hedges import surveyed

DISTRICTS = [
    # T55
    "Överås",
    # T61, all of the district: the part of T60 too
    "Änggården",
    # T48
    "Eriksberg",
    "Jättesten",
    "Kyrkbyn",
    "Kärrdalen",
    "Svartedalen",
]
TOUCH = 0.15       # m between lines of one stair at most
NARROW, WIDE = 0.5, 12  # m
SHORT = 0.25       # m, of a flight
LOW = 0.3          # m that a stair climbs at least; what is lower is a doorstep
STEEP = 1.3        # rise by run; more is a wall
AT_DOOR = 0.6      # m from its upper edge to a wall
STRAIGHT = 0.85    # of the rectangle round it that one straight flight fills
HOLE = 0.3         # m of height between two flights of a stair at most; more means that one was not read
AS_WAS = {"Överås", "Änggården"}  # the next rule came after them
LONG, BESIDE = 9, 4  # m: a stair longer than this is the one that the map has as a path so far beside it at most
SAME = 0.25        # m that the edges of two flights may differ and still be one


def stairs(lines):
    """Lists of lines that belong together."""
    tree, root = shapely.STRtree(lines), list(range(len(lines)))
    def top(i):
        while root[i] != i:
            i = root[i]
        return i
    for i, j in tree.query(lines, "dwithin", TOUCH).T:
        root[top(i)] = top(j)
    groups = {}
    for i, g in enumerate(lines):
        groups.setdefault(top(i), []).append(g)
    return groups.values()


def flight(shape, points, inner=None):
    """[x, y, x, y, width, z, z] in metres: the shape as a rectangle that climbs one way. points: heights on it. inner: the stair is this one flight, so its ends have its lowest and highest,
    and these are the directions of the lines inside its outline, most of which lie across the climb."""
    corners = np.array(shapely.oriented_envelope(shape).exterior.coords)[:4]
    middle, near = corners.mean(0), points[shapely.distance(shape, shapely.points(points[:, :2])) < 0.15]
    if len(near) < 3:
        return None
    plane, *_ = np.linalg.lstsq(np.c_[near[:, :2] - middle, np.ones(len(near))], near[:, 2], rcond=None)
    axes = [(corners[1] - corners[0], corners[2] - corners[1]), (corners[2] - corners[1], corners[1] - corners[0])]
    along, across = max(axes, key=lambda a: abs(a[0] @ plane[:2]) / np.hypot(*a[0]))
    lying = [abs(v @ along) > abs(v @ across) * np.hypot(*along) / np.hypot(*across) for v in inner or []]
    if len(lying) > 2 and np.mean(lying) > 0.7:
        along, across = across, along
    if along @ plane[:2] < 0:
        along = -along
    half = along @ plane[:2] / 2
    low, high = (near[:, 2].min(), near[:, 2].max()) if inner is not None else (plane[2] - half, plane[2] + half)
    # a wedge of a winding stair is narrower than the rectangle round it
    width = np.hypot(*across) * min(1, shape.area / (np.hypot(*along) * np.hypot(*across)) + 0.1)
    return [*(middle - along / 2), *(middle + along / 2), width, low, high]


def flights(lines):
    """The flights of one stair, from the lowest up."""
    # Often every line across has the height of one end, whichever it crosses: only lines that climb, and the outline, tell the truth then.
    level = lambda g: len(g.coords) == 2 and abs(g.coords[0][2] - g.coords[-1][2]) < 0.02
    heights = [g.coords[0][2] for g in lines if level(g)]
    lazy = len(heights) > 2 and np.ptp(heights) < 0.02
    points = np.concatenate([np.array(g.coords) for g in lines if not (lazy and level(g))] or [np.empty((0, 3))])
    longer = [shapely.affinity.scale(shapely.force_2d(g), 1 + 0.2 / g.length, 1 + 0.2 / g.length) if len(g.coords) == 2 else shapely.force_2d(g) for g in lines]
    cells = [c for c in shapely.get_parts(shapely.polygonize(shapely.get_parts(shapely.node(shapely.union_all(longer))))) if c.area >= 0.1]
    if not cells or not len(points):
        return []
    whole = shapely.union_all(cells).buffer(0.02)
    if whole.area > STRAIGHT * shapely.oriented_envelope(whole).area:
        core = whole.buffer(-0.12)
        inner = [np.subtract(g.coords[1][:2], g.coords[0][:2]) for g in lines if len(g.coords) == 2 and g.intersection(core).length > 0.6 * g.length]
        return [f for f in [flight(whole, points, inner)] if f]
    return joined([f for f in (flight(c, points) for c in cells) if f])


def joined(cells):
    """Flights that go on from one another in the same line, as one."""
    cells = sorted(cells, key=lambda c: c[5])
    done = []
    for c in cells:
        for d in done:
            a, b = np.subtract(d[2:4], d[:2]), np.subtract(c[2:4], c[:2])
            if np.hypot(*np.subtract(d[2:4], c[:2])) < SAME and a @ b > 0.98 * np.hypot(*a) * np.hypot(*b) and abs(c[4] - d[4]) < SAME and abs(slope(c) - slope(d)) < 0.25:
                d[2:4], d[6] = c[2:4], c[6]
                break
        else:
            done.append(list(c))
    return done


slope = lambda c: (c[6] - c[5]) / max(0.01, np.hypot(c[2] - c[0], c[3] - c[1]))
rect = lambda c: shapely.LineString([c[:2], c[2:4]]).buffer(c[4] / 2, cap_style="flat")


def main(raw="data-raw", out="public/data", *names):
    out = pathlib.Path(out)
    if wrong := [n for n in names if n not in DISTRICTS]:
        raise SystemExit(f"Not in DISTRICTS: {', '.join(wrong)}")
    file = out / "garden-steps.json"
    data = json.loads(file.read_text()) if names else {}
    if lost := data.keys() - set(DISTRICTS):
        raise SystemExit(f"{file} has {', '.join(sorted(lost))}, which DISTRICTS does not")
    if missing := [n for n in DISTRICTS if names and n not in names and n not in data]:
        raise SystemExit(f"{file} has nothing for {', '.join(missing)}: take the file of main first, or name them too")
    outlines = dict(re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (ROOT.parent / "src/ui/map/districts.js").read_text()))
    outlines = {n: shapely.make_valid(shapely.Polygon(np.reshape([int(v) for v in v.split(",")], (-1, 2)) * [1, -1])) for n, v in outlines.items() if n in DISTRICTS}
    lines = list(surveyed(pathlib.Path(raw), "Trappa", True))
    read = lambda name: json.loads((out / f"{name}.json").read_text())
    houses = np.array([shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10)) for b in read("buildings")["buildings"] if not b.get("open") and not b.get("mh")])
    segments = [s for s in read("roads")["segments"] if s["t"] == "road" and not s.get("tu") and not s.get("br")]
    line = lambda s: shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10)
    mapped = [(line(s), s.get("w", 20) / 20) for s in segments if s["c"] == "steps"]
    paths, beside = (shapely.union_all([g.buffer(half + more) for g, half in mapped]) for more in (0.5, BESIDE))
    lanes = shapely.union_all([g.buffer(s.get("w", 50) / 20) for s in segments if s["c"] not in ("steps", "footway", "path", "cycleway", "pedestrian")
                               for g in [line(s)] if any(g.intersects(o) for o in outlines.values())])
    tree = shapely.STRtree(houses)
    for name in names or DISTRICTS:
        rows, left = [], {"low": 0, "hole": 0, "path": 0, "door": 0, "house": 0, "lane": 0}
        for group in stairs([g for g in lines if outlines[name].intersects(g)]):
            middle = shapely.union_all(group).centroid
            if any(o.covers(middle) for n, o in outlines.items() if n != name):  # the neighbour has it
                continue
            cells = [c for c in flights(group) if NARROW <= c[4] <= WIDE and np.hypot(c[2] - c[0], c[3] - c[1]) >= SHORT and slope(c) < STEEP]
            if not cells or max(c[6] for c in cells) - min(c[5] for c in cells) < LOW:
                left["low"] += 1
                continue
            steps = sorted(cells, key=lambda c: c[5])
            if any(b[5] - max(c[6] for c in steps[:i + 1]) > HOLE for i, b in enumerate(steps[1:])):
                left["hole"] += 1
                continue
            ground, upper = shapely.union_all([rect(c) for c in cells]), max(cells, key=lambda c: c[6])
            near = houses[tree.query(ground, "dwithin", AT_DOOR)]
            why = ("path" if ground.intersection(paths).area > 0.3 * ground.area or name not in AS_WAS and ground.length > 2 * LONG and ground.intersection(beside).area > 0.6 * ground.area else "lane" if ground.intersects(lanes)
                   else "house" if any(h.intersection(ground).area > 0.1 * ground.area for h in near)
                   else "door" if any(h.dwithin(shapely.Point(upper[2:4]), AT_DOOR) for h in near) else None)
            if why:
                left[why] += 1
                continue
            foot = min(c[5] for c in cells)
            rows.append([int(round(v)) for c in cells for v in (*(10 * np.array(c[:5])), 100 * (c[5] - foot), 100 * (c[6] - foot))])
        data[name] = sorted(rows)
        print(f"{name}: {len(rows)} stairs, {sum(len(r) for r in rows) // 7} flights; left out: {left}")
    text = ",\n".join(f'"{n}": [\n' + ",\n".join(json.dumps(r, separators=(",", ":")) for r in data[n]) + "\n]" for n in DISTRICTS)
    file.write_text("{\n" + text + "\n}\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
