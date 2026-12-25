"""Bjurslätts Torg: paves the square between its houses, where the map has only the lawns and paths and the game grew a meadow, and lays the gravel under its picnic tables.
Read off the city's aerial photo of 2025 (Göteborgs Stad, CC0), good to about half a metre.

Usage: python3 -I pipeline/bjurslatts_square.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm
from merge_layers import inside

# x east and z south of Gustaf Adolfs torg, m. Along the footway of Karl Staaffsgatan, down the fronts of the three houses, and round the pavilion.
SQUARE = [(-2392.6, -2516.5), (-2342.5, -2501.2), (-2341.5, -2492), (-2355, -2442), (-2417, -2461), (-2406.5, -2494), (-2409.5, -2508), (-2396, -2503.8)]
GRAVEL = [(-2378.2, -2506.7), (-2346, -2496.1), (-2353.4, -2492.3), (-2362, -2489.8), (-2365.4, -2493.8), (-2371, -2496.4), (-2378.8, -2497)]
LAWNS = 6  # of the map, in the square


def flat(points):
    return dm([(x, -z) for x, z in points])


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    items = layer["landuse"]
    lawns = [item["r"][0] for item in items if item["c"] == "grass" and all(inside((x / 10, -y / 10), SQUARE) for x, y in zip(item["r"][0][::2], item["r"][0][1::2]))]
    if len(lawns) != LAWNS:
        sys.exit(f"{len(lawns)} lawns in the square, not {LAWNS}")
    for rings, kind in (([flat(SQUARE), flat(GRAVEL), *lawns], "plaza"), ([flat(GRAVEL)], "gravel")):
        area = {"r": rings, "c": kind, "new": 1}  # see pack.py
        if area not in items:
            items.append(area)
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
