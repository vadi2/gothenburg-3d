"""Squares that the map lacks, after photos (docs/reference/harbour.md). Adds them to landuse.json; harmless to run twice.

Usage: python3 -I pipeline/add_squares.py [DATA_DIR]   (default: public/data)
Run after build_city.py.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

# Outlines in decimetres, x east, y north, like all data. Along the water they follow the shore of water.json.
SQUARES = {
    "Stenpiren": [
        -5054, -921, -5995, -661, -6130, -918, -5823, -1003, -5839, -1067, -5973, -1029, -5863, -1363, -5834, -1484,
        -5870, -1555, -5810, -1740, -5725, -1780, -5610, -1650, -5320, -1340, -5240, -1280, -5080, -1190, -4990, -1110, -4850, -1050, -4850, -985,
    ],
}


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    have = {tuple(a["r"][0]) for a in layer["landuse"]}
    layer["landuse"] += [{"r": [ring], "c": "plaza"} for ring in SQUARES.values() if tuple(ring) not in have]
    path.write_text(json.dumps(layer, separators=(",", ":")))
    pack.write_bin(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
