"""What is paved between the homes in the south-west, where neither garden_paving.py nor a place of western_villas.py with paving of its own has it: streets, drives, paths, car parks and patios (T70).
In Tynnered and north of it, south of the height grid (z 5168); and round the villas and rows of eastern Hagen, x -5000 to -4340.

Usage: python3 -I pipeline/southwest_paving.py RAW_DIR DATA_DIR [AREA]   (from the top folder; then far_paving.py RAW_DIR DATA_DIR lists)
Writes pipeline/far/<area>-paving.json, which far_paving.py puts into public/data/far-paving.json, and into far-houses.json and the lists it is made from which way the gate of each garage looks that did not have one yet. Again after far_houses.py frolunda, frolunda-north or without an area, and after garage_fronts.py for guldringen-west, grimmered-seams or all: they take those away.

It is far_paving.py, its sources and its limits, for other houses. What is left out here:
 - the yards drawn by hand in src/yards (drawn_yards.mjs) and what garden-paving.json has, for the first lie at the same height and this would hide the second. What car-parks.json has is covered: that lies lower;
 - the walls of the tall houses, which lean out in the photo and are as grey and smooth as slabs;
 - BARE: leafless woods along the motorway and a few lawns, which it takes for asphalt, for one side of them ends where the photo is cut.
"""
import json, pathlib, subprocess, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from far_houses import lists
from far_paving import UNIT, read, rows_of
from western_villas import PLACES, YEAR, places

AREAS = {  # x0, z0, x1, z1, m
    "tynnered": [(-4962, 5168, -4500, 5725), (-4500, 5168, -4000, 6750)],
    "hagen-east": [(-5000, 2538, -4340, 4350)],
}
TALL, LEAN = 70, 5  # dm: walls that show in the photo; m from them
THIN = 1.8  # m: narrower than so beside such a wall is the wall
LEAST = 5  # m2
BARE = [  # x, z, m: not paved, whatever its grey says; read off the photo
    [(-4456, 5203), (-4436, 5210), (-4406, 5253), (-4368, 5298), (-4339, 5329), (-4286, 5400), (-4317, 5400), (-4332, 5370), (-4358, 5343), (-4392, 5298), (-4408, 5274), (-4434, 5260), (-4453, 5222)],  # the wood west of the motorway
    [(-4417, 5210), (-4403, 5212), (-4375, 5253), (-4341, 5312), (-4354, 5298), (-4392, 5246)],  # between its lanes and the ramps
    [(-4391, 5191), (-4379, 5186), (-4368, 5205), (-4348, 5236), (-4327, 5277), (-4317, 5312), (-4354, 5260), (-4382, 5215)],
    [(-4375, 5177), (-4351, 5167), (-4349, 5191), (-4331, 5227), (-4308, 5274), (-4272, 5348), (-4263, 5363), (-4227, 5400), (-4269, 5400), (-4294, 5357), (-4313, 5301), (-4327, 5253), (-4348, 5212)],  # its eastern verge
    [(-4177, 5521), (-4169, 5514), (-4157, 5516), (-4159, 5542), (-4133, 5580), (-4111, 5600), (-4080, 5627), (-4030, 5692), (-3989, 5739), (-3989, 5760), (-4014, 5736), (-4061, 5680), (-4092, 5636), (-4122, 5600), (-4149, 5563)],
    [(-4264, 5492), (-4252, 5502), (-4228, 5542), (-4228, 5550), (-4255, 5552), (-4266, 5542), (-4258, 5533), (-4261, 5524)],  # lawns by the two decks of cars
    [(-4219, 5555), (-4203, 5553), (-4183, 5589), (-4174, 5600), (-4194, 5600), (-4218, 5561)],
    [(-4496, 6199), (-4484.5, 6190), (-4463, 6176), (-4432, 6170.5), (-4404.5, 6168), (-4387, 6174.5), (-4375, 6188), (-4457, 6249), (-4465.5, 6239)],  # a building site, between its streets
    [(-4510, 6183), (-4501, 6194), (-4467, 6169.5), (-4426, 6164.5), (-4398, 6157.5), (-4398, 6150), (-4510, 6150)],  # and across the street north of it
    [(-4114, 6697), (-4059, 6673), (-4059, 6688), (-4094, 6709), (-4083, 6724), (-4062, 6763), (-4101, 6763)],  # a house across the edge of the land, which the game does not have
    [(-4943, 3881), (-4927, 3886), (-4865, 3978), (-4874, 3997), (-4897, 3978), (-4948, 3906)],  # the school's pitch at Hagen
    [(-4866, 3947), (-4828, 3952), (-4844, 3969), (-4854, 3977)],  # a lawn at the crossing there
    [(-4959, 3912), (-4948, 3921), (-4937, 3992), (-4897, 3990), (-4879, 4001), (-4959, 4001)],  # and trees
]


