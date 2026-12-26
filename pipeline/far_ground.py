"""Drives, patios, front doors and the paths to them for the homes of one place of western_villas.py (T73).

Usage: python3 -I pipeline/far_ground.py RAW_DIR DATA_DIR PLACE   (after far_houses.py; again when its houses change; four minutes the first time)
Drives and patios are read off five of the city's aerial photos by garden_paving.py, which is asked here about pipeline/far/<PLACE>.json instead of a district.
No source tells where a front door is. Here it stands in the wall that lies nearest to paved ground and to the street, with a path to whichever of them is nearer: a guess. A home too low for a door over its foot gets none here, and keeps what the game gives it.
Writes src/yards/far/<PLACE>-ground.js (YARDS, PAVED: see src/yards/far.js) and src/buildings/districts/<PLACE>-doors.js, for giveDoors() in entrances.js with LOWEST and WALL.
"""
import json, math, pathlib, sys, tempfile

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import garden_paving
from car_park_ground import polygons, shape
from western_villas import places

HOMES = {"detached", "terrace"}
LEAST, LOWEST, WALL = 45, 26, 3  # m2 of a home; dm of its eaves; m of a wall with a door
HOME = 9                     # m of front for each home of a row
ROW = 150                    # m2: a smaller piece of a row is one home
CLEAR, LONGEST = 2, 22       # m free before a door, and the longest path
DEEP = 8                     # m from the box around a row to its wall, at most
WIDE, STREET = 1.2, 0.5      # m; how much a metre to the street counts, against one to paved ground
PLACES_ON_WALL = (0.4, 0.6, 0.25, 0.75)  # where on a wall a door is tried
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


def fronts(home, n, ways, ground, others):
    """The doors of `n` homes side by side in the best wall, [(point, which way is out)]. For a row, whose walls stand forward and back, a side of the box around it."""
    ring = list(shapely.geometry.polygon.orient(home if n == 1 else home.minimum_rotated_rectangle).exterior.coords)
    walls = []
    for (ax, ay), (bx, by) in zip(ring, ring[1:]):
        long = math.dist((ax, ay), (bx, by))
        if long < WALL * n:
            continue
        out = (by - ay) / long, (ax - bx) / long
        doors = []
        for i in range(n):
            for s in PLACES_ON_WALL if n == 1 else [0.4]:
                x, y = ax + (i + s) / n * (bx - ax), ay + (i + s) / n * (by - ay)
                if n > 1:  # from the box in to the wall
                    x, y = shapely.shortest_line(shapely.Point(x, y), shapely.LineString([(x, y), (x - DEEP * out[0], y - DEEP * out[1])]).intersection(home)).coords[1]
                before = shapely.LineString([(x + 0.2 * out[0], y + 0.2 * out[1]), (x + CLEAR * out[0], y + CLEAR * out[1])]).buffer(0.6, cap_style="flat")
                if not any(o.intersects(before) for o in others) and not home.intersects(before):
                    doors.append((x, y))
                    break
        if doors:
            spot = shapely.Point((ax + bx) / 2 + out[0], (ay + by) / 2 + out[1])
            walls.append((-len(doors), min(ground.distance(spot), ways.distance(spot)) + STREET * ways.distance(spot), out, doors))
    if not walls:
        return []
    _, _, out, doors = min(walls)
    return [(d, out) for d in doors]


def way_to(door, out, home, ways, ground, others):
    """The path from a door to the street or to paved ground, or None where it stands on it, or none leads there."""
    step = shapely.Point(door[0] + 0.7 * out[0], door[1] + 0.7 * out[1])
    to = ways if ways.distance(step) < ground.distance(step) + 1 else ground
    if not 0.3 < to.distance(step) < LONGEST:
        return None
    straight = shapely.LineString([step, (step.x + LONGEST * out[0], step.y + LONGEST * out[1])]).intersection(to)
    end = shapely.shortest_line(step, straight if not straight.is_empty and straight.distance(step) < 1.5 * to.distance(step) else to).coords[1]
    line = shapely.LineString([door, step, end])
    if any(o.intersects(line) for o in others) or home.buffer(-0.2).intersects(line):
        return None
    return max(polygons(line.buffer(WIDE / 2, cap_style="flat", join_style="mitre") - ways - ground), key=shapely.area)


def main(raw, data, place):
    area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in places()[place][0]])
    found, houses = paved(raw, data, place, area)
    ways = shapely.union_all([g for g in garden_paving.ribbons(data) if g.intersects(area)])
    ground, walls = shapely.union_all([p for _, p in found]), shapely.STRtree([g for _, g in houses])
    doors, paths = [], []
    for k, (b, home) in enumerate(houses):
        if b.get("c") not in HOMES or b["h"] <= LOWEST or home.area < LEAST or home.geom_type != "Polygon" or not area.contains(home.centroid):
            continue
        sides = home.minimum_rotated_rectangle.exterior.coords
        n = max(1, round(max(math.dist(p, q) for p, q in zip(sides, sides[1:])) / HOME)) if b["c"] == "terrace" and home.area > ROW else 1
        others = [houses[i][1] for i in walls.query(home, "dwithin", LONGEST) if i != k]
        for door, out in fronts(home, n, ways, ground, others):
            doors.append(door)
            if path := way_to(door, out, home, ways, ground, others):
                paths.append(path)
    ring = lambda p: "[" + ", ".join(f"[{x:.1f}, {-y:.1f}]" for x, y in p.exterior.coords[:-1]) + "]"
    asphalt = lambda kind, p: kind == 0 or p.area > LARGE
    yards, slabs = ([p for kind, p in found if asphalt(kind, p) == large] for large in (True, False))
    by = "Written by pipeline/far_ground.py (T73)."
    (ROOT / f"src/yards/far/{place}-ground.js").write_text(
        f"// Drives, patios and the paths to the front doors of {place}. {by}\nexport const YARDS = [\n" + "".join(f"  [{ring(p)}],\n" for p in yards)
        + "];\nexport const PAVED = [\n" + "".join(f"  ['{SLABS[i % len(SLABS)]}', {ring(p)}],\n" for i, p in enumerate(slabs + paths)) + "];\n")
    (ROOT / f"src/buildings/districts/{place}-doors.js").write_text(f"// Front doors of {place}, x and z in m. A guess: in the wall nearest to the street and to paved ground. {by}\nexport default [\n" + "".join(f"  {x:.1f}, {-y:.1f},\n" for x, y in doors) + "];\n")
    print(place, len(yards), "drives and lanes,", len(slabs), "patios,", len(paths), "paths,", len(doors), "doors")


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]), sys.argv[3])
