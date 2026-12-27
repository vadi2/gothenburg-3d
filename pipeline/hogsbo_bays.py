"""Rows of parking bays by the long hall in Högsbo and at the works south of it that no map has, and how full they are: into bays.json and car-park-fill.json (T61).

Usage: python3 -I pipeline/hogsbo_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The asphalt is in asphalt_yards.py.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car
ROWS = [
    (-1592.6, 4359.5, -1594.8, 4384, 10, 2), (-1575.6, 4374, -1579, 4392, 7, 2),  # south of the long hall
    (-1475, 4564, -1469.2, 4606, 17, 15), (-1464.7, 4552, -1461.8, 4573, 8, 7), (-1458.2, 4577, -1456.2, 4609.5, 13, 12), (-1452.4, 4570, -1450, 4606, 14, 13),  # behind the great hall
    (-1600.5, 4454, -1596.3, 4478, 9, 6),  # between the two halls
]

if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]), ROWS)
