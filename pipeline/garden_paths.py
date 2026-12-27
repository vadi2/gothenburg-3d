"""Front doors, and a path to each, for the villas west of Grimmered and in its south (T70).

Usage: python3 -I pipeline/garden_paths.py RAW_DIR DATA_DIR   (after far_layers.py and every script that changes garden-paving.json; again when the houses, streets, walls, trees or paving there change; under a minute, and the ground is fetched the first time)
What is paved is known: garden-paving.json, and YARDS, STRIPS, PAVED and COURTS of src/yards. No source tells where a front door is: it stands in the wall nearest to paved ground and to the street, as in far_doors.py (T73). A guess.
The path goes the nearest way, or, where a wall, a hedge, a tree or a house closes that, straight to the nearest paved ground it can reach. A door with no way within LONGEST m gets none.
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

WEST = shapely.box(-5000, -5168, -4000, -2538)  # x east, y north, m: all in it that lies in no district
SOUTH = shapely.box(-5000, -5168, -3000, -3650)  # all in it that lies in Grimmered
STRIP = 0.8  # m of paving beside a fence that no path makes for
PATHS = 4  # the kind of these pieces in garden-paving.json
PATH, FREE, BESIDE = 1, 0.75, 0.15  # m: half as wide as footpaths, and as every other street that WIDTH leaves out; what stays free round a tree, and beside a wall or hedge
LOW = 30  # dm: giveDoors() gives no known door to a lower house
EDGES = "wall", "blocks", "fence", "steel", "railing", "hedge"  # of plot-edges.json: no path goes through one
ROOT = pathlib.Path(__file__).resolve().parent.parent
DOORS = ROOT / "src/buildings/districts/hagen-east-doors.js"
KNOWN = "doors-grimmered", "grimmered-hill-doors", "beryllgatan-doors", "tynnered-doors"


def from_js(files, value):
    """What `value` is in JavaScript, where `all` holds the modules of `files`."""
    code = f"const all = await Promise.all({json.dumps([p.as_uri() for p in files])}.map((f) => import(f))); console.log(JSON.stringify({value}));"
    return json.loads(subprocess.run(["node", "--input-type=module", "-e", code], capture_output=True, text=True, check=True).stdout)


def ground_of_ours():
    """The ground of homes() in grimmered-floors.js, as far west as x -5000 and as far south as z 5168."""
    rings = from_js([ROOT / "src/ui/map/districts.js"], "all[0].DISTRICTS.map(([name, ring]) => [name, ring])")
    outlines = {name: shapely.Polygon(np.reshape(ring, (-1, 2)) * [1, -1]).buffer(0) for name, ring in rings}
    return (WEST - shapely.union_all(list(outlines.values()))) | (outlines["Grimmered"] & SOUTH)


def drawn(area):
    """What the files of src/yards draw in `area`: (asphalt, other paved ground)."""
    files = sorted([*(ROOT / "src/yards/far").glob("*.js"), *(ROOT / "src/yards").glob("far-yards*.js")])
    asphalt, others = from_js(files, "[['YARDS', 'STRIPS'], ['PAVED', 'COURTS']].map((names) => all.flatMap((m) => names.flatMap((n) => m[n] ?? [])))")
    north = lambda ring: [(x, -z) for x, z in ring]
    return [[p for outer, *holes in yards if area.intersects(p := shapely.Polygon(north(outer), list(map(north, holes))).buffer(0))] for yards in (asphalt, [rings for _, *rings in others])]


def wide_bays(data):
    """The places in buildings.json of the houses whose look sets their windows 3.3 m apart, not 2.9 m like a villa's."""
    files = [ROOT / name for name in ("src/buildings/classify.js", "src/buildings/suburbs.js", "src/buildings/styles.js", "tests/lib/sense.mjs")]
    return set(from_js(files, f"(([{{ settleHeights }}, {{ LOOKS }}, {{ LAMELLA }}, {{ readLayer }}]) => {{ const {{ buildings }} = readLayer('buildings', {json.dumps(str(data))}); settleHeights({{ stats: {{}} }}, buildings); return buildings.flatMap((b, i) => (LOOKS[b.look]?.style === LAMELLA ? [i] : [])); }})(all)"))


