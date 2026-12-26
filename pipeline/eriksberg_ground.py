"""Takes away the recreation ground that the map has over Eriksberg's old slipway and the pier beside it: the game grew a lawn there.

Usage: python3 -I pipeline/eriksberg_ground.py [DATA_DIR]   (default: public/data)
Run after build_city.py. The slope and the pier themselves: src/bridges/eriksberg-slipway.js. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

INSIDE = (-3318, -990)  # east, north, m


def holds(ring, x, y):
    pts, odd = list(zip(ring[::2], ring[1::2])), False
    for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
        if (ay > y) != (by > y) and x < ax + (y - ay) * (bx - ax) / (by - ay):
            odd = not odd
    return odd


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    x, y = dm([INSIDE])
    kept = [a for a in layer["landuse"] if not (a["c"] == "recreation_ground" and holds(a["r"][0], x, y))]
    if len(kept) < len(layer["landuse"]):
        layer["landuse"] = kept
        pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
