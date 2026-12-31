"""Streets of outskirts.bin that lie elsewhere on the city's aerial photo of 2025 (CC0), moved there in place (T45). Where roads.json has the same street, seen_streets.py moves it as well.

Usage: python3 -I pipeline/far_lane_moves.py [DATA_DIR]    (default: public/data; after far_streets.py and before far_lanes.py. Running it twice changes nothing)
"""
import pathlib, sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from far_streets import read, write

# The first and the last point in the file, and the new line: m, x east and z south
MOVES = [
    # round a car dealer's hall by Södra Hildedalsgatan, between the cars and the hall
    ((-1333.0, -2755.0), (-1303.0, -2710.5), [(-1333.0, -2755.0), (-1340.5, -2753.0), (-1347.5, -2755.5), (-1351.5, -2757.0), (-1360.0, -2756.5), (-1370.0, -2753.0), (-1379.5, -2749.5), (-1388.0, -2746.0), (-1391.5, -2742.0),
        (-1392.0, -2738.5), (-1388.5, -2728.5), (-1361.5, -2668.5), (-1353.0, -2655.5), (-1335.5, -2650.5), (-1326.0, -2652.0), (-1318.0, -2656.5), (-1315.0, -2663.0), (-1314.5, -2674.0), (-1314.5, -2693.5), (-1311.5, -2700.5), (-1306.0, -2706.5), (-1303.0, -2710.5)]),
]


def main(data):
    path = data / "outskirts.bin"
    head, heights, ground, houses, pieces = read(path)
    grid = lambda line: np.round((np.array(line) - (head["x0"], head["z0"])) / head["unit"]).astype(np.int64)
    changed = 0
    for first, last, line in MOVES:
        ends, line = grid([first, last]), grid(line)
        found = [i for i, (_, p) in enumerate(pieces) if len(p) and (p[[0, -1]] == ends).all()]
        if len(found) != 1:
            sys.exit(f"{len(found)} streets from {first} to {last}, not one")
        kind, old = pieces[found[0]]
        if not np.array_equal(old, line):
            pieces[found[0]] = (kind, line)
            changed += 1
    if changed:
        write(path, head, heights, ground, houses, pieces)
    print(f"{changed} streets moved")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
