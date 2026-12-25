"""Yards of asphalt that the map does not know, traced off the city's aerial photo of 2025 (CC0), added to public/data/car-parks.json (T52, T54, T57).

Usage: python3 -I pipeline/asphalt_yards.py public/data          after car_park_ground.py, and as often as you like: it first takes out what lies wholly inside its yards,
its own areas and the map's. Made a yard smaller? Run car_park_ground.py first.
Without them the ground between houses and lanes there shows as lawn. Houses, lawns and wide streets are cut out, as car_park_ground.py does.
"""
import json, pathlib, sys
from shapely.geometry import Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build_city import dm
from car_park_ground import GREEN, LEAST, STREETS, THIN, line, polygons, shape

# x east, z south, in metres; the second ring and on are holes
YARDS = {
    "petrol station by Kallebäcksmotet": [[(2216, 1912), (2216, 1930), (2218, 1942), (2223, 1955), (2221, 1962), (2213, 1975), (2211, 1980), (2211, 1988), (2217, 2001), (2223, 2009.5), (2232, 2008), (2239, 2004),
        (2238, 1998), (2234.5, 1992), (2232, 1988), (2236, 1986.5), (2247, 1988), (2250, 1981), (2254, 1965), (2256, 1958), (2257, 1945), (2257.5, 1930), (2254, 1923), (2249, 1919), (2248, 1914), (2240, 1911), (2228, 1909)]],
    "garages by Boråsleden": [[(2287, 1988), (2297, 1983), (2292, 1975), (2293, 1964.5), (2297, 1965), (2310, 1990), (2344, 2061), (2336, 2062), (2329, 2054), (2326, 2044), (2303, 1994), (2299, 1993), (2293, 1993.5), (2296, 2000),
        (2307, 2028), (2304, 2032), (2298, 2028), (2285, 2028), (2280, 2020), (2278, 2016), (2284, 2001), (2288, 1995), (2283, 1992)]],
    "offices on Omvägen": [[(2371, 2165), (2378, 2172), (2409, 2190), (2418, 2196), (2443, 2210), (2443, 2216), (2434, 2230), (2430, 2238), (2425, 2249), (2418, 2246), (2404, 2268), (2385, 2268), (2393, 2240), (2383, 2236),
        (2378.5, 2248), (2363, 2242), (2358, 2238), (2354, 2230), (2354, 2212), (2376, 2211)], [(2389.7, 2193), (2391.8, 2193), (2391.8, 2208), (2389.7, 2208)]],
    "yard of Skårsskolan": [[(2392, 1851), (2400, 1852), (2416, 1843), (2419, 1850), (2417, 1857), (2436, 1881), (2440, 1889), (2445, 1890), (2446, 1900), (2424, 1916), (2421, 1912), (2384, 1868), (2386, 1860)],
        [(2396, 1870), (2399, 1867), (2402, 1867.5), (2405.5, 1874), (2404, 1876.5), (2401, 1877), (2398, 1874)], [(2407.5, 1884), (2409, 1881), (2412, 1880.5), (2414.5, 1888), (2412, 1889), (2409, 1887)]],
    "Skårsskolan, by the road": [[(2376, 1919), (2386, 1910), (2407, 1937), (2404, 1943), (2398, 1948), (2390, 1940)]],
    "Skårsskolan, by the sports hall": [[(2441.4, 1850.9), (2451.3, 1853), (2458.3, 1858.5), (2465.9, 1858.5), (2463.6, 1863.2), (2470, 1874.3), (2470, 1885.3), (2460.7, 1890), (2456.6, 1880.7), (2463.9, 1873.9),
        (2458.3, 1867.3), (2448.4, 1854.4), (2443.2, 1853.5)]],
    "in front of Skårs kyrka": [[(2334, 1829), (2347, 1827), (2350.5, 1838), (2344, 1842.5), (2338, 1843)]],
    # Kålltorp (T56); all but the first lie just beyond the edge of the map, among the houses that beyond_edge.py brings in
    "Härlanda church, to the parish hall and the street": [[(3316.5, -1342.2), (3320.6, -1337.5), (3327.8, -1328.5), (3330.6, -1326.5), (3344.4, -1333.8), (3351.9, -1339.4), (3364.5, -1342.8), (3374.5, -1328.5), (3361.2, -1323), (3357.5, -1319.4), (3353.8, -1315.2), (3325, -1296.5), (3322.8, -1301.9), (3331.2, -1311.9),
        (3321.5, -1324), (3316.2, -1331.9), (3314.8, -1338.8)]],
    "school east of Björcksgatan, its yard": [[(3926.5, -971.5), (3956.9, -952.8), (3936.5, -922.2), (3946.9, -914.8), (3930, -902.5), (3926.2, -911.2), (3911.9, -918.5), (3893.1, -890.6), (3887.5, -897.5), (3904, -930), (3898.1, -935), (3903.8, -941.9), (3918.1, -963.8), (3920, -965.6)]],
    "school east of Björcksgatan, where cars turn": [[(3918.1, -1010), (3931.2, -1006.2), (3919.4, -992.5), (3883.8, -936.9), (3875.6, -939.4), (3868.8, -928.8), (3863.1, -950), (3868.8, -956.2), (3878.8, -950), (3888.8, -955), (3890, -962.5), (3908.8, -996.2)]],
    "school east of Björcksgatan, behind it": [[(3940.6, -996.9), (3947.5, -1002.5), (3978.8, -980), (3978.8, -975), (3971.2, -976.9), (3964.4, -968.8), (3937.5, -987.5)]],
    "parking along the rows of 1936 to 1938, west": [[(3923.3, -1095.6), (3931.1, -1092.2), (3855.6, -975.6), (3848.9, -978.9)]],
    "parking along the rows, middle": [[(3995.3, -1096.7), (4003.3, -1091.7), (3953.7, -1012.5), (3946.3, -1014.2)]],
    "parking along the rows, east": [[(4064.2, -1090), (4070.8, -1086.7), (4003.3, -978.3), (3993.3, -980.8)]],
    "between the houses north of them, west": [[(3836.7, -1123.3), (3857.8, -1123.3), (3857.8, -1116.7), (3836.7, -1116.7)]],
    "between the houses north of them, middle": [[(3904, -1166.7), (3911.1, -1163.3), (3884.4, -1117.8), (3875.6, -1118.9)]],
    "between the houses north of them, east": [[(3968.9, -1164.4), (3975.6, -1161.1), (3953.3, -1123.3), (3948.9, -1116.7), (3943.3, -1117.8)]],
    # these two off the photo of 2021
    "car park by the motorway in Mölndal": [[(2653.5, 3619.5), (2696, 3611), (2703, 3633), (2716, 3637), (2719, 3648), (2700, 3657), (2709, 3684), (2721, 3705), (2683, 3708), (2679, 3692.5), (2672, 3673), (2666, 3661.5)],
        [(2695, 3689.7), (2698.9, 3695.7), (2707, 3695.7), (2708.8, 3700.7), (2702.7, 3704), (2699.4, 3701.2), (2696, 3694.6)]],
    "school in the wood": [[(2079, 3981), (2098, 3980), (2105, 4000), (2119, 4004), (2121, 4020), (2116, 4025), (2113, 4035), (2118, 4037), (2098, 4038), (2092, 4030), (2083, 4005)]],
    "its ball court": [[(2161, 3996), (2182, 3997), (2189, 4030), (2153, 4030), (2156, 4020), (2159, 4014), (2160, 4000)]],
    "petrol station at Marklandsgatan": [[(-1868, 3773), (-1860, 3768), (-1860, 3777), (-1840, 3777), (-1818, 3805), (-1808, 3812), (-1806, 3820), (-1818, 3821), (-1855, 3819), (-1866, 3813), (-1871, 3800), (-1871, 3782)],
        [(-1866, 3798), (-1861, 3798), (-1856.5, 3815.5), (-1862, 3813), (-1866, 3805)]],
    "tram hall at Slottsskogsvallen": [[(-1385, 2949), (-1378.4, 2947.6), (-1372, 2946), (-1371.6, 2940), (-1360, 2939), (-1356, 2946), (-1348, 2947.6), (-1334, 2947.6), (-1326, 2942), (-1318, 2936), (-1315, 2937.6), (-1325.6, 2956), (-1330, 2974), (-1335, 2987), (-1339, 2995), (-1350, 3020), (-1360, 3044), (-1363, 3049), (-1372, 3067), (-1382, 3088), (-1396, 3114), (-1410, 3138), (-1418.4, 3138), (-1408, 3104), (-1401, 3094), (-1393, 3068), (-1390, 3046), (-1385, 3008), (-1383.6, 2980)]],
}


