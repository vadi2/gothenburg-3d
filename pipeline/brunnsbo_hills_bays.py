"""Rows of parking bays on the hills north of Brunnsbo, and how full they are: into bays.json and car-park-fill.json (T72).

Usage: python3 -I pipeline/brunnsbo_hills_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The asphalt is in asphalt_yards.py.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car, and which way slanted ones point
ROWS = [
    # the large car park on Poesigatan, columns from west to east
    (256.5, -3014, 256.5, -2991.5, 10, 2), (269, -3019, 269, -2991, 12, 5), (274.7, -3022.5, 274.7, -2991, 13, 5), (285.6, -3023, 285.6, -2991, 13, 4), (291, -3021, 291, -2991, 13, 4), (302.2, -3019.5, 302.2, -2991, 12, 6),
    (307.6, -3018, 307.6, -2991, 11, 2), (319, -3018, 319, -2992, 11, 4), (324.5, -3017.5, 324.5, -2992, 11, 4), (341.3, -3012, 341.3, -2991.5, 9, 3), (353, -3000, 353, -2991, 4, 3),
    # before the three slabs, from north to south
    (368, -2972.5, 395.5, -2972.5, 12, 11), (368, -2961.2, 395.5, -2961.2, 12, 4), (368, -2955.6, 398, -2955.6, 13, 4), (368, -2944, 385, -2944, 8, 3), (368, -2920.6, 390.5, -2920.6, 10, 7),
    (394, -2916.6, 409, -2916.6, 7, 5), (394, -2905.4, 410.5, -2905.4, 7, 3), (394, -2899.7, 411, -2899.7, 8, 3), (394, -2888, 413, -2888, 8, 3), (394, -2882.7, 413.5, -2882.7, 8, 2), (394, -2871.4, 414.5, -2871.4, 9, 1),
    (394, -2866, 416, -2866, 10, 4), (394, -2854, 421, -2854, 12, 7),
    (420, -2828.5, 437, -2828.5, 8, 2), (420, -2822.4, 440, -2822.4, 9, 4), (420, -2811.6, 446, -2811.6, 11, 6), (420, -2805.7, 449, -2805.7, 13, 6), (420, -2794.6, 456.5, -2794.6, 16, 4),
    (422, -2760.6, 473, -2760.6, 22, 4), (422, -2755, 475, -2755, 23, 4), (422, -2743.2, 468, -2743.2, 19, 5),
    (454, -2714.8, 489, -2714.8, 15, 8), (454.5, -2731, 454.5, -2723.5, 4, 3),  # the offices by the crossing
    # the offices by Bällskärsvägen: the court, then south of the house
    (865.5, -2803, 908, -2789.5, 18, 7), (867, -2791, 900, -2780.7, 14, 7), (870, -2777.5, 890, -2771, 9, 5), (862, -2772, 887.5, -2764, 11, 5), (842, -2766, 880, -2755, 16, 7), (838, -2759, 877.5, -2747, 17, 12),
    (821, -2717, 848, -2707.5, 9, 8, 20), (816, -2714.5, 850, -2703.5, 10, 8, 20),
    # west of the row houses in the north
    (825.5, -3417, 812.5, -3368.5, 21, 10), (810.5, -3360, 805, -3338, 10, 3),
]

if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]), ROWS)
