"""Houses that stand in Gothenburg and that the map does not have, or only a corner of them, and houses of the map that are gone (T40).

Usage: python3 -I pipeline/missing_houses.py public/data   (after split_blocks.py and set_heights.py; twice changes nothing)

missing_houses.json, all in decimetres. "houses": outline, height up to the eaves, kind and roof form of each, "rc" the colour of the roof if it is known. "for" lists the first corners of the outlines
of the map that stood for it: the house takes the place of the first in the file, the others go. A house with another outline that stands in its place by now counts as done. "gone": first corners of outlines with nothing there now.
Outlines and eaves are the roof edges of the city's base map (Baskarta, CC0), less the ground under them, see measure_heights.py. Those of 60 m2 and
2 m up that no house of the map covers were compared one by one with the city's aerial photo of 2025: decks, walls, canopies, building sites and
site cabins were left out. In Johanneberg, Landala and Landala Egnahem (T51)
those of 9 m2 and up as well: sheds, pavilions and bicycle stores in the yards. The game's ground is smoother than the real one, so sheds are at most 3.4 m high.
The kind is what it looks like from the air, not a fact from a register.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack

SAME = 40  # dm: a house with its middle this near is the same one, moved or corrected


def middle(r):
    return [(min(v) + max(v)) / 2 for v in (r[::2], r[1::2])]


def main(data):
    path = pathlib.Path(data) / "buildings.json"
    layer, todo = json.loads(path.read_text()), json.loads(pathlib.Path(__file__).with_suffix(".json").read_text())
    houses = layer["buildings"]
    first = lambda b: tuple(b["r"][0][:2])
    there, corners = {tuple(b["r"][0]): b for b in houses}, {first(b) for b in houses}
    middles = [(middle(b["r"][0]), first(b)) for b in houses]
    take, drop, behind, added = {}, {tuple(p) for p in todo["gone"]}, {}, 0
    for h in todo["houses"]:
        facts = {"h": h["h"], "c": h["c"], "g": 1, "e": 1, "ro": h["ro"], **({"rc": h["rc"]} if "rc" in h else {})}
        if tuple(h["r"]) in there:
            there[tuple(h["r"])].update(facts)  # set_roofs.py knows nothing of these houses and takes their roof form away
            continue
        old, (x, y) = [tuple(p) for p in h.get("for", [])], middle(h["r"])
        same = [c for (u, v), c in middles if abs(u - x) + abs(v - y) < SAME and c not in old and c not in drop]
        left = set(old) & corners
        if same and not left:  # drawn anew since, with another outline: nothing to do. Is it wrong all the same, name it in "for"
            print(f"the house at {h['r'][:2]} is there already, as the one at {same[0]}")
            continue
        if same or left != set(old):
            sys.exit(f"the house at {h['r'][:2]}: {same or sorted(set(old) - left)} is not as it was when the list was made. Start from the data without these houses, or look again")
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
