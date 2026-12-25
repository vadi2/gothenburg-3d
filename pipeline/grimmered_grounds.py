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
    # The estates of grimmered-estates.json: the sand in the northern one's square and in its hollow, and what little there is on the green of the southern one.
    ("playground", [(-4492.7, 3918.5), (-4484, 3918.5), (-4483.5, 3928), (-4492.3, 3928)]),
    ("playground", [(-4436.8, 4101.5), (-4430, 4101), (-4428, 4104), (-4428, 4120), (-4431, 4124.5), (-4436, 4125), (-4434.4, 4115), (-4435, 4108)]),
    ("playground", [(-4464.5, 4760), (-4460.5, 4760.7), (-4462.3, 4768), (-4466.2, 4768)]),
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
    # The northern estate of grimmered-estates.json: round the hill, down on its west side, between the rows, and to the houses in the south-west.
    (3.6, [(-4387.4, 4032), (-4387.4, 3945), (-4387.2, 3938), (-4388.6, 3930.5), (-4393.5, 3926.5), (-4399, 3924.6), (-4412, 3924.2), (-4452, 3923.8)]),
    (5.6, [(-4450, 3922.8), (-4465, 3921.2), (-4479, 3921)]),
    (3.5, [(-4476.9, 3919), (-4476.9, 3932), (-4476, 3950), (-4475.2, 3960), (-4472.9, 3970), (-4470, 3980), (-4468.2, 3990), (-4465.4, 4000), (-4462.6, 4010), (-4459.3, 4020), (-4456.3, 4028), (-4454, 4035), (-4453.4, 4045), (-4451.2, 4060), (-4451, 4071)]),
    (3.6, [(-4455, 4032.5), (-4447, 4033.2), (-4420, 4033.2), (-4379.6, 4033)]),
    (3.4, [(-4427.5, 3998), (-4425.5, 4003), (-4422, 4010), (-4419.3, 4020), (-4418, 4028), (-4417.6, 4050), (-4417.2, 4084)]),
    (3, [(-4381.2, 4030), (-4381.2, 4083.5)]),
    (3, [(-4425, 4082.4), (-4414, 4084), (-4400, 4084.3), (-4379.7, 4083.6)]),
    (1.8, [(-4381, 4070.2), (-4349, 4070.2), (-4341, 4069)]),
    (2, [(-4462, 4084.5), (-4450, 4086.3), (-4438, 4086), (-4429, 4083.8), (-4418, 4082)]),
    (2, [(-4449, 4086.3), (-4443.5, 4091), (-4440.7, 4096), (-4437.5, 4107), (-4436.7, 4116), (-4438, 4125), (-4438.5, 4130)]),
    (1.6, [(-4399.5, 4085), (-4399.5, 4118)]),
    (2.6, [(-4437, 4146), (-4440.5, 4141), (-4440.5, 4136), (-4437, 4131), (-4430, 4126), (-4424, 4120.7), (-4418, 4119.2), (-4400, 4118.7), (-4385, 4117.8), (-4375, 4114.3), (-4365, 4109.8), (-4355, 4102.3), (-4345, 4094.5), (-4337, 4087.5), (-4334, 4082)]),
    (2, [(-4387, 4118), (-4383.6, 4128), (-4380.3, 4137), (-4377, 4149)]),
    (5, [(-4339.7, 4064), (-4337.7, 4071), (-4334, 4084)]),
    (3, [(-4336, 4073), (-4327, 4067.8), (-4323, 4066)]),
    (3, [(-4466, 4083.5), (-4475.5, 4090.8), (-4484, 4096.5), (-4492, 4102), (-4498, 4106.5), (-4499.5, 4113), (-4501, 4120), (-4504, 4127), (-4507, 4134)]),
    (3.2, [(-4508, 4146), (-4502.5, 4154.5), (-4496, 4161.5)]),
    (4.6, [(-4498.5, 4162.5), (-4490, 4159.8), (-4483, 4157.3), (-4478, 4157)]),
    (3, [(-4479.5, 4156.5), (-4475, 4163), (-4471, 4169), (-4465.5, 4172.8), (-4460, 4173.6), (-4454.5, 4171), (-4450, 4166.5), (-4446, 4161.5), (-4441, 4157.8), (-4432, 4154.5), (-4424, 4158), (-4418, 4157), (-4410, 4153.3), (-4402, 4151), (-4392, 4150.3), (-4380, 4150.5)]),
    (2.4, [(-4388.5, 4159.5), (-4380.5, 4168), (-4371, 4178), (-4364, 4184)]),
    # The southern one: past the garages, round the two greens, and along the barn down to the cycle path.
    (4.6, [(-4395.5, 4682), (-4395.2, 4697)]),
    (2.8, [(-4395.2, 4696), (-4394.3, 4711), (-4396, 4722), (-4396.5, 4732)]),
    (2.6, [(-4394.3, 4711), (-4375, 4710.5), (-4369, 4705.5), (-4364, 4699), (-4359, 4692), (-4350, 4685), (-4344, 4680), (-4339.8, 4678.3), (-4337, 4684), (-4335, 4691), (-4335.6, 4697), (-4342, 4700.7), (-4352, 4703.3), (-4366, 4705.5)]),
    (2.4, [(-4394.5, 4711), (-4402, 4718), (-4412, 4728), (-4421, 4733.3)]),
    (2, [(-4451, 4688), (-4449, 4697), (-4446, 4709), (-4443.3, 4719), (-4441.7, 4731), (-4441, 4736)]),
    (2.8, [(-4419, 4733), (-4430, 4734), (-4441, 4735.3), (-4450, 4741), (-4458, 4747.2), (-4465, 4751.7), (-4470, 4757.5), (-4471.5, 4766), (-4472.5, 4775), (-4473.5, 4787), (-4474, 4800), (-4474.3, 4813)]),
    (2.6, [(-4424, 4733), (-4421, 4738), (-4419, 4748), (-4415.5, 4760), (-4413, 4772), (-4410.5, 4780), (-4405, 4785.5), (-4396, 4788), (-4380, 4787.6), (-4370, 4786), (-4360, 4777), (-4350, 4765), (-4342, 4756.5)]),
    (3, [(-4456.5, 4747), (-4452.5, 4757), (-4448.5, 4768), (-4444.5, 4777), (-4441, 4782), (-4450, 4784.7), (-4462, 4787), (-4473, 4787.5)]),
    (2.6, [(-4442, 4782.3), (-4435, 4780.8)]),
]
CAR_PARKS = [
    [(-4224.5, 4581), (-4235, 4594), (-4230, 4597.5), (-4230, 4604), (-4208, 4604), (-4208, 4597), (-4212, 4597), (-4212, 4577.5), (-4221, 4577)],
    [(-4159.3, 4589.3), (-4145.7, 4585.7), (-4145.7, 4600), (-4148.6, 4601.7), (-4156.4, 4601.7), (-4159.3, 4597.1)],
    [(-4158.6, 4533.1), (-4151.4, 4533.1), (-4150.3, 4547.1), (-4150.3, 4585.7), (-4152.4, 4585.7), (-4152.4, 4545.7), (-4158, 4545.7)],
    [(-4147.1, 4524.3), (-4140.7, 4524.3), (-4140, 4535), (-4140, 4598.6), (-4147.1, 4598.6)],
    [(-4153.6, 4680.7), (-4137.9, 4680.7), (-4137.9, 4710), (-4155, 4710)],
    # Before the garages of the northern estate, and of the southern one.
    [(-4383.2, 3937), (-4366, 3937), (-4363.3, 3945), (-4363.3, 4012), (-4360, 4016), (-4360, 4020), (-4379, 4020.5), (-4384, 4023), (-4384.3, 4031), (-4389, 4031), (-4389, 4009), (-4383.2, 4009)],
    [(-4343.5, 4025), (-4335.5, 4027), (-4335.5, 4034), (-4330, 4034), (-4330, 4048), (-4335.5, 4048), (-4335.5, 4065.5), (-4343.5, 4065.5)],
    [(-4386, 4148.5), (-4372, 4147), (-4372, 4155), (-4378, 4160), (-4383, 4156)],
    [(-4443.5, 4671), (-4420.5, 4661.5), (-4418, 4669.5), (-4410, 4672.5), (-4402, 4679.5), (-4393, 4680), (-4393, 4688), (-4402.8, 4691.5), (-4412, 4693), (-4416, 4691), (-4445, 4701), (-4448.5, 4696), (-4416, 4684), (-4419, 4676), (-4443.5, 4681)],
    [(-4397.5, 4740), (-4393, 4740), (-4390.5, 4752), (-4396, 4752)],
]
# Its squares, of slabs: the northern one, the one with the beds, the one with the round seat, and that beside the swings.
SQUARES = [
    [(-4187, 4564), (-4182.2, 4564), (-4182.2, 4577.5), (-4194, 4577.5)],
    [(-4239.6, 4628.5), (-4238.5, 4628.5), (-4238.5, 4655.5), (-4251, 4655.5), (-4253, 4649)],
    [(-4196, 4629.5), (-4179.5, 4629.5), (-4184.5, 4641.5), (-4196, 4643)],
    [(-4221, 4675.5), (-4208.5, 4675.5), (-4208.5, 4679.5), (-4221, 4685.5)],
    # Of the northern estate: round its playground, two widenings of the lane, the one with the seats, and the one between the houses in the south-west.
    [(-4496.7, 3912.5), (-4481, 3912.5), (-4481, 3916), (-4466, 3918.2), (-4479, 3918.2), (-4479, 3931), (-4483.5, 3936), (-4501, 3936), (-4501, 3930), (-4496.7, 3930)],
    [(-4475, 3975.5), (-4467, 3975.5), (-4467, 3986.5), (-4471, 3986.5)],
    [(-4456.2, 4043), (-4449.5, 4043), (-4449.5, 4056), (-4456.2, 4056.5)],
    [(-4458, 4070), (-4449.5, 4069.5), (-4449.2, 4073), (-4457, 4080), (-4463, 4084.5), (-4469, 4081.5), (-4463, 4076.5)],
    [(-4515, 4138), (-4507.5, 4132), (-4504.8, 4133), (-4504.8, 4144), (-4509.5, 4148), (-4513, 4151.5), (-4515, 4145)],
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
HERE = shapely.box(-4560, -4870, -3450, -3640)  # m east and north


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
