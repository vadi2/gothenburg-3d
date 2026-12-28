"""Two rows of parking bays by Slättadammsgatan and those north of the garages, and how full they are: into bays.json and car-park-fill.json (T73).

Usage: python3 -I pipeline/slatta_damm_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The asphalt is in asphalt_yards.py.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car, and which way they lie
ROWS = [
    (-2866.5, -2712.2, -2848.4, -2728.2, 9, 3, 131.3),
    (-2310.5, -2369.3, -2272, -2362.3, 17, 3), (-2269.5, -2361.8, -2247.5, -2358.5, 10, 3), (-2241.5, -2357.6, -2214, -2354.5, 12, 3), (-2207.5, -2354, -2170, -2350.6, 16, 8), (-2163, -2349.9, -2081.5, -2343.2, 34, 20),
]

if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]), rows=ROWS)
