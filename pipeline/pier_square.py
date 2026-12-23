"""Makes the ground of Stenpiren, round the travel centre, a square: Overture has only the footpaths across it.

Usage: python3 -I pipeline/pier_square.py [DATA_DIR]   (default: public/data)
Run after build_city.py. The outline follows the shore of water.json and the middle of the service road behind the terminal, in the
metres of build_city.py. What it is paved with: src/core/pier-paving.js. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

OUTLINE = [(-505.4, -92.1), (-489.7, -96.2), (-484.0, -98.0), (-484.0, -106.0), (-488.0, -107.0), (-501.0, -113.0), (-508.0, -119.0), (-515.0, -124.0), (-524.0, -128.0), (-532.0, -134.0), (-537.0, -139.0), (-561.0, -165.0),
           (-567.0, -170.0), (-587.0, -155.5), (-583.4, -148.4), (-586.3, -136.3), (-597.3, -102.9), (-583.9, -106.7), (-582.3, -100.3), (-613.0, -91.8),
           (-599.5, -66.1)]


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    square = {"r": [dm(OUTLINE)], "c": "plaza"}
    if square not in layer["landuse"]:
        layer["landuse"].append(square)
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
