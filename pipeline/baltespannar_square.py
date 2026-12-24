"""Paves the square of Bältespännarparken by Kungsportsavenyen: setts round the fountain, lawn and thin paths in the map data.

Usage: python3 -I pipeline/baltespannar_square.py [DATA_DIR]   (default: public/data)
Run after build_city.py. The outline is read off the city's plan of the park, laid over the map by its lamps, the statue and the two beds
beside it; on the side of the street it runs on until under the pavement. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

CORNERS = [(271.9, -458.9), (298.0, -438.4), (332.8, -461.6), (294.4, -488.4)]  # metres east and north: west, north, east, south


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    square = {"r": [dm(CORNERS)], "c": "plaza"}
    if square not in layer["landuse"]:
        layer["landuse"].append(square)
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
