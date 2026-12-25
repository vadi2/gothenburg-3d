"""Rows of parking bays by the depot and in the crane yard in Brunnsbo that no map has, and how full they are: into bays.json and car-park-fill.json (T72).

Usage: python3 -I pipeline/brunnsbo_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The asphalt of the car park before the depot is in src/yards/brunnsbo-play.js.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car, and which way slanted ones point
ROWS = [
    (1104.2, -1948.9, 1118.2, -1965, 9, 9), (1124.9, -1975.1, 1126.5, -1977.8, 2, 2),  # behind the fence of the depot
    (1097.2, -1932, 1130.9, -1973.3, 21, 13, 170), (1106.2, -1927.8, 1138.8, -1968.6, 18, 12, 112),  # before it, on both sides of a lane
    (1109.3, -1896.7, 1120.6, -1887, 6, 6),  # south of the street
    (1414.1, -2577.6, 1423.8, -2575.9, 5, 5), (1428.9, -2573.2, 1437, -2571, 4, 4), (1442.8, -2569.1, 1450.6, -2566.7, 4, 4),  # the crane yard, before the halls
]

if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]), ROWS)
