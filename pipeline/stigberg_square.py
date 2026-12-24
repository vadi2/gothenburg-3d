"""Stigbergstorget: paves the ground round its two kiosks, where the map has nothing and the game grew grass, and opens the bed of trees in the square.
Both read off the city's aerial photo of 2025 (Göteborgs Stad, CC0), good to about a metre. src/core/street-stone.js picks the stone.

Usage: python3 -I pipeline/stigberg_square.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# x east and z south of Gustaf Adolfs torg, m.
KIOSKS = [(-1996, 938.8), (-1971.5, 928.6), (-1967.5, 938.5), (-1970.4, 941.1), (-1988.6, 950.2), (-1991, 950.2)]  # along the footway, the trees, the edge of the car park, the corner of Allmänna vägen
BED = [(-1944.5, 921.5), (-1936.5, 919), (-1934, 931), (-1935.5, 941.5), (-1939.5, 942)]
SQUARE = [-19338, -9146]  # its first corner in the map, dm


def flat(points):
    return dm([(x, -z) for x, z in points])


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    items = layer["landuse"]
    (square,) = [item for item in items if item["c"] == "plaza" and item["r"][0][:2] == SQUARE]
    square["r"] = [square["r"][0], flat(BED)]
    area = {"r": [flat(KIOSKS)], "c": "plaza", "new": 1}  # see pack.py
    if area not in items:
        items.insert(items.index(square) + 1, area)
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
