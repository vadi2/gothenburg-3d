"""Paves the forecourt of the park hotel on Södra Vägen up to its walls. The map leaves the planted strips and the terraces out of the square,
and there the game grew grass; src/features/landmarks/liseberg-forecourt.js puts the beds on the paving.

Usage: python3 -I pipeline/hotel_forecourt.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Towards the street and the cycle path the outline stays as mapped. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

FROM, TO = (1582.6, -1768.0), (1591.9, -1667.7)  # metres east and north; between these two corners the outline runs under the hotel
UNDER = [(1587.5, -1762.5), (1579.5, -1751.0), (1582.5, -1740.0), (1579.0, -1728.0), (1567.0, -1722.0), (1571.5, -1710.0), (1585.0, -1714.0), (1594.0, -1709.0), (1594.0, -1667.9)]
BY_PATH = ((1535.7, -1724.2), (1532.8, -1717.0))  # and between these two straight on: the bed there stands on the paving too


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    find = lambda ring, corner: next((i for i in range(0, len(ring), 2) if ring[i:i + 2] == dm([corner])), None)
    square = next(l for l in layer["landuse"] if l["c"] == "pedestrian" and None not in (find(l["r"][0], FROM), find(l["r"][0], TO)))
    ring = square["r"][0]
    points = [ring[i:i + 2] for i in range(0, len(ring), 2)]
    at = lambda corner: points.index(dm([corner]))
    keep = points[at(FROM):] + points[:at(FROM)]  # from the south-east corner on, along the street, to the north-east one
    keep = keep[:keep.index(dm([TO])) + 1]
    a, b = (keep.index(dm([c])) for c in BY_PATH)
    keep = keep[:a + 1] + keep[b:]
    square["r"][0] = [v for p in keep for v in p] + [v for c in reversed(UNDER) for v in dm([c])]
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
