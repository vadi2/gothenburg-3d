"""Asphalt between the houses of northern Tynnered, x -4500 to -4000, z 6000 to 6752, for src/features/far-yards.js, as the height grid of the city ends at z 5168 (T70).
Paths and drives are Overture's lines (OpenStreetMap, ODbL) with a width by kind; car parks and squares are traced off the city's aerial photo of 2025 (CC0).
Streets are left out: the larger ones are drawn with the ground beyond the map, the residential ones are still missing there (Team A's), and cycle paths are too. Writes src/yards/far-yards-tynnered-ground.js.

Usage: python3 -I pipeline/tynnered_ground.py data-raw   (after far_houses.py has fetched the streets of its areas "frolunda" and "frolunda-north" into it)
"""
import json, pathlib, sys

import pyarrow.parquet as pq
import shapely
from shapely import wkb

ROOT = pathlib.Path(__file__).parent.parent
sys.path.insert(0, str(ROOT / "pipeline"))
import far_layers  # noqa: E402
from build_city import proj_geom  # noqa: E402

WIDTHS = {"footway": 2.2, "path": 3, "steps": 2, "service": 4.5}  # m, a guess by what the photo shows of each kind
MAIN = {"tertiary": 7}  # m: what the ground beyond the map draws as a ribbon of its own
GROUND = shapely.box(-4500, 5995, -4000, 6749)  # x -4500: the ground of T69 begins; z 6752: the end of the game's ground
# Outlines, x east and z south in metres
PAVED = [
    # Smyckegården: the lane between the houses with its bays, and the car park at its end
    [(-4412, 6236), (-4407, 6231.5), (-4388, 6256), (-4393.5, 6261)],
    [(-4411.7, 6233.3), (-4400, 6220.8), (-4395.8, 6220), (-4385, 6241.7), (-4383.3, 6251.7), (-4375, 6265), (-4353.3, 6260), (-4352.5, 6273), (-4357, 6279), (-4363, 6283), (-4366.7, 6282), (-4371.7, 6278.3), (-4385, 6261.7), (-4393.3, 6251.7), (-4404, 6241.7)],
    # Drives of villas
    [(-4345, 6170), (-4333, 6168), (-4328, 6186), (-4335, 6190)],
    [(-4293, 6215), (-4287, 6213), (-4281, 6222), (-4288, 6226)],
    [(-4290, 6240), (-4272, 6240), (-4271, 6247), (-4289, 6248)],
    # The car park of the yellow slabs
    [(-4220.5, 6088.3), (-4200, 6075), (-4188.3, 6071.7), (-4175, 6105), (-4173.3, 6113.3), (-4185, 6118.3), (-4196.7, 6118.3), (-4201, 6122), (-4208.5, 6114)],
    # Smycketorget: the car park west of the hall, and the square round the hall's other sides
    [(-4171.7, 6270), (-4156.7, 6260), (-4133.3, 6245), (-4126.7, 6240), (-4120, 6256.7), (-4108.3, 6275), (-4103.3, 6290), (-4106.7, 6295), (-4120, 6293.3), (-4127, 6282), (-4156.7, 6295), (-4166, 6292), (-4173, 6278)],
    [(-4101, 6220), (-4095, 6198), (-4090, 6210), (-4091, 6220), (-4084, 6234), (-4072, 6239), (-4068, 6248), (-4074, 6252), (-4077, 6266), (-4082, 6275), (-4094, 6273), (-4110, 6281), (-4120, 6278), (-4082, 6260), (-4085, 6248)],
    # Between the garages of the terraces in Juvelgatan
    [(-4300, 6401), (-4278, 6388), (-4262, 6380), (-4235, 6365), (-4226, 6357), (-4212, 6347), (-4205, 6344), (-4194, 6361), (-4200, 6364), (-4250, 6392), (-4258, 6398), (-4287, 6421), (-4293, 6418)],
    # Along the blocks in the west
    [(-4485, 6435), (-4472, 6424), (-4462, 6424.5), (-4436, 6461), (-4440, 6467), (-4446, 6474), (-4453.5, 6475)],
    [(-4500, 6376), (-4484, 6400), (-4492, 6408), (-4500, 6412)],
    [(-4418, 6356), (-4412, 6352), (-4400, 6360), (-4403, 6364), (-4410, 6368)],
    [(-4473, 6268), (-4455, 6280), (-4460, 6286), (-4470, 6283)],
    # Petrol station and preschool
    [(-4485, 6570), (-4465, 6567), (-4450, 6571), (-4443, 6580), (-4445, 6590), (-4451, 6598), (-4470, 6590), (-4486, 6588), (-4497, 6596), (-4500, 6596), (-4500, 6585)],
    [(-4500, 6620), (-4484, 6622), (-4482, 6634), (-4466, 6636), (-4475, 6640), (-4490, 6648), (-4500, 6655)],
    [(-4457, 6634), (-4444, 6627), (-4432, 6629), (-4428, 6634), (-4458, 6646)],
    # Grevegårdsvägen: the long car park beside the street and the two between the houses
    [(-4395, 6578), (-4383, 6578), (-4373, 6598), (-4366.7, 6613), (-4361.7, 6626.7), (-4350, 6653), (-4340, 6677), (-4333, 6690), (-4326.7, 6706.7), (-4320, 6728), (-4315, 6746.5), (-4331, 6751), (-4340, 6735), (-4344.5, 6721.5), (-4353.5, 6701), (-4359.5, 6683), (-4371.5, 6650), (-4380, 6633), (-4383, 6623)],
    [(-4352, 6616), (-4293, 6597), (-4277, 6602), (-4275, 6608), (-4345, 6632), (-4362, 6636), (-4362, 6626), (-4350, 6628)],
    [(-4320, 6702), (-4314, 6699), (-4252, 6683), (-4248, 6692), (-4250, 6695), (-4315, 6717), (-4328, 6716), (-4328, 6710)],
    # Turkosgatan: the bays south of the two parking decks
    [(-4083, 6420), (-4021.7, 6388), (-4018, 6397), (-4077, 6428), (-4087, 6435), (-4090, 6427)],
    [(-4265, 6519), (-4205, 6487), (-4190, 6481), (-4186, 6488), (-4200, 6497), (-4262, 6529)],
]
LEAST, THIN = 4, 0.4  # m2, and half the width in metres: what is smaller or thinner between a wall and a path is left out


