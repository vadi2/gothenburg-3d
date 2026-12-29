"""Grass on the wild bank in Frihamnen, south of the harbour pool, which the map leaves blank and the game therefore paves.

Usage: python3 -I pipeline/frihamnen_ground.py [DATA_DIR]   (default: public/data)
Run after build_city.py. The outline is read off the city's aerial photo of 2025 (CC0), in the metres of build_city.py; the high grass that stands there is
WILD in src/bridges/frihamnen-shore.js. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# The side towards the water runs just outside the edge: a gap would show the bare ground.
BANK = [(-618, 1024), (-616.8, 1005), (-626.7, 977.2), (-629.3, 974.6), (-636.4, 974.6), (-643.1, 955.8), (-649.8, 955.2), (-677.1, 873.5), (-691.4, 828.2),
        (-699.5, 799.5), (-718.7, 740.4), (-727, 738), (-722, 776), (-707, 822), (-700, 846), (-691, 868), (-680, 904), (-670, 940), (-664, 962), (-657, 985), (-650, 995), (-641, 1017), (-636, 1021)]


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    bank = {"r": [dm(BANK)], "c": "meadow"}
    if bank not in layer["landuse"]:
        layer["landuse"].append(bank)
        pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
