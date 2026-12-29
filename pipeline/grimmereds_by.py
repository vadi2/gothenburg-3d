"""Patios, paths and yards of Grimmereds by and of the homes with flat roofs on Relingsgatan (T70), read off five of the city's aerial photos, 2017 to 2025.

Usage: python3 -I pipeline/grimmereds_by.py [DATA_DIR]    (default public/data; needs shapely; run it after garden_paving.py "Grimmereds by and eastern Påvelund" and grimmered_grounds.py)
What that program saw in the two estates gives way: it takes their lanes for yards and most patios for lawn. src/features/garden-paving.js lays the result.
Changes garden-paving.json only, and nothing if it is run again.
"""
import json, pathlib, sys

import shapely
from shapely.affinity import rotate, translate

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from car_park_ground import polygons, shape
from pack import in_lines

SLABS, LEAST = 1, 1.5  # the kind of paving; m2
# x and z in m throughout.
RELINGSGATAN = [(-4908, 4806), (-4800, 4734), (-4778, 4774), (-4736, 4806), (-4708, 4850), (-4690, 4990), (-4688, 5040), (-4738, 5074), (-4762, 5052)]  # round the 79 homes, within their garages
ROWS = [(-4496, 4700), (-4452, 4700), (-4440, 4730), (-4405, 4735), (-4408, 4825), (-4496, 4840)]  # the tiled rows round the western green
NORTH_EAST = [(-4384, 4655), (-4312, 4652), (-4312, 4738), (-4372, 4738)]  # and round the other
NOT = [(-4914, 5017), (-4928, 4785), (-4383, 4675.5), (-4392, 4666), (-4896, 4925)]  # rock and undergrowth that it takes for paving

ALONG, GARDEN, WALL = (0.49, 0.872), (-0.872, 0.49), 3.3  # east and south: the way every home on Relingsgatan runs, and the side of its garden; from its middle to a little inside that wall
# The middle of a home, where its patio begins and ends along it, and how deep it is. The other fifteen have lawn up to the wall.
PATIOS = [
    (-4719.6, 4879.5, -5, 7, 1.7), (-4751.5, 5012.5, -9, 6, 3.2), (-4741.6, 4857.4, -9, 1, 1.7), (-4755.2, 4865.0, -9, 4, 2.7), (-4768.7, 4872.7, -9, 5, 4.7), (-4782.2, 4880.3, 3, 10, 1.2), (-4795.7, 4888.1, 1, 4, 1.2), (-4809.3, 4895.8, 5, 10, 1.2),
    (-4773.6, 4910.3, -5, 5, 1.2), (-4787.2, 4918.1, -5, 7, 2.7), (-4793.4, 4749.1, 2, 7, 1.2), (-4743.6, 4950.7, -5, 7, 2.7), (-4771.1, 4931.6, 1, 5, 1.2), (-4784.6, 4939.2, -7, 4, 2.2), (-4744.2, 4836.1, -8, -3, 1.2), (-4771.2, 4851.4, -4, 6, 2.2),
    (-4798.4, 4866.8, -1, 10, 2.2), (-4800.8, 4925.8, -5, 7, 2.7), (-4744.1, 4916.2, -6, 5, 1.2), (-4754.4, 4981.7, -10, 2, 1.7), (-4708.5, 4953.5, -9, -6, 1.7), (-4871.9, 4816.6, -9, 1, 3.2), (-4768.9, 4792.6, -4, 5, 1.7), (-4795.8, 4808.0, -6, 4, 1.2),
    (-4822.9, 4823.2, -9, -2, 1.2), (-4752.7, 4806.3, -3, 2, 1.2), (-4779.8, 4821.5, -5, 1, 1.2), (-4806.8, 4836.9, -6, 2, 1.7), (-4833.8, 4852.3, -6, 5, 2.2), (-4849.9, 4838.7, -5, 6, 2.2), (-4717.0, 4900.7, -9, -5, 2.7), (-4807.0, 4756.8, -4, 7, 1.2),
    (-4804.4, 4778.1, -9, 0, 2.2), (-4820.4, 4764.5, -9, -4, 1.2), (-4874.5, 4795.3, -4, 7, 2.2), (-4831.4, 4793.5, -6, 2, 1.7), (-4858.5, 4808.9, -6, -3, 1.2), (-4782.4, 4800.3, 0, 7, 2.2), (-4766.2, 4813.9, -6, 5, 1.7), (-4820.3, 4844.6, -7, 3, 1.7),
    (-4847.4, 4860.1, -7, 2, 1.7), (-4757.7, 4843.8, -5, 10, 2.2), (-4784.8, 4859.2, -5, 6, 1.7), (-4811.8, 4874.5, -4, 7, 2.2), (-4825.3, 4882.2, 3, 6, 1.7), (-4730.5, 4908.4, 2, 5, 1.2), (-4757.6, 4923.8, -9, 5, 1.7), (-4727.4, 4941.4, 1, 6, 3.2),
    (-4759.9, 4959.9, -5, 7, 2.7), (-4778.7, 4968.6, -2, 2, 4.7), (-4798.0, 4947.0, -9, -6, 3.2), (-4738.1, 4972.5, -8, 1, 1.2), (-4773.5, 4990.5, -9, 3, 4.2), (-4748.9, 5033.8, -9, -2, 2.2), (-4710.1, 4931.6, -9, 7, 2.2), (-4705.6, 4984.6, -3, 3, 2.2),
    (-4732.2, 5055.9, -1, 9, 3.2), (-4738.7, 5002.9, -2, 1, 1.2), (-4714.5, 5046.4, -2, 12, 3.2), (-4698.0, 5038.6, -4, 2, 3.7), (-4733.0, 5024.7, -9, 2, 2.2), (-4718.3, 5018.9, -11, -1, 3.7), (-4701.6, 5008.9, -11, 3, 3.2), (-4811.6, 4815.0, -2, 9, 2.2),
]

