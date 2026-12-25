"""Paves the terraces of the restaurant by the big pond in Slottsskogen (T60), where the map has nothing but the park: round the house in the west and south as far as the shore, and by the path in the north.

Usage: python3 -I pipeline/pond_terraces.py public/data          after garden_paving.py; twice changes nothing
Traced on the city's aerial photo of 2025 (CC0). The tables that stand there: src/yards/pond-terraces.js.
"""
import json, pathlib, sys
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack
from build_city import dm
from car_park_ground import polygons, shape

RED = 2  # their kind in src/features/garden-paving.js: reddish slabs
CANOPY = (-1179.8, 2697.4)  # was a grey hall in the map: a roof on posts, src/features/landmarks/pond-canopy.js, with the slabs going on under it
SHORE = 0.4  # m of grass and stones left along the water

# x east, z south, in metres; the second ring and on are holes: planted beds
TERRACES = [
    [[(-1176, 2624), (-1184, 2627), (-1196, 2628.5), (-1205, 2633), (-1218, 2641), (-1217, 2658), (-1210, 2670), (-1206, 2670.5), (-1201.5, 2672.5), (-1201.3, 2680), (-1204.5, 2683), (-1205, 2690), (-1210.5, 2697), (-1214.5, 2704), (-1213, 2709), (-1205, 2709.5),
      (-1200, 2712), (-1191, 2712.3), (-1185, 2710.8), (-1183.3, 2707.3), (-1179.3, 2702.6), (-1175.5, 2694.5), (-1176.8, 2692.8), (-1186.5, 2686.3), (-1183.5, 2679.7), (-1189.8, 2672), (-1190, 2665), (-1183.5, 2651), (-1188, 2649.8), (-1183, 2640.7), (-1180.5, 2639.5), (-1181, 2634)],
     [(-1197.4, 2641.6), (-1195.3, 2641.4), (-1194.7, 2645), (-1196, 2649.6), (-1197.6, 2649.6)]],
    [[(-1155, 2603), (-1151.2, 2603.4), (-1145.5, 2607.5), (-1143.2, 2610.5), (-1143.8, 2612.3), (-1147.2, 2615.8), (-1154, 2622), (-1168, 2629), (-1176.5, 2632.5), (-1176, 2624), (-1167, 2619), (-1160, 2614), (-1156, 2608)]],
]


def main(out):
    out = pathlib.Path(out)
    read = lambda name, key: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))[key]
    plan = [Polygon([(x, -z) for x, z in outer], [[(x, -z) for x, z in h] for h in holes]) for outer, *holes in TERRACES]
    ours = unary_union(plan).buffer(0.5)
    houses = [h for h in (shape(b["r"]) for b in read("buildings", "buildings")) if h.intersects(ours) and not h.contains(Point(CANOPY[0], -CANOPY[1]))]
    pond = [shape(a["r"]) for a in read("water", "water") if a.get("n") == "Stora dammen"]
    cut = unary_union([*(h.buffer(0.1, join_style="mitre") for h in houses), *(w.buffer(SHORE) for w in pond)])
    paved = [p.normalize() for t in plan for p in polygons(t.difference(cut).simplify(0.1)) if p.area > 5]
    path = out / "garden-paving.json"
    paving = json.loads(path.read_text(encoding="utf-8"))
    paving["paved"] = [r for r in paving["paved"] if not ours.contains(shape(r[1:]))] + [[RED, *(dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors))] for p in paved]
    path.write_text(pack.in_lines(paving), encoding="utf-8")
    print(f"{len(paved)} terraces, {sum(p.area for p in paved):.0f} m2")


if __name__ == "__main__":
    main(*sys.argv[1:2])
