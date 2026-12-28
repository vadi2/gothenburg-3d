"""Nurseries, playgrounds, lawns, paved yards, a ball court and the hotel's pool in Västra Torpa and Björkekärr, which no map has: into landuse.json, water.json and pitches.json (T67).

Usage: python3 -I pipeline/bjorkekarr_yards.py [DATA_DIR]    (default: public/data; after build_city.py and pitches.py, before asphalt_yards.py, which cuts these places out, and park_fences.py; it adds what is missing, and takes out the one pitch at NO_PITCH: after a change in PLACES take the old ones out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about a metre. Asphalt and gravel are in asphalt_yards.py; what stands on the play yards is invented by src/yards/play.js.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

# m, x east and z south, as in the game
PLACES = [
    # the nursery by the wood, the one in the park, and the school in the wood
    ("kindergarten", [(4158, -1605), (4170, -1613), (4180, -1617), (4198, -1625), (4206, -1611), (4205, -1597), (4180, -1584), (4159, -1589)]),
    ("playground", [(4182, -1605), (4189, -1606), (4193, -1597), (4187, -1594)]),
    ("kindergarten", [(4157, -1834), (4214, -1848), (4209, -1858), (4204, -1856), (4201, -1864), (4199, -1866), (4174, -1860), (4163, -1866), (4155, -1853)]),
    ("playground", [(4191, -1855), (4205, -1851), (4206, -1844), (4192, -1845)]),
    ("playground", [(4189, -985), (4194.5, -985), (4194.5, -978), (4189, -978)]),
    # the terrace behind the houses at 4110,-955
    ("court", [(4128, -994), (4131, -994), (4128, -975), (4122, -945), (4117, -916), (4109, -918), (4110, -926), (4113, -944), (4117, -957), (4121, -970), (4126, -983)]),
    # the hotel's yard: slabs round the pool and along its northern wing, then the lawn
    ("court", [(3962, -2008), (3994, -2019), (4055, -2039.5), (4055, -2036.5), (3994, -2016), (3999, -1999), (3985, -1993.5), (3972, -1989), (3972, -1982.5)]),
    ("grass", [(3995, -2015.7), (4054, -2036), (4062, -2013), (3985, -1987), (3985, -1993), (3999.5, -1998.6)]),
    ("grass", [(3950.5, -1961), (3974.5, -1971), (3974.5, -1967), (3961, -1961)]),
    # the northern ball court behind the school
    ("pitch", [(3912, -918.5), (3927, -908.5), (3908.5, -879), (3893, -890)]),
    # round the home for the old by the tram
    ("grass", [(4001, -1946), (4014, -1950), (4018, -1946), (4033, -1916), (4036, -1902), (4031, -1912), (4016, -1908), (4012, -1910)]),
    ("grass", [(3979, -1877), (3984, -1869), (4001, -1860), (4007, -1861), (4010, -1868), (4019, -1883), (4015, -1880), (4005, -1864), (4000, -1864)]),
    ("grass", [(4006, -1855), (4010, -1852), (4030, -1880), (4050, -1905), (4043, -1902), (4030, -1885), (4020, -1871), (4012, -1858.5)]),
    # the hospital's old garden: plots and rows of beds in one piece round the glasshouses, reddish slabs between those (allotments.js leaves out what is under 300 m2)
    ("allotments", [(4043.7, -563.8), (4048.5, -557.5), (4059.8, -555.4), (4080.2, -540.5), (4076.3, -535.2), (4057, -550.2), (4053.8, -549.3), (4049, -555), (4050.5, -545.3), (4048.2, -539.7), (4057.8, -534.1), (4062.5, -536), (4073.8, -522), (4070.5, -517), (4067, -512.5), (4044.1, -530.9), (4032.9, -539)]),
    ("court", [(4049, -555), (4053.8, -549.3), (4057, -550.2), (4076.3, -535.2), (4077.8, -526.9), (4077, -518.9), (4073.8, -518.9), (4073.8, -522), (4062.5, -536), (4057.8, -534.1), (4048.2, -539.7), (4050.5, -545.3)]),
    # sand in the court of the students' houses
    ("playground", [(4209.2, -698.8), (4224.8, -700.4), (4225.1, -686.4), (4212.3, -685.8)]),
    # play yards of the two nurseries north of the main street
    ("playground", [(4061.8, -1240.6), (4069.4, -1240.6), (4069.4, -1227.7), (4061.8, -1227.7)]),
    # behind the nursery at 4188,-1271: paving beside its small house, and the sand
    ("court", [(4187.1, -1242.3), (4192.8, -1242.3), (4192.8, -1229.8), (4188, -1229.8)]),
    ("playground", [(4203.7, -1260.8), (4214, -1260.8), (4214, -1245.4), (4206.2, -1245.4)]),
    ("playground", [(4251, -1207.6), (4263.8, -1207.6), (4263.8, -1199), (4251, -1199)]),
    # the open gravel in the wood by Delsjön, which the map calls a football pitch and a box: a drop, and no goals or lines; grey ("yard": 9), and as gravel it also hides the path that the map has across it
    ("gravel", [(3690, -322), (3678, -316), (3676, -308), (3680, -300), (3690, -288), (3695, -281), (3710, -277), (3712, -270), (3719, -270), (3719, -281), (3731, -280), (3733, -290), (3727, -296), (3721, -302), (3718, -309), (3708, -314), (3704, -320)]),
]
NO_PITCH, NO_PITCH_CORNER = [37027, 2907], [36996, 3242]  # the map's box there: its middle in pitches.json, the first corner of its ground in landuse.json
POOL = [(3977, -2004.5), (3991.5, -2009.5), (3994, -2002), (3979.5, -1997)]
COURTS = [[39101, 8990, 172, 92, 57, "football", "turf"], [39261, 9244, 86, 56, -30, "basketball", "asphalt", None, 1]]  # the ball court and the one south of it, as in pitches.json; the last number is explained at ABOVE
# the half round of grass in the school's yard; the steps beside it: src/features/bjorkekarr-school-stand.js
MOUND = [(3918.5, -938.8), (3914.8, -942), (3913.6, -946), (3914.2, -949), (3916.5, -951.6), (3920, -953.5), (3925, -954.3), (3930, -953.9), (3935.5, -953), (3934, -951.3), (3926.7, -945.1), (3925.3, -946.6), (3920.2, -942.5), (3921.5, -940.9)]
LANES = [((3916.8 + i * 0.75, -936 + i * 0.4), (3890.6 + i * 0.75, -893 + i * 0.4)) for i in range(5)]  # running lanes
SQUARES = [((3927.3, -963), 2.4), ((3909.3, -929.8), 2.6), ((3941.5, -952.7), 2.1)]  # squares in four for a ball game: middle and half a side
RUBBER = [(4181.9, -1257), (4183.2, -1261.2), (4188, -1262.4), (4194, -1262.4), (4194.2, -1257.3), (4190.6, -1255.5), (4186, -1255.4)]  # green, in the nursery's yard at 4195,-1244
LINE = 0.1  # m: how wide a painted line is
ABOVE = 1  # dm over the ground, because the yard's asphalt lies higher than a pitch does (src/features/pitches.js)


def ground(kind, place):
    """A piece of ground of any shape as in pitches.json: middle and half its box in decimetres, no turn and no game, then what lies there, its corners and how high."""
    r = [round(v * 10, 1) for x, z in place for v in (x, -z)]
    (x0, x1), (y0, y1) = ((min(r[k::2]), max(r[k::2])) for k in (0, 1))
    return [round((x0 + x1) / 2, 1), round((y0 + y1) / 2, 1), round((x1 - x0) / 2, 1), round((y1 - y0) / 2, 1), 0, "", kind, r, ABOVE]


def line(a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]
    k = LINE / 2 / math.hypot(dx, dz)
    ox, oz = -dz * k, dx * k
    return ground("painted", [(a[0] + ox, a[1] + oz), (b[0] + ox, b[1] + oz), (b[0] - ox, b[1] - oz), (a[0] - ox, a[1] - oz)])


def square(middle, half):
    """The outline of a square along the school's walls and the cross in it."""
    (x, z), u, v = middle, (0.86 * half, 0.51 * half), (-0.51 * half, 0.86 * half)
    at = lambda i, k: (x + i * u[0] + k * v[0], z + i * u[1] + k * v[1])
    return [line(at(i, -1), at(i, 1)) for i in (-1, 0, 1)] + [line(at(-1, k), at(1, k)) for k in (-1, 0, 1)]


