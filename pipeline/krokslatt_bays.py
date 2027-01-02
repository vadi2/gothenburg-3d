"""Rows of parking bays in two car parks, between the offices and the railway at Gamla Almedalsvägen in northern Krokslätt and by the slab on Meijerbergsgatan, which no map has, and how full they are: into bays.json and car-park-fill.json (T65).

Usage: python3 -I pipeline/krokslatt_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The asphalt is in asphalt_yards.py.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# All painted bays of the depot at Nellickevägen: bare on the photo, or with crates and pallets on them, which car_park_fill.py took for cars
NO_CARS = ["17911,-16683,17957,-16967", "17927,-17306,17770,-16358", "17949,-16416,17898,-16095", "18022,-16833,17964,-16465", "18040,-16946,18026,-16861", "18090,-17257,18050,-17001"]

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car, which way they point
ROWS = [
    (2010.6, 2260.9, 2030.5, 2276.6, 10, 10, 62), (2033.2, 2278.8, 2043.8, 2287.2, 6, 0, 58), (2009.5, 2266, 2040.2, 2291.5, 16, 11, 60),  # either side of the low fence in the middle
    (2002, 2274.2, 2033.4, 2300.3, 16, 9, 60), (1998, 2281.4, 2024.5, 2303.5, 13, 7, 58),  # either side of the hedge along the street
    (2028.3, 2244.7, 2042.5, 2275.5, 14, 9, 20),  # along the railway
    (2020.6, 2230.6, 1989.5, 2268.8, 19, 4, 165),  # behind the office
    (1142.4, 1957.4, 1150.2, 1970, 5, 4, 30),  # Meijerbergsgatan, between the slab and the aisle of its car park; off the photo of 2025
]

if __name__ == "__main__":
    out = pathlib.Path((sys.argv[1:2] or ["public/data"])[0])
    main(out, ROWS)
    fill = out / "car-park-fill.json"
    lines = [line for line in fill.read_text().splitlines(True) if not any(line.startswith(f"[{row},") for row in NO_CARS)]
    at = next(i for i, line in enumerate(lines) if line.startswith("[17914,"))  # one of the rows next to them: the rest keeps its order
    fill.write_text("".join([*lines[:at], *(f"[{row},0],\n" for row in NO_CARS), *lines[at:]]))
