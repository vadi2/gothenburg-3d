"""Evergreens, woods that no map has and surveyed trees, from the City of Gothenburg's own data, and how tall trees are (T46).

Usage: python3 -I pipeline/crowns.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, scipy, pillow, pyproj, pyshp, shapely, tifffile)
Run after build_trees.py; it changes trees.json, trees.bin and rocks.json (see OVERGROWN), and writes canopy.json and canopy.bin. Run beyond_edge_green.py and golf_bunkers.py after it, every
time: it takes out the trees beyond the edge of the map, and may put some back in the yard of the golf course.

Sources, both by Göteborgs Stad, CC0, no account needed (that of the heights: canopy.py):
  Ortofoto 2025  the aerial photo, taken before the leaves came out: bare crowns are rough and grey-brown, lawns smooth and green
  Baskarta SHP   48,500 surveyed trees on this map, most of them in parks, yards and streets

groves: [{r: rings}]  woods that no map calls a wood, Ramberget the largest: closed crowns over brown ground in the photo, see GROVES;
on the hills in OVERGROWN, and round the points in WOODED and THINNER, by the heights of the crowns seen from space.
trees.scotspine: evergreens the photo shows, most of them in woods; the mappers left most of them out, because they mapped trunks between bare
crowns. They stand on a grid of 5 m under every green patch, outside woods only where standing() finds no mere shadow, and
in the place of a mapped tree whose crown is green. All are taken for pine, by far the commonest on
the rocky hills here: how dark a crown is does not tell a pine from a spruce in this photo.
trees.city, trees.cityneedle: [...]  surveyed trees that OpenStreetMap doesn't have, broad-leaved ones and conifers.
trees.seen, canopy.json: trees outside woods that nobody has mapped, and how tall trees are: see canopy.py.
The photo is read in squares of 4 m. What a crown looks like there is learnt from the mapped trees, and what open ground looks like
from lawns, pitches and squares with no tree near. On ground left out of the learning it gets the figures that main() prints.
"""
import json, math, pathlib, sys, time, urllib.request, zipfile
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

import numpy as np
import shapefile, shapely
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.spatial import cKDTree

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import canopy
from build_city import CLIP, polys, rings, write
from level_streets import WIDTH  # noqa: E402
from build_trees import BELT_ROOM, BELTS, FLANKS, GRID, HILLS, HOLLOWS, MIXED, ROWS, SAPLINGS, STRIP, THICKETS, TRAINED
from measure_heights import M_LAT, M_LON, ORIGIN, Remote, SITE, TO_MAP

PHOTO = f"{SITE}/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers=orto_2025&styles=&crs=CRS:84&format=image/jpeg&width=2000&height=2000&bbox="
WEST, NORTH, KM = -4000, 3000, 8   # m, m, tiles of 1 km each way
CELL = 4                           # m
SIDE = KM * 1000 // CELL
FAR = 14                           # m from any mapped tree: a lawn there is open for certain
SAME = 3.0                         # m between a surveyed tree and a mapped one that are the same tree
IN_ROW, BESIDE = 4.5, 3            # m: the same in one of the ROWS, whose trees stand farther apart than that; and a crown's top this near to a row is the top of one in it
WALL = 1.5                         # m from a house: nearer, a surveyed tree is taken for gone
# m, y north up: trees that the photo of 2025 no longer shows: a pit in a playground's paving; before the gate of Trädgårdsföreningen; three where houses and their car park
# were built at Kålltorp; and two trunks of the old willow at the mosque, which stands in WILLOWS (build_trees.py)
FELLED = [(-1844, -4083.2), (354.4, -441.2), (3799.2, 500.8), (3794.4, 510.4), (3783.6, 512.4), (-1344, 803.6), (-1348, 800.8), (-2224.4, 528.4), (-2218.4, 522.4), (-2214.4, 531.6)]
# Gravel, rubble and building materials between the railway and the motorway at Mölndal, and mown grass across it, where the crowns seen from space still have trees
CLEARED = shapely.union_all([shapely.Polygon(p) for p in (
    [(2282, -2715), (2300, -2715), (2326, -2772), (2346, -2830), (2363, -2870), (2396, -2972), (2425, -3070), (2398, -3070), (2365, -2975), (2338, -2872), (2306, -2785)],
    [(2425, -2940), (2440, -2940), (2460, -3010), (2445, -3010)], [(2329, -2698), (2339, -2698), (2339, -2711), (2329, -2711)])])
SHADED = [(3253.6, 37.6), (3257.6, 38.4)]  # m, y north up: here the shadow of a house on gravel was taken for evergreens
EDGE, ASIDE = 0.5, 7               # m: a crown's top this far inside the carriageway, this near to a mapped tree, is no tree of its own
CRANES = [(-801, 146.8)]           # m, y north up: harbour cranes that the laser took for trees
LEAST, HOLE = 500, 200             # m2: smaller patches of crowns are left out (single trees are surveyed, and shadows of houses look alike), and smaller gaps in them
OPEN = {"pitch", "grass", "meadow", "fairway", "golf_course", "plaza", "cemetery"}
# Patches of the photo, m, x0, y0, x1, y1, north up: evergreen for certain, and bare wood for certain (looked at one by one)
GREEN = [(-1400, -2125, -1367, -2097), (-1367, -2185, -1350, -2160), (-1485, -2137, -1469, -2122), (-1451, -2110, -1441, -2099),
         (-1363, -2275, -1351, -2257), (-1310, -2159, -1303, -2149), (-1203, -2105, -1158, -2064),
         (-2115, 950, -2015, 1005), (-1880, 900, -1785, 940), (-1925, 820, -1820, 870)]
