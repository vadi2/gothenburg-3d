"""Drives, patios, front doors and the paths to them for the homes of one place of western_villas.py (T73).

Usage: python3 -I pipeline/far_doors.py RAW_DIR DATA_DIR PLACE   (after far_houses.py and far_hedges.py; again when its houses change; four minutes the first time)
The yards that src/yards/far/<PLACE>.js draws by hand and those of far_ground.py (T74) count as street here. Drives and patios are read off five of the city's aerial photos by garden_paving.py, which is asked here about pipeline/far/<PLACE>.json instead of a district.
No source tells where a front door is. Here it stands in the wall that lies nearest to paved ground and to the street, with a path to whichever of them is nearer: a guess. A home too low for a door over its foot gets none here, and keeps what the game gives it.
Writes src/yards/far/<PLACE>-paths.js (YARDS, PAVED: see src/yards/far.js) and src/buildings/districts/<PLACE>-doors.js, for giveDoors() in entrances.js with LOWEST and WALL.
"""
import json, math, pathlib, subprocess, sys, tempfile

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import garden_paving
from car_park_ground import polygons, shape
from measure_heights import M_LAT, M_LON, ORIGIN, TO_CITY
from western_villas import Ground, places

HOMES = {"detached", "terrace"}
LEAST, LOWEST, WALL = 45, 26, 3  # m2 of a home; dm of its eaves; m of a wall with a door
HOME = 9                     # m of front for each home of a row
ROW, PART = 150, 65         # m2: a smaller piece of a row is one home; and a still smaller one a part of the home beside it
CLEAR, LONGEST = 2, 22       # m free before a door, and the longest path
DEEP = 8                     # m from the box around a row to its wall, at most
ROOM = 2.6                   # m between the ground at a door and the eaves, as doorsOnWall() in the game asks for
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


def traced(place):
    """The yards drawn by hand in src/yards/far/<PLACE>.js, and those of far_ground.py beside it."""
    files = [p.as_uri() for p in (ROOT / f"src/yards/far/{place}{more}.js" for more in ("", "-ground")) if p.exists()]
    code = f"Promise.all({json.dumps(files)}.map((f) => import(f))).then((all) => console.log(JSON.stringify(all.flatMap((m) => m.YARDS ?? []))))"
    rings = json.loads(subprocess.run(["node", "--input-type=module", "-e", code], capture_output=True, text=True, check=True).stdout)
    return shapely.union_all([shapely.Polygon(outer, holes).buffer(0) for outer, *holes in ([[(x, -z) for x, z in r] for r in yard] for yard in rings)])


def fronts(home, n, ways, ground, others, fits):
    """The doors of `n` homes side by side in the best wall, [(point, which way is out)]. For a row, whose walls stand forward and back, a side of the box around it. `fits(x, y)`: is there room for a door between the ground and the eaves?"""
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
                    wall = shapely.LineString([(x, y), (x - DEEP * out[0], y - DEEP * out[1])]).intersection(home)
                    if wall.is_empty:
                        continue
                    x, y = shapely.shortest_line(shapely.Point(x, y), wall).coords[1]
                before = shapely.LineString([(x + 0.2 * out[0], y + 0.2 * out[1]), (x + CLEAR * out[0], y + CLEAR * out[1])]).buffer(0.6, cap_style="flat")
                if not any(o.intersects(before) for o in others) and not home.intersects(before) and fits(x, y):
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
    """The path from a door to the street or to paved ground, whichever is nearer and free of `others`: houses and hedges. None where the door stands on it, or no path leads there."""
    step = shapely.Point(door[0] + 0.7 * out[0], door[1] + 0.7 * out[1])
    if min(ways.distance(step), ground.distance(step)) < 0.3:
        return None
    for to in sorted((ways, ground), key=lambda g: g.distance(step) - (g is ways)):
        if to.is_empty or to.distance(step) > LONGEST:
            continue
        straight = shapely.LineString([step, (step.x + LONGEST * out[0], step.y + LONGEST * out[1])]).intersection(to)
        for target in [straight, to] if not straight.is_empty and straight.distance(step) < 1.5 * to.distance(step) else [to]:
            line = shapely.LineString([door, step, shapely.shortest_line(step, target).coords[1]])
            path = line.buffer(WIDE / 2, cap_style="flat", join_style="mitre") - ways - ground
            if not any(o.intersects(path) for o in others) and not home.buffer(-0.7).intersects(path):
                return max(polygons(path), key=shapely.area)
    return None


