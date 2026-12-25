"""Lays out two gardens of which the map has little more than the paths: the yard of Öster om Heden, and the square and beds round the mirror pool in
the Botanical garden (T46).

Usage: python3 -I pipeline/gardens.py [DATA_DIR]   (default: public/data)
Run after build_city.py; needs numpy and shapely. Running it twice changes nothing. The hedges are in cemetery_hedges.py (BY_EYE).
Source: the aerial photos of 2021 and 2025 (Göteborgs Stad, CC0): each has in the sun what lies in shade in the other. Of the yard's southern corner
neither shows much; that the lawns go on there is assumed. Left out: the coloured rubber under the climbing frames, the steps of the small stage, the
curved benches between the round beds, and the new house south-west of them, which the map lacks too: gravel lies there, as in 2021.
"""
import json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

disc = lambda x, z, r: list(shapely.Point(x, z).buffer(r, quad_segs=6).exterior.coords)[:-1]
# x east and z south of Gustaf Adolfs torg, m. What comes later lies on top.
HEDEN = [
    ("grass", [(956, 561.8), (961.4, 555.2), (964.4, 552.2), (973.4, 545.6), (977, 544.4), (977, 549.8), (974, 552.2), (973.4, 557.6), (974.6, 563.6), (970.4, 567.8), (970.4, 570.8), (971, 575), (972.8, 578.6),
               (965, 579.8), (964.4, 571.4), (960.8, 566.6), (956, 563.3)]),  # west, round the round bed
    ("grass", [(982.1, 539.2), (988.6, 534.7), (995, 532.5), (999, 531.5), (996, 535), (991.8, 535), (989.1, 537.6), (988.9, 540.8), (991.5, 544.3), (986.6, 542.7)]),  # by the climbing frame
    ("grass", [(1000.7, 525.8), (1003.1, 522.2), (1004.9, 522.8), (1005.2, 526.4), (1003.1, 531.8), (1000.4, 531.2)]),
    ("grass", [(976.3, 574.6), (982.1, 572.9), (989.8, 569.4), (994.3, 565.2), (997.6, 561.7), (1000.8, 555.9), (1006.6, 547.6), (1011.7, 546.9), (1016.2, 551.4), (1010.4, 555.9), (1000.1, 563), (983.4, 577.1), (976, 585)]),  # south
    ("playground", [(1006, 520.5), (1008.5, 519.4), (1011.4, 521), (1012.2, 524.8), (1014.9, 525.7), (1020.4, 533.4), (1016.2, 534.7), (1013.3, 537.9), (1012.7, 541.8), (1010.4, 543.1), (1000.5, 542.4), (997.5, 539), (1000.1, 535), (1005.3, 528.9)]),
    ("gravel", disc(992.1, 538.9, 3.6)),
    ("gravel", disc(989.2, 561.7, 3.4)),
    ("gravel", disc(965.4, 562.5, 4.9)),
    ("flowerbed", disc(965.4, 562.5, 1.6)),
    ("flowerbed", disc(973.8, 572.6, 1.8)),
    ("flowerbed", [(983.4, 558.2), (978.3, 559.8), (977.3, 563.6), (980.2, 564.3), (980.2, 570.4), (986, 569.4), (988.9, 566.5), (984.1, 563.6)]),  # between the paths
    ("flowerbed", [(1014.9, 525.4), (1021.3, 533.8), (1025.2, 539.2), (1026.5, 538.6), (1022.6, 531.5), (1016.2, 524.4)]),  # along the terraces
]

POOL = [(-938.1, 2734.6), (-941.6, 2739.1), (-969.8, 2721.3), (-964, 2713.4)]  # as on the map
MIRROR_POOL = [
    ("gravel", [(-996, 2710), (-992, 2699), (-988, 2694), (-980.3, 2684.5), (-971, 2692.5), (-960.5, 2701.3), (-964.7, 2708.7), (-974.3, 2721.7), (-984.9, 2734.4), (-998, 2725.5), (-1002, 2717)]),
    ("plaza", [(-984.1, 2696.8), (-977.1, 2701.1), (-966.6, 2710.5), (-964.7, 2708.7), (-961.1, 2711.3), (-933.5, 2734.1), (-921.5, 2743.9), (-927.5, 2751.2), (-942.3, 2741.8), (-971.1, 2724.2),
               (-974.7, 2721.8), (-976.1, 2718.7), (-976.6, 2717.4), (-984.7, 2712.6), (-990.5, 2709), (-987.4, 2703.4)], POOL),  # pale stone, up both flights of steps
    *(("flowerbed", disc(*bed)) for bed in [(-985.5, 2701.7, 2.5), (-978.8, 2704.1, 3), (-988.3, 2707.6, 2.4), (-979.5, 2711.3, 2), (-969.5, 2711.3, 2), (-974.8, 2715.3, 2.5)]),
    ("flowerbed", [(-934.2, 2736.8), (-929.4, 2740.8), (-933.1, 2745.5), (-938, 2741.8)]),  # on the bank between the steps
    ("flowerbed", [(-926.6, 2742.6), (-923.9, 2745.2), (-927.3, 2749.3), (-930.3, 2746.9)]),
]
GARDENS = [(shapely.box(954, -590, 1030, -518), HEDEN), (shapely.box(-1004, -2752, -920, -2684), MIRROR_POOL)]  # m, north up: what of ours lies in the box is made anew
POOLS = {"Spegeldammen": "reflecting_pool"}  # a basin with a rim of stone, on the map a pond

# Paths of the map that would cut into the beds, dm, north up: a point that moves, and one that comes in between two others.
MOVED = {(-9324, -27480): (-9329, -27477)}
BETWEEN = {((-9851, -26959), (-9670, -27087)): (-9750, -27002)}


def rings_of(p):
    return [p.exterior, *p.interiors]


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    for box, areas in GARDENS:
        beds = shapely.union_all([shapely.Polygon(rings[0]) for kind, *rings in areas if kind == "flowerbed"]).buffer(-0.1)
        areas = [(kind, *(r.coords[:-1] for r in rings_of(shapely.Polygon(rings[0], rings[1:]) - beds))) if kind == "plaza" else (kind, *rings) for kind, *rings in areas]
        inside = lambda item: box.contains(shapely.Polygon(np.reshape(item["r"][0], (-1, 2)) / 10).representative_point())
        items = [a for a in layer["landuse"] if not ("new" in a and inside(a))]
        last = max(k for k, a in enumerate(items) if a["c"] == "grass" and inside(a))
        items[last + 1:last + 1] = [{"r": [dm([(x, -z) for x, z in ring]) for ring in rings], "c": kind, "new": 1} for kind, *rings in areas]  # behind the mapped lawns, marked "new": see pack.py
        layer["landuse"] = items
        print(len(areas), "areas")
    pack.write_layer(path, layer)

    path = data / "water.json"
    layer = json.loads(path.read_text())
    for w in layer["water"]:
        w["c"] = POOLS.get(w.get("n"), w["c"])
    pack.write_layer(path, layer)

    path = data / "roads.json"
    layer = json.loads(path.read_text())
    for s in layer["segments"]:
        points = [MOVED.get(p, p) for p in zip(s["p"][::2], s["p"][1::2])]
        for k in range(len(points) - 1, 0, -1):
            if (points[k - 1], points[k]) in BETWEEN:
                points.insert(k, BETWEEN[points[k - 1], points[k]])
        s["p"] = [v for p in points for v in p]
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
