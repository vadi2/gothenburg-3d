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
    tree = shapely.STRtree([shape(b) for b in old])
    behind, roofs = {}, {}  # behind: number of the nearest house -> the new ones that follow it in the file
    for s in sheds:
        new = {"r": [s["r"]], "h": s["h"], "c": s["c"], "new": 1}  # "new": see pack.py
        over = tree.query(shape(new).representative_point(), predicate="within")
        if len(over):  # there already, perhaps moved a little off a street since
            new = old[over[0]]
        else:
            behind.setdefault(int(tree.nearest(shape(new))), []).append(new)
        roofs[middle_m(new)] = s["k"]
    city["buildings"] = [b for i, o in enumerate(old) for b in (o, *behind.get(i, []))]
    kept = [r for r in colours["roofs"] if tuple(r["p"]) not in roofs]
    colours["roofs"] = sorted(kept + [{"p": list(p), "k": k} for p, k in roofs.items()], key=lambda r: (r["p"][0] // 256, r["p"][1], r["p"][0]))
    pack.write_layer(data / "buildings.json", city)
    pack.write_layer(data / "roofs.json", colours)
    print(f"{sum(map(len, behind.values()))} of {len(sheds)} houses added")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
