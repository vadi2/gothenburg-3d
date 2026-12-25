"""Grounds between houses of Grimmered that the map does not know, traced off the city's aerial photo of 2025 (CC0), added to public/data/landuse.json and garden-paving.json (T70).

Usage: python3 -I pipeline/grimmered_grounds.py public/data          after garden_paving.py and asphalt_yards.py, and as often as you like: what is there already it leaves alone.
"""
import json, pathlib, sys

import shapely
from shapely.affinity import rotate

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack
from build_city import dm
from car_park_ground import line, polygons, shape
from garden_paving import ribbons
from pack import in_lines

# Kind, and the outline, x east and z south in metres.
BOW = [(-4007.5, 4150.6), (-4006, 4148.8), (-4002, 4147.7), (-3998.5, 4148.3), (-3995.6, 4150.4), (-3997, 4151.2), (-3999.4, 4149.7), (-4002, 4149.2), (-4005.3, 4150.1), (-4006.6, 4151.4)]
GROUNDS = [
    # In the court between the terraces: sand with swings and a sandpit.
    ("playground", [(-4084.5, 3668.6), (-4047.3, 3667.7), (-4047.6, 3679.6), (-4084.5, 3680.3)]),
    ("flowerbed", BOW),  # in the court of the flats
    # The allotments between Grimmeredsvägen and the railway: src/yards/allotments.js lays out their beds.
    ("allotments", [(-4247, 3189), (-4239.5, 3179), (-4206.4, 3162.4), (-4193.7, 3156), (-4181, 3144), (-4165, 3131.8), (-4147.3, 3165.5), (-4190, 3191), (-4233.7, 3216.5)]),
    # The estate west of Grimmeredsvägen round -4215, 4620: swings on sand, and the beds round the seats on its square.
    ("playground", [(-4230.5, 4675.5), (-4222, 4675.5), (-4222, 4686), (-4230.5, 4686)]),
    ("flowerbed", [(-4247.5, 4652.9), (-4248.4, 4648.7), (-4246, 4645.6), (-4242.3, 4645.6), (-4239.8, 4648.6), (-4240.5, 4652.7), (-4242, 4651.4), (-4241.6, 4649.2), (-4243.3, 4647.6), (-4245.2, 4647.8), (-4246.3, 4649.4), (-4245.9, 4651.4)]),
    ("flowerbed", [(-4240.7, 4636.5), (-4239.6, 4636.5), (-4239.6, 4645), (-4240.7, 4645)]),
]
# Slabs: the court of the flats round its bed and a corner of lawn, and the passage beside the hall.
COURT = [(-4013, 4142), (-3988, 4146.5), (-3990.3, 4157.5), (-3992, 4163.5), (-4008.5, 4160.7), (-4010.8, 4175), (-4016, 4174), (-4024, 4168), (-4018, 4165)]
LAWN = [(-3998, 4154.5), (-3993.5, 4151.5), (-3995, 4156.2)]
# The terraces of the atrium houses: west, north, east and south side, before they are turned square to the houses. A house cuts off what reaches under it.
PATIOS = [
    (-3858, 3840, -3850, 3843), (-3839.5, 3842, -3835.5, 3850.5), (-3853, 3855.5, -3850, 3865), (-3841, 3856.5, -3836, 3865), (-3855, 3870.5, -3851, 3879.5), (-3842.5, 3872, -3834, 3879),
    (-3818.5, 3843, -3814, 3852), (-3805, 3845, -3797, 3848), (-3818, 3858.5, -3815.5, 3868), (-3806.5, 3859.5, -3803.5, 3868), (-3826, 3872.5, -3816, 3877), (-3806.5, 3874, -3798, 3877),
    (-3789, 3846, -3781, 3848), (-3783.5, 3846, -3780, 3854), (-3771, 3848, -3765, 3855), (-3786, 3861.5, -3782, 3868), (-3772.5, 3862, -3768.5, 3871), (-3786.5, 3876, -3783, 3884), (-3773.5, 3877, -3770.5, 3884),
]
# The estate west of Grimmeredsvägen again. Its lanes, which neither map has, between the surveyed hedges: the width in metres and the middle line. And its car parks.
LANES = [
    (2.6, [(-4155.4, 4532), (-4160, 4533.9), (-4170, 4538.4), (-4178.5, 4542.2), (-4182, 4546), (-4185.2, 4554), (-4188.6, 4562.9), (-4192.1, 4571.4), (-4199, 4579.6), (-4213.6, 4579.7)]),
    (2, [(-4181.4, 4547.1), (-4181.4, 4579)]),
    (2.2, [(-4199, 4579.7), (-4181.5, 4579.7), (-4176, 4581.6), (-4162, 4587.5), (-4154.3, 4591.4)]),
    (3, [(-4157.9, 4598.6), (-4162.9, 4612.9), (-4167.9, 4622.9), (-4172.9, 4629.3), (-4184.3, 4641.4)]),
    (2.4, [(-4184.3, 4641.6), (-4197.5, 4645.1), (-4207, 4647.6), (-4215, 4650.1), (-4221, 4651.4), (-4226, 4652.6), (-4234.5, 4652.9)]),
    (2.2, [(-4184.3, 4641.4), (-4184.3, 4670.7)]),
    (2, [(-4173.6, 4629), (-4197, 4628.6), (-4196.4, 4643.6)]),
    (2.4, [(-4224, 4577.5), (-4229, 4583), (-4236, 4592), (-4238, 4600)]),
    (3.2, [(-4230, 4600.5), (-4237.5, 4602.5), (-4238.3, 4607), (-4238, 4652), (-4233.4, 4656), (-4233.4, 4695)]),
    (3, [(-4238.5, 4627), (-4247, 4640), (-4252.5, 4650)]),
    (3, [(-4137.9, 4663.6), (-4150, 4662.9), (-4161.4, 4663.6), (-4175, 4667.8), (-4184.3, 4670.4), (-4195.5, 4674.9), (-4200, 4677.2), (-4210, 4682), (-4220.5, 4687.2), (-4226.5, 4691.6), (-4231.5, 4697), (-4236.4, 4702.5), (-4243.3, 4710)]),
    (2.6, [(-4185, 4671.5), (-4188.8, 4677.1), (-4188.8, 4710)]),
]
CAR_PARKS = [
    [(-4224.5, 4581), (-4235, 4594), (-4230, 4597.5), (-4230, 4604), (-4208, 4604), (-4208, 4597), (-4212, 4597), (-4212, 4577.5), (-4221, 4577)],
    [(-4159.3, 4589.3), (-4145.7, 4585.7), (-4145.7, 4600), (-4148.6, 4601.7), (-4156.4, 4601.7), (-4159.3, 4597.1)],
    [(-4158.6, 4533.1), (-4151.4, 4533.1), (-4150.3, 4547.1), (-4150.3, 4585.7), (-4152.4, 4585.7), (-4152.4, 4545.7), (-4158, 4545.7)],
    [(-4147.1, 4524.3), (-4140.7, 4524.3), (-4140, 4535), (-4140, 4598.6), (-4147.1, 4598.6)],
    [(-4153.6, 4680.7), (-4137.9, 4680.7), (-4137.9, 4710), (-4155, 4710)],
]
# Its squares, of slabs: the northern one, the one with the beds, the one with the round seat, and that beside the swings.
SQUARES = [
    [(-4187, 4564), (-4182.2, 4564), (-4182.2, 4577.5), (-4194, 4577.5)],
    [(-4239.6, 4628.5), (-4238.5, 4628.5), (-4238.5, 4655.5), (-4251, 4655.5), (-4253, 4649)],
    [(-4196, 4629.5), (-4179.5, 4629.5), (-4184.5, 4641.5), (-4196, 4643)],
    [(-4221, 4675.5), (-4208.5, 4675.5), (-4208.5, 4679.5), (-4221, 4685.5)],
]
# Terraces of single houses, and a yard of concrete with its shed.
TERRACES = [
    [(-3610, 4187.5), (-3601, 4188), (-3601.7, 4211), (-3592.3, 4211), (-3592, 4213.8), (-3602.5, 4213.8), (-3610.8, 4212.5)],
    [(-3590.5, 4193.5), (-3588.8, 4193.5), (-3590.3, 4210.5), (-3592, 4210.5)],
    [(-3939.5, 4114.3), (-3934, 4114.5), (-3931.7, 4118), (-3931.5, 4122), (-3940.5, 4120.3)],
    [(-3943.3, 4119.2), (-3941, 4119.8), (-3944.5, 4132.5), (-3948.3, 4132)],
    [(-3931.5, 4120.5), (-3929, 4121), (-3932.5, 4135), (-3934.8, 4134.5)],
    [(-3488, 3889), (-3472.5, 3891), (-3471, 3906), (-3472, 3916.5), (-3483.5, 3916), (-3484, 3903)],
    [(-3499.3, 3905), (-3495, 3905), (-3495, 3913.7), (-3499.5, 3913.7)],
]
TURN = -4.3  # degrees: so far the houses stand from north to south
LEAST = 2    # m2
HEDGE = 0.35 # m: half the width of a hedge
THIN, EDGE = 0.4, 1.2  # m: half the width of a strip too thin to leave, and of one beside a lane
HERE = shapely.box(-4340, -4710, -3450, -3640)  # m east and north


