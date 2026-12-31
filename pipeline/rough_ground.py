"""Waste ground on Hisingen where the game had lawns with lobed edges, a field of grass by Ringögatan, and the strip beside the tram depot (T36).

Usage: python3 -I pipeline/rough_ground.py [public/data]    after seen_ground.py and park_fences.py. Running it twice changes nothing.

Outlines by eye off the city's aerial photo of 2025 (Ortofoto, CC0), to about a metre: x east and z south in m, as GROUND of seen_ground.py, which lays them.
The photo is of April: the grass is straw-coloured, and stays so here, as on the other waste ground. A lawn that building_sites.py or rail_yards.py found there and that reaches into it dries up as a whole.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from shapely.geometry import Polygon
from shapely.ops import unary_union

import pack
import seen_ground
from car_park_ground import shape

GREY, BALLAST, DRY = {"c": "bare", "yard": 5}, {"c": "bare", "yard": 24}, {"c": "meadow", "yard": 12}
RED, LAWN, GRAVEL = {"c": "bare", "yard": 4}, {"c": "grass"}, {"c": "gravel", "yard": 9}

ROUGH = {
    "between the railway and the ramp east of Backaplan": [
        (RED, [(-150, -2163), (-138, -2172), (-119, -2178), (-96, -2170), (-61, -2168), (-30, -2158), (2, -2153), (34, -2143), (60, -2140), (41, -2132), (12, -2137), (-10, -2134), (-22, -2125), (-23, -2113), (-35, -2104),
               (-52, -2106), (-70, -2099), (-84, -2107), (-101, -2104), (-112, -2116), (-126, -2121), (-131, -2134), (-142, -2141)]),  # torn up by lorries
        (DRY, [(-237, -2214), (-200, -2221), (-165, -2206), (-125, -2187.5), (-105, -2187.5), (-50, -2175), (10, -2159), (67, -2143), (102, -2129.5), (72, -2117), (35, -2100), (0, -2085.5), (-25, -2083.5), (-65, -2085.5), (-100, -2094),
               (-127, -2108), (-142, -2122), (-177, -2154), (-210, -2184), (-231, -2205)])],
    "south of that street, where a school of driving lorries has its places": [
        (GREY, [(-197.5, -2115), (-190, -2116), (-165, -2101), (-159.5, -2097.5), (-160.5, -2085), (-200, -2105)]),
        (GREY, [(-202.5, -2104.6), (-161, -2083.6), (-165.4, -2069), (-203.7, -2090)]),
        (GREY, [(-202.5, -2087.5), (-165, -2066), (-174.5, -2051), (-212.5, -2073.7)]), (GREY, [(-213.7, -2071), (-183.7, -2051), (-192.5, -2042.5), (-218.7, -2057.5)]),
        (DRY, [(-199, -2118), (-192, -2131), (-180, -2136), (-165, -2131), (-140, -2110), (-127, -2096), (-100, -2083.5), (-70, -2076), (-36, -2075), (-60, -2063), (-110, -2042), (-160, -2022), (-210, -2000), (-228, -1994), (-232, -2020), (-221, -2056),
               (-206, -2078), (-203, -2104)])],
    "along the railway north-west of it": [
        (DRY, [(-373, -2371.5), (-360, -2357), (-345, -2342.5), (-326, -2325), (-329, -2318), (-341, -2324), (-352, -2334), (-365, -2340), (-374, -2350), (-381, -2359)]),
        (DRY, [(-421.4, -2358.6), (-409, -2353), (-397, -2345.7), (-380, -2330), (-360, -2311.4), (-365.7, -2295.7), (-383, -2294.3), (-392.9, -2305.7), (-415.7, -2324.3), (-431.4, -2340), (-434.3, -2351.4)]),
        (DRY, [(-452, -2377), (-446, -2381.5), (-439, -2379), (-431, -2370), (-431, -2365), (-438, -2362), (-446, -2369), (-452, -2373)]),
        (DRY, [(-381, -2400), (-376, -2404.6), (-357, -2386), (-344, -2369), (-331, -2355), (-336, -2351), (-347, -2359), (-359, -2371), (-366, -2383)]),
        (DRY, [(-322, -2314), (-316, -2318.6), (-307, -2323.6), (-290, -2312), (-268, -2298), (-273, -2294.4), (-284, -2299.6), (-295, -2294), (-305, -2289.6), (-316.6, -2299)])],
    "west of the heaps of gravel by Backavägen": [
        (DRY, [(-625.6, -2140), (-624.4, -2154), (-618, -2160), (-604, -2160), (-600, -2172), (-592, -2173.6), (-591, -2157), (-585.6, -2146), (-594, -2137), (-604, -2137), (-609, -2116), (-623, -2095), (-626, -2080), (-629, -2068), (-634, -2068.6), (-644, -2078), (-637, -2099), (-628, -2103), (-615, -2122)]),
        (GREY, [(-499, -2139), (-499.4, -2133), (-505, -2128.6), (-512, -2128), (-517, -2134), (-518, -2141), (-513, -2145), (-506, -2145)])],  # a pool of rain
    "the plot by the bridge over Kvillebäcken": [
        (DRY, [(-732, -1187), (-723, -1194.6), (-716, -1185), (-711, -1172), (-714, -1160), (-724, -1160), (-735, -1168)]),
        (GREY, [(-758.6, -1224), (-744, -1240), (-729, -1257), (-713, -1254), (-690, -1258), (-662, -1230), (-687, -1202), (-705.4, -1173), (-715, -1156), (-720.6, -1141), (-762, -1141), (-755, -1162), (-750, -1186), (-752, -1197), (-746, -1204), (-749, -1215.6)])],
    "the field of grass by Ringögatan": [
        (GRAVEL, [(-160, -1506), (-148.4, -1507), (-145.8, -1498), (-153, -1493), (-159, -1488), (-166, -1484), (-174, -1484), (-171, -1492), (-165, -1498)]),  # trodden bare
        (GRAVEL, [(-166, -1456), (-153.4, -1460), (-152.6, -1450.6), (-171.6, -1445.4), (-173, -1450)]),
        (LAWN, [(-186, -1504.8), (-164, -1510), (-145.6, -1515), (-144, -1507), (-140.2, -1488), (-157, -1483), (-175, -1476.6), (-177, -1483), (-182, -1488), (-183, -1497)]),
        (LAWN, [(-175, -1476.6), (-157, -1483), (-140.2, -1488), (-135, -1468), (-137.6, -1467), (-135.6, -1454), (-141, -1456), (-141.6, -1452), (-152.6, -1450.6), (-174.6, -1444), (-177, -1456), (-181.4, -1466), (-181, -1474)])],
    "the bank north of the tram depot": [
        (DRY, [(-334, -1689), (-300, -1703.5), (-270, -1716.4), (-231, -1732), (-230, -1729.6), (-252, -1722.4), (-281.7, -1709.4), (-306.7, -1698.4), (-333, -1686)]),
        (BALLAST, [(-306, -1694), (-307, -1698), (-303.6, -1710), (-290, -1722.4), (-287, -1722), (-280, -1716.6), (-272, -1717), (-258, -1723), (-252, -1717), (-259, -1710.4), (-299, -1693.6)])],
}

# The fence round that field, and the closed one across it: m high, what it is made of (none: mesh), [x, z]. The heights are from the shadows; the gate is where the ground is worn in the west.
FENCES = [
    (1.2, None, [(-183.6, -1480.6), (-183, -1492), (-185.6, -1504.8), (-165, -1510), (-145.2, -1515.4), (-145, -1510.6), (-143, -1500), (-139.8, -1487), (-137, -1474), (-135, -1468.4), (-138.2, -1467.6), (-136, -1460), (-135.2, -1454.4)]),
    (1.2, None, [(-183.2, -1477), (-180.4, -1464), (-175.4, -1444)]),
    (1.3, "slats", [(-175, -1476.6), (-146.8, -1484.6)]), (1.3, "slats", [(-145, -1485.2), (-140, -1486.6)]),
]


def fence(path):
    """Adds FENCES to what park_fences.py found in the city's survey."""
    rows = json.loads(path.read_text(encoding="utf-8"))["fences"]
    ours = [{"h": round(high * 10), "p": [round(v * 10) for x, z in line for v in (x, -z)], **({"f": kind} if kind else {})} for high, kind, line in FENCES]
    rows = [f for f in rows if f not in ours] + ours
    path.write_text(json.dumps({"fences": sorted(rows, key=lambda f: f["p"])}, separators=(",", ":")), encoding="utf-8")


