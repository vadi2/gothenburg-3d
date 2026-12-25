"""Nurseries, playgrounds, lawns, paved yards, a ball court and the hotel's pool in Västra Torpa and Björkekärr, which no map has: into landuse.json, water.json and pitches.json (T67).

Usage: python3 -I pipeline/bjorkekarr_yards.py [DATA_DIR]    (default: public/data; after build_city.py and pitches.py, before asphalt_yards.py, which cuts these places out, and park_fences.py; it only adds what is missing: after a change in PLACES take the old ones out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about a metre. Asphalt and gravel are in asphalt_yards.py; what stands on the play yards is invented by src/yards/play.js.
"""
import json, pathlib, sys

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
]
POOL = [(3977, -2004.5), (3991.5, -2009.5), (3994, -2002), (3979.5, -1997)]
COURT = [39101, 8990, 172, 92, 57, "football", "turf"]  # the ball court, as in pitches.json


def add(path, layer, places):
    data = json.loads(path.read_text(encoding="utf-8"))
    there = [a["r"] for a in data[layer] if a.get("r")]
    items = [{"r": [[round(v) for x, z in place for v in (x * 10, -z * 10)]], "c": kind, "new": 1} for kind, place in places]
    new = [item for item in items if item["r"] not in there]
    if new:
        data[layer] += new
        pack.write_layer(path, data)


def main(out="public/data"):
    add(pathlib.Path(out) / "landuse.json", "landuse", PLACES)
    add(pathlib.Path(out) / "water.json", "water", [("swimming_pool", POOL)])
    path = pathlib.Path(out) / "pitches.json"
    pitches = json.loads(path.read_text(encoding="utf-8"))["pitches"]
    if COURT not in pitches:
        path.write_text('{"pitches":[\n' + ",\n".join(json.dumps(i, separators=(",", ":")) for i in [*pitches, COURT]) + "\n]}\n", encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:])
