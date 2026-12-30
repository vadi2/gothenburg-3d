"""Houses that stand in Gothenburg and that the map does not have, or only a corner of them, and houses of the map that are gone (T40).

Usage: python3 -I pipeline/missing_houses.py public/data   (after split_blocks.py and set_heights.py; twice changes nothing)

missing_houses.json, all in decimetres. "houses": outline, height up to the eaves, kind and roof form of each ("ro", left out: the game chooses), "rc" the colour of the roof if it is known; "s", "wa" and "wh" as in cut_levels.py, for a wing of a house that is there. "for" lists the first corners of the outlines
of the map that stood for it: the house takes the place of the first in the file, the others go. A house whose ground is mostly built on by now, drawn anew or cut into parts, counts as done. "gone": first corners of outlines with nothing there now.
Outlines and eaves are the roof edges of the city's base map (Baskarta, CC0), less the ground under them, see measure_heights.py. Those of 60 m2 and
2 m up that no house of the map covers were compared one by one with the city's aerial photo of 2025: decks, walls, canopies, building sites and
site cabins were left out. In Johanneberg, Landala and Landala Egnahem (T51)
those of 9 m2 and up as well: sheds, pavilions and bicycle stores in the yards. The game's ground is smoother than the real one, so sheds are at most 3.4 m high.
The angled house at (-2465,560) was a building site in that photo, finished outside: its outline is read off it, its height off its shadow.
The kind is what it looks like from the air, not a fact from a register.
The hut at (479.6,1624.6) is not in the base map: its outline is read off the photo, its height a guess.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack

DONE, CLEAR = 0.6, 0.1  # of its outline: where more is built on, it is there already; where less, only a neighbour stands near


def inside(r, x, y):
    hit = False
    for i in range(0, len(r), 2):
        (ax, ay), (bx, by) = r[i - 2:i] or r[-2:], r[i:i + 2]
        if (ay > y) != (by > y) and x < ax + (bx - ax) * (y - ay) / (by - ay):
            hit = not hit
    return hit


def built_on(r, others):
    """How much of outline r lies in the others, 0 to 1: of points on a grid of some 40 by 40. No shapely: the test runs on GitHub too."""
    (x0, x1), (y0, y1) = [(min(v), max(v)) for v in (r[::2], r[1::2])]
    spots = [(x0 + (x1 - x0) * (i + 0.5) / 40, y0 + (y1 - y0) * (k + 0.5) / 40) for i in range(40) for k in range(40)]
    spots = [p for p in spots if inside(r, *p)]
    return sum(any(inside(o, *p) for o in others) for p in spots) / max(1, len(spots))


def main(data):
    path = pathlib.Path(data) / "buildings.json"
    layer, todo = json.loads(path.read_text()), json.loads(pathlib.Path(__file__).with_suffix(".json").read_text())
    houses = layer["buildings"]
    first = lambda b: tuple(b["r"][0][:2])
    there, corners = {tuple(b["r"][0]): b for b in houses}, {first(b) for b in houses}
    boxes = [(min(r[::2]), min(r[1::2]), max(r[::2]), max(r[1::2])) for r in (b["r"][0] for b in houses)]
    take, drop, behind, added = {}, {tuple(p) for p in todo["gone"]}, {}, 0
    for h in todo["houses"]:
        facts = {"h": h["h"], "c": h["c"], "g": 1, "e": 1, **{k: h[k] for k in ("ro", "rc", "s", "wa", "wh") if k in h}}
        if tuple(h["r"]) in there:
            there[tuple(h["r"])].update(facts)  # set_roofs.py knows nothing of these houses and takes their roof form away
            continue
        old, xs, ys = [tuple(p) for p in h.get("for", [])], h["r"][::2], h["r"][1::2]
        near = [b for b, (x0, y0, x1, y1) in zip(houses, boxes) if x0 < max(xs) and x1 > min(xs) and y0 < max(ys) and y1 > min(ys) and first(b) not in old and first(b) not in drop]
        built = built_on(h["r"], [b["r"][0] for b in near])
        if built > DONE:
            print(f"the house at {h['r'][:2]} is there already, as {', '.join(str(list(first(b))) for b in near)}")
            continue
        if built > CLEAR or set(old) - corners:
            sys.exit(f"the house at {h['r'][:2]}: {built:.0%} of it is built on by {[first(b) for b in near]}, and of \"for\" {sorted(set(old) - corners)} are gone. The list was made for other data: look again")
        b, added = {"r": [h["r"]], **facts}, added + 1
        if old:
            take[old[0]] = b
            drop.update(old[1:])
        else:  # behind its neighbour in the file: "new" gives it a number after all the others, see pack.py
            near = min((abs(u - h["r"][0]) + abs(v - h["r"][1]), i) for i, (u, v) in enumerate(map(first, houses)))[1]
            behind.setdefault(near, []).append({**b, "new": 1})
    out = []
    for i, b in enumerate(houses):
        if first(b) not in drop:
            new = take.get(first(b))
            out.append({**new, **({"new": 1} if "new" in b else {})} if new else b)  # in the place of one from beyond_edge.py it keeps the mark, see pack.py
        out += behind.get(i, [])
    layer["buildings"] = out
    pack.write_layer(path, layer)
    print(f"{added} houses added, {len(take)} of them in the place of a wrong outline; {len(houses)} -> {len(out)}")


if __name__ == "__main__":
    main(sys.argv[1])
