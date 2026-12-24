"""Give the houses in buildings.json the heights measured by measure_heights.py (T44).

Usage: python3 -I pipeline/set_heights.py public/data   (after build_city.py, clear_streets.mjs and split_blocks.py; twice changes nothing)

heights.json: [x, y, eaves] in decimetres, x and y the middle of the box around the house. A house that gets its height here is marked
"e": 1, "h is measured, up to the eaves". It keeps "g" if the map itself had no height: the tables in src/buildings, which were read
off photographs, still go before this, but rules of thumb leave such a house alone.
The houses left over get the height of the measured ones most like them: guess_heights.py.

Where OpenStreetMap has the number of floors, the map's height was that number times 3.1 m and 1 m more. The measured height goes in its
place, and the number is kept as "f", unless it cannot be true: a floor is 2.6 to 6 m high.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import guess_heights, pack

NEAR = 10  # dm
CHURCHES = {"church", "cathedral", "chapel"}  # the map gives the height of the tower


def middle(b):
    r = b["r"][0]
    return [(min(v) + max(v)) // 2 for v in (r[::2], r[1::2])]


def main(data):
    path = pathlib.Path(data) / "buildings.json"
    layer, cells = json.loads(path.read_text()), {}
    for x, y, h in json.loads(pathlib.Path(__file__).with_name("heights.json").read_text()):
        cells.setdefault((x // NEAR, y // NEAR), []).append((x, y, h))
    done = kept = 0
    for b in layer["buildings"]:
        x, y = middle(b)
        near = [(abs(p - x) + abs(q - y), h) for i in (-1, 0, 1) for k in (-1, 0, 1) for p, q, h in cells.get((x // NEAR + i, y // NEAR + k), [])]
        if near and min(near)[0] <= NEAR and not b.get("mh"):
            h = min(near)[1]
            if not (b.get("g") or b.get("e")) and b["h"] > h + 5 and (b["c"] in CHURCHES or b["h"] > max(1.6 * h, h + 60)):
                kept += 1  # someone counted the floors of a tower that stands on a wide low house
                continue
            floors, rest = divmod(b["h"] - 10, 31)
            if not (b.get("g") or b.get("e")) and not rest and floors and 26 < h / floors < 60:
                b["f"] = floors
            b["h"], b["e"] = h, 1
            done += 1
    guessed = guess_heights.guess(layer["buildings"])
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)
    print(f"{done} of {len(layer['buildings'])} buildings have a measured height, {kept} keep the much greater one of the map, {guessed} have that of houses like them")


if __name__ == "__main__":
    main(sys.argv[1])
