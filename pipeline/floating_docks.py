"""Closes the holes that the map data has in the river where the two floating docks of Ringön lie: the game built stone quays round them.

Usage: python3 -I pipeline/floating_docks.py [DATA_DIR]   (default: public/data)
Run after build_city.py. The docks themselves are in src/landmarks/floating-docks.js. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

BOX = (5570, 12950, 6130, 13930)  # dm: x from, y from, x to, y to; a hole goes when all of it lies in here


def main(data):
    path = data / "water.json"
    layer = json.loads(path.read_text())
    closed = 0
    for area in layer["water"]:
        if len(area.get("r", [])) < 2:
            continue
        kept = [r for r in area["r"][1:] if not (min(r[::2]) >= BOX[0] and min(r[1::2]) >= BOX[1] and max(r[::2]) <= BOX[2] and max(r[1::2]) <= BOX[3])]
        closed += len(area["r"]) - 1 - len(kept)
        area["r"][1:] = kept
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)
    print(f"{closed} holes for floating docks closed")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
