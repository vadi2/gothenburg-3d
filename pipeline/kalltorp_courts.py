"""Lawns, beds and paved places to sit in the courtyards of Kålltorp's square blocks: into landuse.json (T56).

Usage: python3 -I pipeline/kalltorp_courts.py [DATA_DIR]    (default: public/data; after build_city.py; running it again changes nothing)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about a metre. The southern part of every yard lies in the shade of its houses:
there the outlines follow what the lit part suggests, a guess. What grows and stands in them is invented by src/yards/court-plants.js and courts.js.
Marked "yard": 6, by which this script finds its own and inner_yards.py leaves them alone.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

MARK = 6
# m, west, north, east, south, x east and z south as in the game
GARDENS = [
    (3521.5, -1161, 3530, -1156), (3532.5, -1161, 3539, -1154.5), (3521.5, -1147.5, 3531, -1142),       # by Munkebäcksgatan, north
    (3594.5, -1159.5, 3603, -1153.5), (3594.5, -1150, 3601.5, -1141), (3613, -1150, 3620, -1141),
    (3668, -1157.5, 3676, -1151), (3677.5, -1157.5, 3681, -1151), (3668, -1141.5, 3676, -1138),
    (3740, -1156, 3743.5, -1144), (3750.5, -1152.5, 3757, -1140),
    (3518.5, -1092, 3522, -1076), (3531, -1092, 3546.5, -1085), (3531, -1083, 3546.5, -1075),             # the second row
    (3596, -1091, 3608, -1084), (3610.5, -1084, 3617, -1073),
    (3737.5, -1092, 3747, -1082.5), (3753, -1082, 3761.5, -1074),
    (3514.5, -1030, 3528, -1021), (3531, -1029, 3537, -1025.5), (3532, -1016, 3544, -1010),               # along Björcksgatan
    (3594, -1026, 3600, -1008), (3601.5, -1024, 3608.5, -1011), (3610, -1026, 3615.5, -1008),
    (3665.5, -1025.5, 3673, -1021), (3665.5, -1019, 3679, -1012), (3682, -1024, 3687, -1020),
    (3736.5, -1022.5, 3745, -1012), (3749.5, -1022.5, 3759.5, -1019),
]
SEATS = [
    (3540.5, -1161, 3548, -1154.5), (3607, -1159.5, 3619, -1153), (3682, -1157.5, 3690.5, -1151), (3751, -1157, 3756, -1153.5), (3611, -1091, 3617, -1086),
    (3753, -1091, 3761.5, -1084), (3533, -1024.5, 3541, -1017.5), (3680, -1018.5, 3688, -1012.5), (3750, -1018, 3759.5, -1012),
]


def main(out="public/data"):
    path = pathlib.Path(out) / "landuse.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    data["landuse"] = [a for a in data["landuse"] if a.get("yard") != MARK]
    for kind, places in (("garden", GARDENS), ("court", SEATS)):
        for west, north, east, south in places:
            data["landuse"].append({"r": [[round(v * 10) for v in (west, -south, east, -south, east, -north, west, -north)]], "c": kind, "yard": MARK})
    pack.write_layer(path, data)


if __name__ == "__main__":
    main(*sys.argv[1:])
