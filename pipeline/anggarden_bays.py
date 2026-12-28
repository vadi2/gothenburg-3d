"""Rows of parking bays in Änggården that no map has, and how full they are: into bays.json and car-park-fill.json (T61).

Usage: python3 -I pipeline/anggarden_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The asphalt is in asphalt_yards.py.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car
ROWS = [
    (-1750.4, 3313.2, -1732.9, 3311.8, 8, 7), (-1760.5, 3322.8, -1766.4, 3345.6, 10, 3),  # by the wood between Frölundaborg and the stadium
    (-1179.6, 2962.3, -1172.8, 2966.6, 4, 4), (-1277.6, 3132.9, -1273.6, 3139.3, 4, 2),  # beside the long slab
    (-362.6, 2926.4, -333.8, 2926.4, 13, 13), (-328.8, 2927.2, -324, 2927.2, 3, 3), (-319, 2927.3, -304.6, 2927.4, 7, 7), (-351.6, 2938.2, -306.7, 2939.6, 20, 20),  # the hospital: the rows that no lane of the map serves
]

if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]), ROWS)
