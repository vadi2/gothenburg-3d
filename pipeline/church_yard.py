"""Lays gravel in front of the cathedral: pink-beige in photos of 2023, lawn with narrow paths in the map data.

Usage: python3 -I pipeline/church_yard.py [DATA_DIR]   (default: public/data)
Run after build_city.py. The outline follows the lawns of the map and runs under the front of the church
(src/features/landmarks/domkyrkan.js), in the metres of build_city.py. Running it twice changes nothing.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

CENTRE, HEADING = (-111.7, -299.1), math.radians(6.62)  # of the cathedral
# Metres out from its centre towards the choir, and to the south: along the church, then round the lawns to Västra Hamngatan.
CORNERS = [
    (-5, -13.5), (-5, 15.2), (-12.1, 16.5), (-17.9, 14.8), (-24.8, 7.3), (-27.9, 6.3), (-31.3, 8.5), (-50.4, 34.9), (-54.2, 33.6), (-51.5, 29.7), (-38.2, 6.8), (-36.7, 3.4),
    (-36.6, 2.6), (-37.7, -0.8), (-39.9, -3.4), (-41.8, -4.4), (-60.4, -9.4), (-60.6, -11.6), (-50.1, -10.6), (-46, -10.4), (-38, -11), (-30, -11.6), (-20, -14.2), (-12, -14.6),
]


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    cos, sin = math.cos(HEADING), math.sin(HEADING)
    yard = {"r": [dm([(CENTRE[0] + a * cos + b * sin, CENTRE[1] + a * sin - b * cos) for a, b in CORNERS])], "c": "gravel"}
    if yard not in layer["landuse"]:
        layer["landuse"].append(yard)
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
