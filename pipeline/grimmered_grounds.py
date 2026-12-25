"""Grounds between houses of Grimmered that the map does not know, traced off the city's aerial photo of 2025 (CC0), added to public/data/landuse.json and garden-paving.json (T70).

Usage: python3 -I pipeline/grimmered_grounds.py public/data          after garden_paving.py and asphalt_yards.py, and as often as you like: what is there already it leaves alone.
"""
import json, pathlib, sys

import shapely
from shapely.affinity import rotate

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack
from build_city import dm
from car_park_ground import polygons, shape
from pack import in_lines

# Kind, and the outline, x east and z south in metres.
BOW = [(-4007.5, 4150.6), (-4006, 4148.8), (-4002, 4147.7), (-3998.5, 4148.3), (-3995.6, 4150.4), (-3997, 4151.2), (-3999.4, 4149.7), (-4002, 4149.2), (-4005.3, 4150.1), (-4006.6, 4151.4)]
GROUNDS = [
    # In the court between the terraces: sand with swings and a sandpit.
    ("playground", [(-4084.5, 3668.6), (-4047.3, 3667.7), (-4047.6, 3679.6), (-4084.5, 3680.3)]),
    ("flowerbed", BOW),  # in the court of the flats
    # The allotments between Grimmeredsvägen and the railway: src/yards/allotments.js lays out their beds.
    ("allotments", [(-4247, 3189), (-4239.5, 3179), (-4206.4, 3162.4), (-4193.7, 3156), (-4181, 3144), (-4165, 3131.8), (-4147.3, 3165.5), (-4190, 3191), (-4233.7, 3216.5)]),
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
TURN = -4.3  # degrees: so far the houses stand from north to south
LEAST = 2    # m2
THIN = 0.4   # m: half the width of a strip too thin to leave
HERE = shapely.box(-4180, -4300, -3700, -3640)  # m east and north


def north(points):
    return shapely.Polygon([(x, -z) for x, z in points])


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
    slabs = [north(COURT)] + [rotate(shapely.box(w, -s, e, -n), TURN) for w, n, e, s in PATIOS]
    ours = shapely.union_all(slabs).buffer(0.1)
    cut = [shape(b["r"]) for b in read("buildings")["buildings"]]
    grounds = [north(points) for _, points in GROUNDS]
    cut = shapely.union_all([g for g in cut if g.intersects(ours)] + grounds + [north(LAWN)])
    rows = lambda kind, left: [[kind, *(dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors))] for p in polygons(left) if p.area >= LEAST]
    new, laid = [], cut
    for slab in slabs:
        new += rows(1, slab.difference(laid))
        laid = laid.union(slab)
    # What the program saw in the playground is its sand; there, here and under the asphalt of asphalt_yards.py what it saw gives way.
    asphalt = [shape(a) for a in read("car-parks")["areas"]]
    clear = shapely.union_all([ours, *grounds, *(a for a in asphalt if a.intersects(HERE))])
    kept = []
    for a in paving["paved"]:
        old = shape(a[1:])
        if a in new or not old.intersects(HERE) or old.intersection(clear).area < 0.5:
            kept.append(a)
        else:
            kept += rows(a[0], old.difference(clear).buffer(-THIN, join_style="mitre").buffer(THIN, join_style="mitre"))
    paving["paved"] = kept + [a for a in new if a not in kept]
    (data / "garden-paving.json").write_text(in_lines(paving))
    print(f"{len(new)} places paved")


main(pathlib.Path(sys.argv[1] if sys.argv[1:] else "public/data"))
