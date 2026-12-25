"""What was traced by eye in the gardens of Toltorp's western half, where no survey reaches (T62): hedges, fences, walls, drives, patios and pools.

Usage: python3 -I pipeline/toltorp_yards.py [DATA_DIR]    (default: public/data; after plot_edges.py and garden_paving.py; twice changes nothing)
Source: the city's aerial photo of 2021 (Ortofoto, CC0), see docs/reference/toltorp.md.

toltorp-yards.json, in decimetres, x east and y north: area: the ground that was looked at; wall, fence, steel (round a ball court), hedge: lines; asphalt, slabs, pool: outlines.
Pools are only added: correct one in the list, and its old row in water.json has to go by hand.
It goes into plot-edges.json as a district of its own, into garden-paving.json and into water.json.
"""
import json, pathlib, sys

import numpy as np
import shapely

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
import pack
from plot_edges import text

NAME = "Toltorp west"
WALL = 6  # dm: how high a wall stands over the ground, a guess
LEAST = 400  # dm2 of paving
HOUSE, POOL = 1, 3  # dm between paving and what stands in it


def main(data="public/data"):
    data = pathlib.Path(data)
    traced = json.loads((ROOT / "toltorp-yards.json").read_text())
    shape = lambda r: shapely.make_valid(shapely.Polygon(np.reshape(r, (-1, 2))))
    area = shape(traced["area"])

    file = data / "plot-edges.json"
    blocks = json.loads(file.read_text())
    blocks[NAME] = {"area": traced["area"], "wall": [[WALL, *line] for line in traced["wall"]], "blocks": [], "fence": traced["fence"], "steel": traced["steel"], "railing": [], "hedge": traced["hedge"]}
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
    rows = [r for r in paving["paved"] if not area.contains(shape(r[1]).representative_point())]
    dm = lambda ring: [round(v) for v in np.array(ring.coords)[:-1].ravel()]
    for kind, name in enumerate(("asphalt", "slabs")):
        whole = shapely.union_all([shape(r) for r in traced[name]]) - taken
        taken |= whole.buffer(HOUSE)
        for p in shapely.get_parts(shapely.normalize(shapely.simplify(whole.buffer(-1, join_style="mitre").buffer(1, join_style="mitre"), 1.5))):  # normal: else every piece begins at another corner after a change to one
            if p.geom_type == "Polygon" and p.area > LEAST:
                row = [kind, dm(p.exterior), *(dm(r) for r in p.interiors if shapely.Polygon(r).area > 100)]
                if all(shape(r).geom_type == "Polygon" for r in row[1:]):
                    rows.append(row)
    paving = {"areas": [a for a in paving["areas"] if not area.buffer(1).contains(shape(a))] + [traced["area"]], "paved": sorted(rows)}
    file.write_text(pack.in_lines(paving))
    print(f"{len(new)} pools added; {', '.join(f'{len(traced[k])} {k}' for k in ('wall', 'fence', 'hedge'))}; {len(rows)} pieces of paving in all")


if __name__ == "__main__":
    main(*sys.argv[1:2])
