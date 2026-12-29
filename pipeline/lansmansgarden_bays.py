"""Rows of parking bays in Länsmansgården's western half, and how full they are: into bays.json and car-park-fill.json (T52).

Usage: python3 -I pipeline/lansmansgarden_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The asphalt is in asphalt_yards.py, the bays on the parking decks in src/yards/far/lansmansgarden-west.js.
"""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from torpa_bays import main

# As in torpa_bays.py: middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car
ROWS = [
    (-4864.4, -2979.3, -4869.5, -2944, 14, 1), (-4852.9, -2978, -4859.3, -2940.7, 15, 0), (-4845.7, -2978, -4852.9, -2940.7, 15, 0), (-4840, -2955, -4843, -2937, 7, 3),
    (-4835.7, -2948, -4838.3, -2936, 5, 1), (-4830.7, -2982, -4830.7, -2971, 5, 0), (-4830, -2963.6, -4823, -2938, 11, 2), (-4862, -2928, -4834.3, -2925, 11, 5), (-4773, -2928.6, -4764, -2927, 4, 0),
    (-4755, -2924, -4701.5, -2915, 22, 3), (-4693.6, -2914, -4683, -2912, 5, 3), (-4777, -2916.7, -4684.5, -2899.5, 38, 11), (-4687, -2878, -4688.3, -2868, 5, 5),
    (-4563.6, -2838.6, -4540.7, -2835, 10, 7), (-4423.6, -3258.6, -4432.9, -3207.9, 20, 8), (-4412, -3256, -4420, -3220, 14, 4), (-4448.5, -3439, -4453, -3413.5, 11, 7),
    (-4436, -3441, -4440.5, -3414.5, 11, 6), (-4431.5, -3439.5, -4435, -3413.5, 11, 7), (-4418, -3436.7, -4422.8, -3411.7, 10, 6), (-4413.3, -3437.8, -4417.4, -3410.5, 11, 6),
    (-4401, -3437, -4406, -3409.5, 11, 8), (-4424, -3401.7, -4406, -3399, 8, 5), (-4098.3, -3358.6, -4087, -3320.7, 16, 6), (-4085, -3366, -4079.5, -3353.6, 5, 4), (-4085, -3342, -4080, -3333, 4, 2),
    (-4070.6, -3368.8, -4065.7, -3352, 7, 4), (-4010, -3338, -4030, -3286.4, 20, 8), (-4041, -3482.5, -4025.5, -3478, 7, 2), (-4047.8, -3466, -4029, -3460.5, 8, 6), (-4051, -3455, -4031.7, -3449.5, 8, 4),
    (-4052.8, -3449.7, -4033.3, -3444, 8, 5), (-4055.9, -3438.9, -4037.1, -3433.2, 8, 1), (-4055.1, -3433.6, -4038.1, -3428.3, 7, 1), (-4056, -3420.5, -4041.7, -3416.7, 6, 5),
    (-4023, -3525, -4026, -3513, 4, 1), (-4012, -3524, -4015, -3513, 4, 2),
]

if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]), rows=ROWS)
