"""The number of floors of the houses in buildings.json: as counted on the map, or as in the counted houses round about (T44).

Usage: python3 -I pipeline/set_floors.py public/data   (after set_heights.py; needs no download)

Writes storeys.json: [x, y, floors], one house a line, and leaves buildings.json alone. pack.py puts them into the buildings.bin that the game loads, as
"f", so work on the houses themselves never meets these numbers. After changes to many houses run it again.

floors.json: [x, y, floors] from read_floors.py. A house with a measured height gets "f": that number, unless a floor would be under 2.5 or
over 6 m. Then the attic, the cellar or another house was counted. The others from 7 m up have as many as fit when their floors are as high
as in the counted houses nearest to them, where "near" also means alike in height, use and size: 3.8 m in Vasastaden, 2.8 m in the blocks
of the 1960s. That is an estimate, and written with a minus: -4. The tables in src/buildings, made after photographs, go before it. Alone it tests itself: python3 -I pipeline/set_floors.py public/data check
"""
import json, pathlib, sys
import numpy as np
from scipy.spatial import cKDTree

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack
from pack import NEAR, middle

LOW, HIGH = pack.FLOOR
HOME = 46  # dm: the same in an estimate for a house that is no place of work (WORK); 97% of the counted ones have less
TALL = 70  # dm: the house that can have more than two floors
# One room, however high, or no room at all.
HALLS = {"church", "cathedral", "chapel", "sports_centre", "sports_hall", "stadium", "grandstand", "hangar", "roof", "carport", "shelter", "greenhouse", "storage_tank",
         "garage", "garages", "shed", "hut", "kiosk", "service", "toilets", "boathouse"}
WORK = {"office", "commercial", "retail", "hotel", "hospital", "school", "university", "public", "civic", "industrial", "warehouse", "parking"}
# Counts that a photograph contradicts, or that the map lacks: [x, y, floors] as in floors.json, or None for "as if nobody had counted".
BY_HAND = [  # Kyrkbyn's four high houses (blocks/eketragatan.py): seven floors counted on the southern wall of one in the photo of 2017, the others taken to be the same, docs/reference/kyrkbyn-from-above.md
           [-34996, 4107, 7], [-34886, 4100, 7], [-34918, 4012, 7], [-34694, 2786, 7], [-34584, 2779, 7], [-34616, 2691, 7],
           [-35138, 2990, 7], [-35028, 2983, 7], [-35060, 2895, 7], [-35066, 3560, 7], [-34956, 3553, 7], [-34986, 3465, 7],
           [-25832, 310, None], [-4197, -14541, None],  # counted without the floor that stands set back
           [-23713, 2097, 12],  # the slab at the head of Sannegårdshamnen, docs/reference/sannegardshamnen.md
           [17941, -11552, 5], [17944, -11779, 5], [18031, -11991, 5],  # Jakobsdalsgatan has five to six, docs/reference/skar.md: 14 m is five
           [16490, -33278, 3], [16985, -16755, 4], [17039, -17035, 4],  # the school's corner block on Häradsgatan (toltorp.md), the gearbox factory on Nellickevägen (molndalsvagen.md)
           # the pieces of two blocks in Stampen (blocks/stampen_west.py): the map counts six floors for each block as a whole
           [12907, 4486, 6], [13171, 4771, 6], [13395, 4968, 6], [13549, 5105, 6], [13727, 5260, 6], [13170, 4274, 6], [11652, 1655, 6], [11454, 1160, 6],
           [11108, 1004, 6], [10958, 1517, 6], [10957, 1675, 6], [10954, 1840, 6], [11035, 2093, 6], [11234, 1967, 6], [11399, 1864, 6],
           # four white houses at Eriksberg (blocks/eriksberg_homes.py): seven counted on the map, one less in the lower wings
           [-27091, -4516, 7], [-26999, -4474, 6], [-27179, -4905, 7], [-27083, -4867, 6],
           [-27485, -4906, 7], [-27389, -4867, 6], [-27405, -4512, 7], [-27308, -4468, 6],
           # the white tower and the long white house (blocks/sannegarden_high.py): the map counts sixteen floors, and five without the one that stands back
           [-30203, -5115, 16], [-30146, -5136, 14], [-30260, -5093, 14], [-27089, -1098, 6], [-27117, -1162, 5],
           [-30004, -6452, 5],  # the western of two like houses on Eriksberg's quay: the houses round it would give it one more than its twin
           # south of the central station (blocks/station_south.py): seven counted on the map; the hotel, whose rooms are 3 m high and not 4 as in the offices round it
           [8493, 1812, 7], [6972, 1263, 7],
           # Centralhuset (blocks/station_east.py): the map counts four, which fits the strip towards the square; the two houses behind it are 3.5 m higher, one floor more
           [3232, 2205, 4], [3370, 2292, 5], [3854, 2420, 5],
           [3196, 7401, 5]]  # the office by Kilsgatan (blocks/kampegatan.py): the map counts five
