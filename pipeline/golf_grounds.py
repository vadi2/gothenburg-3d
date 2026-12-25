"""The mown ground of the golf course (T46): greens, fairways and tees, as the ground of pitches.

Usage: python3 -I pipeline/golf_grounds.py [DATA_DIR]    (default: public/data; needs shapely)
The landuse layer has them all, but the game draws no lawn that lies on a lawn. So they go into pitches.json, each with its outline and its own surface, cut out around one another
and around the bunkers. The outlines are OpenStreetMap's (ODbL) and fit the aerial photo of 2025 (Ortofoto, Göteborgs Stad, CC0); what the map lacks is taken off that photo, see SEEN.
Run it after pitches.py and golf_bunkers.py; running it again changes nothing.
"""
import json, math, pathlib, sys

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_city import dm, polys

LAID = {"green": "putting", "tee": "teeing", "fairway": "fairway"}  # the first on top
COLLAR = 1.5  # m round a green that are mown like a fairway
SEEN = [  # x, z in m: the practice ground by the greenkeepers' yard, and the practice green by the clubhouse, neither with a flag; and a tee.
    ("teeing", [(3312.8, 2095), (3321.7, 2095.6), (3331.7, 2103.9), (3340.6, 2113.9), (3343.9, 2121.7), (3343.9, 2127.2), (3340.6, 2133.9), (3328.3, 2137.2), (3322.8, 2138.3), (3317.2, 2132.8), (3307.2, 2122.8), (3301.1, 2113.9), (3299.4, 2107.2), (3302.8, 2099.4)]),
    ("putting", [(3436.9 + 7.4 * math.cos(k * math.pi / 8), 2726.1 + 8.4 * math.sin(k * math.pi / 8)) for k in range(16)]),
    ("teeing", [(3658.6, 1577.5), (3661.5, 1576), (3667.5, 1576.4), (3669, 1579), (3668.7, 1587.5), (3666.5, 1589.3), (3660, 1589.4), (3658, 1587)]),
]
GONE = [(3106, 2544), (3668, 1600)]  # x, z of tees that are wood in the photo
LEAST = 6              # m2
ROUND = 2.5            # m, the bends of a mower


def without_holes(p):
    """Pieces of p that have no hole: cut through the middle of each. pitches.json has one ring for each piece of ground."""
    if not p.interiors:
        return [p]
    x0, y0, x1, y1 = p.bounds
    x = shapely.Polygon(p.interiors[0]).centroid.x
    return [r for half in (shapely.box(x0 - 1, y0 - 1, x, y1 + 1), shapely.box(x, y0 - 1, x1 + 1, y1 + 1)) for q in polys(p.intersection(half)) for r in without_holes(q)]


def main(data="public/data"):
    data = pathlib.Path(data)
    areas = {}
    for a in json.loads((data / "landuse.json").read_text())["landuse"]:
        if a["c"] in LAID or a["c"] == "bunker":
            r = a["r"][0]  # without the holes: greens, cut out below, and bunkers, some of them gone
            areas.setdefault(a["c"], []).append(shapely.Polygon([(x / 10, y / 10) for x, y in zip(r[::2], r[1::2])]).buffer(0))
    for name in LAID:
        areas[name] = [p.buffer(-ROUND).buffer(2 * ROUND).buffer(-ROUND) for p in areas[name]]  # nobody mows corners
    seen = [(kind, shapely.Polygon([(x, -z) for x, z in ring])) for kind, ring in SEEN]
    greens = areas["green"]
    areas["fairway"] += [g.buffer(COLLAR) for g in greens]
    taken = shapely.union_all(areas["bunker"])
    found = []
    for name, surface in LAID.items():
        ground = shapely.union_all(areas[name] + [p for kind, p in seen if kind == surface])
        for whole in polys(ground.difference(taken)):
            if any(whole.contains(shapely.Point(x, -z)) for x, z in GONE):
                continue
            for p in without_holes(whole):
                p = p.simplify(0.15)
                if p.area < LEAST:
                    continue
                flag = next((g.centroid for g in greens if name == "green" and p.contains(g.centroid)), None)
                at = flag or p.representative_point()
                found.append([*dm([at.coords[0]]), 1, 1, 0, "golf" if flag else "", surface, dm(p.exterior.coords[:-1])])
        taken = taken.union(ground)
    path = data / "pitches.json"
    pitches = [p for p in json.loads(path.read_text())["pitches"] if p[6] not in LAID.values()] + found
    lines = ",\n".join(json.dumps(p, separators=(",", ":"), ensure_ascii=False) for p in pitches)
    path.write_text(f'{{"pitches":[\n{lines}\n]}}\n')
    for surface in LAID.values():
        print(surface, sum(p[6] == surface for p in found))
    print("flags", sum(p[5] == "golf" for p in found), "of", len(greens), "greens")


if __name__ == "__main__":
    main(*sys.argv[1:])
