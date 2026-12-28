"""Walks and lanes between the houses by Svarte mosse in Norra Biskopsgården (T59) -> src/yards/far/svarte-mosse-ground.js,
and the doors that the walks to the houses lead to -> src/buildings/districts/svarte-mosse-doors.js.

Usage: python3 -I pipeline/svarte_mosse_ground.py RAW_DIR public/data      after asphalt_yards.py and plot_edges.py: nothing is laid under a house or on a car park
Lines are OpenStreetMap's (ODbL; the answer stays in RAW_DIR/osm/svarte-mosse.json, take it away for a new one), widths were measured on the city's aerial photo of 2025. outskirts.js draws the streets that have a name here, but no walk and no lane.
far_osm_ground.py does the same for places whose houses stand in far-houses.json and which have no car parks yet. What one plays on is drawn by hand: src/yards/far/svarte-mosse-play.js.
"""
import json, pathlib, sys

import numpy as np
import shapely
import shapely.ops

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import measure_heights as heights
from far_osm_ground import LOOSE, fetch, pieces

AREA = -4815, -2538, -4500, -1500  # m, x east and z south: from the pond to where biskopsgarden.js begins
WIDE = {"service": 4.6, "alley": 3, "footway": 2.2, "path": 2, "pedestrian": 3, "steps": 1.8, "cycleway": 2.8, "track": 2.6}  # m
ROUND, ALONG = 3.4, 15  # m: how wide the walk is that runs round a yard, and how far from its walls it keeps at the most
YARD = 1500  # m2: a court inside a block is one of the yards from this size
STREET, SEAM = 7, 3  # m: how wide a street with a name is, about, and how wide the strip of lawn may be that the lines leave between it and a car park: in the photo both are one floor of asphalt
WOOD, TRAIL = 30, 1.4  # m from every house: from there on a path is a trail of gravel, and so wide

# Where OpenStreetMap's line lies on the wrong side of a fence or a wall: from (x, z) to (x, z), as far as (x, z) to its real place, read off the photo of 2025
ASIDE = [((-4707, -2119), (-4636, -2105.5), (0.5, -2.7)), ((-4501, -2158), (-4521, -2040), (-3.7, 0)), ((-4584, -1646), (-4588, -1629), (-2, 0)), ((-4623, -1660), (-4612, -1656.5), (0.3, -1.2)), ((-4655, -1863.5), (-4613, -1855), (0.2, -1.2))]
# Short walks from the walk round a yard to the doors of its houses, read off the photo of 2025: a place in the yard, then x along its northern and z along its western wall, each with the width in m. The other two sides lie in shadow there
TO_DOORS = [
    ((-4541, -2231), [(-4560, 5), (-4549.3, 2), (-4541, 2.4), (-4533.2, 2), (-4525, 2.6)], [(-2260.5, 1.8), (-2246.5, 2.4), (-2231, 4)]),
    ((-4707, -2185), [(-4700, 6)], [(-2206, 2), (-2192, 2.5), (-2178, 2), (-2164.5, 1.6)]),
    ((-4553, -2081), [(-4553.5, 2.5), (-4535.5, 3)], [(-2132, 2), (-2117.5, 2), (-2101.5, 2), (-2087, 2), (-2072, 2), (-2056.5, 2), (-2039.5, 2)]),
    ((-4682, -2062), [(-4701, 3), (-4675, 2.5), (-4657.5, 3)], [(-2080.5, 3), (-2055.5, 2)]),
    ((-4669, -1956), [(-4684, 3), (-4668.5, 3), (-4653, 6)], [(-1971.5, 2), (-1955, 2)]),
    ((-4557, -1927), [(-4580, 4), (-4562, 3), (-4549, 4), (-4536, 5)], [(-1952, 3), (-1936.5, 2), (-1922, 2.5), (-1908.5, 2)]),
    ((-4521, -2344), [(-4571, 5), (-4553, 3), (-4541, 4), (-4527.5, 4), (-4514, 2.5), (-4500, 2.5), (-4487, 3), (-4466, 2.5)], [(-2373.2, 3), (-2359.5, 2)]),
    ((-4666, -2299), [], [(-2305.5, 2)]),
]
REACH, SIDE, OVER = 20, 200, 60  # m: no such walk is longer; more than a yard is wide; and how far beyond AREA the last yard reaches, where the game's roads have the walk round it
FULL, NONE = 2.5, 8  # m from such a stretch: up to there a line moves all the way, from there on not at all
FOOT, SCRAP = 0.15, 12  # m from a wall, fence or hedge without asphalt; m2 of a piece that is laid though no walk runs over it
GAP, STEP, TOGETHER, ROUNDS = 0.2, 2, 2.5, 12  # m a walk keeps from walls, fences and hedges; m between the points of a line; m over which neighbouring points move alike; how often


