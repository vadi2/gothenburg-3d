"""Rows of parking bays in the car park between the offices and the railway at Gamla Almedalsvägen in northern Krokslätt, which no map has, and how full they are: into bays.json and car-park-fill.json (T65).

Usage: python3 -I pipeline/krokslatt_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The asphalt is in asphalt_yards.py.
"""
import pathlib, re, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# The row along the long hall of the depot at Nellickevägen: crates and pallets stand there, which car_park_fill.py took for cars
MISREAD = "[17927,-17306,17770,-16358,"

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car, which way they point
ROWS = [
    (2010.6, 2260.9, 2030.5, 2276.6, 10, 10, 62), (2033.2, 2278.8, 2043.8, 2287.2, 6, 0, 58), (2009.5, 2266, 2040.2, 2291.5, 16, 11, 60),  # either side of the low fence in the middle
    (2002, 2274.2, 2033.4, 2300.3, 16, 9, 60), (1998, 2281.4, 2024.5, 2303.5, 13, 7, 58),  # either side of the hedge along the street
    (2028.3, 2244.7, 2042.5, 2275.5, 14, 9, 20),  # along the railway
    (2020.6, 2230.6, 1989.5, 2268.8, 19, 4, 165),  # behind the office
]

if __name__ == "__main__":
    out = pathlib.Path((sys.argv[1:2] or ["public/data"])[0])
    main(out, ROWS)
    fill = out / "car-park-fill.json"
    text, found = re.subn(re.escape(MISREAD) + r"\d+", MISREAD + "0", fill.read_text())
    if found != 1:
        sys.exit(f"{MISREAD} is {found} times in {fill}, not once")
    fill.write_text(text)
