"""The ground by the old river east of the factories, where the map only says "industry": dry meadow, which is also the ground of the woods there, mown lawns and yards of gravel, into landuse.json (T67).

Usage: python3 -I pipeline/old_river_banks.py [DATA_DIR]   (default: public/data)
Running it again changes nothing. Outlines read off the city's aerial photo of 2025 (Göteborgs Stad, CC0), to about a metre. Needs numpy and shapely.
"""
import json, pathlib, sys

from shapely import union_all
from shapely.geometry import LineString, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm
from front_lawns import PATH, STREET, WALKS, WALL, shape

# x east and z south of Gustaf Adolfs torg, m. What stands first lies on top of what follows
AREAS = [
    # yards; "paved" lays nothing: there the map's own ground is right
    ("gravel", [(3364, -2374), (3396, -2398), (3398, -2395), (3410.5, -2380), (3446.5, -2410.5), (3451, -2406), (3465, -2400), (3474, -2397), (3470, -2390), (3450, -2378), (3425, -2365), (3405, -2352), (3392, -2342), (3390, -2330), (3384, -2334), (3376, -2344), (3372, -2352), (3368, -2368)]),  # timber
    ("gravel", [(3366, -2318), (3370, -2326), (3384, -2327), (3396, -2312), (3388, -2309), (3378, -2310)]),
    ("gravel", [(3446, -2408), (3475, -2463), (3481, -2471), (3489, -2474), (3498, -2466), (3509, -2468), (3522, -2476), (3528, -2481), (3533, -2476), (3537, -2472), (3542, -2467), (3541, -2455), (3543, -2450), (3546, -2446), (3541, -2440), (3530, -2434), (3521, -2428), (3510, -2422), (3499, -2434), (3490, -2434), (3484, -2425), (3480, -2410), (3472, -2400), (3465, -2400)]),  # garages
    ("paved", [(3200, -2290), (3200, -2298), (3245, -2314), (3258, -2326), (3292, -2328), (3297, -2314), (3307, -2300), (3309, -2288), (3300, -2280), (3290, -2270), (3280, -2262), (3262, -2250), (3252, -2252), (3240, -2262), (3222, -2272), (3209, -2282)]),  # round the hall
    # mown, but for an oval in the lawn along the road
    ("meadow", [(3313, -2184), (3316, -2192), (3345, -2208), (3378, -2232), (3386, -2233), (3389, -2226), (3375, -2212), (3350, -2192), (3328, -2180), (3318, -2180)]),
    ("grass", [(3207, -2262), (3213, -2264), (3218, -2250), (3228, -2232), (3240, -2222), (3255, -2206), (3268, -2204), (3285, -2196), (3300, -2194), (3312, -2202), (3340, -2220), (3362, -2234), (3385, -2240), (3400, -2255), (3420, -2272), (3438, -2262), (3440, -2256), (3428, -2240), (3423, -2228), (3377, -2189), (3361, -2176), (3342, -2166), (3320, -2160), (3302, -2159), (3281, -2163), (3255, -2175), (3227, -2196), (3213, -2202), (3203, -2206)]),
    ("grass", [(3432, -2275), (3440, -2281), (3450, -2295), (3470, -2308), (3492, -2325), (3494, -2310), (3490, -2298), (3452, -2263), (3444, -2264)]),
    ("grass", [(3303, -2316), (3320, -2320), (3322, -2300), (3328, -2280), (3312, -2280), (3313, -2300)]),
    ("grass", [(3480, -2408), (3503, -2408), (3490, -2398), (3482, -2388), (3470, -2388), (3478, -2398)]),
    ("grass", [(3208, -2288), (3215, -2291), (3240, -2300), (3244, -2290), (3235, -2280), (3215, -2280)]),
    ("grass", [(2661, -2189), (2708, -2189), (2708, -2163), (2703, -2154), (2690, -2152), (2657, -2166), (2666, -2173)]),
    # dry grass, much of it under trees: from the water to the road, then both banks farther west
    ("meadow", [(3240, -2430), (3300, -2450), (3400, -2500), (3460, -2540), (3645, -2540), (3650, -2500), (3638, -2478), (3580, -2452), (3578, -2437), (3556, -2428), (3511, -2415), (3495, -2399), (3483, -2388), (3480, -2366), (3494, -2340), (3494, -2300), (3452, -2263), (3444, -2262), (3428, -2240), (3300, -2170), (3213, -2208), (3209, -2282), (3245, -2314), (3258, -2326), (3258, -2375), (3240, -2388)]),
    ("meadow", [(2633, -2250), (2706, -2250), (2705, -2225), (2703, -2193), (2636, -2193)]),
    ("meadow", [(2718, -2250), (2812, -2250), (2800, -2222), (2786, -2212), (2770, -2212), (2760, -2211), (2745, -2203), (2720, -2193)]),
    ("meadow", [(2600, -2283), (2728, -2288), (2728, -2250), (2600, -2245)]),
]
WATER = 0.6  # m kept clear of the water's edge
LEAST = 20  # m2
MINE = {"meadow", "grass", "gravel"}
YARD = {"gravel": 9, "meadow": 12}  # grey gravel; dry and unmown (src/core/landuse-mesh.js)


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    read = lambda name, key: json.loads((data / f"{name}.json").read_text(encoding="utf-8"))[key]
    wanted = [(kind, Polygon([(x, -z) for x, z in ring]).buffer(0)) for kind, ring in AREAS]
    everything = union_all([g for _, g in wanted])
    near = lambda shapes: [g for g in shapes if g.intersects(everything)]
    kept = [o for o in layer["landuse"] if not (o.get("new") and o["c"] in MINE and shape(o["r"]).within(everything.buffer(0.2)))]
    taken = union_all(near(
        [shape(b["r"]).buffer(WALL, join_style="mitre") for b in read("buildings", "buildings") if b.get("c") != "roof"]
        + [LineString(shape_line(s["p"])).buffer(PATH if s["c"] in WALKS else STREET) for s in read("roads", "segments") if len(s["p"]) >= 4 and not s.get("tu") and not s.get("br")]
        + [shape(w["r"]).buffer(WATER) for w in read("water", "water") if w.get("r")]
        + [shape(a) for a in read("car-parks", "areas")]
        + [shape(o["r"]) for o in kept if o["c"] in MINE or o["c"] in ("garden", "park")]))
    new = []
    for kind, area in wanted:
        left = area.difference(taken).buffer(-0.4).buffer(0.4).simplify(0.15)  # without slivers
        taken = taken.union(area)
        if kind != "paved":
            parts = [p.normalize() for p in getattr(left, "geoms", [left]) if p.area >= LEAST]
            new += [{"r": [dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors)], "c": kind, **({"yard": YARD[kind]} if kind in YARD else {}), "new": 1} for p in parts]
    layer["landuse"] = kept + new
    pack.write_layer(path, layer)
    print(f"{len(new)} areas laid")


def shape_line(p):
    return [(x / 10, y / 10) for x, y in zip(p[::2], p[1::2])]


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
