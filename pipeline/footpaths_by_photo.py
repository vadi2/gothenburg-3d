"""Footpaths of the map that run where the city's aerial photo of 2025 shows none (T49) -> public/data/roads.json.

Usage: python3 -I pipeline/footpaths_by_photo.py [DATA_DIR]   (default: public/data)
Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

PATHS = [  # before, after, width if it is known: in decimetres; after None: there is no such path
    # Brunnsbo: round the pavilion in the yard, not through it. The paving on its west side is in the photo; the north side lies in shadow.
    ([-1105, 23800, -1073, 23801, -1028, 23811, -961, 23840, -912, 23870, -897, 23881, -896, 23902, -896, 23967], [-1105, 23800, -1073, 23801, -1028, 23808, -1026, 23896, -896, 23902, -896, 23967]),
    ([-897, 23881, -878, 23862, -851, 23861, -799, 23870, -742, 23882, -712, 23918, -706, 23964], [-896, 23902, -845, 23896, -799, 23878, -742, 23882, -712, 23918, -706, 23964]),
    # Landala: a loop over the sand of a playground, among its tables.
    ([2087, -17389, 2177, -17389, 2192, -17384, 2229, -17272, 2188, -17231, 2148, -17213, 2123, -17207], None),
    # Lindholmen: the path in the yard behind Förmansgatan, narrow and midway between the porches of the houses and the sheds, not against the houses' walls; with the two ways it joins.
    ([-21431, -1373, -21208, -1487, -20884, -1644, -20349, -1901], [-21428, -1366, -21205, -1480, -20882, -1639, -20791, -1683, -20345, -1893], 15),
    ([-21508, -1493, -21472, -1458, -21431, -1373, -21386, -1276, -21380, -1264, -21371, -1227, -21365, -1178, -21354, -1134, -21334, -1085],
     [-21508, -1493, -21472, -1458, -21428, -1366, -21386, -1276, -21380, -1264, -21371, -1227, -21365, -1178, -21354, -1134, -21334, -1085]),
    ([-20436, -2076, -20349, -1901, -20213, -1640], [-20436, -2076, -20345, -1893, -20213, -1640]),
    # Krokslätt, the garden at (1920, 2660): no path runs lengthwise through the shed there. The walk goes along the western house and south of the lawn.
    ([19163, -26544, 19228, -26690, 19291, -26666, 19218, -26522], [19033, -26596, 19038, -26660, 19060, -26735, 19100, -26730, 19255, -26662, 19291, -26666, 19218, -26522]),
    # Östra kyrkogården: west round the forecourt of a tomb, not over its corner. Where the path bends back east, trees hide it in the photo.
    ([24264, 8542, 24298, 8628, 24338, 8696, 24362, 8748, 24407, 8893, 24425, 8952, 24452, 9087, 24455, 9102, 24528, 9396, 24530, 9472, 24526, 9513, 24492, 9602, 24484, 9635, 24483, 9669, 24483, 9703, 24487, 9728, 24492, 9754, 24503, 9776, 24512, 9790],
     [24264, 8542, 24298, 8628, 24338, 8696, 24346, 8748, 24370, 8805, 24407, 8893, 24425, 8952, 24452, 9087, 24455, 9102, 24528, 9396, 24530, 9472, 24526, 9513, 24492, 9602, 24484, 9635, 24483, 9669, 24483, 9703, 24487, 9728, 24492, 9754, 24503, 9776, 24512, 9790]),
]


def main(data):
    file = data / "roads.json"
    roads, done, kept = json.loads(file.read_text(encoding="utf-8")), 0, []
    for s in roads["segments"]:
        for before, after, *width in PATHS:
            if s["p"] == before:
                done += 1
                s = after and {**s, "p": after, **({"w": width[0]} if width else {})}
                break
        if s:
            kept.append(s)
    if done:
        roads["segments"] = kept
        pack.write_layer(file, roads)
    print(f"{done} of {len(PATHS)} paths changed")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
