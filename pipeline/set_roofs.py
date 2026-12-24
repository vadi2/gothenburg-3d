"""Tell the houses in buildings.json whether their roof is flat or pitched, as read_roofs.py saw on an aerial photo (T44).

Usage: python3 -I pipeline/set_roofs.py public/data   (after set_heights.py; needs no download; twice changes nothing)

roofs.json: [x, y, pitched], x and y the middle of the box around the house in decimetres. It becomes "ro": "flat" or "pitched". A shape
that a person tagged on the map ("rs"), or that is set by hand in src/buildings, goes before it.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack
from set_heights import NEAR, middle


def main(data):
    path = pathlib.Path(data) / "buildings.json"
    layer, cells, done = json.loads(path.read_text()), {}, 0
    for x, y, pitched in json.loads(pathlib.Path(__file__).with_name("roofs.json").read_text()):
        cells.setdefault((x // NEAR, y // NEAR), []).append((x, y, pitched))
    for b in layer["buildings"]:
        x, y = middle(b)
        near = [(abs(p - x) + abs(q - y), v) for i in (-1, 0, 1) for k in (-1, 0, 1) for p, q, v in cells.get((x // NEAR + i, y // NEAR + k), [])]
        b.pop("ro", None)
        if near and min(near)[0] <= NEAR and not b.get("rs") and not b.get("mh"):
            b["ro"] = "pitched" if min(near)[1] else "flat"
            done += 1
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)
    print(f"{done} roofs set")


if __name__ == "__main__":
    main(sys.argv[1])
