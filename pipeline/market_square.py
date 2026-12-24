"""Paves Kungstorget from the market hall to the quay of the moat: setts, where the map data has a garden and nothing else.

Usage: python3 -I pipeline/market_square.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Read off the city's aerial photo of 2025, in which there is no lawn on the square: the trees stand between the
parked cars and in a paved half-ring with benches. The rows of cars are in src/traffic/kungstorget.js. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# Metres east and north, from the south-west corner of the hall's square round by the bridge; the south and the east are the edge of the quay.
CORNERS = [(27.9, -459.5), (113.6, -410.2), (116.6, -408.4), (124, -404), (140, -424), (150.5, -417), (153, -405), (159, -412.5), (167.3, -417.6), (162.4, -425.2),
           (159.8, -433.8), (158.9, -440.2), (156.1, -447.3), (136.6, -535.5), (35.8, -520.7), (41.7, -511.4), (36.4, -488.4)]
GARDEN = (514, -4856)  # where the outline of the map's garden begins, in decimetres


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    square = {"r": [dm(CORNERS)], "c": "plaza"}
    layer["landuse"] = [a for a in layer["landuse"] if not (a["c"] == "garden" and tuple(a["r"][0][:2]) == GARDEN)]
    if square not in layer["landuse"]:
        layer["landuse"].append(square)
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
