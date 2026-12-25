"""Lays out places of which the map has little more than the paths: the southern end of Heden with the grove by the hotel, the yard of Öster om Heden, and
the square and beds round the mirror pool in the Botanical garden, and a playground in Änggården (T46). Rubber, sand and paving on Heden's playground: src/yards/heden-play.js.

Usage: python3 -I pipeline/gardens.py [DATA_DIR]   (default: public/data)
Run after build_city.py; needs numpy and shapely. Running it twice changes nothing. The hedges are in cemetery_hedges.py (BY_EYE).
Source: the aerial photos of 2021 and 2025 (Göteborgs Stad, CC0): each has in the sun what lies in shade in the other. Of the southern corner of Öster om Heden's yard
neither shows much; that the lawns go on there is assumed. Left out there: the coloured rubber under the climbing frames, the steps of the small stage, the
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
    *(("flowerbed", disc(*bed)) for bed in [(-985.5, 2701.7, 2.5), (-988.3, 2707.6, 2.4), (-979.5, 2711.3, 2), (-969.5, 2711.3, 2), (-974.8, 2715.3, 2.5)]),  # and the largest, which the map has
    ("flowerbed", [(-934.2, 2736.8), (-929.4, 2740.8), (-933.1, 2745.5), (-938, 2741.8)]),  # on the bank between the steps
    ("flowerbed", [(-926.6, 2742.6), (-923.9, 2745.2), (-927.3, 2749.3), (-930.3, 2746.9)]),
]
HEDEN_SOUTH = [
    ("gravel", [(689.5, 736), (693.5, 733), (764, 677.5), (767, 681), (785, 707), (794, 719), (802, 729), (807.5, 737.5), (789, 752), (784, 755), (770, 766.5), (767, 768), (757, 768), (749, 765), (742, 762), (733, 759),
                (722, 757), (717, 750), (707, 738), (699, 737)]),  # the whole playground, from the pitches to the car park
    ("gravel", [(767, 682), (798, 657.5), (802, 657), (804, 663), (806, 670), (811, 673), (817, 673), (812, 682), (795, 698), (786, 705), (783, 704)]),  # the preschool's yard
    ("grass", [(786, 705), (796, 702), (806, 716), (814, 721), (804, 729.5), (802, 729)]),
    # The grove between the hotel and Sten Sturegatan, on both sides of the footpath.
    ("grass", [(917, 627), (925, 622), (933, 626), (941, 637), (950, 649), (956.5, 660), (951.4, 662.4), (948, 663.1), (939.6, 670.1), (932.5, 667.5), (921, 664.1), (908, 663), (911, 660), (912, 650), (916, 645), (918.5, 638)]),
    ("grass", [(904, 663), (908, 663), (921, 664.1), (932.5, 667.5), (936, 669), (929, 671), (923, 673.5), (915, 678.5), (906, 683), (904, 683)]),
]
PLAY = [("playground", [(-1048.6, 2897.8), (-1039.8, 2905.5), (-1040, 2918), (-1046, 2931), (-1052, 2933), (-1065, 2917)])]  # sand under trees at Änggårdsgatan
GARDENS = [(shapely.box(-1085, 2887, -1036, 2950), PLAY), (shapely.box(685, 620, 958, 770), HEDEN_SOUTH), (shapely.box(954, 518, 1030, 590), HEDEN), (shapely.box(-1004, 2684, -920, 2752), MIRROR_POOL)]  # m: what of ours lies in the box is made anew
POOLS = {"Spegeldammen": "reflecting_pool"}  # a basin with a rim of stone, on the map a pond

# Paths of the map that would cut into the beds, dm, north up: points that move, and one that comes in between two others.
MOVED = {(-9324, -27480): (-9329, -27477), (-9890, -27011): (-9906, -27003)}
BETWEEN = {((-9851, -26959), (-9670, -27087)): (-9750, -27002)}


def without(rings, beds):
    """Paving with the beds cut out of it. On a slope it would hide them: the game draws squares into the depth buffer once more."""
    left = shapely.Polygon(rings[0], rings[1:]) - shapely.union_all(beds).buffer(-0.1)
    return [r.coords[:-1] for r in (left.exterior, *left.interiors)]


def lay_out(items, box, areas):
    """The items of the landuse layer with this garden behind the mapped lawns in its box, or behind all that is mapped there, marked "new": see pack.py."""
    outline = lambda item: shapely.Polygon(np.reshape(item["r"][0], (-1, 2)) / 10 * (1, -1))
    inside = lambda item: box.contains(outline(item).representative_point())
    items = [a for a in items if not ("new" in a and inside(a))]
    mapped = [k for k, a in enumerate(items) if inside(a)]
    last = max([k for k in mapped if items[k]["c"] == "grass"] or mapped)
    beds = [shapely.Polygon(rings[0]) for kind, *rings in areas if kind == "flowerbed"] + [outline(a) for a in items if a["c"] == "flowerbed" and inside(a)]
    ours = []
    for kind, *rings in areas:
        rings = without(rings, beds) if kind == "plaza" else rings
        ours.append({"r": [dm([(x, -z) for x, z in ring]) for ring in rings], "c": kind, "new": 1})
    return items[:last + 1] + ours + items[last + 1:]


def round_the_beds(path):
    points = [MOVED.get(p, p) for p in zip(path[::2], path[1::2])]
    for k in range(len(points) - 1, 0, -1):
        if (points[k - 1], points[k]) in BETWEEN:
            points.insert(k, BETWEEN[points[k - 1], points[k]])
    return [v for p in points for v in p]


def main(data):
    def change(name, edit):
        layer = json.loads((data / f"{name}.json").read_text())
        edit(layer)
        pack.write_layer(data / f"{name}.json", layer)

    def landuse(layer):
        for box, areas in GARDENS:
            layer["landuse"] = lay_out(layer["landuse"], box, areas)

    def water(layer):
        for w in layer["water"]:
            w["c"] = POOLS.get(w.get("n"), w["c"])

    def roads(layer):
        for s in layer["segments"]:
            s["p"] = round_the_beds(s["p"])

    change("landuse", landuse)
    change("water", water)
    change("roads", roads)
    print(sum(len(areas) for _, areas in GARDENS), "areas")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