# The yards and patios of the tiled rows: the middle, how long and how wide, and how many degrees the long side is turned from east towards north.
YARDS = [
    (-4472, 4721.7, 9, 5, 15), (-4463.3, 4736, 4, 4.5, 15), (-4482.3, 4731.7, 6, 4, 35),  # behind and before the north-western rows
    (-4470, 4795, 5, 7.5, 13), (-4455.6, 4795.6, 10.5, 4, 13), (-4458.3, 4790.6, 3, 6, 13), (-4443.4, 4794.4, 10.5, 4, 13), (-4446.4, 4789.6, 3, 6, 13),  # between the sheds and the homes south of the green
    (-4462.5, 4813.2, 10.5, 3.6, 13), (-4452, 4811.6, 10, 2.6, 13), (-4440, 4811, 10.5, 3.6, 13), (-4432.4, 4812, 4, 11, 13),  # and on their sunny side
    (-4440.7, 4760.7, 5, 3, 17), (-4437.3, 4772, 3.5, 5, 17), (-4446, 4746, 5, 5, 20), (-4418, 4801.5, 6, 3, 30),  # the row east of it
    (-4332.9, 4665.5, 4, 9, 17), (-4347.5, 4672.5, 7, 3, 20), (-4341.6, 4665.5, 2.5, 6, 15), (-4355.5, 4730, 6, 3.5, 25), (-4349, 4730.5, 5, 3.5, 25), (-4327, 4724.5, 6, 3.5, 30),  # round the north-eastern green
]
# Paths to the doors: how wide, and their middle line.
PATHS = [
    (1.4, [(-4462.9, 4750.3), (-4465.9, 4737)]), (1.4, [(-4456.7, 4746.7), (-4460, 4737), (-4461, 4732)]), (1.4, [(-4446.3, 4732), (-4447.7, 4724.4)]), (1.6, [(-4465.1, 4751), (-4470.6, 4742.3)]),
    (1.4, [(-4448.5, 4763.5), (-4443, 4761.5)]), (1.4, [(-4361, 4688), (-4363, 4681)]), (1.4, [(-4350.5, 4684), (-4353.5, 4675)]), (1.4, [(-4334, 4698), (-4336.5, 4707)]), (1.4, [(-4352, 4703.5), (-4349, 4714)]),
]


def north(points):
    return shapely.Polygon([(x, -z) for x, z in points])


def rows(area):
    """The parts of an area as the layer wants them, in decimetres."""
    dm = lambda ring: [round(v * 10) for p in ring.coords[:-1] for v in p]
    return [[SLABS, dm(p.exterior), *map(dm, p.interiors)] for p in polygons(shapely.set_precision(area, 0.1)) if p.area >= LEAST]


def main(data):
    file = data / "garden-paving.json"
    paving = json.loads(file.read_text(encoding="utf-8"))
    estates = shapely.union_all([north(a) for a in (RELINGSGATAN, ROWS, NORTH_EAST)])
    houses = shapely.union_all([g for b in json.loads((data / "buildings.json").read_text(encoding="utf-8"))["buildings"] if b.get("c") != "roof" for g in [shape(b["r"])] if g.intersects(estates)])
    spot = lambda x, z, u, v: (x + ALONG[0] * u + GARDEN[0] * v, z + ALONG[1] * u + GARDEN[1] * v)
    patios = [north([spot(x, z, a, WALL), spot(x, z, b, WALL), spot(x, z, b, WALL + 0.5 + deep), spot(x, z, a, WALL + 0.5 + deep)]) for x, z, a, b, deep in PATIOS]
    yards = [translate(rotate(shapely.box(-long / 2, -wide / 2, long / 2, wide / 2), turn, origin=(0, 0)), x, -z) for x, z, long, wide, turn in YARDS]
    paths = [shapely.LineString([(x, -z) for x, z in line]).buffer(wide / 2, cap_style="flat") for wide, line in PATHS]
    lanes = shapely.union_all([g for a in paving["paved"] if a[0] in (0, 3) for g in [shape(a[1:])] if g.intersects(estates)]).buffer(0.2)  # no slab lies on asphalt; grimmered_grounds.py clears a little round its own
    ours = shapely.union_all(patios + yards + paths) - houses - lanes
    new = sorted(rows(ours))
    wrong = shapely.multipoints([(x, -z) for x, z in NOT])
    kept = [a for a in paving["paved"] if a not in new for g in [shape(a[1:])] if (a[0] in (0, 3) or not estates.contains(g.representative_point())) and not g.intersects(wrong)]
    for r in new:  # the others keep their places, so that two pull requests can meet
        kept.insert(next((i for i, old in enumerate(kept) if old > r), len(kept)), r)
    paving["paved"] = kept
    file.write_text(in_lines(paving), encoding="utf-8")
    print(f"{len(new)} places paved, {ours.area:.0f} m2")


main(pathlib.Path(sys.argv[1] if sys.argv[1:] else "public/data"))