def whole(rings):
    """A piece of far_paving.py's output as a shape, y north."""
    rings = [np.cumsum(np.reshape(r, (-1, 2)), axis=0) * [UNIT, -UNIT] for r in rings]
    return shapely.make_valid(shapely.Polygon(rings[0], rings[1:]))


def main(raw, data, only=None):
    drawn = json.loads(subprocess.run(["node", "pipeline/drawn_yards.mjs"], check=True, capture_output=True, text=True).stdout)
    north = lambda ring: np.array(ring) * [1, -1]
    known = lambda rings: shapely.make_valid(shapely.Polygon(rings[0], rings[1:]))
    gardens = [[np.reshape(r, (-1, 2)) / 10 for r in rings] for _, *rings in json.loads((data / "garden-paving.json").read_text())["paved"]]
    yards = [[north(r) for r in rings] for rings in drawn]
    bare = shapely.union_all([known(rings) for rings in yards + gardens] + [shapely.Polygon(north(p)) for p in BARE])
    file = data / "far-houses.json"
    buildings = json.loads(file.read_text())["buildings"]
    outline = lambda b: shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10))
    key = lambda b: str(b["r"][0] if isinstance(b["r"][0], list) else b["r"])
    listed = {path: json.loads(path.read_text()) for path in lists()}
    certain = {key(b) for rows in listed.values() for b in rows if "way" in b and "guess" not in b}
    walls = shapely.union_all([outline(b).buffer(LEAN) for b in buildings + json.loads((data / "buildings.json").read_text())["buildings"] if (b.get("h") or 0) >= TALL])
    dump = lambda rows: ",\n".join(json.dumps(r, separators=(",", ":"), ensure_ascii=False) for r in rows)
    ways = {}
    for name, boxes in AREAS.items():
        if only in (None, name):
            area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in boxes])
            here = [b for b in buildings if area.contains(outline(b).representative_point())]
            for b in here:
                if "way" in b and key(b) not in certain:
                    b["guess"] = 1  # from an earlier run
            others = [b for place, (theirs, *_) in places().items() if (PLACES / f"{place}-paving.json").exists() for b in theirs]
            out = []
            for kind, *rings in read(raw, data, boxes, YEAR, here, others):
                p = whole(rings).difference(bare)
                if kind:
                    p = p.difference(walls)
                else:
                    strips = p.difference(p.buffer(-THIN / 2).buffer(THIN / 2 + 0.05))
                    p = p.difference(strips.intersection(walls))
                for part in shapely.get_parts(p.buffer(-0.2).buffer(0.2, join_style="mitre")):
                    if part.geom_type == "Polygon" and part.area > LEAST:
                        out += rows_of(kind, part.simplify(0.1))
            out.sort(key=lambda l: (l[1][0], l[1][1], l[0]))
            (PLACES / f"{name}-paving.json").write_text(f"[\n{dump(out)}\n]\n")
            guessed = {key(b): b["way"] for b in here if b.pop("guess", None)}
            ways |= guessed
            print(name, len(out), "pieces,", sum(len(r) // 2 for l in out for r in l[1:]), "corners;", len(guessed), "gates guessed")
    file.write_text(f'{{"buildings":[\n{dump(buildings)}\n]}}\n', encoding="utf-8")
    for path, rows in listed.items():  # else far_houses.py ... lists takes them away again
        new = [b for b in rows if key(b) in ways]
        for b in new:
            b.update(way=ways[key(b)], guess=1)
        if new:
            path.write_text(f"[\n{dump(rows)}\n]\n")


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]), *sys.argv[3:4])