def add(path, layer, places):
    data = json.loads(path.read_text(encoding="utf-8"))
    there = [a["r"] for a in data[layer] if a.get("r")]
    items = [{"r": [[round(v) for x, z in place for v in (x * 10, -z * 10)]], "c": kind, **({"yard": 9} if kind == "gravel" else {}), "new": 1} for kind, place in places]
    new = [item for item in items if item["r"] not in there]
    keep = [a for a in data[layer] if not (a.get("c") == "pitch" and a["r"][0][:2] == NO_PITCH_CORNER)]
    if new or len(keep) < len(data[layer]):
        data[layer] = keep + new
        pack.write_layer(path, data)


def main(out="public/data"):
    add(pathlib.Path(out) / "landuse.json", "landuse", PLACES)
    add(pathlib.Path(out) / "water.json", "water", [("swimming_pool", POOL)])
    path = pathlib.Path(out) / "pitches.json"
    pitches = json.loads(path.read_text(encoding="utf-8"))["pitches"]
    keep = [i for i in pitches if i[:2] != NO_PITCH]
    new = [i for i in [*COURTS, ground("grass", MOUND), ground("mint", RUBBER), *(line(*ends) for ends in LANES), *(i for place in SQUARES for i in square(*place))] if i not in pitches]
    if new or len(keep) < len(pitches):
        path.write_text('{"pitches":[\n' + ",\n".join(json.dumps(i, separators=(",", ":")) for i in [*keep, *new]) + "\n]}\n", encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:])
