"""The yards of Kristinedal, Mölndal (T64): src/yards/far/kristinedal.js.

Usage: python3 -I pipeline/kristinedal_gardens.py [DATA_DIR]    after a change of pipeline/kristinedal.json, kristinedal-east.json or the lists below.

Drives and paths come from the outlines: each carport has its floor and a drive straight out to its street, each house of two storeys the one before its garage, each home of the terrace one under its upper floor;
a path of slabs leads from the drive to the front door. Hedges, rock, the playground and the walk past it were traced on the City of Gothenburg's aerial photo of 2021 (CC0).
Which car stands where, and which path has which colour, is made by lot from the place of each house.
"""
import json, math, pathlib, random, re, sys

import numpy as np
import shapely
import shapely.affinity
import shapely.ops

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
from build_outskirts import STREETS
from far_gardens import outskirts

BOX = [4640, 4440, 5046, 4775]             # m: here the hedges are the real ones, x0, z0, x1, z1
KERB = 0.3                                 # m: how far a drive runs into the street as it is drawn
REACH = 16                                 # m: the longest drive
PATH = 1.2                                 # m wide, and as far from the wall as half of that and a little more
FAR = 15                                   # m: a door farther from the carport than that gets no path
SLABS = ["#a5a199", "#b3aea4", "#98938b"]
CARS = 0.55                                # so many of the drives have a car
ROCK, SAND = "#8a857b", "#a98a66"

