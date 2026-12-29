"""What was traced by eye in the gardens of Toltorp, where no survey reaches (T62: the western half; T63: in the eastern one the terraces, the villas under the rock and south of it, and gardens in the north): hedges, fences, walls, drives, patios and pools.

Usage: python3 -I pipeline/toltorp_yards.py [DATA_DIR [NAME...]]    (default: public/data and all LISTS; with names the others stay as they are; after plot_edges.py and garden_paving.py; twice changes nothing)
Source: the city's aerial photo of 2021 (Ortofoto, CC0), see docs/reference/toltorp.md.

toltorp-yards.json and the other LISTS, in decimetres, x east and y north: area: the ground that was looked at; wall, fence, steel (round a ball court), hedge: lines; asphalt, slabs, pool: outlines.
high: of a wall, if it is not WALL; a wall of its own height begins with that. look: { luck } of all its rows, see src/yards/surveyed-edges.js.
Pools are only added: correct one in the list, and its old row in water.json has to go by hand.
Each goes into plot-edges.json as a district of its own, into garden-paving.json and into water.json.
"""
import json, pathlib, sys

import numpy as np
import shapely

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
import pack
from plot_edges import text

LISTS = {"Toltorp west": "toltorp-yards.json", "Toltorp terraces": "toltorp-terraces-yards.json", "Toltorp under the rock": "toltorp-rock-yards.json", "Toltorp far villas": "toltorp-far-yards.json", "Toltorp east": "toltorp-east-yards.json", "Toltorp south-east": "toltorp-south-east-yards.json", "Toltorp north-east": "toltorp-north-east-yards.json", "Toltorp, Fredrikskulle": "toltorp-estate-yards.json"}  # their names also stand in TRACED in plot_edges.py
WALL = 6  # dm: how high a wall stands over the ground, a guess
LEAST = 400  # dm2 of paving
HOUSE, POOL = 1, 3  # dm between paving and what stands in it


def main(data="public/data", *names):
    for name in names or LISTS:
        lay(pathlib.Path(data), name, json.loads((ROOT / LISTS[name]).read_text()))


def lay(data, district, traced):
    shape = lambda r: shapely.make_valid(shapely.Polygon(np.reshape(r, (-1, 2))))
    area = shape(traced["area"])

    file = data / "plot-edges.json"
    blocks = json.loads(file.read_text())
    high, look = traced.get("high", WALL), {"look": traced["look"]} if "look" in traced else {}
    blocks[district] = {"area": traced["area"], **look, "wall": [line if len(line) % 2 else [high, *line] for line in traced["wall"]], "blocks": [], "fence": traced["fence"], "steel": traced["steel"], "railing": [], "hedge": traced["hedge"]}
    file.write_text("{\n" + "\n,\n".join(f'"{n}":\n' + text(b) for n, b in blocks.items()) + "\n}\n")

    layer = json.loads((data / "water.json").read_text())
    known = [w["r"][0] for w in layer["water"] if w.get("c") == "swimming_pool" and "r" in w]
    pools = [shape(r) for r in known]
    new = [p for p in traced["pool"] if p not in known and not any(q.intersects(shape(p)) for q in pools)]
    layer["water"] += [{"r": [p], "c": "swimming_pool"} for p in new]
    pack.write_layer(data / "water.json", layer)

    houses = [shape(b["r"][0]) for b in json.loads((data / "buildings.json").read_text())["buildings"] if b.get("c") != "roof"]
    taken = shapely.union_all([h for h in houses if h.intersects(area)]).buffer(HOUSE, join_style="mitre") | shapely.union_all([*pools, *map(shape, traced["pool"])]).buffer(POOL, join_style="mitre")
    file = data / "garden-paving.json"
    paving = json.loads(file.read_text())
    old = paving["paved"]
    mine = [area.contains(shape(r[1]).representative_point()) for r in old]
    rows = []
    dm = lambda ring: [round(v) for v in np.array(ring.coords)[:-1].ravel()]
    for kind, name in enumerate(("asphalt", "slabs")):
        whole = shapely.union_all([shape(r) for r in traced[name]]) - taken
        taken |= whole.buffer(HOUSE)
        for p in shapely.get_parts(shapely.normalize(shapely.simplify(whole.buffer(-1, join_style="mitre").buffer(1, join_style="mitre"), 1.5))):  # normal: else every piece begins at another corner after a change to one
            if p.geom_type == "Polygon" and p.area > LEAST:
                row = [kind, dm(p.exterior), *(dm(r) for r in p.interiors if shapely.Polygon(r).area > 100)]
                if all(shape(r).geom_type == "Polygon" for r in row[1:]):
                    rows.append(row)
    # What stays as it was keeps its line, or two pull requests that touch these lists meet in every one.
    fresh = sorted(r for r in rows if r not in old)
    kept = [i for i, (r, m) in enumerate(zip(old, mine)) if not m or r in rows]
    at = next((n for n, i in enumerate(kept) if mine[i]), len(kept))
    paved = [old[i] for i in kept]
    areas = [a for a in paving["areas"] if a == traced["area"] or not area.buffer(1).contains(shape(a))]
    paving = {"areas": areas + ([] if traced["area"] in areas else [traced["area"]]), "paved": paved[:at] + fresh + paved[at:]}
    file.write_text(pack.in_lines(paving))
    print(f"{district}: {len(new)} pools added; {', '.join(f'{len(traced[k])} {k}' for k in ('wall', 'fence', 'hedge'))}; {len(rows)} pieces of paving")


if __name__ == "__main__":
    main(*sys.argv[1:])