BROWN = [(-1340, -2195, -1305, -2170), (-1455, -2205, -1435, -2160), (-1350, -2212, -1325, -2200), (-1050, -2210, -970, -2165),
         (-1120, -2490, -1060, -2400), (-1478, -3000, -1400, -2975), (-1478, -3060, -1400, -3000), (-1385, -2340, -1340, -2300),
         (-1870, 1310, -1805, 1360), (-1635, 1310, -1525, 1460), (-2430, -3690, -2370, -3620), (-2470, -3540, -2260, -3455), (-2360, -3565, -2270, -3515),
         (-2300, -3780, -2220, -3685), (-2275, -3680, -2210, -3590), (2925, -650, 3000, -580)]  # with grass, moss or shade under the crowns, too
# Where closed crowns are a wood, with leaves and brush on the ground, m, x0, y0, x1, y1, north up. The photo gives the outlines, and I looked
# at each: along the moat, in cemeteries and in gardens crowns close just as well over lawns, gravel and paths, and the numbers don't tell.
GROVES = [(-2330, 580, -1350, 1490),   # Ramberget and Keillers park
          (-2710, -510, -2475, -160),  # the hill at Sannegårdshamnen
          (-4000, -1300, -3560, -900), # Färjenäsparken
          (2295, -1070, 2460, -870), (895, -1480, 1010, -1395), (-200, -1275, -65, -1160), (2080, 1095, 2250, 1220), (2445, 1075, 2530, 1230),
          (495, -1335, 585, -1190), (-2015, -1075, -1910, -965), (-1767, -1587, -1697, -1470),
          (870, 1820, 1000, 1950), (2097, -2215, 2160, -2105), (-3910, -2460, -3738, -2250)]  # beside main roads
# Hills that are bare rock on the map, or nothing, and a wood in the photo: wood where the crowns seen from space close, and that is taken out of
# rocks.json. Each was looked at: on others, such as the south side of Ramberget, there is as much scrub and still bare rock below. x, y, x, y, ... in m,
# close round the hill: the ground may be TENDED.
OVERGROWN = [(-78, -2855, -48, -2846, -29, -2907, 17, -2961, 72, -2953, 65, -2877, 85, -2847, 93, -2841, 145, -2864, 139, -2893, 217, -2969, 270, -3062, 302, -3061,
              314, -3085, 278, -3162, 236, -3186, 197, -3182, 158, -3153, 68, -3045, -23, -2968, -68, -2900),  # round the water tower in Guldheden, 5 ha
             (1369, -2272, 1388, -2264, 1422, -2294, 1430, -2326, 1409, -2333, 1383, -2319, 1372, -2293),
             (1524, -2213, 1535, -2219, 1535, -2259, 1530, -2265, 1506, -2265, 1500, -2247, 1504, -2242, 1496, -2230, 1499, -2224),
             (1449, -2493, 1471, -2480, 1517, -2484, 1545, -2513, 1537, -2580, 1524, -2586, 1495, -2571, 1477, -2586, 1455, -2569, 1466, -2535),
             (1183, -2019, 1197, -1998, 1220, -2033, 1223, -2047, 1205, -2090, 1150, -2061, 1148, -2045),
             (2577, -1498, 2611, -1531, 2633, -1625, 2687, -1728, 2673, -1784, 2653, -1768, 2601, -1625),
             (-623, -2284, -603, -2292, -581, -2308, -564, -2353, -607, -2334, -635, -2299),
             # Västra kyrkogården: the hill in the east, north and south of its bare rock (SEEN in build_rocks.py), round lawns and drives; the slope below it, to the wood the map has; between the slanted lawn and the drive west of it; south of the lawns in the west
             (-2788, -3062, -2755, -3032, -2722, -3032, -2700, -3022, -2676, -2990, -2652, -2978, -2648, -3062, -2668, -3066, -2672, -3082, -2664, -3104, -2670, -3122, -2688, -3112, -2712, -3098, -2750, -3092, -2782, -3100),
             (-2664, -3112, -2664, -3130, -2669, -3155, -2677, -3175, -2692, -3196, -2692, -3216, -2714, -3218, -2726, -3224, -2720, -3246, -2712, -3262, -2690, -3246, -2668, -3240, -2662, -3262, -2653, -3288, -2652, -3300, -2668, -3320, -2680, -3345, -2692, -3352, -2708, -3350, -2722, -3333, -2745, -3308, -2766, -3272, -2772, -3248, -2784, -3220, -2797, -3202, -2804, -3185, -2808, -3162, -2790, -3142, -2776, -3130, -2760, -3140, -2735, -3148, -2712, -3150, -2708, -3172, -2692, -3174, -2684, -3150, -2676, -3135),
             (-2645, -3198, -2618, -3200, -2618, -3322, -2640, -3322, -2644, -3300, -2648, -3275, -2657, -3245, -2658, -3222),
             (-2822, -3232, -2808, -3262, -2792, -3286, -2776, -3310, -2770, -3338, -2750, -3345, -2738, -3322, -2718, -3352, -2716, -3378, -2740, -3392, -2800, -3396, -2824, -3396, -2866, -3396, -2874, -3372, -2860, -3340, -2860, -3300, -2856, -3262),
             (-3148, -3272, -3118, -3276, -3085, -3264, -3050, -3270, -2996, -3270, -2984, -3284, -2978, -3304, -2998, -3318, -2998, -3345, -2952, -3352, -2936, -3368, -2953, -3364, -3045, -3365, -3100, -3312)]
