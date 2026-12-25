"""The garden lanes between the town houses on Eriksberg's plateau, and the pavement west of them, clear of the sheds and porches (T48).

Usage: python3 -I pipeline/eriksberg_lanes.py public/data        (after build_city.py; running it twice changes nothing)

OpenStreetMap has the two lanes 1 to 1.5 m east of the middle between the rows; the city's aerial photo of 2023 (CC0) shows them in the middle, 1.5 m
wide, with a shed on each side (src/buildings/districts/eriksberg-rows.js). The pavement ran along the wall, through the porches.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack

# Points in decimetres, x east and y north: from, to. Whatever path has a point there comes along
MOVE = {(-38056, -9184): (-38067, -9185), (-37987, -9850): (-38001, -9851),                               # the western lane
        (-37526, -9127): (-37536, -9128), (-37501, -9464): (-37512, -9465), (-37490, -9540): (-37501, -9541), (-37466, -9756): (-37477, -9757),  # the eastern one
        (-38262, -9200): (-38272, -9200), (-38269, -9208): (-38281, -9212), (-38216, -9790): (-38227, -9790)}  # the pavement
BENDS = [[(-38067, -9185), (-38034, -9515), (-38001, -9851)],  # the western lane bends where the northern rows end,
         [(-37536, -9128), (-37532, -9200), (-37512, -9465)]]  # the eastern one behind the low wings


def main(data):
    path = data / "roads.json"
    layer, moved = json.loads(path.read_text(encoding="utf-8")), 0
    for s in layer["segments"]:
        if s["t"] != "road" or s.get("c") != "footway":
            continue
        points = list(zip(s["p"][::2], s["p"][1::2]))
        new = [MOVE.get(p, p) for p in points]
        for a, bend, b in BENDS:
            i = new.index(a) + 1 if a in new else 0
            if i and new[i:i + 1] == [b]:
                new.insert(i, bend)
        if new != points:
            s["p"], moved = [v for p in new for v in p], moved + 1
    print(moved, "paths moved")
    if moved:
        pack.write_layer(path, layer)


main(pathlib.Path(sys.argv[1]))
