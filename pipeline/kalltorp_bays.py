"""Rows of painted parking bays east of Kålltorp that no map has, and how full they are: into bays.json and car-park-fill.json (T68).

Usage: python3 -I pipeline/kalltorp_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The cars on ground beyond x 3759 without bays are in src/yards/far/kalltorp-from-above.js.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, and how many have a car
ROWS = [
    # In the wood by Härlanda Skogsväg
    (3818.6, -325.0, 3820.3, -306.0, 8, 6),
    (3841.0, -331.0, 3827.5, -307.5, 11, 10),
    (3830.0, -336.3, 3840.0, -335.5, 5, 3),
    # By Delsjön, x 3950 to 3996
    (3956.8, 1711.7, 3952.9, 1737.0, 11, 0),
    (3967.3, 1717.0, 3965.5, 1727.5, 5, 0),
    (3971.5, 1693.3, 3994.5, 1698.2, 10, 0),
    (3973.5, 1701.0, 3994.0, 1705.0, 9, 0),
    (3983.0, 1716.0, 3995.0, 1718.5, 5, 1),
    (3972.0, 1729.0, 3993.0, 1732.5, 9, 2),
    (3962.0, 1740.0, 3989.0, 1744.5, 11, 3),
    (3961.0, 1746.5, 3988.5, 1751.5, 11, 8),
    (3965.7, 1759.5, 3988.0, 1763.5, 9, 5),
]

if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]), ROWS)
