"""Houses that stand in Gothenburg and that the map does not have, or only a corner of them, and houses of the map that are gone (T40).

Usage: python3 -I pipeline/missing_houses.py public/data   (after split_blocks.py and set_heights.py; twice changes nothing)

missing_houses.json, all in decimetres. "houses": outline, height up to the eaves, kind and roof form of each. "for" lists the first corners of the outlines
of the map that stood for it: the house takes the place of the first in the file, the others go. "gone": first corners of outlines with nothing there now.
Outlines and eaves are the roof edges of the city's base map (Baskarta, CC0), less the ground under them, see measure_heights.py. Those of 60 m2 and
2 m up that no house of the map covers were compared one by one with the city's aerial photo of 2025: decks, walls, canopies, building sites and
site cabins were left out. The kind is what it looks like from the air, not a fact from a register.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack


def main(data):
    path = pathlib.Path(data) / "buildings.json"
    layer, todo = json.loads(path.read_text()), json.loads(pathlib.Path(__file__).with_suffix(".json").read_text())
    houses = layer["buildings"]
    first = lambda b: tuple(b["r"][0][:2])
    outlines = {tuple(b["r"][0]) for b in houses}
    new = [h for h in todo["houses"] if tuple(h["r"]) not in outlines]
    take, drop, behind = {}, {tuple(p) for p in todo["gone"]}, {}
    here = {first(b) for b in houses}
    for h in new:
        b = {"r": [h["r"]], "h": h["h"], "c": h["c"], "g": 1, "e": 1, "ro": h["ro"]}
        old = [tuple(p) for p in h.get("for", [])]
        if set(old) - here:
            sys.exit(f"{old} should make room for the house at {h['r'][:2]}, but the map has changed there: look again")
        if old:
            take[old[0]] = b
            drop.update(old[1:])
        else:  # behind its neighbour in the file: "new" gives it a number after all the others, see pack.py
            near = min((abs(x - h["r"][0]) + abs(y - h["r"][1]), i) for i, (x, y) in enumerate(map(first, houses)))[1]
            behind.setdefault(near, []).append({**b, "new": 1})
    out = []
    for i, b in enumerate(houses):
        if first(b) not in drop:
            out.append(take.get(first(b), b))
        out += behind.get(i, [])
    layer["buildings"] = out
    pack.write_layer(path, layer)
    print(f"{len(new)} houses added, {len(take)} of them in the place of a wrong outline; {len(houses)} -> {len(out)}")


if __name__ == "__main__":
    main(sys.argv[1])
