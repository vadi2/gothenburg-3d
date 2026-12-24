"""Lawns and young trees in courts which the map leaves blank and the game therefore paves: Kvillebäcken, Pennygången.

Usage: python3 -I pipeline/court_lawns.py [DATA_DIR]   (default: public/data)
Needs: pip install numpy shapely zopfli. Run it after build_city.py; running it again changes nothing.
Photos show planted courts inside the blocks (docs/reference/suburbs.md), not where each bed ends: the lawns here fill
what walls, streets and the mapped paths leave free, and the trees stand scattered on them.
"""
import json, pathlib, sys
import numpy as np
import shapely
from shapely.geometry import LineString, Polygon, box

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack

# Where (m east and north), then the m that stay paved from the middle of a street, the m between the trees, and a seed.
# A mapped garden must not lie wholly inside an area: it would be taken for one of ours.
AREAS = [
    (box(-1345, 1555, -1045, 1838), 11.0, 7.0, 2012),  # Kvillebäcken, the blocks of 2010 to 2015
    # Pennygången, 1960 to 1964 and about 2020, without the court in the north-east, which is mapped
    (Polygon([(-3165, -3505), (-2958, -3545), (-2945, -3660), (-2830, -3690), (-2835, -3748), (-3172, -3690)]), 8.5, 12.0, 1964),
]
WALL, PATH = 3.5, 1.4                 # m that stay paved: from a wall, and from the middle of a path
LEAST = 30.0                          # m2
WALKS = {"footway", "path", "cycleway", "pedestrian", "steps", "service"}
FROM_EDGE, FROM_WALL = 1.5, 6.0       # m from a tree to the edge of the lawn and to a wall
MADE = "garden"                       # their class


def ring(r):
    return np.reshape(r, (-1, 2)) / 10


def shape(o):
    return Polygon(ring(o["r"][0]), [ring(h) for h in o["r"][1:]]).buffer(0)


def lawns_in(area, street, land, buildings, segments):
    houses = shapely.union_all([g for g in buildings if g.intersects(area)])
    lines = [(walk, line) for walk, line in segments if line.intersects(area.buffer(30))]
    streets = shapely.union_all([line for walk, line in lines if not walk])
    taken = shapely.union_all([g for g in land if g.intersects(area)])
    lawns = []
    for block in shapely.get_parts(area.difference(streets.buffer(street))):
        inside = shapely.intersection(houses, block)
        if inside.is_empty:
            continue
        court = inside.convex_hull.intersection(block).difference(houses.buffer(WALL))
        court = court.difference(shapely.union_all([line for walk, line in lines if walk]).buffer(PATH)).difference(taken.buffer(0.3))
        court = court.buffer(-2).buffer(2.6, quad_segs=3).buffer(-0.6, quad_segs=3)  # no slivers, round corners
        for part in shapely.get_parts(court.simplify(0.15)):
            if part.area >= LEAST:
                lawns.append(part)
    return lawns, houses


def trees_on(lawns, houses, stand, apart, seed):
    rng, young = np.random.default_rng(seed), []
    for g in lawns:
        room, (x0, y0, x1, y1) = g.buffer(-FROM_EDGE).difference(houses.buffer(FROM_WALL)), g.bounds
        for p in rng.uniform((x0, y0), (x1, y1), (int(g.area / 12), 2)):
            if room.contains(shapely.Point(p)) and all(np.hypot(*(p - q)) >= apart for q in stand):
                stand.append(p)
                young.append(p)
    return young


def add(data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    land, layer = load("landuse"), load("trees")
    old = [o for o in land["landuse"] if not (o["c"] == MADE and any(area.buffer(0.2).contains(shape(o)) for area, *_ in AREAS))]
    taken = [shape(o) for o in old if o["c"] not in ("residential", "commercial", "retail")]
    buildings = [Polygon(ring(b["r"][0])).buffer(0) for b in load("buildings")["buildings"]]
    segments = [(s.get("c") in WALKS, LineString(ring(s["p"]))) for s in load("roads")["segments"] if len(s["p"]) >= 4]
    # The trees in a list of their own ("young"), the last one, so that they are replaced and not doubled.
    trees = {k: p for k, p in layer["trees"].items() if k != "young"}

    lawns, young = [], []
    for area, street, apart, seed in AREAS:
        here, houses = lawns_in(area, street, taken, buildings, segments)
        stand = [p for flat in trees.values() for p in ring(flat) if area.contains(shapely.Point(p))]
        planted = trees_on(here, houses, stand, apart, seed)
        print(f"{len(here)} lawns, {sum(g.area for g in here):.0f} m2, {len(planted)} young trees")
        lawns += here
        young += planted

    dm = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    land["landuse"] = old + [{"r": [dm(g.exterior), *(dm(h) for h in g.interiors)], "c": MADE} for g in lawns]
    trees["young"] = [int(v) for v in np.round(np.array(young) * 10).ravel()]
    layer["trees"] = trees
    for name, content in (("landuse", land), ("trees", layer)):
        path = data / f"{name}.json"
        path.write_text(json.dumps(content, separators=(",", ":"), ensure_ascii=False))
        pack.write_bin(path, content)


if __name__ == "__main__":
    add(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
