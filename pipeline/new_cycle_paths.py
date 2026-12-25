"""Cycle paths that are newer than the map data of the game, or that it left out (T49).

Usage: python3 -I pipeline/new_cycle_paths.py public/data/roads.json     adds them in place, then run pack.py. Running it again changes nothing.
Since other scripts have cut some of these lines (25 December) it would add four of them twice: add a new one by hand too.

Compared with OpenStreetMap on 24 December 2026: of 257 km of cycle paths only these had no path within 4 m. Lines are OpenStreetMap's (ODbL),
in dm, cut where the game's own paths begin. Each: (OSM way, "f" and "w" as in cycle_paths.py, line).
Not here: way 1178794928 along Lundby Hamngata. The street beside it was moved, and the game still has it in the old place.
"""
import json, pathlib, sys

PATHS = [
    (1594096698, 1, 30, [-3189, 1118, -3062, 1681, -3004, 1893, -2951, 2018, -2874, 2152, -2796, 2252, -2709, 2346, -2461, 2533, -2428, 2555, -2223, 2681, -2057, 2773, -1838, 2867, -1615, 2913, -1308, 2946]),  # Packhuskajen to Sankt Eriksgatan
    (1148778991, 2, 40, [-11362, 6969, -11361, 6971, -11361, 6972, -11331, 7019, -11257, 7118, -11219, 7181, -11197, 7232, -11185, 7268, -11153, 7340, -11079, 7541, -10963, 7905, -10912, 8071, -10697, 8689, -10620, 8815]),  # Lindholmsallén to Lundby Hamngata
    (1595255660, None, 30, [-1308, 2946, -916, 2995, -402, 3007]),  # on towards Nordstan
    (1593843281, 1, 30, [1636, 3294, 1628, 3109, 1810, 2782, 1880, 2648, 1962, 2549]),  # beside the tower
    (1595488354, 1, 30, [2459, 4498, 2456, 4502, 2410, 4511, 2300, 4529, 2258, 4529]),  # by the new tower, west of the station
    (1595488354, 1, 30, [2258, 4529, 2259, 4529, 2228, 4529, 2116, 4465, 2074, 4447, 2005, 4449, 1944, 4449, 1902, 4434, 1831, 4392, 1681, 4239, 1661, 4200]),  # by the new tower, west of the station
    (28573768, 1, 30, [-13006, 5796, -13003, 5793, -12989, 5801, -12975, 5801, -12953, 5796, -12939, 5788, -12899, 5745, -12872, 5727, -12832, 5694, -12788, 5679, -12749, 5670, -12694, 5652, -12636, 5635, -12608, 5614, -12570, 5576, -12491, 5505]),  # Lindholmsallén, across the tracks
    (1593843279, 1, 30, [1597, 3361, 1630, 3370, 1561, 3591, 1425, 3514, 1440, 3495]),  # beside the tower
    (1593843278, 1, 30, [1639, 4195, 1661, 4200, 1692, 4075, 1486, 3932, 1473, 3965]),  # beside the tower
    (1567433669, None, 30, [4788, 5749, 4787, 5750, 4893, 5822, 4970, 5877, 4920, 5948, 4857, 6044]),  # north of the new station
    (192930303, 1, 30, [-2944, 10155, -3122, 9965]),  # by Frihamnen
    (1207706847, None, 26, [-8657, -7552, -8661, -7565, -8695, -7568, -8753, -7578, -8801, -7590, -8851, -7607, -8904, -7632, -9046, -7665, -9049, -7661]),  # across a junction by Järntorget
    (1595488357, 1, 30, [-1734, 2888, -1611, 2747]),  # a link to Packhuskajen
]
# Rebuilt since: (ends of the old footpath, its last old point that goes, the new line up to there, f, w). 3.5 m of asphalt in the aerial photo of 2025.
REDRAWN = [
    ((-14245, 4486, -11654, 7232), (-14035, 4704), [-14284, 4520, -14275, 4529, -14193, 4599, -14102, 4689, -14050, 4759, -14027, 4776, -13945, 4820, -13902, 4857, -13737, 5028, -13732, 5024], 1, 35),  # Lindholmsallén
]

# Lines that lay off the real path: (as the map has it, as it is).
MOVED = [
    # At Rondo, on the pavement before the hedge: along the hall there is planting, with only a stair through it (base map, aerial photos of 2023 and 2025).
    ([15407, -11050, 15385, -11082, 15347, -11111, 15053, -11156], [15407, -11050, 15360, -11047, 15270, -11061, 15220, -11071, 15120, -11077, 15040, -11105, 14990, -11135]),
    ([14540, -11259, 15053, -11156], [14540, -11259, 14900, -11187, 14990, -11135]),  # Lisebergsallén, which ends there
]


def add(segments):
    """Returns how many paths were added and how many were redrawn or moved."""
    have, redrawn = {tuple(s["p"]) for s in segments}, 0
    new = [{"t": "road", "c": "cycleway", "p": p, "w": w, **({"f": f} if f else {})} for _, f, w, p in PATHS if tuple(p) not in have]
    for s in segments:
        for old, line in MOVED:
            if s["p"][-len(old):] == old:
                s["p"][-len(old):] = line
                redrawn += 1
        for ends, last, line, f, w in REDRAWN:
            if s.get("c") == "path" and (*s["p"][:2], *s["p"][-2:]) == ends:
                at = next(i for i in range(0, len(s["p"]), 2) if tuple(s["p"][i:i + 2]) == last)
                s.update(c="cycleway", p=line + s["p"][at + 2:], f=f, w=w)
                s.pop("s", None)
                redrawn += 1
    segments += new
    return len(new), redrawn


def main(path):
    data = json.loads(path.read_text(encoding="utf-8"))
    print("%d cycle paths added, %d redrawn" % add(data["segments"]))
    path.write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]))