# x east, z south, m. Clipped hedges and the overgrown strips between gardens that stand back to back
HEDGES = [
    # the cubes in the north-west: round the garden of the eastern one, and along the slope
    [(4737.4, 4466.3), (4754.0, 4467.0), (4752.8, 4498.5), (4734.0, 4505.0), (4731.5, 4491.5)], [(4700.0, 4518.0), (4715.5, 4514.0), (4730.0, 4506.5)], [(4675.5, 4491.0), (4684.0, 4490.0)],
    # the two houses in the bend
    [(4775.0, 4518.5), (4802.0, 4520.7)], [(4812.5, 4522.0), (4833.0, 4521.5), (4834.6, 4515.0), (4823.0, 4502.5)], [(4783.5, 4514.0), (4797.5, 4519.0)],
    # south of the long street, from west to east
    [(4750.5, 4537.6), (4764.0, 4531.4), (4779.0, 4530.3), (4802.0, 4531.5)], [(4806.0, 4532.6), (4839.5, 4534.0), (4866.0, 4533.6)], [(4874.0, 4535.4), (4900.0, 4536.6), (4924.0, 4536.4)],
    [(4938.0, 4536.6), (4967.5, 4539.4)], [(4971.5, 4539.6), (4994.0, 4541.3)], [(5005.5, 4545.0), (5024.0, 4549.5)], [(5007.5, 4531.5), (5016.0, 4535.4), (5029.5, 4537.8)],
    # between the first two rows
    [(4771.6, 4534.0), (4769.0, 4557.0), (4764.5, 4581.0)], [(4735.0, 4592.2), (4760.0, 4593.6), (4789.5, 4595.0)], [(4737.5, 4599.7), (4763.0, 4600.8), (4787.0, 4602.6)],
    [(4763.8, 4603.5), (4766.0, 4616.0)], [(4768.5, 4627.0), (4773.0, 4645.5), (4782.5, 4664.0)], [(4783.5, 4660.3), (4803.0, 4656.4), (4803.4, 4648.0)],
    [(4735.0, 4577.0), (4734.0, 4591.0)], [(4741.0, 4559.8), (4750.0, 4559.5)],
    # the houses of two storeys: beside each, and at the back
    [(4807.0, 4567.5), (4831.0, 4567.6)], [(4804.5, 4584.0), (4828.5, 4584.6)], [(4803.0, 4600.6), (4829.0, 4600.8)], [(4807.5, 4617.6), (4833.0, 4617.4)], [(4812.0, 4634.0), (4837.0, 4634.0)],
    [(4833.0, 4552.0), (4831.0, 4570.0), (4830.0, 4600.0)], [(4838.0, 4609.0), (4838.0, 4654.4), (4816.0, 4656.4)],
    # the rows with the streets that end at the hill
    [(4899.0, 4538.0), (4896.5, 4561.0), (4893.5, 4586.0)], [(4872.0, 4595.8), (4893.0, 4588.5)], [(4872.5, 4554.6), (4894.0, 4560.0)], [(4870.0, 4572.0), (4890.5, 4577.4)],
    [(4968.0, 4541.0), (4964.0, 4559.0), (4958.8, 4574.0), (4954.0, 4597.0)], [(4965.5, 4559.0), (4980.0, 4563.6)], [(4961.0, 4575.0), (4975.5, 4579.8)], [(4956.0, 4590.6), (4971.0, 4595.4)],
    [(4929.0, 4577.5), (4950.0, 4579.0)], [(4929.0, 4595.0), (4946.0, 4600.5)], [(4902.5, 4556.0), (4921.0, 4561.5)], [(4900.0, 4572.5), (4918.0, 4578.5)],
    [(5021.0, 4561.0), (5015.6, 4583.0)], [(5005.8, 4606.0), (4999.8, 4631.0)], [(5012.0, 4590.0), (5006.0, 4604.0)],
    # the row up to the wood
    [(5042.5, 4476.0), (5039.0, 4497.0), (5035.5, 4512.0), (5032.0, 4529.0)], [(4993.5, 4477.7), (5004.5, 4480.2)], [(4990.5, 4493.7), (5001.5, 4496.0)], [(4987.0, 4510.0), (4998.0, 4512.2)],
    # the south-west: round the three houses between two streets, and the row in the edge of the wood
    [(4695.5, 4606.6), (4717.6, 4608.4), (4716.5, 4626.0)], [(4718.0, 4643.6), (4717.4, 4662.2), (4692.3, 4661.0), (4692.3, 4655.0)], [(4694.5, 4627.0), (4711.5, 4627.0)],
    [(4683.8, 4590.0), (4684.5, 4602.5)], [(4684.0, 4610.0), (4684.4, 4619.5)], [(4684.0, 4627.0), (4683.8, 4636.0)], [(4683.0, 4644.0), (4682.6, 4652.8)], [(4683.0, 4660.5), (4683.0, 4667.5)],
    [(4695.4, 4680.5), (4695.4, 4691.5)], [(4711.0, 4681.0), (4710.8, 4692.0)], [(4729.0, 4694.6), (4745.6, 4694.9)], [(4694.0, 4705.8), (4712.0, 4708.4), (4732.0, 4708.8)],
    [(4698.5, 4731.8), (4714.0, 4730.6)], [(4728.5, 4740.5), (4732.5, 4736.4), (4750.5, 4734.8), (4754.0, 4741.0), (4755.5, 4755.0)],
    # east of the street through the estate
    [(4751.0, 4672.8), (4757.5, 4688.8)], [(4783.0, 4667.5), (4787.5, 4680.5), (4779.0, 4686.5), (4762.0, 4690.0)], [(4745.5, 4632.6), (4763.0, 4633.6)],
]
# The houses of two storeys on their hillside, and what of the hill in the south is bare rock
ROCKS = [
    [(4958.6, 4500.0), (4967.1, 4498.6), (4977.1, 4500.0), (4980.7, 4505.7), (4977.1, 4514.3), (4968.6, 4515.7), (4962.9, 4511.4), (4968.6, 4507.1)], [(4927.0, 4500.5), (4933.0, 4503.0), (4939.0, 4510.0), (4934.0, 4513.5), (4928.0, 4509.0)],
    [(4869.0, 4628.5), (4876.0, 4618.0), (4886.0, 4606.5), (4896.0, 4602.0), (4892.0, 4610.0), (4883.0, 4619.0), (4875.0, 4630.0)], [(4868.0, 4466.0), (4874.5, 4467.0), (4876.0, 4475.0), (4871.5, 4478.0)],
    [(4895.0, 4457.0), (4905.0, 4454.0), (4908.5, 4460.0), (4900.0, 4466.0)],
]
PLAYGROUND = [(4697.0, 4546.0), (4702.0, 4543.5), (4706.0, 4547.0), (4703.5, 4556.0), (4702.0, 4566.0), (4697.0, 4569.0), (4694.0, 4565.0), (4695.0, 4554.0)]
PLAY = [["tower", 4699.3, 4551.0, 0.4, 0.5, 0], ["swings", 4698.4, 4561.5, 0.4, 0.5, 2]]
WALK = [(4690.0, 4596.5), (4689.0, 4583.5), (4695.5, 4587.0), (4703.5, 4595.0), (4713.0, 4602.5), (4722.0, 4605.8), (4728.6, 4606.0)]  # from the end of the lane past the playground's lawn
PAVED = [
    [(4688.0, 4668.0), (4731.0, 4669.6), (4731.0, 4672.0), (4688.5, 4671.0)],  # before the three carports that stand in one row
    [(4669.0, 4499.5), (4674.5, 4497.5), (4675.5, 4488.5), (4671.5, 4489.0)],  # and three drives that go round a corner: at the end of the northern street ...
    [(4681.0, 4587.5), (4681.5, 4592.0), (4688.0, 4597.5), (4692.5, 4597.0), (4688.0, 4589.5)],  # ... at the end of the lane in the west ...
    [(4723.0, 4714.0), (4729.5, 4712.5), (4730.5, 4731.5), (4726.5, 4732.5), (4726.0, 4719.0), (4723.0, 4719.2)],  # ... and down to the street in the south
]
# The front doors that the game itself puts west of x 4784, as it draws them; the others are in FLOORS and FLOORS_EAST of kristinedal.js
DOORS = [
    (4758.7, 4562), (4765.5, 4545.3), (4669.7, 4588.1), (4666.1, 4604.8), (4665.4, 4620.9), (4709.4, 4613.6), (4757.5, 4621.9), (4755.1, 4605.4), (4755.4, 4578.4), (4765, 4671.7), (4757.6, 4655.1), (4761.6, 4638.5),
    (4702.1, 4629.8), (4664.9, 4637.2), (4701.7, 4646.1), (4661.2, 4653.6), (4726.2, 4683.6), (4710.2, 4679.1), (4694.1, 4689.4), (4705, 4717), (4736.5, 4746), (4699.2, 4734.3),
]

