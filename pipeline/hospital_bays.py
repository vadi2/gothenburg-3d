"""Rows of parking bays round Sahlgrenska's northern houses that no map has, and how full they are: into bays.json and car-park-fill.json (T60).

Usage: python3 -I pipeline/hospital_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The asphalt is in asphalt_yards.py.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car, then which way they point if they are not square to the row
ROWS = [
    # north of the laboratories: beside the island, two rows back to back, along the lawn on both sides; then the half-round place. The map has the first and the last two bays along the lawn
    (-395.2, 2216.8, -388, 2209.4, 5, 5), (-389.2, 2224.6, -379.4, 2216, 6, 5), (-384.6, 2229.4, -378.4, 2223, 4, 3), (-404.2, 2225, -406, 2234.6, 4, 4, 135), (-396.2, 2237.5, -391.3, 2246.1, 5, 5),
    (-433.4, 2208.4, -431.4, 2206.8, 2, 2), (-428.6, 2205.4, -425.8, 2205.1, 2, 2), (-419.9, 2206.7, -418.2, 2208.6, 2, 2), (-416.2, 2218.6, -417.4, 2221, 2, 2),
    # behind the old brick house on Per Dubbsgatan, and by the hospital's northern corner: both rows on the western side a metre nearer to the lane than they are, where the game's ground is level.
    # In the yard only the bays nearest the lane show: there the ground slopes up to 2 m over a bay, where in reality a wall holds it. The rest fill by themselves once it is level
    (-435.3, 2564.2, -397.7, 2576.7, 17, 17),
    (-229.2, 2531.6, -243.3, 2560.2, 14, 11), (-219.8, 2537.6, -223, 2544.6, 4, 3),
]

if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]), ROWS)
