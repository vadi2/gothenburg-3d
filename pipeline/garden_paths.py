"""Front doors, and a path to each, for the villas west of Grimmered and in its south (T70). Those beyond the height grid get their paths in the game, see src/features/far-paving.js.

Usage: python3 -I pipeline/garden_paths.py RAW_DIR DATA_DIR   (after far_layers.py and every script that changes garden-paving.json; again when the houses, streets, walls or paving there change; half a minute, and the ground is fetched the first time)
What is paved is known: garden-paving.json and what src/yards draws. No source tells where a front door is: it stands in the wall nearest to paved ground and to the street, with a path to whichever of them is nearer, as in far_doors.py (T73). A guess.
Writes src/buildings/districts/hagen-east-doors.js, for giveDoors() in grimmered-floors.js, and the paths into garden-paving.json, as the pieces of kind PATHS. Houses whose doors are known (KNOWN) keep them, and get only the path.
"""
import json, pathlib, subprocess, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from car_park_ground import line, shape
from far_doors import LEAST, LONGEST, LOWEST, ROOM, WIDE, fronts, polygons, way_to
from garden_paving import WIDTH, ribbons
from measure_heights import M_LAT, M_LON, ORIGIN, TO_CITY
from pack import in_lines
from western_villas import Ground

WEST = shapely.box(-5000, -5168, -4000, -2538)  # x east, y north, m: all in it that lies in no district, and Grimmered south of SOUTH
SOUTH = shapely.box(-5000, -5168, -3000, -3650)
STRIP = 0.8  # m of paving beside a fence that no path makes for
PATHS = 4  # the kind of these pieces in garden-paving.json
PATH, FREE, BESIDE = 1, 0.75, 0.15  # m: half as wide as a footpath; what stays free round a tree, and beside a wall or hedge
EDGES = "wall", "blocks", "fence", "steel", "railing", "hedge"  # of plot-edges.json: no path goes through one
ROOT = pathlib.Path(__file__).resolve().parent.parent
DOORS = ROOT / "src/buildings/districts/hagen-east-doors.js"
KNOWN = "doors-grimmered", "grimmered-hill-doors", "beryllgatan-doors", "tynnered-doors"


def from_js(code):
    return json.loads(subprocess.run(["node", "--input-type=module", "-e", code], capture_output=True, text=True, check=True).stdout)


def ground_of_ours():
    """The same ground as homes() in grimmered-floors.js."""
    rings = from_js(f"const {{ DISTRICTS }} = await import('{(ROOT / 'src/ui/map/districts.js').as_uri()}'); console.log(JSON.stringify(DISTRICTS.map(([name, ring]) => [name, ring])))")
    outlines = {name: shapely.Polygon(np.reshape(ring, (-1, 2)) * [1, -1]).buffer(0) for name, ring in rings}
    return (WEST - shapely.union_all(list(outlines.values()))) | (outlines["Grimmered"] & SOUTH)


def drawn(area):
    """What the files of src/yards draw in `area`: (asphalt, other paved ground)."""
    files = [p.as_uri() for p in sorted([*(ROOT / "src/yards/far").glob("*.js"), *(ROOT / "src/yards").glob("far-yards*.js")])]
    lists = from_js(f"""const all = await Promise.all({json.dumps(files)}.map((f) => import(f)));
      const of = (...names) => all.flatMap((m) => names.flatMap((n) => m[n] ?? []));
      console.log(JSON.stringify([of('YARDS', 'STRIPS'), of('PAVED', 'COURTS').map(([, ...rings]) => rings)]));""")
    north = lambda ring: [(x, -z) for x, z in ring]
    return [[p for outer, *holes in yards if area.intersects(p := shapely.Polygon(north(outer), list(map(north, holes))).buffer(0))] for yards in lists]


def outward(at, home):
    """A known door as fronts() gives one: its point on the wall, and the way out of that wall."""
    a, b = min((np.array([p, q]) for p, q in zip(home.exterior.coords, home.exterior.coords[1:]) if p != q), key=lambda w: shapely.LineString(w).distance(at))
    x, y = (b - a) / np.hypot(*(b - a)) * (1 if home.exterior.is_ccw else -1)
    return shapely.shortest_line(home.exterior, at).coords[0], (y, -x)


