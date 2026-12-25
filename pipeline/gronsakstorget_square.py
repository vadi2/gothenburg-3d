"""Makes Grönsakstorget the grey asphalt it is on the city's aerial photo of 2025 (CC0), instead of a square of pale slabs.

Usage: python3 -I pipeline/gronsakstorget_square.py [DATA_DIR]   (default: public/data)
Run after build_city.py. What stands on the square: src/landmarks/gronsakstorget.js. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

CORNER = [-407, -5181]  # the first corner of the square, in decimetres
SQUARE = 8  # as "yard": still a square on the map panel (src/ui/map/pack.js) and for people (src/features/people.js)


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    square = next((s for s in layer["landuse"] if s["c"] in ("plaza", "asphalt") and s["r"][0][:2] == CORNER), None)
    if square is None:
        sys.exit(f"no square with a corner at {CORNER}: mapped anew?")
    square.update(c="asphalt", yard=SQUARE)
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
