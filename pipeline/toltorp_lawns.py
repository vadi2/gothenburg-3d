"""Cuts lanes and yards out of the map's lawn between the long slabs south of Hökegårdsgatan in Toltorp (T63): it was drawn from house to house, across the lane with its parking bays and the seats.

Usage: python3 -I pipeline/toltorp_lawns.py [DATA_DIR]   (default: public/data; needs shapely)
Run it after build_city.py and before asphalt_yards.py, whose YARDS it cuts out: that script lays asphalt only where there is no lawn. Running it again changes nothing.
"""
import json, pathlib, sys

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from asphalt_yards import YARDS, dm, outline
from car_park_ground import shape

NAMES = ["court of the long slab with the corner house", "lane and bays north of the second slab", "seats on the lawn between the slabs"]
SMALL = 5  # m2


def main(data="public/data"):
    path = pathlib.Path(data) / "landuse.json"
    layer, out, cut = json.loads(path.read_text(encoding="utf-8")), [], 0
    yards = shapely.union_all([outline(YARDS[name]) for name in NAMES])
    for item in layer["landuse"]:
        lawn = shape(item["r"]) if item["c"] == "grass" else None
        if lawn is None or lawn.intersection(yards).area < SMALL:  # what rounding leaves after the first run is less
            out.append(item)
            continue
        cut += 1
        parts = sorted((p for p in shapely.get_parts(lawn.difference(yards)) if p.geom_type == "Polygon" and p.area > SMALL), key=lambda p: -p.area)
        # the largest piece keeps the lawn's place and number, the others are new: see pack.py
        out += [{**item, "r": [dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors)], **({"new": 1} if k else {})} for k, p in enumerate(parts)]
    layer["landuse"] = out
    pack.write_layer(path, layer)
    print(f"{cut} lawns cut")


if __name__ == "__main__":
    main(*sys.argv[1:])
