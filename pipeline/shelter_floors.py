"""The ground under bus shelters that stand on asphalt (T16): the yards of `landuse.json` have a hole the size of every building, and through that of a shelter, which has no
floor, the lawn below shows. Closes those holes. Running it again changes nothing.

Usage: python3 pipeline/shelter_floors.py [DATA_DIR]   (default: public/data; after the scripts that cut buildings out of the yards)
"""
import json, pathlib, sys

from shapely import STRtree
from shapely.geometry import Polygon

import pack

SAME = 0.5  # so much of the hole is the shelter's own: the map's outline and the hole are a little apart


def fix(landuse, buildings):
    """Takes the holes out of landuse. Returns how many."""
    ring = lambda r: Polygon(list(zip(r[::2], r[1::2]))).buffer(0)
    shelters = [ring(b["r"][0]) for b in buildings if b.get("c") == "shelter" and len(b["r"][0]) >= 6]
    near, closed = STRtree(shelters), 0

    def floor(r):
        hole = ring(r) if len(r) >= 6 else None
        return hole is not None and any(hole.intersection(shelters[j]).area > SAME * hole.area for j in near.query(hole))

    for l in landuse:
        if l["c"] != "asphalt" or len(l["r"]) < 2:
            continue
        kept = [h for h in l["r"][1:] if not floor(h)]
        closed += len(l["r"]) - 1 - len(kept)
        l["r"][1:] = kept
    return closed


if __name__ == "__main__":
    data = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data")
    layer = json.loads((data / "landuse.json").read_text())
    print(fix(layer["landuse"], json.loads((data / "buildings.json").read_text())["buildings"]), "floors under shelters laid")
    pack.write_layer(data / "landuse.json", layer)
