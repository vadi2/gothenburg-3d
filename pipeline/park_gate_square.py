"""Linnéplatsen, the way into Slottsskogen: the paving of the square goes on past the end of the street up to the park, round the northern end of the lawn, where the map has
nothing and the game grew grass. Read off the city's aerial photo of 2025 (Göteborgs Stad, CC0), good to about half a metre; src/core/street-stone.js picks the stone.
The streets and the walk there: pipeline/seen_streets.py.
The red crossing that the map has in the middle of it is not there in the photo: one paving from edge to edge.

Usage: python3 -I pipeline/park_gate_square.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm
from crossing_marks import KEYS

# x east and z south of Gustaf Adolfs torg, m: along the street, the old edge of the square, round the lawn, down the eastern side of the walk and back under its edge, across the end of the walk.
GATE = [(-923.8, 1860.2), (-920, 1856.8), (-913, 1857.7), (-903.8, 1863), (-897.5, 1867.5), (-891.9, 1870.6), (-888.2, 1877.6), (-910.5, 1872), (-911.5, 1877.4), (-913.5, 1884.1),
        (-916.9, 1886.3), (-917.7, 1890), (-918.9, 1895), (-920.6, 1898.8), (-922.6, 1898.2), (-921.4, 1892.5), (-919.7, 1886.7), (-916.6, 1874.2), (-921.6, 1873.2), (-922.5, 1870)]
CROSSING = (-9051, -18649)  # dm, as in the map


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    items = layer["landuse"]
    area = {"r": [dm([(x, -z) for x, z in GATE])], "c": "plaza", "new": 1}  # see pack.py
    if area not in items:
        items.append(area)
        pack.write_layer(path, layer)

    path = data / "furniture.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    for key in KEYS:  # after a new build all crossings are in the first list, until crossing_marks.py has sorted them
        points = layer["points"].get(key, [])
        at = next((i for i in range(0, len(points), 2) if tuple(points[i:i + 2]) == CROSSING), None)
        if at is not None:
            del points[at:at + 2]
            pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
