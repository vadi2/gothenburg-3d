"""Drives, patios, front doors and the paths to them for the homes of one place of western_villas.py (T73).

Usage: python3 -I pipeline/far_ground.py RAW_DIR DATA_DIR PLACE   (after far_houses.py; again when its houses change)
Drives and patios are read off five of the city's aerial photos by garden_paving.py, which is asked here about pipeline/far/<PLACE>.json instead of a district.
No source tells where a front door is. Here it stands in the wall that lies nearest to paved ground and to the street, with a path to whichever of them is nearer: a guess, for every home of that place that is high enough for a door.
Writes src/yards/far/<PLACE>-ground.js (YARDS, PAVED: see src/yards/far.js) and src/buildings/districts/<PLACE>-doors.js.
"""
import json, math, pathlib, sys, tempfile

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import garden_paving
from car_park_ground import shape
from western_villas import places

HOMES = {"detached", "terrace"}
ROWS = {"terrace": 9}        # m of front for each home of a row
LEAST, WALL = 45, 3          # m2 of a home, m of a wall with a door
CLEAR, LONGEST = 2, 22       # m free before a door, and the longest path
DEEP = 8                     # m from the box around a row to its wall, at most
WIDE, STREET = 1.2, 0.5      # m; how much a metre to the street counts, against one to paved ground
LARGE = 120                  # m2: a larger piece is part of a lane or a yard that the maps do not have, of asphalt
SLABS = ["#7f7c75", "#88847c", "#797772"]
ROOT = pathlib.Path(__file__).resolve().parent.parent


def paved(raw, data, place, area):
    """What garden_paving.py finds there: [(kind, polygon)]."""
    with tempfile.TemporaryDirectory() as folder:
        out = pathlib.Path(folder)
        for path in data.iterdir():
            if path.name not in ("garden-paving.json", "buildings.json"):
                (out / path.name).symlink_to(path.resolve())
        houses = [b for name in ("buildings", "far-houses") for b in json.loads((data / f"{name}.json").read_text())["buildings"]]
        (out / "buildings.json").write_text(json.dumps({"buildings": houses}))
        garden_paving.DISTRICTS, garden_paving.PART, garden_paving.outlines = [place], {}, lambda: {place: area}
        garden_paving.main(raw, out)
        return [(r[0], shape(r[1:])) for r in json.loads((out / "garden-paving.json").read_text())["paved"]], [(b, shape(b["r"])) for b in houses]


def front(home, n, ways, ground, others):
    """The wall with the front doors: its ends, and which way is out. For a row, whose walls stand forward and back, the side of the box around it."""
    ring = list(shapely.geometry.polygon.orient(home if n == 1 else home.minimum_rotated_rectangle).exterior.coords)
    best = None
    for (ax, ay), (bx, by) in zip(ring, ring[1:]):
        long = math.dist((ax, ay), (bx, by))
        if long < WALL * n:
            continue
        out = (by - ay) / long, (ax - bx) / long
        before = shapely.LineString([(ax + 0.3 * out[0], ay + 0.3 * out[1]), (bx + 0.3 * out[0], by + 0.3 * out[1])]).buffer(CLEAR, single_sided=True, join_style="mitre") - home
        spot = shapely.Point((ax + bx) / 2 + out[0], (ay + by) / 2 + out[1])
        if any(o.intersection(before).area > 0.2 * long * CLEAR for o in others) or home.contains(spot):
            continue
        cost = min(ground.distance(spot), ways.distance(spot)) + STREET * ways.distance(spot)
        if best is None or cost < best[0]:
            best = cost, (ax, ay), (bx, by), out
    return best and best[1:]


def main(raw, data, place):
    boxes, *_ = places()[place]
    area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in boxes])
    found, houses = paved(raw, data, place, area)
    ways = shapely.union_all([g for g in garden_paving.ribbons(data) if g.intersects(area)])
    ground, walls = shapely.union_all([p for _, p in found]), shapely.STRtree([g for _, g in houses])
    doors, paths = [], []
    for k, (b, home) in enumerate(houses):
        if b.get("c") not in HOMES or home.area < LEAST or home.geom_type != "Polygon" or not area.contains(home.centroid):
            continue
        sides = home.minimum_rotated_rectangle.exterior.coords
        n = max(1, round(max(math.dist(p, q) for p, q in zip(sides, sides[1:])) / ROWS[b["c"]])) if b["c"] in ROWS and home.area > 130 else 1
        others = [houses[i][1] for i in walls.query(home, "dwithin", LONGEST) if i != k]
        wall = front(home, n, ways, ground, others)
        if not wall:
            continue
        (ax, ay), (bx, by), out = wall
        for i in range(n):
            s = (i + 0.4) / n
            x, y = ax + s * (bx - ax), ay + s * (by - ay)
            if n > 1:  # from the box in to the wall
                x, y = shapely.shortest_line(shapely.Point(x, y), shapely.LineString([(x, y), (x - DEEP * out[0], y - DEEP * out[1])]).intersection(home)).coords[1]
            doors.append((round(x, 1), round(-y, 1)))
            step = shapely.Point(x + 0.7 * out[0], y + 0.7 * out[1])
            to = ways if ways.distance(step) < ground.distance(step) + 1 else ground
            if to.distance(step) > LONGEST or to.distance(step) < 0.3:
                continue
            straight = shapely.LineString([step, (step.x + LONGEST * out[0], step.y + LONGEST * out[1])]).intersection(to)
            end = shapely.shortest_line(step, straight if not straight.is_empty and straight.distance(step) < 1.5 * to.distance(step) else to).coords[1]
            line = shapely.LineString([(x, y), step, end])
            path = line.buffer(WIDE / 2, cap_style="flat", join_style="mitre") - ways
            if any(o.intersects(line) for o in others) or home.buffer(-0.2).intersects(line):
                continue
            paths.append((2, max(garden_paving.polygons(path - ground), key=shapely.area)))
    ring = lambda p: "[" + ", ".join(f"[{x:.1f}, {-y:.1f}]" for x, y in p.exterior.coords[:-1]) + "]"
    asphalt = lambda kind, p: kind == 0 or kind == 1 and p.area > LARGE
    yards = [p for kind, p in found if asphalt(kind, p)]
    slabs = [p for kind, p in [*found, *paths] if not asphalt(kind, p) and p.area > 1]
    head = "Written by pipeline/far_ground.py (T73)."
    (ROOT / f"src/yards/far/{place}-ground.js").write_text(
        f"// Drives, patios and the paths to the front doors of {place}. {head}\nexport const YARDS = [\n" + "".join(f"  [{ring(p)}],\n" for p in yards)
        + "];\nexport const PAVED = [\n" + "".join(f"  ['{SLABS[i % len(SLABS)]}', {ring(p)}],\n" for i, p in enumerate(slabs)) + "];\n")
    (ROOT / f"src/buildings/districts/{place}-doors.js").write_text(f"// Front doors of {place}, x and z in m. A guess: in the wall nearest to the street and to paved ground. {head}\nexport default [\n" + "".join(f"  {x}, {z},\n" for x, z in doors) + "];\n")
    print(place, len(yards), "drives,", len(slabs) - len(paths), "patios,", len(paths), "paths,", len(doors), "doors")


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]), sys.argv[3])