def beside(ways, kerbs):
    """The same (line, width) moved off what stands on them, all points of one place alike, so that crossings stay crossings."""
    at = np.concatenate([shapely.get_coordinates(line) for line, _ in ways])
    half = np.concatenate([np.full(shapely.get_num_coordinates(line), wide / 2) for line, wide in ways])
    start = shapely.points(at)
    for (x0, z0), (x1, z1), (dx, dz) in ASIDE:
        far = shapely.distance(start, shapely.LineString([(x0, -z0), (x1, -z1)]))
        at = at + np.clip((NONE - far) / (NONE - FULL), 0, 1)[:, None] * (dx, -dz)
    alike = np.exp(-((at[:, None] - at[None]) ** 2).sum(-1) / 2 / TOGETHER**2)
    alike[alike < 0.01] = 0
    alike /= alike.sum(1)[:, None]
    lines = shapely.get_parts(kerbs)
    tree = shapely.STRtree(lines)
    for _ in range(ROUNDS):
        points = shapely.points(at)
        push = np.zeros_like(at)
        for i, k in tree.query(points, predicate="dwithin", distance=half + GAP).T:
            away = at[i] - shapely.get_coordinates(shapely.line_interpolate_point(lines[k], shapely.line_locate_point(lines[k], points[i])))[0]
            far = max(np.hypot(*away), 0.01)
            push[i] += away / far * (half[i] + GAP - far)
        at = at + alike @ push
    ends = np.cumsum([shapely.get_num_coordinates(line) for line, _ in ways])[:-1]
    return [shapely.LineString(part) for part in np.split(at, ends)]


def to_doors(yards, walks):
    """The walks of TO_DOORS as areas, from the wall as far as `walks`, and where each meets its wall."""
    areas, doors = [], []
    for (x, z), north, west in TO_DOORS:
        yard = next(y for y in shapely.get_parts(yards) if y.contains(shapely.Point(x, -z)))
        for at, wide, along in [(v, w, True) for v, w in north] + [(v, w, False) for v, w in west]:
            line = shapely.LineString([(at, -z), (at, -z + SIDE)] if along else [(x, -at), (x - SIDE, -at)])
            door = shapely.get_coordinates(line.intersection(yard.exterior))[0]
            ring = shapely.get_coordinates(yard.exterior)
            a, b = next((a, b) for a, b in zip(ring, ring[1:]) if shapely.LineString([a, b]).distance(shapely.Point(door)) < 0.01)
            inward = np.array([a[1] - b[1], b[0] - a[0]]) / np.hypot(*(b - a))
            if not yard.contains(shapely.Point(door + inward)):
                inward = -inward
            met = shapely.LineString([door, door + inward * REACH]).intersection(walks)
            end = shapely.get_coordinates(shapely.ops.nearest_points(shapely.Point(door), walks if met.is_empty else met)[1])[0]  # in a corner of the yard the walk leads aslant to the nearest bend
            far = np.hypot(*(end - door))
            if far > REACH:
                raise SystemExit(f"no walk within {REACH} m of the door at {door[0]:.1f},{-door[1]:.1f}")
            if far > 0:  # nothing to lay where a walk of OpenStreetMap's comes to the door
                areas.append(shapely.LineString([door, door + (end - door) * (far + 1) / far]).buffer(wide / 2, cap_style="flat"))
            doors.append([round(float(door[0]), 1), round(float(-door[1]), 1)])
    return areas, doors


