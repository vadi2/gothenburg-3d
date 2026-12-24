"""Closes the holes that the map data has in squares where shelters and other open roofs stand: grass showed under them.

Usage: python3 -I pipeline/square_shelters.py [DATA_DIR]   (default: public/data)
Run after every script that changes the ground or the buildings. A hole goes when an open roof covers most of it.
Running it twice changes nothing.
"""
import json, pathlib, sys

import shapely
from shapely.geometry import Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

OPEN = {"roof", "carport", "shelter"}  # as in src/core/passage-search.js
PAVED = {"plaza", "pedestrian"}


def poly(r):
    return Polygon(list(zip(r[::2], r[1::2]))).buffer(0)


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    roofs = [poly(b["r"][0]) for b in json.loads((data / "buildings.json").read_text())["buildings"] if b.get("c") in OPEN]
    tree = shapely.STRtree(roofs)
    closed = 0
    for area in layer["landuse"]:
        if area["c"] not in PAVED or len(area["r"]) < 2:
            continue
        kept = []
        for r in area["r"][1:]:
            hole = poly(r)
            under = any(roofs[i].intersection(hole).area > 0.6 * hole.area for i in tree.query(hole))
            closed += under
            if not under:
                kept.append(r)
        area["r"][1:] = kept
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)
    print(f"{closed} holes under open roofs closed")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