def through_gate(door, out, home, ways, ground, others):
    """The shortest straight path from a door to the street or to paved ground, where way_to() finds the nearest way there closed: through the gap in the hedge."""
    step = shapely.Point(door[0] + 0.7 * out[0], door[1] + 0.7 * out[1])
    paved = shapely.union_all([g.intersection(step.buffer(LONGEST)) for g in (ways, ground)])
    if paved.is_empty or paved.distance(step) < 0.3:
        return None
    edge = shapely.segmentize(paved.boundary, 0.5)
    for to in sorted(shapely.points(shapely.get_coordinates(edge)), key=step.distance):
        path = shapely.LineString([door, step, to]).buffer(WIDE / 2, cap_style="flat", join_style="mitre") - paved
        if not path.is_empty and not any(o.intersects(path) for o in others) and not home.buffer(-0.7).intersects(path):
            return max(polygons(path), key=shapely.area)
    return None


def main(raw, data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    area = ground_of_ours()
    near = area.buffer(100)
    homes = [(b, g) for b in load("buildings")["buildings"] if near.intersects(g := shape(b["r"]))]
    walls = shapely.STRtree([g for _, g in homes])
    asphalt, slabs = drawn(area)
    paving = load("garden-paving")
    paving["paved"] = [a for a in paving["paved"] if a[0] != PATHS]
    slabs += [p for _, *rings in paving["paved"] if area.intersects(p := shape(rings))]
    streets = [line(s).buffer(WIDTH.get(s["c"], PATH), cap_style="flat") for s in load("roads")["segments"] if not s.get("tu") and len(s["p"]) >= 4]
    ways = shapely.union_all([g for g in [*asphalt, *streets, *ribbons(data)] if area.intersects(g)])
    ground = shapely.union_all(slabs)
    edges = [shapely.LineString(np.reshape(p[len(p) % 2:], (-1, 2)) / 10).buffer(BESIDE) for d in load("plot-edges").values() for kind in EDGES for p in d.get(kind, [])]  # a wall says first how high it is
    along = shapely.union_all([g for g in edges if area.intersects(g)]).buffer(STRIP)
    open_ways, open_ground = ways - along, ground - along  # a path that ends right at a fence leads nowhere: the street is on its other side
    trunks = [p.buffer(FREE) for xy in load("trees")["trees"].values() for p in shapely.points(np.reshape(xy, (-1, 2)) / 10)]
    barred = shapely.STRtree([g for g in edges + trunks if area.intersects(g)])
    heights = Ground(raw / "ground")
    at = lambda x, y: heights.at(*TO_CITY.transform(ORIGIN[0] + np.asarray(x) / M_LON, ORIGIN[1] + np.asarray(y) / M_LAT))
    files = [(ROOT / f"src/buildings/districts/{name}.js").as_uri() for name in KNOWN]
    known = np.reshape(from_js(f"console.log(JSON.stringify((await Promise.all({json.dumps(files)}.map((f) => import(f)))).flatMap((m) => m.default)))"), (-1, 2)) * [1, -1]
    known = shapely.STRtree(shapely.points(known))
    doors, paths, none, there, shut_in = [], [], 0, 0, 0
    for k, (b, home) in enumerate(homes):
        if b.get("c") != "detached" or b["h"] <= LOWEST or home.geom_type != "Polygon" or home.area < LEAST or not area.contains(home.centroid):
            continue
        others = [homes[i][1] for i in walls.query(home, "dwithin", LONGEST) if i != k]
        foot = float(np.min(at(*np.array(home.exterior.coords).T)))
        fits = lambda x, y: b["h"] / 10 - (float(at([x], [y])[0]) - foot) > ROOM
        shut = others + [barred.geometries[i] for i in barred.query(home, "dwithin", LONGEST + 3)]
        found = [outward(known.geometries[i], home) for i in known.query(home, "dwithin", 1)]
        if not found:
            found = fronts(home, 1, ways, ground, others, fits)
            doors += [door for door, _ in found]
            none += not found
        for door, out in found:
            if path := way_to(door, out, home, open_ways, open_ground, shut) or through_gate(door, out, home, open_ways, open_ground, shut):
                paths.append(path)
            elif min(g.distance(shapely.Point(door)) for g in (ways, ground)) < 1:
                there += 1
            else:
                shut_in += 1
    paving["paved"][:0] = [[PATHS, [round(v * 10) for point in p.exterior.coords[:-1] for v in point]] for p in paths]
    (data / "garden-paving.json").write_text(in_lines(paving))
    DOORS.write_text("// Front doors of the villas west of Grimmered and in its south, x and z in m. A guess: in the wall nearest to the street and to paved ground. Written by pipeline/garden_paths.py (T70).\nexport default [\n" + "".join(f"  {x:.1f}, {-y:.1f},\n" for x, y in doors) + "];\n")
    print(f"{len(doors)} doors; of these and the known ones {len(paths)} have a path, {there} stand on paved ground and {shut_in} find no way; {none} homes have no wall for a door")


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]))
