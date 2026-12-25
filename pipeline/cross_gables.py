"""Villas with a part of the front that stands out and goes on up past the eaves, under a gable of its own: where, how wide, how far up. From the city's survey.

In the city's base map each corner of a roof has its height, and at such a gable the corners lie 1 to 3 m above those of the house. The outline is cut along the lines of its own
walls, each piece gets the height of the nearest level edge, and what is higher and stands out from the rest in a plain rectangle is a gable. `LEFT_OUT` was looked at on the
city's aerial photo of 2025 and is something else. Drawn by src/buildings/cross-gables.js.
Usage: python3 -I pipeline/cross_gables.py data-raw public/data   (downloads as measure_heights.py does)
"""
import json, pathlib, re, sys

import numpy as np
import shapely
from shapely.ops import polygonize, unary_union

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import measure_heights

AREAS = {"grimmered": ("Grimmered", 3020, 3650)}  # as in house_floors.py. Each area gets a file cross-gables-<name>.js
LEFT_OUT = [  # x, z of the house: a glazed veranda, a porch of eight sides, a flat extension, a school, a bay below a tree, crosses of two equal roofs, roofs in steps that have an entry of their own
    (-3961, 3352), (-3947, 3130), (-3578, 3076), (-3551, 3084), (-3679, 3375), (-3633, 3209), (-3959, 3291), (-3886, 3212), (-4038, 3262), (-3840, 3292), (-3670, 3185), (-3559, 3173),
]
UP, WIDE, DEEP = (0.8, 3.3), (1.8, 7.5), (0.4, 4.5)  # m, from and to
LEAST, JOIN, OFF = 5, 0.12, 3  # m2 on either side of the jump; m between two pieces that count as one; m from the survey's wall to the game's


def pieces(plan, corners):
    """The plan cut along the lines of all its walls."""
    lines = [plan.exterior]
    for a, b in zip(corners[:-1, :2], corners[1:, :2]):
        way = b - a
        length = np.hypot(*way)
        if length > 0.4:
            way = way / length * 40
            lines.append(shapely.LineString([a - way, b + way]).intersection(plan.buffer(0.01)))
    return [p for p in polygonize(unary_union(lines)) if p.area > 0.05 and plan.contains(p.representative_point())]


def level(points, corners):
    """The height of the nearest level edge at each point: the gables' slanting edges do not count."""
    a, d = corners[:-1], np.diff(corners, axis=0)
    length = np.hypot(d[:, 0], d[:, 1])
    flat = (length > 0.3) & (np.abs(d[:, 2]) < 0.12 * np.maximum(length, 1))
    if not flat.any():
        return None
    a, d, length = a[flat], d[flat], length[flat]
    way = points[:, None] - a[None, :, :2]
    t = np.clip((way * d[None, :, :2]).sum(2) / length ** 2, 0, 1)
    k = np.hypot(way[..., 0] - t * d[:, 0], way[..., 1] - t * d[:, 1]).argmin(1)
    i = np.arange(len(points))
    return a[k, 2] + t[i, k] * d[k, 2]


def two_levels(plan, corners):
    """(what is low, what is high, m between them), or None."""
    parts = pieces(plan, corners)
    if not 2 <= len(parts) <= 60:
        return None
    heights = []
    for p in parts:
        points = measure_heights.inner_points(p, p.area)
        found = level(points if len(points) else np.array([p.representative_point().coords[0]]), corners)
        if found is None:
            return None
        heights.append(np.median(found))
    heights, areas = np.array(heights), np.array([p.area for p in parts])
    order = heights.argsort()
    jump, mark = 0, None
    for i, gap in enumerate(np.diff(heights[order])):
        if gap > jump and areas[order[: i + 1]].sum() > LEAST and areas[order[i + 1:]].sum() > LEAST:
            jump, mark = gap, heights[order[i]] + gap / 2
    if mark is None:
        return None
    high = heights > mark
    sides = [unary_union([p for p, h in zip(parts, high) if h == on]).buffer(0.02, join_style=2).buffer(-0.02, join_style=2) for on in (False, True)]
    return *sides, float(np.average(heights[high], weights=areas[high]) - np.average(heights[~high], weights=areas[~high]))


def gables(low, high):
    """[x, y of the middle of the front, where it looks, width, depth] of the parts of `high` that stand out from the house."""
    box = low.minimum_rotated_rectangle
    body = box if box.area < 1.35 * low.area or low.geom_type != "Polygon" else low  # a gable from front to back leaves two halves of the house
    out = []
    for part in shapely.get_parts(high.difference(body.buffer(JOIN, join_style=2))):
        frame = part.minimum_rotated_rectangle
        if part.area < 1 or part.area < 0.85 * frame.area:
            continue
        ring = np.array(frame.exterior.coords)
        middles = (ring[:-1] + ring[1:]) / 2
        back = int(np.argmin([shapely.Point(m).distance(body) for m in middles]))
        front, inner = middles[(back + 2) % 4], middles[back]
        deep = np.hypot(*(front - inner))
        wide = np.hypot(*(ring[back + 1] - ring[back]))
        if WIDE[0] < wide < WIDE[1] and DEEP[0] < deep + JOIN < DEEP[1]:
            out.append((*front, np.degrees(np.arctan2(*(front - inner))) % 360, wide, deep + JOIN))
    return out


