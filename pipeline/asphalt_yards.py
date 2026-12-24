"""Yards of asphalt that the map does not know, traced off the city's aerial photo of 2025 (CC0), added to public/data/car-parks.json (T54);
those of gravel go to public/data/landuse.json (T53).

Usage: python3 -I pipeline/asphalt_yards.py public/data          after car_park_ground.py, and as often as you like: it first takes out what lies wholly inside its yards,
its own areas and the map's. Made a yard smaller? Run car_park_ground.py first.
Without them the ground between houses and lanes there shows as lawn. Houses, lawns and wide streets are cut out, as car_park_ground.py does.
"""
import json, pathlib, sys
from shapely.geometry import Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build_city import dm
import pack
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
    "in front of Skårs kyrka": [[(2334, 1829), (2347, 1827), (2350.5, 1838), (2344, 1842.5), (2338, 1843)]],
    # Krokslätt (T53)
    "works yard by the motorway, Mölndalsvägen": [[(1781, 1604), (1800, 1604), (1805, 1612), (1808, 1625), (1811, 1645), (1814, 1660), (1819, 1690), (1821, 1710), (1823, 1730), (1823, 1735), (1800, 1741), (1786, 1744), (1779, 1731), (1788, 1729),
        (1779, 1661), (1711, 1670), (1710, 1650), (1709, 1645), (1745, 1640), (1741, 1613), (1766, 1609), (1776, 1609)]],
    "hollow of the long curved house": [[(1558, 2505), (1564, 2510), (1572, 2520), (1571, 2526), (1572, 2536), (1573, 2541), (1577, 2546), (1580, 2547), (1585, 2556), (1583, 2566), (1569, 2608), (1557, 2602), (1551, 2590), (1547, 2578),
        (1540, 2578), (1540, 2555), (1547, 2554), (1550, 2546), (1558, 2531), (1556.5, 2519), (1558, 2514)]],
    "behind the long curved house": [[(1596, 2531), (1600, 2537), (1607, 2538), (1606, 2549), (1609, 2560), (1602, 2572), (1602, 2581), (1597, 2597), (1590, 2606), (1586, 2611), (1580, 2613), (1580, 2607), (1590, 2578), (1598, 2567), (1599, 2553), (1594, 2541)]],
    "car park below the wood, by the bend": [[(993, 2711), (997, 2709), (1008, 2706), (1016, 2703), (1028, 2698), (1035, 2699), (1037, 2702), (1038, 2716), (1040, 2737), (1036, 2741), (1039, 2759), (1046, 2763), (1049, 2771), (1047, 2776), (1044, 2783), (1040, 2788),
        (1036, 2794), (1033, 2805), (1030, 2812), (1024, 2809), (1020, 2801), (1033, 2794), (1023, 2772), (1026, 2768), (1035, 2764), (1031, 2749), (1024, 2736), (1001, 2745), (1000, 2736), (995, 2722)]],
    "triangle by the tram stop": [[(1737, 2191), (1742, 2191), (1746, 2194), (1752, 2203), (1756, 2212), (1760, 2219), (1767, 2229), (1766, 2234), (1758, 2239), (1748, 2239), (1747, 2234), (1742, 2229), (1738, 2221), (1735, 2208), (1734, 2199)]],
    "between the orange blocks": [[(1733, 2425), (1739, 2432), (1745, 2434), (1747, 2424), (1751, 2424), (1753, 2434), (1756, 2450), (1762, 2470), (1767, 2482), (1770, 2490), (1762, 2497), (1760, 2487), (1758, 2486), (1750, 2489), (1748, 2486), (1741, 2450), (1736, 2433), (1720, 2432), (1720, 2428)]],
    "south of the orange courtyard": [[(1766, 2482), (1784, 2478), (1786, 2475), (1789, 2470), (1796, 2479), (1797, 2481), (1815, 2477), (1814, 2474), (1829, 2470), (1831, 2474), (1845, 2470), (1846, 2473), (1825, 2482), (1800, 2489), (1780, 2493), (1770, 2492)]],
    "lane behind the brown house": [[(1709, 2434), (1717, 2434), (1714, 2446), (1715, 2452), (1720, 2456), (1720, 2467), (1723, 2467), (1723, 2471), (1719, 2474), (1718, 2482), (1719, 2506), (1709, 2507), (1705, 2491), (1710, 2489), (1707, 2461), (1708, 2446)]],
    "petrol station by Mölndalsvägen": [[(1898, 2532), (1912, 2530), (1915, 2546), (1918, 2560), (1939, 2553), (1937, 2540), (1941, 2533), (1944, 2541), (1947, 2560), (1950, 2575), (1945, 2583), (1938, 2588), (1920, 2594), (1920, 2583), (1916, 2576), (1913, 2564), (1908, 2550), (1902, 2542)]],
    "car park of the row east of the allotments": [[(1874, 2558), (1891, 2555), (1890, 2563), (1889, 2574), (1893, 2586), (1898, 2600), (1901, 2608), (1890, 2612), (1886, 2606), (1883, 2598), (1880, 2583), (1878, 2572)]],
    "parking courts between the slabs": [[(1470, 2752), (1488, 2752), (1498, 2749), (1503, 2745), (1509, 2742), (1520, 2743), (1520, 2748), (1511, 2748), (1512, 2752), (1519, 2759), (1521, 2764), (1532, 2767), (1529, 2770), (1518, 2777), (1532, 2778),
        (1533, 2775), (1569, 2784), (1572, 2788), (1570, 2790), (1545, 2783), (1515, 2782), (1505, 2778), (1504, 2769), (1470, 2769)]],
    "car park by the football pitch": [[(951, 2856), (976, 2844), (981, 2848), (990, 2856), (999, 2860), (1010, 2866), (1005, 2868), (994, 2866), (1000, 2881), (1005, 2893), (1013, 2912), (980, 2912), (972, 2900), (961, 2880)]],
    "pre-school above the chapel": [[(1353, 2935), (1370, 2915), (1376, 2905), (1383, 2901), (1390, 2906), (1389, 2921), (1386, 2930), (1383, 2936), (1374, 2936), (1370, 2930), (1361, 2935), (1346, 2946), (1341, 2949), (1328, 2938), (1336, 2940), (1343, 2946)]],
    "chapel forecourt": [[(1310, 2890), (1319, 2886), (1322, 2889), (1331, 2893), (1329, 2897), (1322, 2902), (1318, 2899), (1310, 2898)]],
}
# The same, for yards of gravel: they go to public/data/landuse.json
GRAVEL = {
    # Krokslätt (T53)
    "school by the running track": [[(822, 2588), (828, 2593), (834, 2598), (858, 2582), (873, 2604), (862, 2612), (852, 2612), (844, 2616), (845, 2624), (838, 2634), (826, 2637), (816, 2634), (810, 2640), (808, 2647), (807, 2662), (788, 2660), (776, 2657), (774, 2647),
        (760, 2650), (754, 2640), (757, 2634), (774, 2622), (800, 2605)],
        [(810, 2616), (816, 2610), (826, 2609), (834, 2613), (840, 2621), (840, 2629), (833, 2634), (822, 2635), (814, 2630)], [(846, 2601), (850, 2597), (858, 2595), (863, 2599), (862, 2608), (855, 2611), (849, 2608)]],
    "pre-school in the wood": [[(1557, 2799), (1580, 2799), (1580, 2789), (1587, 2789), (1597, 2790), (1597, 2799), (1587, 2799), (1587, 2796), (1582, 2799), (1581, 2809), (1600, 2811), (1608, 2812), (1608, 2822), (1604, 2829), (1590, 2824), (1580, 2822), (1580, 2816), (1573, 2813), (1567, 2817), (1562, 2816), (1559, 2811), (1556, 2807)]],
    "bicycles by the climbing hall": [[(961, 2801), (971, 2820), (977, 2832), (978, 2838), (952, 2850), (950, 2848), (953, 2833)]],
}


