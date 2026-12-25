"""Lays out the garden in the yard of Öster om Heden: lawns, planted beds, the round bed, the sand of the playground (T46).
The map only has its paths and the lawn in the middle; the game paved the rest.

Usage: python3 -I pipeline/heden_garden.py [DATA_DIR]   (default: public/data)
Run after build_city.py; needs shapely. Running it twice changes nothing. The hedges are in cemetery_hedges.py (BY_EYE).
Source: the aerial photos of 2021 and 2025 (Göteborgs Stad, CC0): each has in the sun what lies in shade in the other. Of the southern corner
neither shows much; that the lawns go on there is assumed. Left out: the coloured rubber under the climbing frames and the steps of the small stage.
"""
import json, pathlib, sys

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

YARD = shapely.box(954, -590, 1030, -518)  # m, north up: what of ours lies in here is made anew
disc = lambda x, z, r: list(shapely.Point(x, z).buffer(r, quad_segs=6).exterior.coords)[:-1]
# x east and z south of Gustaf Adolfs torg, m. What comes later lies on top.
AREAS = [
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


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    middle = lambda item: shapely.Polygon([(item["r"][0][i] / 10, item["r"][0][i + 1] / 10) for i in range(0, len(item["r"][0]), 2)]).representative_point()
    items = [a for a in layer["landuse"] if not ("new" in a and YARD.contains(middle(a)))]
    lawn = next(k for k, a in enumerate(items) if a["c"] == "grass" and YARD.contains(middle(a)))
    items[lawn + 1:lawn + 1] = [{"r": [dm([(x, -z) for x, z in ring])], "c": kind, "new": 1} for kind, ring in AREAS]  # behind the mapped lawn, marked "new": see pack.py
    layer["landuse"] = items
    pack.write_layer(path, layer)
    print(len(AREAS), "areas")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