def on_wall(plan, x, y, way, wide, deep):
    """The same gable on the wall of the game's own plan that stands under it: that differs from the survey by up to 3 m.
    Where the plan has no such part it rises from the long wall that faces that way, 0 m deep. None without such a wall."""
    ring = np.array(shapely.geometry.polygon.orient(plan, 1).exterior.coords)[:-1]
    edges = np.roll(ring, -1, 0) - ring
    length = np.hypot(edges[:, 0], edges[:, 1])
    out = np.array([np.sin(np.radians(way)), np.cos(np.radians(way))])
    best = flush = None
    for i, (a, e, long) in enumerate(zip(ring, edges, length)):
        looks = np.array([e[1], -e[0]]) / long
        if looks @ out < 0.97:
            continue
        front, along = a + e / 2, e / long
        off, aside = ((x, y) - front) @ looks, ((x, y) - front) @ along
        if abs(off) > OFF:
            continue
        if long > wide + 0.6 and abs(aside) < long / 2 and (flush is None or abs(off) < flush[0]):
            room = (long - wide) / 2
            flush = abs(off), (*(front + along * np.clip(aside, -room, room)), np.degrees(np.arctan2(*looks)) % 360, wide, 0)
        if abs(aside) > max(1.4, wide / 3) or not 0.65 * wide < long < 1.5 * wide:
            continue
        before, after = edges[i - 1], edges[(i + 1) % len(ring)]
        back = min(before @ looks, -after @ looks)  # the shorter of its two sides
        if back > DEEP[0] and (best is None or abs(off) < best[0]):
            best = abs(off), (*front, np.degrees(np.arctan2(*looks)) % 360, long, back)
    return (best or flush or (0, None))[1]


def main(raw, data):
    every = json.loads((pathlib.Path(data) / "buildings.json").read_text())["buildings"]
    outlines = dict(re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", pathlib.Path("src/ui/map/districts.js").read_text()))
    shapes, corners = measure_heights.roofs(pathlib.Path(raw))
    for name, (district, north, south) in AREAS.items():
        v = [int(n) for n in outlines[district].split(",")]
        land = shapely.Polygon([(x, -z) for x, z in zip(v[::2], v[1::2])]) & shapely.box(min(v), -south, max(v), -north)
        houses = [b for b in every if land.contains(shapely.Point(*(m / 10 for m in measure_heights.middle(b))))]
        tree = shapely.STRtree([measure_heights.outline(b).representative_point() for b in houses])
        rows = []
        for plan, c in zip(shapes, corners):
            on = [houses[i] for i in tree.query(plan, "contains")]
            if plan.geom_type != "Polygon" or plan.area < measure_heights.HUT or len(on) != 1:
                continue
            x, z = (round(m / 10) for m in (measure_heights.middle(on[0])[0], -measure_heights.middle(on[0])[1]))
            found = two_levels(plan, c)
            if not found or not UP[0] <= found[2] <= UP[1] or any(abs(x - a) < 2 and abs(z - b) < 2 for a, b in LEFT_OUT):
                continue
            seen = gables(*found[:2])
            on = [g for g in (on_wall(measure_heights.outline(on[0]), *g) for g in seen) if g]
            if len(on) < len(seen):
                print(f"{x}, {z}: {len(seen) - len(on)} of {len(seen)} has no wall of its own in the game")
            sides = [[round(float(a), 1), round(-float(b), 1), round(float(way)), round(float(w), 1), round(float(d), 1)] for a, b, way, w, d in on]
            if sides:
                rows.append([x, z, round(found[2], 1), sides])
        pathlib.Path(f"src/buildings/districts/cross-gables-{name}.js").write_text(
            "// Written by pipeline/cross_gables.py: [x, z of the middle of the house, how far the gable's own eaves stand above those of the house, and for each such gable\n"
            "// x, z of the middle of its front, where it looks in degrees east of north, its width and how far it stands out in the game's plan], m.\nexport default [\n"
            + "".join(f"  {json.dumps(r)},\n" for r in sorted(rows)) + "];\n")
        print(f"{name}: {sum(len(r[3]) for r in rows)} gables on {len(rows)} of {len(houses)} houses")


if __name__ == "__main__":
    main(*sys.argv[1:])
