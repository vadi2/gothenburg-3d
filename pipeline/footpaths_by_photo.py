"""Footpaths of the map that run where the city's aerial photo of 2025 shows none (T49) -> public/data/roads.json.

Usage: python3 -I pipeline/footpaths_by_photo.py [DATA_DIR]   (default: public/data)
Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

PATHS = [  # before, after: points in decimetres; after None: there is no such path
    # Brunnsbo: round the pavilion in the yard, not through it. The paving on its west side is in the photo; the north side lies in shadow.
    ([-1105, 23800, -1073, 23801, -1028, 23811, -961, 23840, -912, 23870, -897, 23881, -896, 23902, -896, 23967], [-1105, 23800, -1073, 23801, -1028, 23808, -1026, 23896, -896, 23902, -896, 23967]),
    ([-897, 23881, -878, 23862, -851, 23861, -799, 23870, -742, 23882, -712, 23918, -706, 23964], [-896, 23902, -845, 23896, -799, 23878, -742, 23882, -712, 23918, -706, 23964]),
    # Landala: a loop over the sand of a playground, among its tables.
    ([2087, -17389, 2177, -17389, 2192, -17384, 2229, -17272, 2188, -17231, 2148, -17213, 2123, -17207], None),
]


def main(data):
    file = data / "roads.json"
    roads, done, kept = json.loads(file.read_text(encoding="utf-8")), 0, []
    for s in roads["segments"]:
        new = next((new for old, new in PATHS if s["p"] == old), s["p"])
        done += new != s["p"]
        if new:
            kept.append({**s, "p": new})
    if done:
        roads["segments"] = kept
        pack.write_layer(file, roads)
    print(f"{done} of {len(PATHS)} paths changed")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