def north(points):
    return shapely.Polygon([(x, -z) for x, z in points])


def without_strips(area, thin):
    """An area without what is narrower than twice `thin`, its corners sharp."""
    return area.buffer(-thin, join_style="mitre").buffer(thin, join_style="mitre")


def main(data):
    read = lambda name: json.loads((data / f"{name}.json").read_text(encoding="utf-8"))
    layer = read("landuse")
    areas = layer["landuse"]
    for kind, points in GROUNDS:
        new = {"r": [[round(v * 10) for x, z in points for v in (x, -z)]], "c": kind}
        if new not in areas:  # after the last of its kind, not at the end, where every other script adds its own
            areas.insert(1 + max(i for i, a in enumerate(areas) if a["c"] == kind), new)
    pack.write_layer(data / "landuse.json", layer)

    paving = read("garden-paving")
    slabs = [north(COURT)] + [rotate(shapely.box(w, -s, e, -n), TURN) for w, n, e, s in PATIOS] + [north(r) for r in SQUARES + TERRACES]
    lanes = [shapely.LineString([(x, -z) for x, z in points]).buffer(width / 2, join_style="mitre", cap_style="flat") for width, points in LANES]
    hedges = shapely.union_all([line({"p": h}) for h in read("plot-edges")["West of Grimmered"]["hedge"]]).buffer(HEDGE)
    asphalt = without_strips(shapely.union_all(lanes + [north(r) for r in CAR_PARKS]) - hedges, THIN)
    ours = shapely.union_all([*slabs, asphalt]).buffer(0.1)
    cut = [shape(b["r"]) for b in read("buildings")["buildings"]]
    grounds = [north(points) for _, points in GROUNDS]
    cut = shapely.union_all([g for g in cut if g.intersects(ours)] + grounds + [north(LAWN)])
    rows = lambda kind, left: [[kind, *(dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors))] for p in polygons(left) if p.area >= LEAST]
    new, laid = [], cut
    for slab in slabs:
        new += rows(1, slab.difference(laid))
        laid = laid.union(slab)
    streets = shapely.union_all([g for g in ribbons(data) if g.intersects(asphalt)])  # they are drawn already, a little narrower
    new += rows(0, shapely.set_precision(without_strips(asphalt.difference(laid | streets.buffer(-0.5)), THIN), 0.1))  # valid in decimetres as well
    # What the program saw in the playground is its sand; there, here and under the asphalt of asphalt_yards.py what it saw gives way.
    parks = [shape(a) for a in read("car-parks")["areas"]]
    clear = shapely.union_all([ours, *grounds, *(a for a in parks if a.intersects(HERE))])
    inner = clear.buffer(-0.15)  # what was cut along it before, to the decimetre, stays as it is
    kept = []
    for a in paving["paved"]:
        old = shape(a[1:])
        if a in new or not old.intersects(HERE) or old.intersection(inner).area < 0.5:
            kept.append(a)
        else:
            left = old.difference(clear)
            kept += rows(a[0], without_strips(left, EDGE if old.intersects(asphalt) else THIN) & left)  # a sharp corner would grow past its point
    paving["paved"] = kept + [a for a in new if a not in kept]
    (data / "garden-paving.json").write_text(in_lines(paving))
    print(f"{len(new)} places paved")


main(pathlib.Path(sys.argv[1] if sys.argv[1:] else "public/data"))
