"""Takes out the lawns that inner_yards.py found where cafés have their tables: on the city's aerial photo of 2025 (Göteborgs Stad, CC0) the hedges round them look like grass (T47).

Usage: python3 -I pipeline/cafe_ground.py [DATA_DIR]   (default: public/data)
Run it after inner_yards.py. A second run changes nothing.
"""
import json, pathlib, sys

from shapely.geometry import Point

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from car_park_ground import shape

LAWNS = [(-867, 1340)]  # x east, z south, in metres: Linnégatan, before the house of 1968


def main(out):
    path = pathlib.Path(out) / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    kept = [o for o in layer["landuse"] if not (o.get("yard") and o["c"] == "grass" and any(shape(o["r"]).contains(Point(x, -z)) for x, z in LAWNS))]
    print(f"{len(layer['landuse']) - len(kept)} lawns taken out")
    if len(kept) < len(layer["landuse"]):
        layer["landuse"] = kept
        pack.write_layer(path, layer)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "public/data")