# Closed woods between houses, beside main roads and in clearings of the map's woods, where the map has a lawn or nothing: a point in each, m, north up.
# Found by the crowns seen from space (CANOPY) and each looked at in the photo; graves, lawns with old trees, building sites and shadows look alike from space.
WOODED = [(-3943, -221), (-3697, -2207), (-3638, -2217), (-3606, -2274), (-3408, 2078), (-3235, -3008), (-3176, -3182), (-3139, 783), (-3119, 2305),
          (-3072, 672), (-3018, 513), (-2797, -3950), (-2697, 2363), (-2612, 1587), (-2571, 2180), (-2269, 1549), (-2266, -3813), (-2124, 1932), (-1875, 634),
          (-1753, -1477), (-1733, -1541), (-1716, -1653), (-1674, -2408), (-1606, -2137), (-1435, 1166), (-1236, -2262), (-891, -2798),
          (-867, -3937), (-667, -4034), (-506, -3644), (-385, -4024), (-375, -1975), (-295, -3758), (-172, -3663), (348, -3128), (366, -2975),
          (540, -3199), (639, -3266), (701, -1633), (790, 2002), (823, -1913), (870, -1962), (969, 1848), (1037, 1913), (1157, -2016),
          (1166, -1869), (1186, -1709), (1199, -1781), (1236, -2168), (1262, -2079), (1317, -1525), (1410, -3108), (1497, -2948), (1529, -1967), (1587, -2114),
          (1809, -1098), (1850, -355), (1894, -423), (2147, 2119), (2294, -993), (2308, 79), (2325, -930), (2502, 245), (2565, 290), (2608, 392), (2640, 514),
          (2654, 327), (2777, 583), (3119, -3441), (3124, 1633), (3132, 1530), (3174, -38), (3302, 2228), (3363, 2300), (3384, 2428), (3452, 2337)]
THINNER = [(655, -3023), (-1720, -1548), (-2421, 461), (-2836, -458), (432, -4103), (-3988, -1169), (3075, -3420)]  # the same, with lower crowns or more light between them. The photo of 2025 is blank
# at (432, -4103): there one of 2021 has wood (docs/reference/from-above/middle.md)
CANOPY = (4, 15, 0.75, 9)          # m, the lowest crown; m, the ground looked at; how much of it is under crowns; m, the narrowest wood
CANOPY_THIN = (3, 13, 0.5, 9)      # the same for THINNER
CLOSED = (2, 13, 0.3)              # m, the lowest crown (scrub counts); m, the ground looked at; how much of it is under crowns
DEEP, GROVE, HILL = 4, 3500, 1000  # squares from the middle to the edge, and m2 (the last in OVERGROWN): narrower and smaller ones are rows and clumps
SCRAP = 40                         # m2, the smallest rock, as in build_rocks.py
RAILS = 7                          # m from the middle of a track to a wood
FINE = 2                           # m, the squares for evergreens
BRIGHT = 0.31                      # outside woods a green square this light is grass
STANDS = 8                         # squares, the smallest patch
STAND = 5.0                        # m between evergreens
SURE = 1.0                         # log odds from which a square counts as evergreen
STANDING = 0.5                     # log odds from which it is an evergreen and not the shadow of a bare tree. By eye, in the photo: of 48 places taken out some 41 were shadows, of 48 left in some 35 are evergreens
TENDED = {"railway", "industrial", "construction", "residential", "commercial", "greenfield", "allotments", "cemetery", "grave_yard", "retail"}  # no wild wood there
BLANK = {"pitch", "plaza", "pedestrian", "playground"}
# Lawn in the shade of bare trees and houses, m, north up: as dark and green as evergreens. The slope between Liseberg's round hall and its gate
LAWN = shapely.Polygon([(1429, -1164), (1444, -1163), (1452, -1178), (1452, -1190), (1438, -1190), (1433, -1176)])

# The rose gardens of Trädgårdsföreningen: bushes in beds, rough like crowns. The same outlines as ROSES in src/yards/park.js, m, north up
ROSES = [
    shapely.Polygon([(545, -96), (549, -78), (583, -45), (608, -40), (620, -53), (614, -78), (572, -104), (556, -108)]),
    shapely.Polygon([(573, -158), (584, -146), (612, -143), (626, -160), (622, -186), (594, -204), (575, -184)]),
]


