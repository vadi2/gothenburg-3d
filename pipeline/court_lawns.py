"""Lawns and young trees in the courts of Kvillebäcken, which the map leaves blank and the game therefore paves.

Usage: python3 -I pipeline/court_lawns.py [DATA_DIR]   (default: public/data)
Needs: pip install numpy shapely zopfli. Run it after build_city.py; running it again changes nothing.
An air photo shows planted courts inside the blocks (docs/reference/suburbs.md), not their beds: the lawns here fill
what walls, streets and the mapped paths leave free, and the trees stand scattered on them.
"""
import json, pathlib, sys
import numpy as np
import shapely
from shapely.geometry import LineString, Polygon, box

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack

AREA = box(-1345, 1555, -1045, 1838)  # m east and north, the blocks of 2010 to 2015
WALL, STREET, PATH = 3.5, 11.0, 1.4   # m that stay paved: from a wall, and from the middle of a street or path
LEAST = 30.0                          # m2
WALKS = {"footway", "path", "cycleway", "pedestrian", "steps", "service"}
TREE, FROM_EDGE, FROM_WALL = 7.0, 1.5, 6.0  # m between the trees, and from the edge of the lawn and a wall
MADE = "garden"                       # their class; the map has none here


def ring(r):
    return np.reshape(r, (-1, 2)) / 10


def add(data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    land = load("landuse")
    shape = lambda o: Polygon(ring(o["r"][0]), [ring(h) for h in o["r"][1:]]).buffer(0)
    old = [o for o in land["landuse"] if not (o["c"] == MADE and AREA.contains(shape(o)))]
    houses = shapely.union_all([g for g in (Polygon(ring(b["r"][0])).buffer(0) for b in load("buildings")["buildings"]) if g.intersects(AREA)])
    lines = [(s.get("c") in WALKS, LineString(ring(s["p"]))) for s in load("roads")["segments"] if len(s["p"]) >= 4]
    lines = [(walk, line) for walk, line in lines if line.intersects(AREA.buffer(30))]
    streets = shapely.union_all([line for walk, line in lines if not walk])
    taken = [shape(o) for o in old if o["c"] not in ("residential", "commercial", "retail")]
    taken = shapely.union_all([g for g in taken if g.intersects(AREA)])

    lawns = []
    for block in shapely.get_parts(AREA.difference(streets.buffer(STREET))):
        inside = shapely.intersection(houses, block)
        if inside.is_empty:
            continue
        court = inside.convex_hull.difference(houses.buffer(WALL))
        court = court.difference(shapely.union_all([line for walk, line in lines if walk]).buffer(PATH)).difference(taken.buffer(0.3))
        court = court.buffer(-2).buffer(2.6, quad_segs=3).buffer(-0.6, quad_segs=3)  # no slivers, round corners
        for part in shapely.get_parts(court.simplify(0.15)):
            if part.area >= LEAST:
                lawns.append(part)
    dm = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    new = [{"r": [dm(g.exterior), *(dm(h) for h in g.interiors)], "c": MADE} for g in lawns]
    print(f"{len(new)} lawns, {sum(g.area for g in lawns):.0f} m2")
    land["landuse"] = old + new
    path = data / "landuse.json"
    path.write_text(json.dumps(land, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, land)

    # In a list of their own ("young"), the last one, so that they are replaced and not doubled.
    layer, rng = load("trees"), np.random.default_rng(2012)
    trees = {k: p for k, p in layer["trees"].items() if k != "young"}
    stand = [p for flat in trees.values() for p in ring(flat) if AREA.contains(shapely.Point(p))]
    young = []
    for g in lawns:
        room, (x0, y0, x1, y1) = g.buffer(-FROM_EDGE).difference(houses.buffer(FROM_WALL)), g.bounds
        for p in rng.uniform((x0, y0), (x1, y1), (int(g.area / 12), 2)):
            if room.contains(shapely.Point(p)) and all(np.hypot(*(p - q)) >= TREE for q in stand):
                stand.append(p)
                young.append(p)
    print(f"{len(young)} young trees")
    trees["young"] = [int(v) for v in np.round(np.array(young) * 10).ravel()]
    layer["trees"] = trees
    path = data / "trees.json"
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)


if __name__ == "__main__":
    add(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