def main(raw, data):
    x0, z0, x1, z1 = AREA
    area = shapely.box(x0, -z1, x1, -z0)
    ring = lambda r: np.array(r).reshape(-1, 2) / 10
    blocks = [shapely.make_valid(shapely.Polygon(ring(b["r"][0]), [ring(h) for h in b["r"][1:]])) for b in json.loads((data / "buildings.json").read_text())["buildings"]]
    houses = shapely.union_all([b for b in blocks if b.intersects(area)])
    edges = json.loads((data / "plot-edges.json").read_text())["Norra Biskopsgården, by Svarte mosse"]
    yards = shapely.union_all([shapely.Polygon(h) for p in shapely.get_parts(houses) for h in p.interiors if shapely.Polygon(h).area > YARD])
    parks = shapely.union_all([shapely.make_valid(shapely.Polygon(ring(a[0]), [ring(h) for h in a[1:]]) if isinstance(a[0], list) else shapely.Polygon(ring(a))) for a in json.loads((data / "car-parks.json").read_text())["areas"]])
    kerbs = shapely.union_all([shapely.LineString(ring(line)) for kind, lines in edges.items() if kind != "area" for line in (l[1:] if kind in ("wall", "blocks") else l for l in lines)])
    hard, soft, streets, middles = [], [], [], []
    ways = []
    for e in fetch(raw / "osm" / "svarte-mosse.json", *AREA):
        tags = e.get("tags", {})
        kind, line = tags.get("highway"), [((q["lon"] - heights.ORIGIN[0]) * heights.M_LON, (q["lat"] - heights.ORIGIN[1]) * heights.M_LAT) for q in e.get("geometry", [])]
        if kind in ("residential", "unclassified") and len(line) > 1:
            streets.append(shapely.LineString(line).buffer(STREET / 2))
        if kind in WIDE and len(line) > 1 and tags.get("tunnel", "no") == "no" and tags.get("indoor") != "yes":
            wide = WIDE.get(tags.get("service"), WIDE[kind])
            ways += [(part, wide, tags) for part in shapely.get_parts(shapely.LineString(line).segmentize(STEP).intersection(area.buffer(OVER))) if part.length > 0]
    for part, (_, wide, tags) in zip(beside([w[:2] for w in ways], kerbs), ways):
        inner = shapely.get_parts(part.intersection(yards.difference(houses.buffer(ALONG))))
        far = part.difference(shapely.union(houses.buffer(WOOD), yards)) if tags["highway"] == "path" and tags.get("surface") != "asphalt" else shapely.LineString()
        near = part.difference(far.buffer(0.01)) if not far.is_empty else part
        round_ = near.intersection(yards).difference(shapely.union_all(inner).buffer(0.01)) if len(inner) else near.intersection(yards)
        middles.append(part)
        hard.append(near.buffer(wide / 2, cap_style="round", quad_segs=3))
        hard.append(round_.buffer(ROUND / 2, cap_style="round", quad_segs=3))
        soft.append((near if tags.get("surface") in LOOSE else far).buffer(TRAIL / 2, cap_style="round", quad_segs=2))
    taken = shapely.union_all([houses.buffer(0.15), parks])
    free = area.difference(taken)
    short, doors = to_doors(yards, shapely.union_all(hard))
    middles += short
    hard = shapely.union_all(hard + short).buffer(0.6, join_style="round").buffer(-0.6).intersection(free) | shapely.union_all(short).difference(taken)
    laid = shapely.union_all([*streets, parks, hard])
    seams = shapely.get_parts(laid.buffer(SEAM / 2, join_style="mitre").buffer(-SEAM / 2, join_style="mitre").difference(laid).intersection(free).difference(kerbs.buffer(0.3)))
    hard |= shapely.union_all([g.buffer(0.1) for g in seams if g.area > 1 and g.dwithin(parks, 0.01)]).intersection(free)
    lines = shapely.union_all(middles)
    hard = shapely.union_all([g for g in shapely.get_parts(hard.difference(kerbs.buffer(FOOT))) if g.area > SCRAP or g.intersection(lines).length > 1])  # a strip of lawn at the foot of each, no bit of a walk on its other side
    soft = shapely.union_all(soft).intersection(free).difference(hard)
    asphalt, gravel = list(pieces(hard)), list(pieces(soft))
    js = lambda name, items: f"export const {name} = [\n" + "".join(f"  {json.dumps(i, separators=(',', ':'))},\n" for i in items) + "];\n"
    text = "// Made by pipeline/svarte_mosse_ground.py from OpenStreetMap (ODbL): don't edit. What one plays on: svarte-mosse-play.js. Format: ../far.js\n" + js("YARDS", asphalt) + (js("GRAVEL", gravel) if gravel else "")
    (pathlib.Path(__file__).resolve().parent.parent / "src/yards/far/svarte-mosse-ground.js").write_text(text)
    (pathlib.Path(__file__).resolve().parent.parent / "src/buildings/districts/svarte-mosse-doors.js").write_text(
        "// Doors of the closed yards by Svarte mosse towards the yard, where the walks to them end, x and z in m. Made by pipeline/svarte_mosse_ground.py: don't edit.\nexport const DOORS = [\n"
        + "".join(f"  {x}, {z},\n" for x, z in doors) + "];\n")
    print(len(asphalt), "pieces of asphalt,", round(hard.area), "m2;", len(gravel), "of gravel,", round(soft.area), "m2;", len(text) // 1000, "kB")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(*map(pathlib.Path, sys.argv[1:]))