def main(raw, data, place):
    area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in places()[place][0]])
    found, houses = paved(raw, data, place, area)
    yards = traced(place)
    found = [(kind, p) for kind, p in found if p.intersection(yards).area < p.area / 2]
    ways = shapely.union_all([yards, *(g for g in garden_paving.ribbons(data) if g.intersects(area))])
    ground, walls = shapely.union_all([p for _, p in found]), shapely.STRtree([g for _, g in houses])
    heights, hedges = Ground(raw / "ground"), json.loads((data / "far-hedges.json").read_text())
    at = lambda x, y: heights.at(*TO_CITY.transform(ORIGIN[0] + np.asarray(x) / M_LON, ORIGIN[1] + np.asarray(y) / M_LAT))
    hedges = shapely.STRtree([shapely.LineString(np.cumsum(np.reshape(h, (-1, 2)), axis=0) * hedges["unit"] * [1, -1]).buffer(0.4) for h in hedges["hedges"]])
    doors, paths = [], []
    for k, (b, home) in enumerate(houses):
        if b.get("c") not in HOMES or b["h"] <= LOWEST or home.area < LEAST or home.geom_type != "Polygon" or not area.contains(home.centroid):
            continue
        if b["c"] == "terrace" and home.area < PART:
            continue
        sides = home.minimum_rotated_rectangle.exterior.coords
        n = max(1, round(max(math.dist(p, q) for p, q in zip(sides, sides[1:])) / HOME)) if b["c"] == "terrace" and home.area > ROW else 1
        others = [houses[i][1] for i in walls.query(home, "dwithin", LONGEST) if i != k]
        foot = float(np.min(at(*np.array(home.exterior.coords).T)))
        fits = lambda x, y: b["h"] / 10 - (float(at([x], [y])[0]) - foot) > ROOM
        planted = [hedges.geometries[i] for i in hedges.query(home, "dwithin", LONGEST)]
        for door, out in fronts(home, n, ways, ground, others, fits):
            doors.append(door)
            if path := way_to(door, out, home, ways, ground, others + planted):
                paths.append(path)
    ring = lambda p: "[" + ", ".join(f"[{x:.1f}, {-y:.1f}]" for x, y in p.exterior.coords[:-1]) + "]"
    asphalt = lambda kind, p: kind == 0 or p.area > LARGE
    lanes, slabs = ([p for kind, p in found if asphalt(kind, p) == large] for large in (True, False))
    by = "Written by pipeline/far_doors.py (T73)."
    (ROOT / f"src/yards/far/{place}-paths.js").write_text(
        f"// Drives, patios and the paths to the front doors of {place}. {by}\nexport const YARDS = [\n" + "".join(f"  [{ring(p)}],\n" for p in lanes)
        + "];\nexport const PAVED = [\n" + "".join(f"  ['{SLABS[i % len(SLABS)]}', {ring(p)}],\n" for i, p in enumerate(slabs + paths)) + "];\n")
    (ROOT / f"src/buildings/districts/{place}-doors.js").write_text(f"// Front doors of {place}, x and z in m. A guess: in the wall nearest to the street and to paved ground. {by}\nexport default [\n" + "".join(f"  {x:.1f}, {-y:.1f},\n" for x, y in doors) + "];\n")
    print(place, len(lanes), "drives and lanes,", len(slabs), "patios,", len(paths), "paths,", len(doors), "doors")


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]), sys.argv[3])
