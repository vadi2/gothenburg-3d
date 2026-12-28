"""The works at Bellevue by Säveån, the home for the old at Kviberg and a workshop north of Kviberg, cut into their parts, and the roofs the boat club beside the works has more (T54): Overture Maps has one outline for each, but on the city's
photo of 2025 the parts have roofs of their own, and in its survey also heights of their own.

Usage: python3 -I pipeline/bellevue_parts.py   (changes pipeline/far-houses-areas.json, a house a line; twice changes nothing; again after far_houses.py with the area "kvibergwest" or "kvibergshusen")
Then: python3 -I pipeline/far_houses.py data-raw public/data lists

The cutting itself is selma_wings.py's; the looks of the parts are in src/buildings/districts/bellevue.js.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_layers, selma_wings

A, B = (3471.4, -3314.7), (3488.7, -3311.8)  # where the long walls of the middle wing meet the front
TILED = (3281.1, -4982.3)  # the workshop: where its tiled part ends in the north
CORNER = (3274.3, -4954.8)
W1, W2, W3 = (3332, -2562.8), (3346.7, -2570.9), (3360.9, -2578.7)  # the warehouse: where its parts end in the north, and in the south
E1, E2, E3 = (3348.1, -2534.2), (3362.9, -2542.1), (3377.3, -2549.7)
SAW, HALL, HIP_W, HIP_N, HIP_S, ROW = (3376.5, -2630), (3391, -2638.3), (3410.3, -2650.2), (3419.5, -2657.8), (3416.3, -2639.4), (3381.2, -2621.3)

# As WINGS in selma_wings.py
PARTS = {
    (3494.5, -3346.6): [
        [0, 1, 2, A, 19, 22, B, 40], [19, 20, 21, 22],  # the middle wing and its porch
        [13, 14, 15, 16, 17, 18, 3, 6, 7], [7, 8, 9, 10], [7, 10, 11, 12, 13], [2, 3, 18, A], [3, 4, 5, 6],  # the western wing, the two slopes of the one across, the link and the low room behind it
        [23, 24, 25, 26, 27, 28, 34, 35, 39], [31, 32, 33, 34], [34, 28, 29, 30, 31], [40, B, 23, 39], [35, 36, 37, 38, 39]],  # the same in the east
    (3305.4, -4961.6): [[0, 1, TILED, 4, 5, 13], [TILED, 2, 3, 4], [CORNER, 8, 11, 12, 13, 5], [6, 7, 8, CORNER], [8, 9, 10, 11]],
    (3369, -2583.1): [[W1, 1, 2, E1], [W2, W1, E1, E2], [W3, W2, E2, E3], [W3, E3, 3, 0]],
    (3382.9, -2654.6): [[2, 3, 4, 5], [0, 1, 2, 5, SAW, HALL], [0, HALL, HIP_W, HIP_N, 10, 11, 12, 13], [9, HIP_N, HIP_W, HIP_S, 8], [6, 7, 8, HIP_S, ROW], [ROW, HIP_S, HIP_W, HALL, SAW]],
}

# Roofs of the boat club that Overture does not have: the first two off the survey, the others off the photo.
SHELTERS = [
    [(3499.7, -2571.5), (3498.6, -2574.9), (3504.9, -2577), (3506, -2573.6)], [(3490.7, -2567.7), (3498.5, -2571.2), (3496.8, -2575), (3488.9, -2571.5)],
    [(3494.6, -2560.1), (3502.4, -2562.7), (3503.5, -2559.5), (3496, -2557.1)], [(3495.4, -2556.4), (3503.7, -2559.2), (3504.9, -2555.6), (3496.6, -2552.4)],
    [(3505.6, -2555.7), (3511, -2557.3), (3511.1, -2552.9), (3508, -2552.6), (3504.6, -2551.5)], [(3554, -2552.6), (3565.3, -2555.8), (3564.2, -2560), (3553, -2556.9)],
]


def add_shelters():
    houses = json.loads(far_layers.AREAS.read_text(encoding="utf-8"))["buildings"]
    new = [{"r": [[round(v * k) for x, z in ring for v, k in ((x, 10), (z, -10))]], "h": 30, "c": "shed", "e": 1, "k": "#d8dcda", "ro": "flat"} for ring in SHELTERS]
    new = [b for b in new if all(b["r"] != h["r"] for h in houses)]
    far_layers.write_areas(houses + new)
    print(f"{len(new)} shelters added")


if __name__ == "__main__":
    selma_wings.main(PARTS)
    add_shelters()
