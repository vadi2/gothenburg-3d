"""Give the houses in buildings.json their number of floors: as counted on the map, or as in the counted houses round about (T44).

Usage: python3 -I pipeline/set_floors.py public/data   (after set_heights.py; needs no download; twice changes nothing)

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
from set_heights import NEAR, middle

LOW, HIGH, TALL = 25, 60, 70  # dm: the least and the most a floor can be, and the house that can have more than two of them
# One room, however high, or no room at all.
HALLS = {"church", "cathedral", "chapel", "sports_centre", "sports_hall", "stadium", "grandstand", "hangar", "roof", "carport", "shelter", "greenhouse", "storage_tank",
         "garage", "garages", "shed", "hut", "kiosk", "service", "toilets", "boathouse"}
WORK = {"office", "commercial", "retail", "hotel", "hospital", "school", "university", "public", "civic", "industrial", "warehouse", "parking"}
# Counts that a photograph contradicts, or that the map lacks: [x, y, floors] as in floors.json, or None for "as if nobody had counted".
BY_HAND = [[-35075, 2929, None], [-35002, 3499, None], [-34933, 4046, None], [-34645, 2731, None],  # brick blocks, docs/reference/kyrkbyn.md
           [-25832, 310, None], [-4197, -14541, None], [-4057, -16061, None]]  # counted without the floor that stands set back
LIKE, SOFT = 4, 30  # houses asked; metres, so that one next door does not decide alone


def ring_area(r):
    x, y = np.array(r, float).reshape(-1, 2).T / 10
    return abs(x @ np.roll(y, -1) - y @ np.roll(x, -1)) / 2


def counted(buildings):
    cells = {}
    rows = json.loads(pathlib.Path(__file__).with_name("floors.json").read_text())
    rows = [r for r in rows if all(abs(r[0] - x) + abs(r[1] - y) > NEAR for x, y, _ in BY_HAND)] + [r for r in BY_HAND if r[2]]
    for x, y, n in rows:
        cells.setdefault((x // NEAR, y // NEAR), []).append((x, y, n))
    out = {}
    for i, b in enumerate(buildings):
        x, y = middle(b)
        near = [(abs(p - x) + abs(q - y), n) for j in (-1, 0, 1) for k in (-1, 0, 1) for p, q, n in cells.get((x // NEAR + j, y // NEAR + k), [])]
        if b.get("e") and not b.get("mh") and near and min(near)[0] <= NEAR and LOW <= b["h"] / min(near)[1] <= HIGH:
            out[i] = min(near)[1]
    return out


def place(buildings):
    """Where each house stands, in metres. What else makes two houses differ counts as metres too; tried out with check()."""
    return np.array([[*(v / 10 for v in middle(b)), 4 * b["h"], 200 * (b.get("c") in WORK), 100 * np.log(max(ring_area(b["r"][0]), 5))] for b in buildings])


def by_neighbours(at, heights, known, floors, ask):
    far, near = cKDTree(at[known]).query(at[ask], LIKE)
    weight = 1 / (far + SOFT) ** 2
    one = (weight * (heights[known] / floors)[near]).sum(1) / weight.sum(1)
    return np.clip(np.round(heights[ask] / one), np.ceil(heights[ask] / HIGH), heights[ask] // LOW).astype(int)


def tall(b):
    return b.get("e") and not b.get("mh") and b["h"] >= TALL and b.get("c") not in HALLS


def main(data):
    path = pathlib.Path(data) / "buildings.json"
    layer = json.loads(path.read_text())
    buildings = layer["buildings"]
    known = counted(buildings)
    teach = np.array([i for i in known if tall(buildings[i])])
    ask = np.array([i for i, b in enumerate(buildings) if i not in known and tall(b)])
    at, heights = place(buildings), np.array([b["h"] for b in buildings], float)
    found = by_neighbours(at, heights, teach, np.array([known[i] for i in teach]), ask)
    floors = {**known, **{i: -int(n) for i, n in zip(ask, found)}}
    for i, b in enumerate(buildings):
        if i in floors:
            b["f"] = floors[i]
        else:
            b.pop("f", None)
    pack.write_layer(path, layer)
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
            n[square == part] = by_neighbours(at, heights, ids[square != part], floors[square != part], ids[square == part])
        say(f"as in the houses round about, {size} m squares", n)


if __name__ == "__main__":
    (check if "check" in sys.argv[2:] else main)(sys.argv[1])