def as_drawn(at, home, wide, others):
    """A door as fronts() gives one, where the game draws it: in the middle of a bay of the nearest wall, or of the next bay if a house stands before it (doorsOnWall() in mapped-doors.js), and the way out of that wall."""
    ring = home.exterior.coords  # clockwise, as shape() makes it
    wall = min(map(shapely.LineString, zip(ring, ring[1:])), key=at.distance)
    (ax, ay), (bx, by) = wall.coords
    out = (ay - by) / wall.length, (bx - ax) / wall.length
    bays = max(int(round(wall.length * 50) / 50 / (3.3 if wide else 2.9) + 0.2505), 1)  # baysOf(), BAY and BAY_BIAS in styles.js
    own = min(int(wall.project(at) / wall.length * bays), bays - 1)
    places = [wall.interpolate((min(max(b, 0), bays - 1) + 0.5) / bays, normalized=True).coords[0] for b in (own, own + 1, own - 1)]  # the game counts them the other way round
    before = lambda x, y: shapely.LineString([(x + d * out[0], y + d * out[1]) for d in (0.2, 2.5)]).buffer(0.5, cap_style="flat")  # about as far and as wide as wallsAhead() in party.js looks
    return next((p for p in places if not any(o.intersects(before(*p)) for o in [home, *others])), places[0]), out


def through_gate(door, out, home, ways, ground, others):
    """The shortest straight path from 0.7 m before a door to the street or to paved ground, where way_to() finds the nearest way there closed: through the gap in the hedge."""
    step = shapely.Point(door[0] + 0.7 * out[0], door[1] + 0.7 * out[1])
    paved = shapely.union_all([g.intersection(step.buffer(LONGEST)) for g in (ways, ground)])
    if paved.is_empty or paved.distance(step) < 0.3:
        return None
    for to in sorted(shapely.points(shapely.get_coordinates(paved.boundary.segmentize(0.5))), key=step.distance):
        path = shapely.LineString([door, step, to]).buffer(WIDE / 2, cap_style="flat", join_style="mitre") - paved
        if not any(o.intersects(path) for o in others) and not home.buffer(-0.7).intersects(path):
            return max(polygons(path), key=shapely.area)
    return None


def main(raw, data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    area = ground_of_ours()
    near = area.buffer(100)
    apart = wide_bays(data)
    homes = [(b, g, i in apart) for i, b in enumerate(load("buildings")["buildings"]) if near.intersects(g := shape(b["r"]))]
    walls = shapely.STRtree([g for _, g, _ in homes])
    asphalt, slabs = drawn(area)
    paving = load("garden-paving")
    paving["paved"] = [a for a in paving["paved"] if a[0] != PATHS]
    slabs += [p for _, *rings in paving["paved"] if area.intersects(p := shape(rings))]
    streets = [line(s).buffer(WIDTH.get(s["c"], PATH), cap_style="flat") for s in load("roads")["segments"] if not s.get("tu")]
    ways = shapely.union_all([g for g in [*asphalt, *streets, *ribbons(data)] if area.intersects(g)])
    ground = shapely.union_all(slabs)
    edges = [g for d in load("plot-edges").values() for kind in EDGES for p in d.get(kind, []) if area.intersects(g := shapely.LineString(np.reshape(p[len(p) % 2:], (-1, 2)) / 10).buffer(BESIDE))]  # a wall says first how high it is
    along = shapely.union_all(edges).buffer(STRIP)
    open_ways, open_ground = ways - along, ground - along  # a path that ends right at a fence leads nowhere: the street is on its other side
    trunks = [g for xy in load("trees")["trees"].values() for p in shapely.points(np.reshape(xy, (-1, 2)) / 10) if area.intersects(g := p.buffer(FREE))]
    barred = shapely.STRtree(edges + trunks)
    heights = Ground(raw / "ground")
    at = lambda x, y: heights.at(*TO_CITY.transform(ORIGIN[0] + np.asarray(x) / M_LON, ORIGIN[1] + np.asarray(y) / M_LAT))
    known = from_js([ROOT / f"src/buildings/districts/{name}.js" for name in KNOWN], "all.flatMap((m) => m.default)")
    known = shapely.STRtree(shapely.points(np.reshape(known, (-1, 2)) * [1, -1]))
    doors, paths, none, there, shut_in = [], [], 0, 0, 0
    for k, (b, home, wide) in enumerate(homes):
        if b.get("c") != "detached" or b["h"] <= LOWEST or home.geom_type != "Polygon" or home.area < LEAST or not area.contains(shapely.box(*home.bounds).centroid):
            continue
        others = [homes[i][1] for i in walls.query(home, "dwithin", LONGEST) if i != k]
        foot = float(np.min(at(*np.array(home.exterior.coords).T)))
        fits = lambda x, y: b["h"] / 10 - (float(at([x], [y])[0]) - foot) > ROOM
        shut = others + [barred.geometries[i] for i in barred.query(home, "dwithin", LONGEST + 3)]
        found = [as_drawn(known.geometries[i], home, wide, others) for i in known.query(home, "dwithin", 1)] if b["h"] > LOW else []
        if not found:
            found = [as_drawn(shapely.Point(door), home, wide, others) for door, _ in fronts(home, 1, ways, ground, others, fits)]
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
    print(f"{len(doors)} doors; of these and the known ones {len(paths)} have a path, {there} stand within 1 m of paved ground and {shut_in} find no way; {none} homes have no wall for a door")


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]))