def main(raw):
    ways = {r["id"]: r for name in ("frolunda", "frolunda-north") for r in pq.read_table(raw / f"streets-{name}.parquet", columns=["id", "class", "geometry"]).to_pylist()}
    lines = {i: shapely.transform(proj_geom(wkb.loads(r["geometry"])), lambda p: p * [1, -1]) for i, r in ways.items()}
    ribbons = lambda widths: shapely.union_all([lines[i].buffer(widths[r["class"]] / 2, cap_style="flat") for i, r in ways.items() if r["class"] in widths])  # noqa: E731
    far_layers.main(ROOT / "public/data")
    houses = [shapely.Polygon([(x / 10, -y / 10) for x, y in zip(b["r"][0][::2], b["r"][0][1::2])]).buffer(0) for b in json.loads((ROOT / "public/data/far-houses.json").read_text(encoding="utf-8"))["buildings"]]
    houses = shapely.union_all([h for h in houses if h.intersects(GROUND)])
    ground = shapely.union_all([shapely.Polygon(p).buffer(0) for p in PAVED] + [ribbons(WIDTHS)]) & GROUND
    ground = (ground - houses - ribbons(MAIN)).buffer(-THIN, join_style="mitre").buffer(THIN, join_style="mitre")
    ground = shapely.set_precision(ground.simplify(0.15), 0.1)
    rows = [json.dumps([[[round(x, 1), round(z, 1)] for x, z in r.coords[:-1]] for r in (p.exterior, *p.interiors)]) for p in shapely.get_parts(ground) if p.area >= LEAST]
    (ROOT / "src/yards/far-yards-tynnered-ground.js").write_text(
        "// Asphalt between the houses of northern Tynnered. Written by pipeline/tynnered_ground.py: change it there.\n"
        "export const TYNNERED_YARDS = [\n" + "".join(f"  {r},\n" for r in rows) + "];\n", encoding="utf-8")
    print(len(rows), "pieces,", round(ground.area), "m2 of asphalt")


main(pathlib.Path(sys.argv[1]))
