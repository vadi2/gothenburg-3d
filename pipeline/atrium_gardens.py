"""The gardens in the atriums of Högsbohöjd, and the strips of green along the lanes between the rows, which the map leaves blank and the game therefore paves; and the paved court of
Högsbo kyrka, where the map has a house (T57).

Usage: python3 -I pipeline/atrium_gardens.py [DATA_DIR]   (default: public/data)
Run it after build_city.py; running it again changes nothing. The rows are those of src/features/landmarks/hogsbohojd-atrium.js, surveyed by the city.
The aerial photo of 2025 shows lawn, shrubs or a terrace in every atrium, all different: here each has a terrace along the wing and lawn behind it.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack

TURN = math.radians(9.95)
TEES = [(-3267.8, 4016.4, 5), (-3237.6, 4021.6, 4), (-3201.9, 4027.9, 5), (-3171.8, 4033.2, 5), (-3141.8, 4038.5, 5), (-3111.7, 4043.7, 5), (-3081.7, 4049, 5)]  # x east, z south of the north-west corner, pairs of homes
COURTS = (-3049.1, 4056.7, 4)
# Metres from the lane and from the north wall of the pair: x0, z0, x1, z1
TEE, COURT = (0.9, 8.9, 6.5, 14.2), (5.9, 7.4, 13.2, 16.3)
CHURCH = [-21750, -39990, -21555, -39985, -21555, -40025, -21473, -40025, -21475, -40130, -21485, -40220, -21505, -40320, -21520, -40410, -21558, -40430, -21566, -40128, -21748, -40133]  # dm, x east, y north: the flags in the aerial photo of 2025
STRIP = (-1.4, 4.4, -0.15, 15.8)  # along the lane, from one porch to the next


def beds():
    for (x, z, many), wide, pitch, bed in [*((row, 24.65, 14.6, TEE) for row in TEES), (COURTS, 27.1, 16.7, COURT)]:
        for k in range(many):
            for a0, c0, a1, c1 in (bed, STRIP):
                for side in (lambda a: a, lambda a: wide - a):  # west and east
                    ring = [(side(a), c + k * pitch) for a, c in ((a0, c0), (a1, c0), (a1, c1), (a0, c1))]
                    yield [round(10 * v) for a, c in ring for v in (x + a * math.cos(TURN) - c * math.sin(TURN), -(z + a * math.sin(TURN) + c * math.cos(TURN)))]


def main(data):
    path = data / "landuse.json"
    land = json.loads(path.read_text(encoding="utf-8"))
    ours = [{"r": [r], "c": "grass", "new": 1} for r in beds()] + [{"r": [CHURCH], "c": "pedestrian", "new": 1}]  # "new": see pack.py
    there = [o["r"] for o in land["landuse"]]
    land["landuse"] += [o for o in ours if o["r"] not in there]
    pack.write_layer(path, land)
    print(f"{len(ours)} beds, lawns and courts")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
