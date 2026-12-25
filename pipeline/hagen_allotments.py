"""Lays the allotments of Hagen, just beyond the old edge of the map: beds between Långedragsvägen and the tram, 85 by 40 m.
Outline read off the city's aerial photo of 2025 (Göteborgs Stad, CC0). src/yards/allotments.js puts plots on it.

Usage: python3 -I pipeline/hagen_allotments.py [DATA_DIR]   (default: public/data)
Run after build_city.py; needs shapely. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

OUTLINE = [(-4167, 3133.5), (-4150, 3167), (-4236, 3216.5), (-4254, 3182)]  # x east and z south of Gustaf Adolfs torg, m


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    area = {"r": [dm([(x, -z) for x, z in OUTLINE])], "c": "allotments", "new": 1}
    if area not in layer["landuse"]:
        layer["landuse"].append(area)
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
