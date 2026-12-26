"""Rows of parking bays before the slabs of Krokslätts Parkgata, between those south of Hökegårdsgatan and by the brick school and the football ground in Toltorp, in Mölndal, that no map has, and how full they are: into bays.json and car-park-fill.json (T63).

Usage: python3 -I pipeline/toltorp_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photos of 2017 and 2021 (Ortofoto, CC0), read by eye to about half a metre. The asphalt is in asphalt_yards.py.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car
ROWS = [
    (1360, 3348.8, 1367.2, 3355.8, 5, 4), (1410.5, 3393.3, 1418.8, 3400, 5, 3),  # before the long house
    (1442, 3435.2, 1452.4, 3442, 6, 3), (1469.6, 3452.8, 1486.9, 3462.2, 9, 5), (1494, 3468.6, 1500.5, 3472.2, 4, 1), (1424, 3423.4, 1432.8, 3428.8, 5, 2),  # south of the street
    (1617.2, 3422.4, 1648.4, 3436.2, 14, 6), (1582, 3421.2, 1589.3, 3424.5, 4, 2), (1632, 3443.7, 1644, 3448.9, 6, 2),  # below the pre-school
    (1652.5, 3466.5, 1652.2, 3476.8, 5, 3), (1649.8, 3453.3, 1648.9, 3456.2, 2, 2),  # beside the last slab
    (1021.5, 4086.5, 1036, 4100.5, 9, 4), (1042.5, 4106, 1059.5, 4121.5, 10, 4),  # car park of the brick school
    (1576.4, 3595.1, 1598.5, 3603.7, 10, 6, 88), (1523.2, 3594.6, 1528.4, 3597.4, 3, 3),  # between the long slabs south of Hökegårdsgatan
    (1825.6, 3997.7, 1829, 4009.8, 6, 1), (1839.8, 3980.9, 1852, 3993.1, 8, 1),  # car park of the football ground: the rows that the map's aisles do not give; the painted first bay of the double row lies in the game's row north of it
]

if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]), ROWS)
