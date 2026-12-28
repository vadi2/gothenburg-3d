"""Rows of parking bays beside the slabs of Övre Johanneberg and in the yard behind Viktor Rydbergsgatan that no map has, and how full they are: into bays.json and car-park-fill.json (T51).

Usage: python3 -I pipeline/johanneberg_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The asphalt is in asphalt_yards.py.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car, which way they point if not square to the row
ROWS = [
    (959.8, 1979.1, 960, 2007.9, 13, 7), (960.2, 2015.7, 960.2, 2035.3, 9, 6),  # Spaldingsgatan, west of the northern slab; a path goes through between the two
    (960, 2095.4, 960, 2152.6, 24, 13),  # and of the southern one
    (883.8, 1901, 901, 1892, 8, 2, 90), (904.8, 1891.5, 904.8, 1920.5, 13, 6, 15), (903.9, 1966, 903.9, 1993.7, 12, 4),  # Rosensköldsgatan: along the way in, and west of the slabs
    (934.7, 1999.5, 935, 2018.7, 7, 5, 145),  # east of its turning place
    (710.8, 1596.3, 711, 1603.9, 4, 2), (714.1, 1608.3, 719.1, 1607.6, 3, 1),  # the yard behind Viktor Rydbergsgatan
]

if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]), ROWS)