LIKE, SOFT = 4, 30  # houses asked; metres, so that one next door does not decide alone


def ring_area(r):
    x, y = np.array(r, float).reshape(-1, 2).T / 10
    return abs(x @ np.roll(y, -1) - y @ np.roll(x, -1)) / 2


def counted(buildings):
    rows = json.loads(pathlib.Path(__file__).with_name("floors.json").read_text())
    rows = [r for r in rows if all(abs(r[0] - x) + abs(r[1] - y) > NEAR for x, y, _ in BY_HAND)] + [r for r in BY_HAND if r[2]]
    find, hand, out = pack.by_place(rows), pack.by_place([r for r in BY_HAND if r[2]]), {}
    for i, b in enumerate(buildings):
        n = hand(b) if "s" in b else find(b)  # "s": a piece from cut_levels.py; the map has the floors of the whole
        if n and b.get("e") and not b.get("mh") and LOW <= b["h"] / n <= HIGH:
            out[i] = n
    return out


def place(buildings):
    """Where each house stands, in metres. What else makes two houses differ counts as metres too; tried out with check()."""
    return np.array([[*(v / 10 for v in middle(b)), 4 * b["h"], 200 * (b.get("c") in WORK), 100 * np.log(max(ring_area(b["r"][0]), 5))] for b in buildings])


def by_neighbours(at, heights, known, floors, ask, most):
    far, near = cKDTree(at[known]).query(at[ask], LIKE)
    weight = 1 / (far + SOFT) ** 2
    one = (weight * (heights[known] / floors)[near]).sum(1) / weight.sum(1)
    return np.clip(np.round(heights[ask] / one), np.ceil(heights[ask] / most[ask]), heights[ask] // LOW).astype(int)


def highest(buildings):
    return np.array([HIGH if b.get("c") in WORK else HOME for b in buildings])


def tall(b):
    return b.get("e") and not b.get("mh") and b["h"] >= TALL and b.get("c") not in HALLS


def main(data):
    buildings = json.loads((pathlib.Path(data) / "buildings.json").read_text())["buildings"]
    known = counted(buildings)
    teach = np.array([i for i in known if tall(buildings[i])])
    ask = np.array([i for i, b in enumerate(buildings) if i not in known and tall(b)])
    at, heights = place(buildings), np.array([b["h"] for b in buildings], float)
    found = by_neighbours(at, heights, teach, np.array([known[i] for i in teach]), ask, highest(buildings))
    floors = {**known, **{i: -int(n) for i, n in zip(ask, found)}}
    pack.STOREYS.write_text("[\n" + ",\n".join(f"[{x},{y},{n}]" for x, y, n in sorted((*middle(buildings[i]), n) for i, n in floors.items())) + "\n]\n")
    print(f"{len(known)} houses have their floors counted on the map, {len(ask)} as in the counted ones round about")


def check(data):
    buildings = json.loads((pathlib.Path(data) / "buildings.json").read_text())["buildings"]
    known = {i: n for i, n in counted(buildings).items() if tall(buildings[i])}
    ids, floors = np.array(list(known)), np.array(list(known.values()))
    at, heights = place(buildings), np.array([b["h"] for b in buildings], float)
    wall = np.array([heights[i] * np.hypot(*np.diff(np.array(buildings[i]["r"][0] + buildings[i]["r"][0][:2]).reshape(-1, 2), axis=0).T).sum() for i in ids])

    def say(name, n):
        off = np.abs(n - floors)
        print(f"{name:44s} right for {100 * (off == 0).mean():.0f}% ({100 * np.average(off == 0, weights=wall):.0f}% of the wall), one off {100 * (off == 1).mean():.0f}%, more {100 * (off > 1).mean():.0f}%")

    print(f"{len(ids)} counted houses")
    say("3.1 m a floor", np.maximum(1, np.round((heights[ids] - 5) / 31)))
    for size in (40, 250):  # metres; a tenth of the squares is guessed from the others, so one house in two parts does not give the answer away
        square = (at[ids, 0] // size * 7 + at[ids, 1] // size * 3).astype(int) % 10
        n = np.zeros(len(ids))
        for part in range(10):
            n[square == part] = by_neighbours(at, heights, ids[square != part], floors[square != part], ids[square == part], highest(buildings))
        say(f"as in the houses round about, {size} m squares", n)


if __name__ == "__main__":
    (check if "check" in sys.argv[2:] else main)(sys.argv[1])