def photo(raw, tiles=[(i, j) for j in range(NORTH // 1000 - 1, NORTH // 1000 - 1 - KM, -1) for i in range(WEST // 1000, WEST // 1000 + KM)]):
    """Files with the city's aerial photo, one for each tile of 1 km: km east and north."""
    folder = raw / "orto-jpg"
    folder.mkdir(parents=True, exist_ok=True)

    def fetch(t):
        i, j = t
        path = folder / f"2025_{i}_{j}.jpg"
        if not path.exists():
            box = (ORIGIN[0] + i * 1000 / M_LON, ORIGIN[1] + j * 1000 / M_LAT, ORIGIN[0] + (i + 1) * 1000 / M_LON, ORIGIN[1] + (j + 1) * 1000 / M_LAT)
            data = urllib.request.urlopen(PHOTO + ",".join(f"{v:.8f}" for v in box), timeout=120).read()
            if data[:2] != b"\xff\xd8":
                sys.exit(f"no picture for tile {t}: {data[:200]}")
            path.write_bytes(data)
        return path
    with ThreadPoolExecutor(3) as pool:
        return list(pool.map(fetch, tiles))


def look(path):
    """What a square of 4 m looks like: roughness at three scales, brightness, greenness, shade, warmth."""
    a = np.asarray(Image.open(path).convert("RGB")).astype(np.float32) / 255
    light, green = a.mean(2), 2 * a[..., 1] - a[..., 0] - a[..., 2]
    mean = lambda v, n: ndimage.uniform_filter(v, n, mode="nearest")
    rough = lambda v, n: np.sqrt(np.maximum(mean(v * v, n) - mean(v, n) ** 2, 0))
    fine = (light - mean(light, 5)) ** 2
    found = [np.sqrt(np.maximum(mean(fine, 9), 0)), np.sqrt(np.maximum(mean(fine, 17), 0)), rough(light, 17), mean(light, 9), mean(green, 9), rough(green, 17),
             mean((light < 0.22).astype(np.float32), 17), mean(a[..., 0] - a[..., 2], 9)]
    step = 2 * CELL
    return np.stack([v[step // 2::step, step // 2::step] for v in found], -1)


def colour(path):
    """What a square of 2 m looks like, for telling evergreens from bare crowns: brightness, green over red and over blue, how much of it
    is green, roughness, shade."""
    a = np.asarray(Image.open(path).convert("RGB")).astype(np.float32) / 255
    mean, light = lambda v, n: ndimage.uniform_filter(v, n, mode="nearest"), a.mean(2)
    r, g, b = (mean(a[..., k], 7) for k in range(3))
    all_ = (r + g + b) / 3 + 0.02
    more = a[..., 1] > a[..., 0]
    found = [all_, (g - r) / all_, (g - b) / all_, mean((more & (light < 0.45)).astype(np.float32), 9), mean((more & (a[..., 1] > a[..., 2] * 1.15)).astype(np.float32), 9),
             np.sqrt(np.maximum(mean((light - mean(light, 5)) ** 2, 7), 0)), mean((light < 0.2).astype(np.float32), 7)]
    step = 2 * FINE
    return np.stack(found, -1)[1::step, 1::step]


def patch(F, q, west=WEST, north=NORTH):
    """The squares of 2 m of one of the places above in F, a grid of them that begins at west and north."""
    return F[(north - q[3]) // FINE:(north - q[1]) // FINE, (q[0] - west) // FINE:(q[2] - west) // FINE].reshape(-1, F.shape[-1])


def evergreen(yes, no):
    """Learns from patches (see patch()) what is evergreen: a function that is True where a square of 2 m is, if it is wood at all: on lawns it means nothing."""
    n = yes[0].shape[-1]
    known, (a, b) = np.concatenate(yes + no), np.triu_indices(n)
    mid, width = known.mean(0), known.std(0)

    def terms(f):
        z = np.clip((f - mid) / width, -4, 4)
        return np.c_[np.ones(len(z)), z, z[:, a] * z[:, b]]

    def fit(yes, no):
        A, m = terms(np.concatenate(yes + no)), sum(map(len, yes))
        y = np.arange(len(A)) < m
        w, B = np.where(y, 0.5 / m, 0.5 / (len(A) - m)) * len(A), np.zeros(1 + n + len(a))
        for _ in range(15):
            p = 1 / (1 + np.exp(-A @ B))
            B -= np.linalg.solve((A * (w * p * (1 - p) + 1e-6)[:, None]).T @ A + 3 * np.eye(len(B)), A.T @ (w * (p - y)) + 3 * B)
        return B
    without = lambda q, k: q[:k] + q[k + 1:]
    seen = [(terms(yes[k]) @ fit(without(yes, k), no) > SURE).mean() for k in range(len(yes))], [(terms(no[k]) @ fit(yes, without(no, k)) > SURE).mean() for k in range(len(no))]
    print(f"evergreen, on patches not learnt from: {np.mean(seen[0]):.0%} of the green ones, {np.mean(seen[1]):.0%} of the bare ones", [f"{v:.0%}" for v in seen[0] + seen[1]])
    B = fit(yes, no)
    return lambda F: np.concatenate([terms(f) @ B > SURE for f in np.array_split(F.reshape(-1, n), 64)]).reshape(F.shape[:2])


def pixels(raw, tall, q, west=WEST, north=NORTH):
    """What the photo and the canopy's height tell of the ground round each place of q, m. The shadow of a bare tree falls north, in streaks, on
    ground that grows nothing; an evergreen has a dark side and a sunlit one, and stands up."""
    n, found = 11, np.zeros((len(q), 21), np.float32)  # pixels of half a metre to each side
    dy, dx = np.mgrid[-n:n + 1, -n:n + 1]
    far = np.hypot(dy, dx)
    near, wide, south, above = far <= 5, (far <= 9)[:-1, :-1], (far <= 9) & (dy > 4), (far <= 11) & (dy < -4)
    tile = np.floor(q / 1000).astype(int)
    for i, j in np.unique(tile, axis=0):
        a = np.pad(np.asarray(Image.open(raw / "orto-jpg" / f"2025_{i}_{j}.jpg").convert("RGB")), ((n, n), (n, n), (0, 0)), mode="edge")
        for k in np.flatnonzero((tile == (i, j)).all(1)):
            row, col = min(int(((j + 1) * 1000 - q[k, 1]) * 2), 1999), min(int((q[k, 0] - i * 1000) * 2), 1999)
            w = a[row:row + 2 * n + 1, col:col + 2 * n + 1].astype(np.float32) / 255
            light = w.mean(2) + 0.02
            red, blue = (w[..., 1] - w[..., 0]) / light, (w[..., 1] - w[..., 2]) / light  # green over each
            across, down = np.abs(np.diff(light, axis=1))[:-1][wide].mean() + 1e-3, np.abs(np.diff(light, axis=0))[:, :-1][wide].mean() + 1e-3
            found[k, 3:] = [*(p for v in (light, red, blue) for p in np.percentile(v[near], (10, 50, 90))), np.log(across), np.log(down), np.log(across / down),
                            light[south].mean() - light[near].mean(), light[above].mean() - light[near].mean(), red[south].mean(), blue[south].mean(), red[above].mean(), blue[above].mean()]
    row, col = ((north - q[:, 1]).astype(int).clip(0, len(tall) - 1), (q[:, 0] - west).astype(int).clip(0, len(tall) - 1))
    top, mean = ndimage.maximum_filter(tall, 5), ndimage.uniform_filter(tall.astype(np.float32), 9)
    found[:, :3] = np.minimum(np.c_[top[row, col], mean[row, col], top[(row + 7).clip(0, len(tall) - 1), col]], 25)
    return found


def standing(raw, tall, city, needle, green, forest):
    """Learns from the city's survey to tell an evergreen from the shadow of a bare tree on a lawn, both dark green: a function that is True
    for the places, m, outside woods where an evergreen stands. green: True for the places that evergreen() takes for one."""
    rand, leafy, conifers = np.random.default_rng(1621), city[~needle], cKDTree(city[needle])
    open_ = lambda q: q[~shapely.contains_xy(forest, q) & green(q)]
    patches = np.concatenate([np.c_[rand.uniform(q[0], q[2], 400), rand.uniform(q[1], q[3], 400)] for q in GREEN])
    yes = [open_(city[needle]), rand.permutation(patches[green(patches)])[:900]]
    no = open_(np.concatenate([leafy + (dx, dy) for dx in (-2, 0, 2) for dy in (5, 8, 11)]))  # m north of a trunk
    no = rand.permutation(no[(conifers.query(no)[0] > 9) & (cKDTree(leafy).query(no)[0] > 4)])[:6000]
    known, m = pixels(raw, tall, np.concatenate([*yes, no])), sum(map(len, yes))
    mid, width = known.mean(0), known.std(0)
    A, y = terms(known, mid, width), np.arange(len(known)) < m
    w, B = np.where(y, 0.5 / m, 0.5 / (len(A) - m)) * len(A), np.zeros(A.shape[1])
    for _ in range(15):
        p = 1 / (1 + np.exp(-A @ B))
        B -= np.linalg.solve((A * (w * p * (1 - p) + 1e-6)[:, None]).T @ A + 100 * np.eye(len(B)), A.T @ (w * (p - y)) + 100 * B)
    print(f"on lawns: {(A[y] @ B > STANDING).mean():.0%} of {m} evergreens and {(A[~y] @ B <= STANDING).mean():.0%} of {len(A) - m} shadows are told right")
    np.savez(raw / "standing.npz", B=B, mid=mid, width=width)  # for beyond_edge_green.py
    return stands_by(raw, tall)


def terms(f, mid, width):
    z, (a, b) = np.clip((f - mid) / width, -4, 4), np.triu_indices(f.shape[1])
    return np.c_[np.ones(len(z)), z, z[:, a] * z[:, b]]


def stands_by(raw, tall, west=WEST, north=NORTH):
    """What standing() has learnt, for places in the square that tall covers."""
    learnt = np.load(raw / "standing.npz")
    B, mid, width = (learnt[k] for k in ("B", "mid", "width"))
    return lambda q: terms(pixels(raw, tall, q, west, north), mid, width) @ B > STANDING if len(q) else np.zeros(0, bool)


def surveyed(raw):
    folder = raw / "city"
    folder.mkdir(parents=True, exist_ok=True)
    names = [f"markanvandning_p.{e}" for e in ("shx", "dbf", "shp")]
    if not all((folder / n).exists() for n in names):
        with zipfile.ZipFile(Remote(f"{SITE}/downloads/baskarta/baskarta_shp_v2.zip")) as z:
            for n in names:
                (folder / n).write_bytes(z.read(n))
    r = shapefile.Reader(str(folder / "markanvandning_p.shp"), encoding="utf-8")
    at = np.array([s.points[0][:2] for s in r.iterShapes()])
    lon, lat = TO_MAP.transform(at[:, 0], at[:, 1])
    return np.c_[(lon - ORIGIN[0]) * M_LON, (lat - ORIGIN[1]) * M_LAT], np.array([q["typ"] == "Barrträd" for q in r.iterRecords()])


def learn(F, crown, bare):
    """The chance that a square is a crown: a logistic regression on the looks, their squares and products."""
    high, across, n = F.shape
    F = F.reshape(-1, n)
    mid, width, (a, b) = F.mean(0), F.std(0), np.triu_indices(n)

    def terms(f):
        z = np.clip((f - mid) / width, -4, 4)
        return np.c_[np.ones(len(z)), z, z[:, a] * z[:, b]]

    def fit(part):
        yes, no = np.flatnonzero(crown & part), np.flatnonzero(bare & part)
        A, y = terms(F[np.r_[no, yes]]), np.r_[np.zeros(len(no)), np.ones(len(yes))]
        w, B = np.r_[np.full(len(no), 0.5 / len(no)), np.full(len(yes), 0.5 / len(yes))] * len(y), np.zeros(1 + n + len(a))
        for _ in range(12):
            p = 1 / (1 + np.exp(-A @ B))
            B -= np.linalg.solve((A * (w * p * (1 - p) + 1e-6)[:, None]).T @ A + np.eye(len(B)), A.T @ (w * (p - y)) + B)
        return B

    chance = lambda f, B: 1 / (1 + np.exp(-terms(f) @ B))
    r, c = np.divmod(np.arange(len(F)), across)
    half = (r // 100 + c // 100) % 2 == 0  # a chessboard of 100 squares a field
    for part in (half, ~half):
        B = fit(part)
        print(f"on ground not learnt from: {(chance(F[bare & ~part], B) < 0.5).mean():.0%} of the open squares and {(chance(F[crown & ~part], B) >= 0.5).mean():.0%} of those with a tree are told right")
    B = fit(np.ones(len(F), bool))
    return np.concatenate([chance(f, B) for f in np.array_split(F, 40)]).reshape(high, across)


def tidy(mask):
    """Without the patches and the gaps that are too small to matter."""
    for value, least in ((True, LEAST), (False, HOLE)):
        parts, _ = ndimage.label(mask == value)
        small = np.bincount(parts.ravel()) * CELL ** 2 < least
        small[0] = False
        mask = mask ^ small[parts]
    return mask


def wooded(tall, shut):
    """The closed crowns round each point of WOODED and THINNER that no wood has yet, as squares of CELL"""
    mine = np.zeros(tall.shape, np.float32)
    for points, (low, wide, share, narrow) in ((WOODED, CANOPY), (THINNER, CANOPY_THIN)):
        crowns = (ndimage.uniform_filter((tall >= low).astype(np.float32), wide) > share) & ~shut
        parts, _ = ndimage.label(ndimage.binary_opening(crowns, np.ones((narrow, narrow))))
        ids = np.array([parts[NORTH - y, x - WEST] for x, y in points])
        if not ids.all():
            print("no closed crowns at", [q for q, k in zip(points, ids) if not k])
        mine[np.isin(parts, ids[ids > 0])] = 1
    return mine.reshape(SIDE, CELL, SIDE, CELL).mean((1, 3)) >= 0.5


def outlines(mask):
    """A mask of squares as polygons in metres."""
    rows = []
    for r in range(SIDE):
        d = np.diff(np.r_[0, mask[r].astype(np.int8), 0])
        y = NORTH - r * CELL
        rows += [shapely.box(WEST + a * CELL, y - CELL, WEST + b * CELL, y) for a, b in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1))]
    return polys(shapely.union_all(rows))


def snapped(found):
    """Places in m as they are stored: dm on the grid, each once, near ones after each other."""
    q = np.unique(np.round(found * 10 / GRID).astype(int) * GRID, axis=0)
    return q[np.lexsort((q[:, 0], q[:, 0] // 640, q[:, 1] // 640))]


def city_only(trees, land):
    """The layers trees and landuse without what beyond_edge_green.py adds beyond the edge of the map."""
    margin = CLIP.buffer(0.3)  # places are stored to 4 dm
    for name, v in trees["trees"].items():
        q = np.reshape(v, (-1, 2))
        trees["trees"][name] = [int(k) for k in q[shapely.contains_xy(margin, q / 10)].ravel()]
    def inside(item):
        g = shapely.make_valid(shapely.Polygon(np.reshape(item["r"][0], (-1, 2)) / 10, [np.reshape(h, (-1, 2)) / 10 for h in item["r"][1:]]))
        return CLIP.buffer(0.2).contains(g.representative_point()) or g.intersects(CLIP.buffer(-1))  # the latter: drawn whole by hand, across the line
    trees["woods"] = [w for w in trees["woods"] if inside(w)]
    return trees, [l for l in land if inside(l)]


def main(raw="data-raw", out="public/data"):
    raw, out, t0 = pathlib.Path(raw), pathlib.Path(out), time.time()
    layer = lambda name: json.loads((out / f"{name}.json").read_text())
    data, land = city_only(layer("trees"), layer("landuse")["landuse"])
    for name in ("city", "cityneedle", "scotspine", "seen"):
        data["trees"].pop(name, None)
    young = data["trees"].pop("young", None)
    with ProcessPoolExecutor(3) as pool:
        whole = lambda f: (lambda tiles: np.concatenate([np.concatenate(tiles[k * KM:(k + 1) * KM], 1) for k in range(KM)]))(list(pool.map(f, photo(raw))))
        F, C = whole(look), whole(colour)
    city, needle = surveyed(raw)
    x0, y0, x1, y1 = (v / 10 if abs(v) > 9999 else v for v in layer("meta")["extent_m"])
    here = (city[:, 0] > x0) & (city[:, 0] < x1) & (city[:, 1] > y0) & (city[:, 1] < y1)
    city, needle = city[here], needle[here]
    # On the hills and the shore that build_trees.py fills up, a surveyed tree takes the place of an added one
    filled, real = shapely.union_all([MIXED[0], *(g for g, _ in HILLS + SAPLINGS)]), cKDTree(city)
    for name in sorted(set(MIXED[1])):
        q = np.array(data["trees"][name]).reshape(-1, 2)
        data["trees"][name] = [int(v) for v in q[~(shapely.contains_xy(filled, q / 10) & (real.query(q / 10)[0] <= SAME))].ravel()]

    def paint(areas, holes=True, cell=CELL):
        im = Image.new("1", (KM * 1000 // cell,) * 2)
        d = ImageDraw.Draw(im)
        for r in areas:
            for k, ring in enumerate(r if holes else r[:1]):
                d.polygon([((ring[i] / 10 - WEST) / cell, (NORTH - ring[i + 1] / 10) / cell) for i in range(0, len(ring), 2)], fill=k == 0)
        return np.array(im)

    # Evergreens: in woods every green patch, elsewhere not the light ones: there grass shines through bare crowns.
    green, bright = evergreen([patch(C, q) for q in GREEN], [patch(C, q) for q in BROWN])(C), C[..., 0] - 0.02 >= BRIGHT
    built = ndimage.binary_dilation(paint((b["r"] for b in layer("buildings")["buildings"]), False, FINE), iterations=3) | paint((w["r"] for w in layer("water")["water"] if "r" in w), True, FINE)
    green &= (paint((w["r"] for w in data["woods"]), True, FINE) | ~bright) & ~built
    green = ndimage.binary_opening(green, np.ones((2, 2)))
    parts, _ = ndimage.label(green)
    green &= (np.bincount(parts.ravel()) >= STANDS)[parts]
    square = lambda p: (((NORTH - p[:, 1]) // FINE).astype(int).clip(0, green.shape[0] - 1), ((p[:, 0] - WEST) // FINE).astype(int).clip(0, green.shape[0] - 1))
    under = ndimage.uniform_filter(green.astype(np.float32), 3) > 0.8
    conifers, dropped = cKDTree(city[needle]), 0
    tall = canopy.heights(raw, WEST, NORTH, KM * 1000, ORIGIN, M_LON, M_LAT, Remote)
    forest = shapely.union_all([shapely.make_valid(shapely.Polygon(np.reshape(w["r"][0], (-1, 2)) / 10)) for w in data["woods"] if len(w["r"][0]) > 6])
    ringed = [[np.reshape(v, (-1, 2)) / 10 for v in w["r"]] for w in data["woods"] if len(w["r"][0]) > 6]
    inner = shapely.union_all([shapely.make_valid(shapely.Polygon(v[0], [h for h in v[1:] if len(h) > 3])) for v in ringed])  # without the clearings
    stands, turned = standing(raw, tall, city, needle, lambda q: green[square(q)], inner), []
    for name in ("any", "broad", "belt"):  # a trunk under a green crown, or beside a surveyed conifer, is that conifer
        q = np.array(data["trees"][name]).reshape(-1, 2)
        shaded = under[square(q / 10)] if name == "any" else np.zeros(len(q), bool)
        lawn = shaded & ~shapely.contains_xy(inner, q / 10)
        shaded[lawn] = stands(q[lawn] / 10)
        beside = conifers.query(q / 10)[0] <= SAME
        wrong = beside | shaded
        turned += list(q[shaded & ~beside] / 10)  # it stays where it is mapped
        data["trees"][name], dropped = [int(v) for v in q[~wrong].ravel()], dropped + int(wrong.sum())
    belts = shapely.union_all(BELTS + [STRIP])
    for name in ("any", "broad"):  # the mapped ones in a belt: neither birch nor conifer, by the photo
        q = np.array(data["trees"][name]).reshape(-1, 2)
        inside = shapely.contains_xy(belts, q / 10)
        data["trees"][name] = [int(v) for v in q[~inside].ravel()]
        data["trees"]["leafy"] += [int(v) for v in q[inside].ravel()]
    known = np.concatenate([np.array(v).reshape(-1, 2) / 10 for v in data["trees"].values()] + [np.reshape(turned, (-1, 2))])

    x, y = np.meshgrid(WEST + (np.arange(SIDE) + 0.5) * CELL, NORTH - (np.arange(SIDE) + 0.5) * CELL)
    away = cKDTree(np.concatenate([known, city])).query(np.c_[x.ravel(), y.ravel()])[0]

    houses, water = paint((b["r"] for b in layer("buildings")["buildings"]), False), paint(w["r"] for w in layer("water")["water"] if "r" in w)
    bare = paint((l["r"] for l in land if l["c"] in OPEN), False) & ~houses
    chance = learn(F, away < 2, bare.ravel() & (away > FAR))

    crowns = (ndimage.gaussian_filter(chance, 0.6) > 0.5) & ~houses & ~water & ~paint(l["r"] for l in land if l["c"] in BLANK)
    hills = paint([[v * 10 for v in q]] for q in OVERGROWN)
    crowns &= ~((paint(l["r"] for l in layer("rocks")["rocks"]) | ndimage.binary_dilation(hills, iterations=4)) & ~paint(w["r"] for w in data["woods"]))  # bare rock is as rough as bare crowns; round the hills in any case, so that a second run finds the same
    crowns = tidy(ndimage.binary_opening(crowns, np.ones((2, 2))))
    data.pop("cover", None)

    # The woods that no map has. Gardens and streets at their feet stay out.
    disk = lambda n: np.hypot(*np.mgrid[-n:n + 1, -n:n + 1]) <= n + 0.3
    woods, looked = paint(w["r"] for w in data["woods"]), np.zeros((SIDE, SIDE), bool)
    for q in GROVES:
        looked[(NORTH - q[3]) // CELL:(NORTH - q[1]) // CELL + 1, max(0, (q[0] - WEST) // CELL):(q[2] - WEST) // CELL + 1] = True
    closed = ndimage.uniform_filter((tall >= CLOSED[0]).astype(np.float32), CLOSED[1])[CELL // 2::CELL, CELL // 2::CELL] > CLOSED[2]
    crowns[hills], looked[hills] = (closed & ~houses & ~water)[hills], True
    ours = crowns & ~woods & ~(paint(l["r"] for l in land if l["c"] in TENDED) & ~hills)
    rails = [shapely.LineString(np.reshape(g["p"], (-1, 2)) / 10) for g in layer("roads")["segments"] if g["t"] == "rail" and not g.get("tu") and g.get("lv", 0) >= 0 and len(g["p"]) > 3]
    dm = lambda area: [[(np.reshape(ring.coords, (-1, 2)) * 10).ravel() for ring in (p.exterior, *p.interiors)] for p in polys(area)]
    tracks = shapely.union_all(shapely.buffer(rails, RAILS))
    ours &= ~paint(dm(tracks))  # boulders and logs lie about in a wood
    groves = ndimage.binary_opening(ndimage.binary_opening(ours | woods, disk(DEEP)) & ours & looked, disk(2)) | ndimage.binary_opening(ours & hills, disk(1))
    parts, _ = ndimage.label(groves)
    size = np.bincount(parts.ravel()) * CELL ** 2
    groves &= np.where(np.isin(parts, parts[hills]), size[parts] >= HILL, size[parts] >= GROVE)
    metres, edge = lambda mask: np.kron(mask, np.ones((CELL,) * 2, bool)), y > y0
    wide = lambda g: (g["w"] / 10 if g.get("w") else WIDTH[g["c"]]) / 2
    roads = [(shapely.LineString(np.reshape(g["p"], (-1, 2)) / 10), wide(g)) for g in layer("roads")["segments"] if g["c"] in WIDTH and not g.get("tu") and not g.get("br") and len(g["p"]) > 3]
    streets = shapely.union_all([line.buffer(w + 1) for line, w in roads])
    groves |= wooded(tall, metres(woods | groves | water) | paint((b["r"] for b in layer("buildings")["buildings"]), True, 1) | paint(dm(tracks.union(streets)), True, 1) | metres(paint(l["r"] for l in land if l["c"] in BLANK) | ~edge))
    shapes = outlines(groves)
    walls = shapely.STRtree(solid := [shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10)) for b in layer("buildings")["buildings"] if len(b["r"][0]) > 6 and len(b["r"]) == 1])
    shapes = [q for p in (g.simplify(5) for g in shapes) for q in polys(p.difference(shapely.union_all([solid[k] for k in walls.query(p, "intersects")]))) if q.area > LEAST / 2]
    data["groves"] = [{"r": rg} for p in shapes if (rg := rings(p))]
    leaves, rocks = shapely.union_all(shapes).intersection(shapely.union_all([shapely.Polygon(np.reshape(q, (-1, 2))) for q in OVERGROWN]).buffer(10)).union(shapely.union_all(FLANKS + HOLLOWS).buffer(0.5)), []
    for rock in layer("rocks")["rocks"]:
        g = shapely.make_valid(shapely.Polygon(np.reshape(rock["r"][0], (-1, 2)) / 10, [np.reshape(h, (-1, 2)) / 10 for h in rock["r"][1:]]))
        if g.intersection(leaves).area > SCRAP:
            rocks += [{"r": rings(p)} for p in polys(g.difference(leaves)) if p.area > SCRAP]
        else:
            rocks.append(rock)
    write(out / "rocks.json", {"rocks": rocks})
    print(f"{len(data['groves'])} woods that no map has, {sum(p.area for p in shapes) / 1e4:.0f} ha")

    gap = cKDTree(known).query(city)[0]
    new = gap > SAME
    by_hand = shapely.union_all([shapely.make_valid(g) for g in THICKETS])
    new &= ~shapely.contains_xy(by_hand, city)
    new &= needle | ~shapely.contains_xy(belts, city) | (gap > BELT_ROOM)  # no small ones squeezed in between the large
    new &= ~paint((l["r"] for l in land if l["c"] == "construction"), False)[((NORTH - city[:, 1]) // CELL).astype(int), ((city[:, 0] - WEST) // CELL).astype(int)]  # felled for the building site
    new &= cKDTree(FELLED).query(city)[0] > 1
    new &= ~shapely.contains_xy(TRAINED, city)  # the walk of trained trees there is built by hand
    # Where a house stands now, or right at its wall: the tree went when the house was built
    walls = shapely.STRtree([shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10)) for b in layer("buildings")["buildings"] if b["h"] >= 30 and len(b["r"][0]) > 6])
    new[np.unique(walls.query(shapely.points(city), "dwithin", WALL)[0])] = False
    rand, side = np.random.default_rng(1621), int(KM * 1000 / STAND)
    x, y = np.meshgrid(np.arange(side), np.arange(side))
    spot = np.c_[WEST + (x.ravel() + rand.uniform(0.15, 0.85, side * side)) * STAND, NORTH - (y.ravel() + rand.uniform(0.15, 0.85, side * side)) * STAND]
    spot = spot[green[square(spot)] & (spot[:, 0] > x0) & (spot[:, 0] < x1) & (spot[:, 1] > y0) & (spot[:, 1] < y1) & ~shapely.contains_xy(by_hand.union(LAWN), spot)]
    spot = spot[cKDTree(np.concatenate([known, city[new]])).query(spot)[0] > 3.4]
    # Outside woods only where the photo also has the look of crowns: shadows of houses are as dark as spruces
    spot = spot[np.kron(crowns, np.ones((CELL // FINE,) * 2, bool))[square(spot)] | shapely.contains_xy(forest, spot)]
    lawn = np.flatnonzero(~shapely.contains_xy(shapely.union_all([inner, *shapes]), spot))
    shadow = lawn[~stands(spot[lawn])]
    spot = np.delete(spot, shadow, 0)
    spot = spot[cKDTree(SHADED).query(spot)[0] > 1]
    print(f"{dropped} mapped trees were evergreens; {len(spot)} added; {len(shadow)} of {len(lawn)} outside woods were shadows")
    for sort, g in ROWS:  # a surveyed one that stands in such a row is one of it, or the same one where the two maps differ a little more than elsewhere
        mine = new & ~needle & shapely.contains_xy(g, city)
        own = mine & (gap > IN_ROW)
        data["trees"].setdefault(sort, []).extend(int(v) for v in snapped(city[own]).ravel())
        new &= ~mine
    for name, found in (("city", city[new & ~needle]), ("cityneedle", city[new & needle]), ("scotspine", np.concatenate([spot, np.reshape(turned, (-1, 2))]))):
        data["trees"][name] = [int(v) for v in snapped(found).ravel()]
    # What stands outside woods and is on no map: the tops of the crowns that a program saw from space
    forest = metres(woods | groves)
    known = np.concatenate([np.array(v).reshape(-1, 2) / 10 for v in data["trees"].values()])
    shut = forest | paint((b["r"] for b in layer("buildings")["buildings"]), False, 1) | metres(water | paint(l["r"] for l in land if l["c"] in BLANK | {"construction"}))
    seen = canopy.tops(tall, known, shut, WEST, NORTH)
    seen = seen[(seen[:, 0] > x0) & (seen[:, 0] < x1) & (seen[:, 1] > y0) & (seen[:, 1] < y1) & ~shapely.contains_xy(shapely.union_all([*ROSES, by_hand, *(g.buffer(BESIDE) for _, g in ROWS)]), seen)]
    # A top over the carriageway next to a mapped tree is the edge of that one's crown: so in a sample of 24 compared with the photo
    streets = [line.buffer(w - EDGE) for line, w in roads]
    seen = seen[(cKDTree(known).query(seen)[0] >= ASIDE) | ~np.isin(np.arange(len(seen)), shapely.STRtree(streets).query(shapely.points(seen), "within")[0])]
    seen = seen[cKDTree(CRANES).query(seen)[0] > 12]
    seen = seen[(cKDTree(FELLED).query(seen)[0] > 5) & ~shapely.contains_xy(CLEARED, seen)]
    seen = snapped(seen)
    data["trees"]["seen"] = [int(v) for v in seen.ravel()]
    print(f"{len(seen)} trees on no map")
    if young:
        data["trees"]["young"] = young  # last in the list
    write(out / "trees.json", data)
    write(out / "canopy.json", {"rows": canopy.framed(canopy.squares(tall, np.concatenate([known, seen / 10]), forest, WEST, NORTH), WEST)})
    print(f"{new.sum()} surveyed trees added, {(new & needle).sum()} of them conifers, {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main(*sys.argv[1:])
