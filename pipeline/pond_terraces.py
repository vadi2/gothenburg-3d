"""Paves the terraces of the restaurant by the big pond in Slottsskogen (T60), where the map has nothing but the park: round the house in the west and south as far as the shore, and by the path in the north.
The Botanical Garden's work yard too: the map has one lawn there, and asphalt_yards.py leaves lawns alone. And places of slabs before villas in the west of Tuve.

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

ASPHALT, RED = 0, 2  # their kind in src/features/garden-paving.js: asphalt, reddish slabs
CANOPY = (-1179.8, 2697.4)  # was a grey hall in the map: a roof on posts, src/features/landmarks/pond-canopy.js, with the slabs going on under it
SHORE = 0.4  # m of grass and stones left along the water

# x east, z south, in metres; the second ring and on are holes: planted beds
YARDS = [
    [[(-954.3, 2652), (-947.4, 2649.9), (-946, 2651), (-936, 2640), (-925, 2629.5), (-914, 2618), (-908, 2611), (-905, 2606), (-901, 2607), (-903, 2614), (-902, 2620), (-898, 2628), (-892, 2635), (-888, 2641), (-889, 2646), (-891.5, 2650), (-891.5, 2657), (-903, 2658.5), (-904, 2666), (-908, 2670), (-911, 2672), (-918, 2665), (-935, 2665), (-941, 2664.3), (-956.4, 2654.5)]],  # behind the garden's office
    [[(-908, 2670), (-904, 2666), (-903, 2658.5), (-891.5, 2657), (-869.5, 2658.9), (-857, 2659.6), (-856.5, 2671.5), (-859.6, 2673), (-861.3, 2694), (-873, 2693), (-910.3, 2690.8)]],  # between the old glasshouses
]
TERRACES = [
    [[(-1176, 2624), (-1184, 2627), (-1196, 2628.5), (-1205, 2633), (-1218, 2641), (-1217, 2658), (-1210, 2670), (-1206, 2670.5), (-1201.5, 2672.5), (-1201.3, 2680), (-1204.5, 2683), (-1205, 2690), (-1210.5, 2697), (-1214.5, 2704), (-1213, 2709), (-1205, 2709.5),
      (-1200, 2712), (-1191, 2712.3), (-1185, 2710.8), (-1183.3, 2707.3), (-1179.3, 2702.6), (-1175.5, 2694.5), (-1176.8, 2692.8), (-1186.5, 2686.3), (-1183.5, 2679.7), (-1189.8, 2672), (-1190, 2665), (-1183.5, 2651), (-1188, 2649.8), (-1183, 2643), (-1175, 2645), (-1172.5, 2641), (-1180, 2637.8), (-1181, 2634)],
     [(-1197.4, 2641.6), (-1195.3, 2641.4), (-1194.7, 2645), (-1196, 2649.6), (-1197.6, 2649.6)]],
    [[(-1155, 2603), (-1151.2, 2603.4), (-1145.5, 2607.5), (-1143.2, 2610.5), (-1143.8, 2612.3), (-1147.2, 2615.8), (-1154, 2622), (-1168, 2629), (-1176.5, 2632.5), (-1176, 2624), (-1167, 2619), (-1160, 2614), (-1156, 2608)]],
]
# Reddish slabs before and behind villas in the west of Tuve, beyond the old edge of the map
TERRACES += [
    [[(-3290, -3421), (-3283, -3426), (-3279, -3422), (-3274, -3405), (-3281, -3403), (-3288, -3414)]], [[(-3309, -3383), (-3301, -3399), (-3293, -3393), (-3290, -3390), (-3290, -3381), (-3300, -3381)]],
    [[(-3339, -3275), (-3329, -3283), (-3320, -3275), (-3331, -3266)]], [[(-3331, -3264), (-3323, -3273), (-3316, -3266), (-3325, -3258)]],
    [[(-3478, -3283), (-3476, -3274), (-3463, -3279), (-3470, -3283)]], [[(-3677, -3406), (-3670, -3409), (-3669, -3405), (-3673, -3402.5)]], [[(-3774, -3292), (-3765, -3292), (-3765, -3290), (-3774, -3290)]],
]


def main(out):
    out = pathlib.Path(out)
    read = lambda name: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))
    plan = [(kind, Polygon([(x, -z) for x, z in outer], [[(x, -z) for x, z in h] for h in holes])) for kind, areas in ((ASPHALT, YARDS), (RED, TERRACES)) for outer, *holes in areas]
    ours = unary_union([t for _, t in plan]).buffer(0.5)
    houses = [h for h in (shape(b["r"]) for b in read("buildings")["buildings"]) if h.intersects(ours) and not h.contains(Point(CANOPY[0], -CANOPY[1]))]
    pond = [shape(a["r"]) for a in read("water")["water"] if a.get("n") == "Stora dammen"]
    cut = unary_union([*(h.buffer(0.1, join_style="mitre") for h in houses), *(w.buffer(SHORE) for w in pond)])
    paved = [(kind, p.normalize()) for kind, t in plan for p in polygons(t.difference(cut).simplify(0.1)) if p.area > 5]
    paving = read("garden-paving")
    paving["paved"] = [r for r in paving["paved"] if not ours.contains(shape(r[1:]))] + [[kind, *(dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors))] for kind, p in paved]
    (out / "garden-paving.json").write_text(pack.in_lines(paving), encoding="utf-8")
    print(f"{len(paved)} areas, {sum(p.area for _, p in paved):.0f} m2")


if __name__ == "__main__":
    main(*sys.argv[1:2])
