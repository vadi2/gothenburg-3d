"""Adds the garages, sheds, halls and small houses of Krokslätt that Overture's map misses (docs/reference/molndalsvagen.md).

Usage: python3 -I pipeline/krokslatt_sheds.py [DATA_DIR]   (default: public/data; twice changes nothing)

krokslatt-sheds.json has one house a line: r: outline in dm, x east and y north; h: height in dm; c: class; k: roof colour.
"""
import json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack
from roof_colours import middle_m


def shape(b):
    return shapely.make_valid(shapely.Polygon(np.array(b["r"][0]).reshape(-1, 2)))


def main(data):
    sheds = json.loads(pathlib.Path(__file__).with_name("krokslatt-sheds.json").read_text())
    city, colours = (json.loads((data / f"{name}.json").read_text()) for name in ("buildings", "roofs"))
    old = city["buildings"]
    known = {tuple(b["r"][0]) for b in old}
    tree = shapely.STRtree([shape(b) for b in old])
    behind, roofs = {}, []  # behind: number of the nearest house -> the new ones that follow it in the file
    for s in sheds:
        if tuple(s["r"]) in known:
            continue
        new = {"r": [s["r"]], "h": s["h"], "c": s["c"], "new": 1}  # "new": see pack.py
        at = int(tree.nearest(shape(new)))
        behind.setdefault(at, []).append(new)
        roofs.append({"p": list(middle_m(new)), "k": s["k"]})
    city["buildings"] = [b for i, o in enumerate(old) for b in (o, *behind.get(i, []))]
    colours["roofs"] = sorted(colours["roofs"] + roofs, key=lambda r: (r["p"][0] // 256, r["p"][1], r["p"][0]))
    pack.write_layer(data / "buildings.json", city)
    pack.write_layer(data / "roofs.json", colours)
    print(f"{len(roofs)} of {len(sheds)} houses added")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
