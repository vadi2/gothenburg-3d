"""The pond in Keillers park with the birches and the bin beside it, off the city's aerial photo of 2025 and photographs (T79).

Usage: python3 -I pipeline/keillers_pond.py [DATA_DIR]   (default: public/data)
Run it after build_city.py, build_trees.py and crowns.py; running it again changes nothing. The outline is the one in src/yards/keillers-pond-ground.js, which is written by hand.
docs/reference/rambergsskolan.md.
"""
import json, pathlib, re, sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))
import pack

OLD = [-15407, 9360]  # the first corner of the map's pond, dm east and north
BIRCHES = [(-1543.2, -922.4), (-1546.4, -911.2), (-1534.4, -938.4), (-1522.8, -934.4), (-1516.4, -934), (-1518, -908.4), (-1525.6, -906.4)]  # m, east and south: "any" up to now
MOVED = [("bench", (-1557.7, -933.8), (-1562.8, -934)), ("waste_basket", (-1558, -942.3), None)]  # out of the stones; None: the model has its own bin


def dm(point):
    return [round(point[0] * 10), -round(point[1] * 10)]


def main(data):
    ring = json.loads(re.search(r"export const POND = (\[\[.*?\]\]);", (HERE.parent / "src/yards/keillers-pond-ground.js").read_text(encoding="utf-8")).group(1))
    layer, new, done = json.loads((data / "water.json").read_text(encoding="utf-8")), [v for p in ring for v in dm(p)], []
    for w in layer["water"]:
        if w.get("r") and w["c"] == "pond" and w["r"][0][:2] in (OLD, new[:2]) and w["r"] != [new]:
            w["r"] = [new]
            pack.write_layer(data / "water.json", layer)
            done.append("the outline")
    layer = json.loads((data / "trees.json").read_text(encoding="utf-8"))
    trees, changed = layer["trees"], 0
    for tree in map(dm, BIRCHES):
        flat = trees["any"]
        at = next((i for i in range(0, len(flat), 2) if flat[i:i + 2] == tree), None)
        if at is not None:
            del flat[at:at + 2]
            trees["birch"] += tree
            changed += 1
    if changed:
        pack.write_layer(data / "trees.json", layer)
        done.append(f"{changed} birches")
    layer, changed = json.loads((data / "furniture.json").read_text(encoding="utf-8")), 0
    for kind, old, to in MOVED:
        flat = layer["points"][kind]
        at = next((i for i in range(0, len(flat), 2) if flat[i:i + 2] == dm(old)), None)
        if at is not None:
            flat[at:at + 2] = dm(to) if to else []
            changed += 1
    if changed:
        pack.write_layer(data / "furniture.json", layer)
        done.append(f"{changed} things beside it")
    print(", ".join(done) or "nothing to change")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
