"""Yards of asphalt that the map does not know, traced off the city's aerial photo of 2025 (CC0), added to public/data/car-parks.json (T54, T55).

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
    "in front of Skårs kyrka": [[(2334, 1829), (2347, 1827), (2350.5, 1838), (2344, 1842.5), (2338, 1843)]],
    # T55. Round the three houses, less the planted middle
    "Böskolan": [[(2146, 397), (2154, 396), (2181, 363), (2218, 363), (2227, 361), (2253, 354), (2272, 364), (2267, 373), (2256, 380), (2246, 390), (2236, 407), (2226, 418), (2214, 438),
        (2224, 443), (2212, 460), (2205, 463), (2188, 465), (2182, 450), (2174, 429), (2172, 411)], [(2206, 392), (2218, 386), (2224, 393), (2215, 401), (2209, 404), (2217, 418), (2212, 426), (2208, 420), (2205, 404)]],
    "behind the school at Bögatan": [[(2321, 704), (2331, 712), (2350, 711), (2349, 735), (2354, 739), (2353, 762), (2338, 766), (2318, 720)]],
    "yard of Kärralundsskolan": [[(3229, 446), (3238, 440), (3283, 409), (3305, 427), (3305, 433), (3296, 440), (3289, 451), (3280, 460), (3268, 466), (3249, 468), (3245, 457), (3238, 446)],
        [(3269, 421), (3280, 414), (3289, 421), (3275, 430)], [(3247, 440), (3257, 433), (3267, 435), (3254, 444)]],
    "behind Kärralundsskolan": [[(3225, 411), (3272, 381), (3266, 371), (3324, 378), (3326, 390), (3314, 383), (3296, 398), (3285, 389), (3270, 390), (3226, 426)]],
    "west of the pitch of Kärralundsskolan": [[(3169.5, 449), (3188, 449), (3192, 456.5), (3193.5, 460.5), (3198, 468.5), (3194, 474.5), (3211, 502), (3206, 504), (3195.5, 511.5), (3191, 508.5), (3184.5, 496), (3176, 480), (3175, 465), (3167.5, 455.5)]],
    "yard inside the preschool at 2803,272": [[(2798, 244.5), (2809, 244.5), (2809, 270), (2804, 274), (2785.5, 274), (2785, 269.5), (2793.5, 269), (2795.5, 261)]],
    "holiday village by the pond, south-west": [[(3645, 282), (3650.5, 282), (3650.5, 301), (3645, 301)]],
    "holiday village by the pond, middle": [[(3671.5, 256.5), (3676.5, 256.5), (3676.5, 280), (3672, 280)]],
    "west and south of Broströmsgården": [[(3240, 191), (3247, 192), (3261, 251), (3286, 249), (3314, 241), (3316, 249), (3262, 255), (3253, 255)]],
    # these two off the photo of 2021
    "car park by the motorway in Mölndal": [[(2653.5, 3619.5), (2696, 3611), (2703, 3633), (2716, 3637), (2719, 3648), (2700, 3657), (2709, 3684), (2721, 3705), (2683, 3708), (2679, 3692.5), (2672, 3673), (2666, 3661.5)],
        [(2695, 3689.7), (2698.9, 3695.7), (2707, 3695.7), (2708.8, 3700.7), (2702.7, 3704), (2699.4, 3701.2), (2696, 3694.6)]],
    "school in the wood": [[(2079, 3981), (2098, 3980), (2105, 4000), (2119, 4004), (2121, 4020), (2116, 4025), (2113, 4035), (2118, 4037), (2098, 4038), (2092, 4030), (2083, 4005)]],
    "its ball court": [[(2161, 3996), (2182, 3997), (2189, 4030), (2153, 4030), (2156, 4020), (2159, 4014), (2160, 4000)]],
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
