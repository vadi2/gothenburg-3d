"""Grass on the wild bank in Frihamnen, south of the harbour pool, which the map leaves blank and the game therefore paves.

Usage: python3 -I pipeline/frihamnen_ground.py [DATA_DIR]   (default: public/data)
Run after build_city.py. The outline is read off the city's aerial photo of 2025 (CC0), in the metres of build_city.py; the high grass that stands there is
WILD in src/bridges/frihamnen-shore.js. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

BANK = [(-618, 1024), (-617.7, 1005), (-627.6, 977.2), (-630.2, 974.6), (-637.3, 974.6), (-644, 957), (-650.7, 956), (-678, 873.5), (-692.3, 828.2), (-700.4, 799.5), (-719.6, 740.4),
        (-727, 738), (-722, 776), (-707, 822), (-700, 846), (-691, 868), (-680, 904), (-670, 940), (-664, 962), (-657, 985), (-650, 995), (-641, 1017), (-636, 1021)]


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    bank = {"r": [dm(BANK)], "c": "meadow"}
    if bank not in layer["landuse"]:
        layer["landuse"].append(bank)
        pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