to_map = lambda ring: [(x, -z) for x, z in ring]


def row(b):
    return shapely.Polygon(np.array(b["r"]).reshape(-1, 2) / 10)


def looks():
    """The middles of the houses by look, x east and y north, and where a door was put: what kristinedal.js says."""
    text = (HERE.parent / "src/buildings/districts/kristinedal.js").read_text(encoding="utf-8")
    at = {name: [(x, -z) for x, z in json.loads(rows)] for name, rows in re.findall(r"^  (kri\w+): (\[\[.*\]\]),$", text, re.M)}
    doors = [(float(x), -float(z)) for x, z in re.findall(r"\[\d+, \d+, [\d.]+, ([\d.]+), ([\d.]+)\]", text)]
    return at, doors


def main(data):
    at, doors = looks()
    houses = [b for name in ("kristinedal.json", "kristinedal-east.json") for b in json.loads((HERE / name).read_text())]
    shapes = [row(b) for b in houses if b["c"] != "carport"]
    carports = [row(b) for b in houses if b["c"] == "carport"]
    of = lambda look: [min(shapes, key=lambda s: s.centroid.distance(shapely.Point(p))) for p in at[look]]
    solid = shapely.union_all(shapes)
    area = shapely.box(BOX[0], -BOX[3], BOX[2], -BOX[1])
    lines, _ = outskirts(data / "outskirts.bin")
    names = list(STREETS)
    streets = [(line, STREETS[names[k]] / 2) for k, _, line in lines if names[k] in ("tertiary", "residential", "service") and line.intersects(area)]
    paved = shapely.union_all([line.buffer(half) for line, half in streets])
    nearest = lambda p: min(streets, key=lambda s: s[0].distance(p) - s[1])
    drives, slabs, cars = [], [], []

    def out(a, b, first, wide, off=0.0):
        """A strip from the wall a to b straight out to the street, `wide` m of it from `first` m on; None if none is within reach."""
        a, b = np.array(a), np.array(b)
        u = (b - a) / math.dist(a, b)
        v = np.array([u[1], -u[0]])                   # out of an outline that runs anticlockwise
        start = a + u * (first + wide / 2) - v * off
        hit = shapely.LineString([start, start + v * (REACH + off)]).intersection(paved)
        if hit.is_empty:
            return None
        far = shapely.Point(start).distance(hit) + KERB
        edge = u * wide / 2
        return shapely.Polygon([start - edge, start + edge, start + edge + v * far, start - edge + v * far]), start, v, far

    def side(shape, least=0.0):
        """The side of an outline that looks at its street."""
        ring = np.array(shapely.geometry.polygon.orient(shape).exterior.coords)
        foot = np.array(shapely.ops.nearest_points(nearest(shape)[0], shape.centroid)[0].coords[0])
        way = foot - np.array(shape.centroid.coords[0])
        good = [(a, b) for a, b in zip(ring, ring[1:]) if math.dist(a, b) > least]
        return max(good, key=lambda w: float(np.dot([w[1][1] - w[0][1], w[0][0] - w[1][0]], way)) / math.dist(*w))

    def car(start, v, far, deep, shape):
        """A car under the roof, or before the gate if it does not stand in the street there."""
        lot = random.Random(f"{shape.centroid.x:.0f} {shape.centroid.y:.0f}")
        if lot.random() < CARS and far >= deep:
            p = start + v * (deep / 2)
            cars.append([*(round(float(c), 1) for c in (p[0], -p[1], p[0] + v[0], -p[1] - v[1])), 1, 100])

    def slab(shape, near):
        slabs.append((random.Random(f"{near.x:.0f} slabs {near.y:.0f}").choice(SLABS), shape))

    for port in carports:
        a, b = side(port, 3)
        drives.append(port)
        if found := out(a, b, 0.2, math.dist(a, b) - 0.4, 0.2):
            drives.append(found[0])
            inside = shapely.affinity.translate(shapely.Point(found[1]), *(-found[2] * 5.2))
            if port.buffer(0.6).contains(inside):
                car(found[1] - found[2] * 5.2, found[2], 9, 4.6, port)
    for look in ("kriTwoE", "kriTwoW"):
        for home in of(look):
            a, b = side(home, 5)
            gate, door = out(a, b, 3.9, 3.6), out(a, b, 1.0, PATH + 0.2)
            drives.append(gate[0])
            slab(door[0], home.centroid)
            car(gate[1] + gate[2] * 0.6, gate[2], gate[3] - KERB, 4.6, home)
    for home in of("kriRow"):
        a, b = side(home, 8)
        for first, wide, what in ((0.7, 5.6, drives), (7.2, 2.4, slabs)):
            if found := out(a, b, first, wide, 0.2):
                if what is drives:
                    drives.append(found[0])
                    car(found[1] + found[2] * 0.7, found[2], found[3] - KERB, 4.6, home)
                else:
                    slab(found[0], home.centroid)
    # From the carport along the wall to the front door
    fronts = to_map(DOORS) + doors
    for look in ("kriBackN", "kriBackE", "kriBackW"):
        for home in of(look):
            port = min(carports, key=lambda p: p.distance(home))
            here = [p for p in map(shapely.Point, fronts) if home.exterior.distance(p) < 0.7]
            if not here or port.distance(home) > 3:
                continue
            door = min(here, key=lambda p: p.distance(port))
            ring = np.array(shapely.geometry.polygon.orient(home).exterior.coords)
            a, b = min(zip(ring, ring[1:]), key=lambda w: shapely.LineString(w).distance(door))
            u = (b - a) / math.dist(a, b)
            v = np.array([u[1], -u[0]]) * (PATH / 2 + 0.35)
            start, end = np.array(door.coords[0]), a + u * float(np.dot(np.array(port.centroid.coords[0]) - a, u))
            path = shapely.LineString([start - v * 0.3, start + v, end + v]).buffer(PATH / 2, cap_style="flat", join_style="mitre").difference(shapely.union_all(carports))
            whole = max(shapely.get_parts(path.difference(solid)), key=lambda p: p.area)
            if math.dist(start, end) < FAR and whole.distance(port) < 0.5:
                slab(whole, home.centroid)
    drives += [*(shapely.Polygon(to_map(ring)) for ring in PAVED), shapely.LineString(to_map(WALK)).buffer(1.1, cap_style="flat")]
    clean = lambda shape: [p for p in shapely.get_parts(shape.buffer(-0.15, join_style="mitre").buffer(0.15, join_style="mitre")) if p.area > 1]
    ground = solid.buffer(0.02).union(paved.buffer(-KERB))
    tar = shapely.union_all(drives).difference(ground)
    yards = clean(tar)
    paths, taken = [], tar.union(paved)
    for colour, shape in slabs:
        paths += [(colour, p) for p in clean(shape.difference(ground).difference(taken))]
        taken = taken.union(shape)
    free = shapely.union_all([taken, solid.buffer(0.3), *carports]).buffer(0.6)
    hedges = [p for line in HEDGES for p in shapely.get_parts(shapely.LineString(to_map(line)).difference(free)) if p.length > 1.5]
    short = lambda points: "[" + ", ".join(f"[{x:.1f}, {-y:.1f}]" for x, y in points) + "]"
    rings = lambda p: "[" + ", ".join(short(r.coords[:-1]) for r in (p.exterior, *p.interiors)) + "]"
    many = lambda items: "".join(f"  {item},\n" for item in items)
    courts = [(ROCK, shapely.Polygon(to_map(r))) for r in ROCKS] + [(SAND, shapely.Polygon(to_map(PLAYGROUND)))]
    (HERE.parent / "src/yards/far/kristinedal.js").write_text(
        "// Drives, paths, hedges, rock and the playground of Kristinedal, Mölndal (T64), by the outlines of the houses and the city's aerial photo of 2021 (CC0). Which lists there are: src/yards/far.js.\n"
        "// Written by pipeline/kristinedal_gardens.py, not by hand.\n"
        f"export const HEDGED = [{json.dumps(BOX)}];\nexport const YARDS = [\n{many(map(rings, yards))}];\n"
        f"export const PAVED = [\n{many(f'{json.dumps([c])[:-1]}, {short(p.exterior.coords[:-1])}]' for c, p in paths)}];\n"
        f"export const COURTS = [\n{many(f'{json.dumps([c])[:-1]}, {short(p.exterior.coords[:-1])}]' for c, p in courts)}];\nexport const PLAY = {json.dumps(PLAY)};\n"
        f"export const KERBS = [\n{many(map(json.dumps, cars))}];\nexport const HEDGES = [\n{many(short(h.coords) for h in hedges)}];\n", encoding="utf-8")
    print(f"{len(carports)} carports, {len(yards)} pieces of asphalt, {len(paths)} paths, {len(cars)} cars, {len(hedges)} hedges")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else HERE.parent / "public/data"))