def outline(rings):
    outer, *holes = [[(x, -z) for x, z in ring] for ring in rings]
    return Polygon(outer, holes)


def main(out):
    out = pathlib.Path(out)
    read = lambda name, key: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))[key]
    yards = {name: outline(rings) for name, rings in YARDS.items()}
    ours = unary_union(list(yards.values())).buffer(0.5)
    near = lambda g: g.intersects(ours)
    blocks = [shape(b["r"]) for b in read("buildings", "buildings") if b.get("c") != "roof"]
    blocks += [shape(a["r"]) for a in read("landuse", "landuse") if a["c"] in GREEN]
    blocks += [line(s).buffer(STREETS[s["c"]], cap_style="flat") for s in read("roads", "segments") if s["c"] in STREETS and not s.get("tu") and not s.get("br") and len(s["p"]) >= 4]
    cut = unary_union([b for b in blocks if near(b)])
    kept = [a for a in read("car-parks", "areas") if not ours.contains(shape(a))]
    added = []
    for name, yard in yards.items():
        left = yard.difference(cut).buffer(-THIN, join_style="mitre").buffer(THIN, join_style="mitre").simplify(0.15)
        pieces = [p.normalize() for p in polygons(left) if p.area >= LEAST]
        if not pieces:
            print(f"nothing left of: {name}", file=sys.stderr)
        added += [[dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors)] for p in pieces]
    areas = sorted(kept + added)
    (out / "car-parks.json").write_text('{"areas":[\n' + ",\n".join(json.dumps(a, separators=(",", ":")) for a in areas) + "\n]}\n", encoding="utf-8")
    print(f"{len(added)} areas added, {len(areas)} in all")


if __name__ == "__main__":
    main(*sys.argv[1:2])
