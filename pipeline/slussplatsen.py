"""Slussplatsen: takes the map's flat sheet of water out, where src/features/landmarks-city/slussplatsen.js builds the fountain, and sets the four old lanterns
round it, which the map has not. Their places: two in the city's aerial photos of 2019 and 2021 (feet, shadows), two in a photograph (docs/reference/slussplatsen.md).

Usage: python3 -I pipeline/slussplatsen.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

POOL = [3588, 26]  # its first corner in the map, dm
LANTERNS = [(3584, 71), (3596, 20), (3448, -21), (3433, 29)]  # dm, y north


def main(data):
    path = data / "water.json"
    layer = json.loads(path.read_text())
    layer["water"] = [w for w in layer["water"] if w.get("r", [[]])[0][:2] != POOL]
    pack.write_layer(path, layer)

    path = data / "furniture.json"
    layer = json.loads(path.read_text())
    lamps = layer["points"]["street_lamp"]
    there = set(zip(lamps[::2], lamps[1::2]))
    new = [v for at in LANTERNS if at not in there for v in at]
    if new:
        lamps += new
        pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