def outline(rings):
    outer, *holes = [[(x, -z) for x, z in ring] for ring in rings]
    return Polygon(outer, holes)


def pieces(yards, cut):
    """What is left of each yard without the houses, lawns and streets, as rings in decimetres."""
    found = []
    for name, yard in yards.items():
        left = yard.difference(cut).buffer(-THIN, join_style="mitre").buffer(THIN, join_style="mitre").simplify(0.15)
        parts = [p.normalize() for p in polygons(left) if p.area >= LEAST]
        if not parts:
            print(f"nothing left of: {name}", file=sys.stderr)
        found += [[dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors)] for p in parts]
    return found


def main(out):
    out = pathlib.Path(out)
    read = lambda name, key: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))[key]
    asphalt, gravel = ({name: outline(rings) for name, rings in yards.items()} for yards in (YARDS, GRAVEL))
    ours, loose = (unary_union(list(yards.values())).buffer(0.5) for yards in (asphalt, gravel))
    near = lambda shapes: unary_union([g for g in shapes if g.intersects(ours) or g.intersects(loose)])
    hard = near([shape(b["r"]) for b in read("buildings", "buildings") if b.get("c") != "roof"]
                + [line(s).buffer(STREETS[s["c"]], cap_style="flat") for s in read("roads", "segments") if s["c"] in STREETS and not s.get("tu") and not s.get("br") and len(s["p"]) >= 4])

    layer = json.loads((out / "landuse.json").read_text(encoding="utf-8"))
    kept = [a for a in layer["landuse"] if not (a["c"] == "gravel" and loose.contains(shape(a["r"])))]
    beds = pieces(gravel, hard)
    layer["landuse"] = kept + [{"r": r, "c": "gravel"} for r in beds]
    pack.write_layer(out / "landuse.json", layer)

    kept = [a for a in read("car-parks", "areas") if not ours.contains(shape(a))]
    added = pieces(asphalt, unary_union([hard, near([shape(a["r"]) for a in layer["landuse"] if a["c"] in GREEN])]))
    areas = sorted(kept + added)
    (out / "car-parks.json").write_text('{"areas":[\n' + ",\n".join(json.dumps(a, separators=(",", ":")) for a in areas) + "\n]}\n", encoding="utf-8")
    print(f"{len(added)} areas of asphalt added, {len(areas)} in all; {len(beds)} of gravel")


if __name__ == "__main__":
    main(*sys.argv[1:2])
