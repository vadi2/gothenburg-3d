"""Paves the ground between Stora Teatern and Kungsportsavenyen: setts in photos of 2025, lawn in the map data.

Usage: python3 -I pipeline/theatre_square.py [DATA_DIR]   (default: public/data)
Run after build_city.py. The outline runs from under the front of the theatre (src/features/landmarks/stora-teatern.js) to under the
pavement of the street, in the metres of build_city.py. How far the setts reach to either side is a guess. Running it twice changes nothing.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

CENTRE, HEADING = (228.9, -519.1), math.radians(39.8)  # of the theatre
CORNERS = [(22, -17), (22, 17), (46.3, 17), (48, -17)]  # metres out from its centre towards the street, and along the front


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    cos, sin = math.cos(HEADING), math.sin(HEADING)
    square = {"r": [dm([(CENTRE[0] + a * cos + b * sin, CENTRE[1] + a * sin - b * cos) for a, b in CORNERS])], "c": "plaza"}
    if square not in layer["landuse"]:
        layer["landuse"].append(square)
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
