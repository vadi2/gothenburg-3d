"""Tell the houses in buildings.json whether their roof is flat or pitched, as read_roofs.py saw on an aerial photo (T44).

Usage: python3 -I pipeline/set_roofs.py public/data   (after set_heights.py; needs no download; twice changes nothing)

roofs.json: [x, y, pitched], x and y the middle of the box around the house in decimetres. It becomes "ro": "flat" or "pitched". A shape
that a person tagged on the map ("rs"), or that is set by hand in src/buildings, goes before it.
"rx": 1 says that the ridge runs across the longer side of the house: along the street, in a row of houses deeper than they are wide.
That needs no photo, only the outlines: a neighbour along both long sides, and both ends free.
"""
import json, pathlib, sys
import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack
from set_heights import NEAR, middle

JOINED, FREE = 0.45, 0.3  # so much of a long side stands against a neighbour, and at most so much of an end
LONGEST, DEEPEST, LARGEST = 2.6, 26, 600  # length by width, m of width, m2: beyond, it is a hall and no house in a row


def across(buildings):
    """The houses in rows whose ridge runs across their longer side."""
    plans = [shapely.make_valid(shapely.Polygon(np.array(b["r"][0]).reshape(-1, 2) / 10)) for b in buildings]
    tree, middles, found = shapely.STRtree(plans), {}, {}
    for i, (b, plan) in enumerate(zip(buildings, plans)):
        corners = np.array(shapely.oriented_envelope(plan).exterior.coords)[:4] if 40 <= plan.area <= LARGEST and len(b["r"]) == 1 and not b.get("mh") else ()
        if len(corners) < 4:
            continue
        sides = [np.hypot(*(corners[1] - corners[0])), np.hypot(*(corners[2] - corners[1]))]
        first = 0 if sides[0] >= sides[1] else 1  # a long side; the ends are the two between
        long, short = sides[first], sides[1 - first]
        if short > DEEPEST or long > LONGEST * short or plan.area < 0.72 * long * short:
            continue
        near = [j for j in tree.query(plan.buffer(1)) if j != i and plans[j].area > 40 and buildings[j]["h"] > 0.55 * b["h"]]
        touch = []
        for k in range(first, first + 4):
            a, c = corners[k % 4], corners[(k + 1) % 4]
            out = np.array([c[1] - a[1], a[0] - c[0]]) / np.hypot(*(c - a))
            out = out if out @ ((a + c) / 2 - corners.mean(0)) > 0 else -out
            points = a + np.linspace(0.08, 0.92, 15)[:, None] * (c - a)
            touch.append({j: max(shapely.dwithin(plans[j], shapely.points(points + out * o), 0.6).mean() for o in (0.3, -0.6)) for j in near})
        share = [min(1, sum(t.values())) for t in touch]
        middles[i] = ((corners[(first + 1) % 4] - corners[first]) / long, touch, share)
        if min(share[0], share[2]) > JOINED and max(share[1], share[3]) < FREE:
            found[i] = 1
    # The last house of a row does as its neighbour does.
    for i, (way, touch, share) in middles.items():
        if i not in found and max(share[1], share[3]) < FREE and (share[0] > JOINED) != (share[2] > JOINED):
            if any(found.get(j) == 1 and part > JOINED and abs(way @ middles[j][0]) > 0.97 for side in (0, 2) for j, part in touch[side].items()):
                found[i] = 2
    return found


def main(data):
    path = pathlib.Path(data) / "buildings.json"
    layer, cells, done = json.loads(path.read_text()), {}, 0
    for x, y, pitched in json.loads(pathlib.Path(__file__).with_name("roofs.json").read_text()):
        cells.setdefault((x // NEAR, y // NEAR), []).append((x, y, pitched))
    for b in layer["buildings"]:
        if "s" in b:
            continue  # a piece from cut_levels.py: it has the roof of the whole, whose middle is not its own
        x, y = middle(b)
        near = [(abs(p - x) + abs(q - y), v) for i in (-1, 0, 1) for k in (-1, 0, 1) for p, q, v in cells.get((x // NEAR + i, y // NEAR + k), [])]
        if near and min(near)[0] <= NEAR and not b.get("rs") and not b.get("mh"):
            b["ro"] = "pitched" if min(near)[1] else "flat"
            done += 1  # without a reading of its own a house keeps what it has: a piece of a cut block has the roof of the whole
    rows = across(layer["buildings"])
    for i, b in enumerate(layer["buildings"]):
        if "s" in b:
            b.pop("rx", None)
            continue
        # A hip in the middle of a row was tagged for the whole row; the last house may really have one.
        if i in rows and b.get("rs") != "flat" and b.get("ro") != "flat" and not (rows[i] == 2 and b.get("rs") == "hipped"):
            b["rx"] = 1
        else:
            b.pop("rx", None)
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)
    print(f"{done} roofs set, {sum('rx' in b for b in layer['buildings'])} ridges turned along their row")


if __name__ == "__main__":
    main(sys.argv[1])
    import toltorp_roofs  # south of the city's border, where this one's photo is blank
    toltorp_roofs.main(pathlib.Path(sys.argv[1]))
