"""Rows of painted parking bays at the works along the railway, beyond the northern edge of the map, that no map has, and how full they are: into bays.json and car-park-fill.json (T65).

Usage: python3 -I pipeline/railway_works_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The cars on ground without bays are in src/yards/railway-works.js.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car, and which way slanted ones point
ROWS = [
    (-746.2, -2954.8, -663.4, -2975.8, 34, 6),
    (-735.2, -3008.4, -684.4, -3022.0, 21, 10),
    (-772.0, -2988.4, -763.0, -2948.0, 17, 15),
    (-762.2, -2991.4, -755.2, -2964.2, 11, 5),
    (-703.4, -3061.4, -683.8, -3066.6, 8, 6),
    (-655.3, -3076.2, -648.4, -3050.3, 11, 3),
    (-641.4, -3024.9, -640.1, -3017.3, 3, 3),
    (-637.2, -3008.5, -632.8, -2988.8, 8, 2),
    (-622.1, -2976.8, -605.3, -2981.9, 7, 6),
    (-621.1, -2965.7, -599.9, -2971.5, 9, 9),
    (-595.3, -2985.9, -592.0, -2974.3, 5, 5),
    (-689.1, -2777.0, -654.1, -2787.7, 15, 5),
    (-657.3, -2726.6, -626.5, -2735.5, 13, 9),
    (-655.5, -2714.9, -623.9, -2724.0, 14, 11),
    (-651.5, -2711.2, -624.7, -2718.2, 12, 9),
    (-646.3, -2700.7, -614.9, -2708.9, 13, 11),
    (-632.9, -2700.5, -631.0, -2686.5, 6, 5),
    (-627.3, -2699.5, -625.1, -2687.9, 5, 5),
    (-619.1, -2741.5, -614.4, -2714.9, 11, 7),
    (-579.4, -2698.6, -578.0, -2691.1, 4, 4),
    (-584.1, -2687.4, -571.5, -2689.3, 6, 6),
    (-573.5, -2789.6, -551.1, -2794.9, 9, 6),
    (-559.3, -2732.4, -550.5, -2734.5, 4, 4, 125),
    (-598.8, -2885.1, -571.2, -2888.5, 11, 11),
    (-624.0, -2870.7, -617.8, -2846.9, 10, 6),
    (-538.4, -2860.5, -531.6, -2828.2, 14, 10),
    (-528.7, -2857.1, -526.2, -2845.2, 5, 5),
    (-523.8, -2835.0, -522.1, -2824.8, 4, 4),
    (-526.5, -2864.2, -511.2, -2868.1, 6, 4),
    (-513.8, -2819.7, -500.2, -2822.8, 6, 6),
    (-500.7, -2803.5, -490.8, -2806.1, 5, 5),
]

if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]), ROWS)
