"""Minelundsvägen in Tuve, across the northern edge of the map (T43): the building market, the hall under a red roof and two shelters in the car park stand there as
houses of buildings.json, and the football pitch and its fence go on to their far end.

Usage: python3 -I pipeline/tuve_edge.py [DATA_DIR]    (default: public/data; goes after build_city.py, pitches.py and park_fences.py, and can be run again)

build_city.py cuts the city off along a straight line and outskirts.js draws what lies beyond as plain boxes: here an office block of five storeys, 200 m long, seen from the street.
Outlines and heights: the city's base map (Baskarta, CC0). That the pitch is artificial turf, where the map says gravel, and its size: the city's photo of 2025 (Ortofoto, CC0).
The market and the hall are modelled in src/features/landmarks/tuve-market.js, whose local frames FRAMES repeats; the shelters look as in src/buildings/districts/tuve.js.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

NORTH = 25381  # dm: where the map ends
FRAMES = {"market": (-1184.2, 2600.7, -2.224), "hall": (-1010, 2582, -3.24)}  # origin, m east and north, and heading
HOUSES = [  # frame, height in dm, class, corners in that frame: m along it and m to its right, the first one near the middle
    ("market", 93, "retail", [(65.9, -32.6), (121.8, -32.7), (131.8, -27.1), (131.9, 33.1), (146, 33.1), (146, 47.1), (60.2, 47.1), (60.2, 33.1), (-65.5, 33.1), (-65.5, 36), (-107, 36), (-107, 23),
                              (-136.6, 23), (-136.6, -20.3), (-107, -20.3), (-107, -22.5), (-65.5, -22.5), (-65.5, -32.6)]),
    ("hall", 90, None, [(-15.8, 32.9), (-15.8, -31), (-12.8, -31), (-12.8, -39.9), (9.6, -39.9), (9.6, -30.8), (15.6, -30.8), (15.6, 39.1), (-2.8, 39.1), (-2.8, 32.9)]),
    ("market", 26, None, [(-3, 49.5), (4, 49.5), (4, 54.3), (-3, 54.3)]),
    ("market", 26, None, [(41, 46.3), (48, 46.3), (48, 52.2), (41, 52.2)]),
]
PITCH = [-9409, 25764, 505, 300, 85.9, "football", "turf"]  # as in pitches.json
TURF = [-9788, 25235, -9115, 25190, -9036, 26288, -9709, 26333]  # corners of the green, dm
FENCE = [-9791, 25272, -9784, 25393, -9712, 26338, -9033, 26293, -9100, 25415, -9113, 25250]  # up one side, round the far end and back


def placed(frame, corners):
    x, y, heading = FRAMES[frame]
    c, s = math.cos(math.radians(heading)), math.sin(math.radians(heading))
    ring = [(x + a * c + b * s, y + a * s - b * c) for a, b in corners]
    if sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(ring, ring[1:] + ring[:1])) < 0:
        ring[1:] = ring[:0:-1]  # counter-clockwise, still from the same corner
    return [round(v * 10) for p in ring for v in p]


def near(ring, x, y):
    return min(ring[::2]) - 50 < x < max(ring[::2]) + 50 and min(ring[1::2]) - 50 < y < max(ring[1::2]) + 50


def main(data):
    path = data / "buildings.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    new = [{"r": [placed(frame, corners)], "h": h, "c": c, "e": 1} for frame, h, c, corners in HOUSES]
    ours = {tuple(sorted(zip(b["r"][0][::2], b["r"][0][1::2]))) for b in new}
    layer["buildings"] = [b for b in layer["buildings"] if tuple(sorted(zip(b["r"][0][::2], b["r"][0][1::2]))) not in ours] + new
    pack.write_layer(path, layer)

    path = data / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    greens = [a for a in layer["landuse"] if a["c"] == "pitch" and near(a["r"][0], PITCH[0], NORTH - 60) and max(a["r"][0][1::2]) >= NORTH]
    assert len(greens) == 1, greens
    greens[0]["r"] = [TURF]
    pack.write_layer(path, layer)

    path = data / "pitches.json"
    pitches = json.loads(path.read_text(encoding="utf-8"))["pitches"]
    old = [i for i, p in enumerate(pitches) if abs(p[0] - PITCH[0]) < 150 and 25200 < p[1] < 26000]
    assert len(old) == 1, old
    pitches[old[0]] = PITCH
    path.write_text('{"pitches":[\n' + ",\n".join(json.dumps(p, separators=(",", ":")) for p in pitches) + "\n]}\n", encoding="utf-8")

    path = data / "park-fences.json"
    fences = json.loads(path.read_text(encoding="utf-8"))["fences"]
    old = [i for i, f in enumerate(fences) if f["p"][:2] in (FENCE[:2], FENCE[-2:], FENCE[-4:-2])]
    assert old, "no fence by the pitch"
    fences[old[0]] = {"h": fences[old[0]]["h"], "p": FENCE}
    for i in old[:0:-1]:
        del fences[i]
    path.write_text(json.dumps({"fences": fences}, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
