"""Fills the nine fields of stone in Guldhedstorget: the map has them as holes in the square, so they were lawn.

Usage: python3 -I pipeline/guldhedstorget_square.py [DATA_DIR]   (default: public/data)
Run after build_city.py. The red bands between them are drawn by src/features/guldhedstorget.js. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

CORNER = [-107, -19872]  # the first corner of the square, in decimetres


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    square = next((s for s in layer["landuse"] if s["c"] == "plaza" and s["r"][0][:2] == CORNER), None)
    if square is None:
        sys.exit(f"no square with a corner at {CORNER}: mapped anew?")
    square["r"] = square["r"][:1]
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