STEP, SWAY = 2.5, 1.1  # m between the corners of a ragged edge, and how far they stray


def ragged(points):
    """An outline as grass has it: a corner every STEP, moved by waves of 7 to 19 m that depend on the place alone, so pieces that share an edge still share it."""
    out = []
    for (ax, az), (bx, bz) in zip(points, points[1:] + points[:1]):
        n = max(1, round(math.hypot(bx - ax, bz - az) / STEP))
        out += [(ax + (bx - ax) * i / n, az + (bz - az) * i / n) for i in range(n)]
    wave = lambda a, b: SWAY * (0.5 * math.sin(a * 0.89 + 1.3 * math.sin(b * 0.61)) + 0.5 * math.sin(b * 0.47 + 1.9 * math.sin(a * 0.33)))
    return [(x + wave(x, z), z + wave(z + 40, x - 70)) for x, z in out]


def dry_up(path):
    """The lawns on building sites (4) and beside railways (24) of which at least a tenth lies in what is dry here."""
    layer = json.loads(path.read_text(encoding="utf-8"))
    dry = unary_union([Polygon([(x, -z) for x, z in points]) for pieces in ROUGH.values() for mark, points in pieces if mark is DRY])
    n = 0
    for a in layer["landuse"]:
        if a["c"] == "grass" and a.get("yard") in (4, 24) and (g := shape(a["r"])).intersection(dry).area > 0.1 * g.area:
            a.update(DRY)
            n += 1
    if n:
        pack.write_layer(path, layer)
    print(n, "lawns dried up")


if __name__ == "__main__":
    data = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data")
    fence(data / "park-fences.json")
    dry_up(data / "landuse.json")
    seen_ground.main(data, {place: [(mark, points if mark is GREY else ragged(points)) for mark, points in pieces] for place, pieces in ROUGH.items()}, [])  # grey is rolled gravel with an edge
