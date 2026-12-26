"""Houses in southern Krokslätt that the map draws beside their place, too large or in one height, on the roofs of the city's base map (CC0), and a house that is a swimming pool.

Usage: python3 -I pipeline/krokslatt_survey.py [DATA_DIR]   (default: public/data; twice changes nothing)

docs/reference/krokslatt-survey.md says which and how they were found. The small houses that the map lacks: krokslatt_sheds.py with krokslatt-survey.json.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack
from roof_colours import middle_m

FLAT, GABLED = {"ro": "flat"}, {"rs": "gabled", "ro": None}  # None takes a field away
# First corner of the map's outline in dm (x east, y north), then the house or the houses in its place: height in m (None: as it was), outline in dm, other fields.
HOUSES = [
    # Four houses round a garden by the city's border, built 2021 to 2024: 13 m deep, not 9
    ((20243, -32954), [(None, [20291,-32929,20174,-32972,20310,-33345,20427,-33302], GABLED)]),
    ((20776, -32873), [(None, [20719,-32771,20761,-32889,20386,-33027,20343,-32910], GABLED)]),
    ((20526, -33396), [(None, [20905,-33290,20874,-33168,20481,-33268,20512,-33390], GABLED)]),
    ((20782, -32732), [(None, [20774,-32751,20891,-32708,21084,-33234,20967,-33277], GABLED)]),
    ((20844, -33135), [(3.6, [20716,-33110,20835,-33080,20853,-33132,20729,-33164], FLAT)]),  # a pavilion in the garden
    # The court north of Flöjelbergsgatan: its eastern corner is cut off
    ((20201, -30393), [(None, [20052,-29958,20177,-29913,20341,-30322,20204,-30372], {})]),  # west
    ((20290, -30028), [(None, [20212,-29890,20470,-29795,20552,-29921,20230,-30040], {})]),  # north
    ((20535, -29772), [(None, [20613,-29744,20840,-30137,20719,-30182,20470,-29795], {})]),  # east
    ((20880, -30146), [(None, [20838,-30138,20885,-30278,20256,-30509,20204,-30372], {})]),  # south
    # South of it, 1.5 to 4 m off
    ((20898, -32296), [(None, [20872,-31757,21034,-32197,20889,-32251,20727,-31811], {})]),
    ((21364, -32376), [(None, [21356,-32339,21235,-31847,21385,-31810,21505,-32303], {})]),
    # The high houses at Fridkullagatan: one stands up in the middle of a low floor, and a low link joins it to the other
    ((14447, -26114), [
        (19.6, [14328,-26120,14426,-26100,14434,-26140,14466,-26134,14492,-26255,14418,-26271,14411,-26236,14355,-26248], FLAT),
        (17.4, [14328,-26120,14355,-26248,14351,-26228,14314,-26236,14291,-26128], FLAT),
        (17.4, [14466,-26134,14503,-26126,14525,-26229,14488,-26237], FLAT),
        (16.6, [14424,-26100,14408,-26026,14312,-26047,14327,-26121], FLAT),
        (17.2, [14411,-26236,14418,-26271,14492,-26255,14484,-26294,14388,-26316,14372,-26244], FLAT),
        (2.4, [14291,-26128,14258,-25988,14451,-25945,14484,-26097,14424,-26100,14408,-26026,14312,-26047,14327,-26121], FLAT),
        (3.3, [14401,-26343,14407,-26312,14471,-26298,14487,-26324,14501,-26386,14414,-26404], FLAT),
    ]),
    ((14914, -26290), [(None, [14404,-26623,14977,-26497,14956,-26404,14942,-26407,14950,-26361,14986,-26364,15072,-25865,14976,-25849,14971,-25877,14876,-25864,14858,-25972,14895,-25979,14891,-25995,14962,-26011,14950,-26086,14840,-26071,14822,-26179,14860,-26186,14855,-26202,14928,-26218,14915,-26294,14804,-26279,14795,-26339,14802,-26373,14786,-26379,14795,-26453,14722,-26467,14698,-26360,14589,-26383,14597,-26420,14579,-26424,14591,-26497,14536,-26510,14510,-26401,14393,-26427,14401,-26464,14381,-26468,14391,-26528,14382,-26530], {})]),
    # Smaller ones
    ((14202, -26484), [(3.0, [14212,-26432,14090,-26460,14108,-26542,14230,-26514], {})]),  # beside 1400,2668
    ((16009, -28094), [(None, [15991,-28118,15812,-28087,15821,-28030,16001,-28061], {})]),  # at the playground
    ((14991, -24548), [(None, [14885,-24551,14884,-24576,14744,-24571,14744,-24541], {})]),  # a link that ends in the garden
    ((13393, -31481), [  # a villa and its garage
        (None, [13685,-31511,13523,-31503,13520,-31564,13554,-31566,13552,-31603,13680,-31610], {}),
        (3.3, [13413,-31551,13415,-31485,13483,-31487,13482,-31553], {"c": "garage", **FLAT}),
    ]),
    ((13607, -32266), [(None, [13668,-32174,13670,-32322,13600,-32323,13599,-32250,13519,-32251,13518,-32176], {})]),
    ((13525, -32244), [(None, [13518,-32166,13518,-32229,13490,-32229,13489,-32166], {})]),  # its carport
    ((9226, -25192), [  # a villa and its wing to the garden
        (5.6, [9337,-25105,9231,-25186,9172,-25108,9278,-25027], GABLED),
        (5.0, [9202,-25084,9248,-25050,9233,-25029,9187,-25065], GABLED),
    ]),
    ((9139, -25151), [(None, [9094,-25090,9131,-25138,9160,-25115,9122,-25067], {})]),  # its garage
    ((9076, -24965), []),  # a pool, below
]
POOL = {"r": [[9112,-24972,9152,-24944,9195,-25015,9156,-25040]], "c": "swimming_pool", "n": None}


def main(data):
    city, colours, water = (json.loads((data / f"{name}.json").read_text(encoding="utf-8")) for name in ("buildings", "roofs", "water"))
    known, rows = {tuple(b["r"][0][:2]): i for i, b in enumerate(city["buildings"])}, {tuple(r["p"]): r for r in colours["roofs"]}
    instead, gone, further = {}, set(), {}
    for corner, houses in HOUSES:
        if corner not in known:
            print(f"no house at {corner}: done already, or mapped anew")
            continue
        old = city["buildings"][known[corner]]
        parts = [{k: v for k, v in {**old, "r": [ring], **({} if h is None else {"h": round(h * 10)}), **own}.items() if v is not None or k not in own} for h, ring, own in houses]
        instead[known[corner]] = parts[:1] + [{**p, "new": 1} for p in parts[1:]]
        if row := rows.get(middle_m(old)):
            if parts:
                further[id(row)] = [{**row, "p": list(middle_m(p)), **({"new": 1} if i else {})} for i, p in enumerate(parts)]
            else:
                gone.add(id(row))
    city["buildings"] = [p for i, b in enumerate(city["buildings"]) for p in instead.get(i, [b])]
    colours["roofs"] = [n for r in colours["roofs"] if id(r) not in gone for n in further.get(id(r), [r])]
    if POOL not in water["water"]:
        water["water"].append(POOL)
    for name, layer in (("buildings", city), ("roofs", colours), ("water", water)):
        pack.write_layer(data / f"{name}.json", layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
