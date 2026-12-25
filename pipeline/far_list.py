"""Puts the houses of a list into public/data/far-houses.json: those beyond x 4784, where the height grid of the city ends and buildings.json too (see far_houses.py, which reads its houses off the
base map of Gothenburg; that ends at the city's border).

Usage: python3 -I pipeline/far_list.py DATA_DIR LIST   (twice changes nothing: a house of the same outline is replaced)
       python3 -I pipeline/far_list.py public/data kristinedal-east.json   (Mölndal, docs/reference/kristinedal.md)

A list has one house a line, as those of krokslatt_sheds.py: r: outline in dm, x east and y north; h: height in dm; c: class; k: colour of the roof; g: 1 if the height is a guess; rs: form of the roof.
A carport stays open (src/features/eastern-estates.js).
"""
import json, pathlib, sys

data, name = pathlib.Path(sys.argv[1]), sys.argv[2]
path = data / "far-houses.json"
houses = json.loads(path.read_text(encoding="utf-8"))["buildings"]
at = {json.dumps(b["r"][0]): i for i, b in enumerate(houses)}
new = 0
for b in json.loads(pathlib.Path(__file__).with_name(name).read_text(encoding="utf-8")):
    house, i = {**b, "r": [b["r"]]}, at.get(json.dumps(b["r"]))
    if i is None:
        houses.append(house)
        new += 1
    else:
        houses[i] = house
lines = ",\n".join(json.dumps(b, separators=(",", ":"), ensure_ascii=False) for b in houses)
path.write_text(f'{{"buildings":[\n{lines}\n]}}\n', encoding="utf-8")
print(f"{new} houses added, {len(houses)} beyond the grid")
