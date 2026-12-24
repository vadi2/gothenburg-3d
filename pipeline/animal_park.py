"""The animal park in Slottsskogen: the fences round the pens on the ridge and the children's zoo where the city surveyed them, and the pen each kind
of animal lives in (T46). Not in it: the fences at the seals, the penguins and the geese.

Usage: python3 -I pipeline/animal_park.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely)
Sources: Baskarta SHP by Göteborgs Stad (CC0): lines of the types "Staket" and "Mur". Which animal is where: points and signboards in
OpenStreetMap (ODbL), read on 24 December 2026; ANIMALS has a spot in each pen at or near them, src/features/animal-park.js the animals without
one. How many there are is not in either.
Writes animal-park.json, all in decimetres: fences {kind: [[x, y, ...]]} pens {animal: [x, y, ...]} gates [[x, y]] and closed [[x, y, ...]], the ground
where no visitor comes. A pen is the ground one can reach from the animal's point without crossing a fence, a wall, water or a house,
or an opening narrower than 2 m; that of the sheep also ends at PADDOCK, drawn by hand.
"""
import json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from cemetery_hedges import surveyed

# Metres east and north. In "tall": deer, elk, pigs and sheep, with what closes their pens towards the path. "low": the children's zoo and its riding ring.
TALL, LOW = shapely.box(-1710, -2482, -1455, -2128), shapely.box(-1490, -2522, -1372, -2418)
NOT_HERE = shapely.box(-1510, -2425, -1470, -2370)  # the garden of a cottage
WALL = shapely.box(-1625, -2380, -1470, -2290)      # the wall along the path that closes the pens in the south: too low for deer, so the game puts a fence on it (assumed)
ANIMALS = {"deer": (-1659, -2210), "pig": (-1613, -2366), "sheep": (-1600, -2345), "gute": (-1552, -2357), "elk": (-1603, -2425)}
GATES = [(-1517, -2353), (-1515, -2204)]  # private ones, from OpenStreetMap: closed. The first stands in a gap that the survey leaves
GAP = [(-1519.4, -2354.2), (-1514.6, -2351.6)]
SLIT = [(-1672.8, -2254.6), (-1672.6, -2255.3)]     # between the ends of two fences, wide enough for a bike
PADDOCK = shapely.box(-1613, -2378, -1555, -2322)  # the sheep's grass under the rocks: up to the houses, where the survey shows no fence
REACH = 1.0       # m, an opening narrower than twice this is a gate
SHORTEST = 1.0    # m


def main(raw="data-raw", out="public/data"):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    fence, wall = (np.array(list(surveyed(raw, kind))) for kind in ("Staket", "Mur"))
    tall = shapely.union_all([*shapely.intersection(fence, TALL.difference(NOT_HERE).difference(LOW)), *shapely.intersection(wall, WALL), shapely.LineString(GAP)])
    tall = tall.union(shapely.snap(shapely.LineString(SLIT), shapely.MultiPoint([c for p in shapely.get_parts(shapely.line_merge(tall)) for c in (p.coords[0], p.coords[-1])]), 0.4))
    low = shapely.union_all(shapely.intersection(fence, LOW))

    def solid(layer, key, test=lambda o: True):
        rings = [shapely.Polygon(np.reshape(o["r"][0], (-1, 2)) / 10) for o in json.loads((out / f"{layer}.json").read_text())[key] if o.get("r") and test(o)]
        return shapely.union_all([shapely.make_valid(p) for p in rings if p.intersects(TALL)])
    shut = shapely.union_all([tall.buffer(REACH), solid("water", "water").buffer(0.5), solid("buildings", "buildings").buffer(0.8)])
    parts = shapely.get_parts(TALL.difference(shut))
    # Everything behind the fences: what cannot be reached from outside with the gates shut
    behind = [p for p in shapely.get_parts(TALL.difference(tall.buffer(0.6))) if not p.intersects(TALL.boundary) and p.area > 20]
    pens = {}
    for name, at in ANIMALS.items():
        pen = min(parts, key=lambda p: p.distance(shapely.Point(at)))
        if name == "sheep":
            pen = max(shapely.get_parts(pen.intersection(PADDOCK)), key=shapely.area)
        pen = shapely.Polygon(pen.exterior).simplify(0.4)
        print(f"{name}: {pen.area:.0f} m2, {pen.distance(shapely.Point(at)):.1f} m from its point")
        pens[name] = pen

    closed = [shapely.Polygon(p.exterior).simplify(0.4) for p in shapely.get_parts(shapely.union_all([p.buffer(0.7) for p in behind] + [p.buffer(REACH + 0.7) for p in pens.values()])) if p.area > 60]
    closed += [shapely.Polygon(p.exterior) for p in shapely.get_parts(shapely.polygonize(shapely.get_parts(low.buffer(0.3).boundary))) if 200 < p.area < 5000][:1]  # the ponies' ring
    print("closed:", [round(p.area) for p in closed])
    flat = lambda c: [int(v) for v in np.round(np.array(c) * 10).ravel()]
    lines = lambda g: sorted(flat(p.simplify(0.15).coords) for p in shapely.get_parts(shapely.line_merge(g)) if p.length >= SHORTEST)
    data = {"fences": {"tall": lines(tall), "low": lines(low)}, "pens": {k: flat(p.exterior.coords) for k, p in pens.items()}, "closed": [flat(p.exterior.coords) for p in closed], "gates": [flat([g]) for g in GATES]}
    (out / "animal-park.json").write_text(json.dumps(data, separators=(",", ":")) + "\n")
    print(f"tall {tall.length:.0f} m, low {low.length:.0f} m, {(out / 'animal-park.json').stat().st_size / 1e3:.1f} kB")


if __name__ == "__main__":
    main(*sys.argv[1:])
