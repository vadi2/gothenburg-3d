"""How much of the ground is bare rock, everywhere in the city, read off the city's aerial photo (T01).

Maps have the outlines of a few hills only, and paint them as closed fields; the photo shows ribs and slabs of blue-grey rock between brown heather, on hundreds of hills that no map calls rock.

Usage: python3 -I pipeline/bare_rock.py data-raw public/data     (needs numpy, scipy, pillow, pyarrow, shapely, rasterio, tifffile, pyproj; fetches what data-raw/ lacks, 200 MB; 5 minutes)
Run it after build_rocks.py, crowns.py and building_sites.py: where rocks.json has a rock, the photo only says how much of it is bare.

Sources: Ortofoto 2025 and, where that is blank (Mölndal), 2021, and Höjdmodell 2022, all by Göteborgs Stad, CC0; the soil map by SGU, CC0; streets, houses, water and use of the land: data-raw/outer (Overture Maps).

Writes bare-rock.bin, gzipped: four int32: x0, z0 (m, the corner in the north-west), columns, rows; then a byte for each cell of CELL m, row by row from the north: how much of it is bare, 0 to 15;
4 also stands for heath between and round the rocks.
terrain.js paints that into its map of the woods and rocks.

How: rock is grey in this photo (red and blue are equal), and heather, grass, leaves and bare crowns are brown. Asphalt, gravel, roofs and some crowns are grey as well. So only ground counts that the soil map
calls bedrock, away from streets, houses and pitches; and there a small model tells rock from the rest by its texture, how rough and steep the ground is and what is near. It is fitted, each time, to ROCK and OTHER.
"""
import gzip, json, pathlib, sys, urllib.request

import numpy as np
import pyarrow.parquet as pq
import shapely
from affine import Affine
from PIL import Image
from rasterio.features import rasterize
from scipy import ndimage as ndi

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import crowns
from build_city import proj_geom
from far_heights import Scan
from measure_heights import M_LAT, M_LON, ORIGIN

X0, Z0, COLS, ROWS, CELL = -6592, -5152, 2160, 1984, 6   # the land of outskirts.bin
KM = [(i, j) for j in range(5, -8, -1) for i in range(-7, 7)]  # tiles of the photo, km east and north
PX = 2                     # pixels per m in the photo
SOIL = "https://api.sgu.se/oppnadata/jordarter25k-100k/ogc/features/v1/collections/grundlager/items?f=json&limit=2000&bbox=11.845,57.64,12.085,57.765"
BEDROCK, INEXACT = 890, 20 # class of the soil map; m that it may be wrong by: 99% of the mapped rocks lie within 10 m of it
GREY, SOFT = 0.115, 0.018  # red less blue, as a share of the brightness: below it is rock
DARK = 90                  # of 255: darker than this is a shadow
YELLOW = (-2, 0, 2)        # red, green, blue to add to the photo of 2021 in the tones of 2025: they are fitted to all ground, and leave rock that much too yellow
GREEN = 0.13               # twice green less red and blue, as a share: more is a lawn, or a pitch of plastic
WIDTH = {"motorway": 14, "trunk": 13, "primary": 12, "secondary": 11, "tertiary": 9, "residential": 8, "unclassified": 7, "living_street": 6, "service": 6, "footway": 4, "path": 4, "track": 5,
         "cycleway": 5, "steps": 4, "pedestrian": 7, "standard_gauge": 8, "tram": 6}  # m, with a verge; others: 4
LAID = {"pitch", "playground", "pedestrian", "plaza", "railway", "track", "marina", "landfill", "garages", "stadium", "schoolyard"}  # never rock
SURE = (0.35, 0.65)        # of the model: from where grey ground counts as rock, and from where in full
LEAST = 100                # m2: smaller patches are left out
HEATH = 0.27, 3            # what the ground between and round rocks gets at least, where it is no lawn: too little for rock, enough for thin, dry ground; how far, in cells
FACE = 0.6                 # rise over run: steeper ground that the maps call rock is a rock face
STIFF = 0.02               # how much the model is held back from fitting every single example
# Places that I looked at in the photo, x, z, m: bare rock, and grey ground that is something else (asphalt, gravel, roofs, heaps of stone, bare crowns, ploughed fields)
ROCK = [
    (-6582, 3494), (-6566, 3218), (-6550, -1274), (-6530, 5958), (-6414, 334), (-6406, 334), (-6382, 3330), (-6378, 4538), (-6378, 5970), (-6326, 4562), (-6302, 5190),
    (-6298, 4582), (-6238, 4238), (-6206, 4818), (-6202, 4266), (-6186, -594), (-6154, 4750), (-6070, -782), (-6062, -718), (-5914, -1674), (-5894, -1598), (-5826,
    -1962), (-5550, -2546), (-5422, -586), (-5374, 2878), (-5350, 2862), (-5338, 2842), (-5306, -498), (-5294, 2574), (-5286, 2594), (-5254, -2294), (-5202, -2298),
    (-5202, -526), (-5202, -510), (-5198, -2182), (-5042, 3822), (-5010, -530), (-4954, 2450), (-4950, 2454), (-4626, -2574), (-4602, -2570), (-4426, 3986), (-4378,
    3114), (-4094, 2178), (-3982, 2122), (-3886, 2882), (-3706, -5002), (-3690, -5062), (-3690, -1110), (-3594, 2674), (-3582, -1710), (-3502, -4998), (-3434, 4162),
    (-3414, -346), (-3410, 4150), (-3402, 3706), (-3402, 3710), (-3350, -1958), (-3314, 3958), (-3302, 3930), (-3238, -1846), (-3226, -1846), (-3202, 478), (-3202, 518),
    (-2938, -206), (-2850, 4026), (-2846, 4030), (-2770, -2930), (-2742, -1734), (-2698, -3054), (-2650, -1958), (-2622, -2050), (-2622, -910), (-2622, 5946), (-2590,
    -1974), (-2570, 498), (-2566, 426), (-2498, -698), (-2358, 5734), (-2306, 5558), (-2282, 5718), (-2142, -798), (-2130, -866), (-2078, -2714), (-1950, -750), (-1802,
    -4438), (-1798, 942), (-1762, -590), (-1662, 2254), (-1286, 4842), (-1198, 4134), (-938, 5650), (-798, 3234), (-714, 3450), (-714, 3458), (-694, 3762), (-226, 1818),
    (-198, -2942), (-142, -3838), (-138, -3838), (-114, -2686), (-110, -2686), (-86, -2718), (-82, -2734), (22, -2814), (186, -3142), (550, -2998), (694, -3022), (698,
    -3022), (914, -4358), (1950, -346), (2050, -1010), (2182, 2210), (2190, 2214), (2394, -3450), (2398, -3446), (2490, -3182), (2582, -3934), (2646, 2122), (2682, 2334),
    (2690, 2398), (2722, -3154), (2726, 2414), (2834, -4910), (2902, -4638), (2918, -4634), (3074, -3162), (3190, -4686), (3190, -4678), (3426, -4146), (3434, -4138),
    (3470, -4906), (5030, -3346), (5478, 1242), (5690, -4110), (5726, -4026), (5886, -4702), (5998, -4014),
    (-5058, 3837), (-4413, 4629), (-3301, 3945), (-3309, 3954), (-322, -3843), (-329, -3832), (-4653, -2575), (-4654, -2618), (3185, 2933), (-4711, 4835), (-1747, -601), (-223, -2365), (-6331, 6533), (-5299, 2987), (-1789, 977), (-3931, 2915), (-5167, -535),
    (3625, 3961), (3661, 4019), (3709, 4031), (3106, 3854), (1064, 3956), (1028, 3936), (2188, 2222), (4969, 4507)]
OTHER = [
    (-6570, -282), (-6566, -182), (-6562, -282), (-6558, -610), (-6558, 3142), (-6554, -362), (-6546, -586), (-6538, -2098), (-6538, -734), (-6534, -1074), (-6526, -702),
    (-6510, -1062), (-6506, -950), (-6490, -442), (-6490, -314), (-6482, -906), (-6470, -530), (-6466, -3842), (-6462, -894), (-6442, -998), (-6442, -614), (-6438, -658),
    (-6426, -798), (-6418, -658), (-6390, -834), (-6370, -830), (-6366, -894), (-6350, -938), (-6346, -762), (-6238, -5054), (-6218, 3130), (-6214, -1354), (-6198,
    -1570), (-6190, -3246), (-6178, 4186), (-6174, -3238), (-6146, -3222), (-6142, -1050), (-6110, -3198), (-6090, -4958), (-6066, -3182), (-6038, -3130), (-6006, -1370),
    (-6002, -1490), (-6002, -478), (-5958, -2766), (-5930, -4338), (-5930, -2754), (-5898, -1502), (-5878, -1462), (-5870, -2346), (-5854, -2326), (-5822, -2402), (-5822,
    110), (-5782, 3138), (-5750, 122), (-5714, -2506), (-5714, -2490), (-5694, -2574), (-5378, -126), (-5342, -118), (-5322, 2642), (-5322, 2646), (-5282, 834), (-5182,
    -138), (-5066, 5930), (-5006, -342), (-4990, -370), (-4986, -350), (-4946, 2994), (-4918, -406), (-4746, -1922), (-4726, 234), (-4534, -1422), (-4494, -2530), (-4442,
    -3262), (-4150, 434), (-4130, 1270), (-4114, 3714), (-4114, 3718), (-4106, -2594), (-4102, -2574), (-4094, -1514), (-3854, -4450), (-3830, -1794), (-3794, 3254),
    (-3794, 3442), (-3790, 3390), (-3562, 266), (-3558, 314), (-3534, -4994), (-3322, 4814), (-3114, 2462), (-3102, 2474), (-2958, -450), (-2934, -250), (-2830, -2886),
    (-2742, 4850), (-2722, -4754), (-2714, 5298), (-2706, -4778), (-2702, 3926), (-2690, -1730), (-2674, -478), (-2670, -410), (-2602, -1922), (-2562, -922), (-2410,
    1934), (-2410, 1966), (-2378, -522), (-2298, 346), (-2274, -754), (-2270, 294), (-2142, -146), (-1962, -710), (-1834, 1170), (-1834, 1182), (-1630, -3190), (-1498,
    2214), (-1442, -2946), (-1394, -2866), (-1246, -3514), (-982, 5678), (-946, 5730), (-938, 5718), (-726, 5934), (-702, 5986), (-686, 3826), (-678, -3782), (-106,
    -3386), (-82, -3386), (94, -4410), (202, -3126), (290, -3530), (310, -3550), (554, -2818), (626, -3078), (650, -3678), (650, -3674), (682, -3934), (682, -2950), (694,
    -3942), (726, -3486), (730, -2906), (790, -3758), (798, -2826), (1826, 2850), (2398, -3290), (2418, -3274), (2558, -22), (2574, -4074), (2594, -4102), (2674, 2218),
    (2698, 2278), (2786, -3178), (2850, -4982), (2866, -4146), (2914, -2782), (2918, -2810), (2966, -4118), (3018, -4066), (3234, 2894), (3422, -4890), (3562, -2574),
    (3710, 150), (3710, 154), (3746, -1274), (3930, -910), (4066, -5118), (4186, -3898), (4306, -738), (4362, -2050), (4686, -1494), (4714, -982), (4958, -3286), (5306,
    -1766), (5586, 1534),
    (-5581, -2599), (-3073, -673), (-5623, -1849), (-5005, -469), (-5887, 563), (-2653, -4231), (-301, -1387), (5141, -331), (5321, -5107),
    (3689, 3955), (3905, 4280), (4300, 4600), (3180, 3820), (6190, 3270), (6041, -1669), (6053, -1645), (5921, 3863), (4115, 4337), (-4135, 1313), (-6391, -1099), (5789, -4957)]

# Bare rock that the model misses, outlined in the photo: how bare it is, 0 to 15, and x, z in m
BY_HAND = [(15, [(-137, 1216), (-130, 1212.5), (-121, 1213), (-115, 1216), (-114.5, 1222), (-117, 1226), (-123, 1227), (-131, 1224.5), (-137, 1222)]),  # Fogelbergsparken, west of the path
           (15, [(-143, 1229), (-138, 1226), (-134.5, 1228), (-137, 1232.5), (-142, 1233)]), (15, [(-143, 1237), (-138, 1236.5), (-135, 1240), (-140, 1241)]),
           (4, [(-2592, 440), (-2516, 440), (-2511, 480), (-2514, 503), (-2526, 514), (-2592, 520)]),  # Sörhallsberget above the harbour: heath, and on its southern side more rock than that
           (9, [(-2596, 497), (-2545, 498), (-2520, 505), (-2524, 515), (-2540, 526), (-2560, 531), (-2580, 535), (-2598, 531), (-2601, 521), (-2594, 514)]),
           (11, [(-2146, -790), (-2118, -802), (-2104, -806), (-2076, -810), (-2060, -812), (-2030, -800), (-2016, -790), (-2014, -764), (-2040, -757), (-2064, -752), (-2100, -748), (-2140, -758)]),  # Ramberget, the open top below the road
           (12, [(883, 1104), (873, 1102.5), (856, 1118.5), (856, 1127), (860, 1141.5), (863, 1145.5), (872, 1151), (882, 1143), (880, 1135)]),  # the western knoll on the building site behind the concert hall
           # The hill above Per Dubbsgatan: heath, and in it slabs and ribs of rock
           (4, [(-716, 2106), (-700, 2100), (-690, 2088), (-672, 2096), (-676, 2128), (-648, 2134), (-640, 2118), (-628, 2118), (-626, 2140), (-644, 2146), (-645, 2160), (-660, 2164), (-688, 2158), (-700, 2142), (-712, 2128)]),
           (11, [(-680, 2145), (-668, 2142), (-652, 2141), (-647, 2147), (-648, 2156), (-660, 2159), (-672, 2157), (-682, 2154)]), (13, [(-643, 2132), (-636, 2120), (-630, 2120), (-631, 2130), (-628, 2137), (-634, 2140), (-642, 2138)]),
           (12, [(-624, 2148), (-619, 2149), (-611, 2158), (-609, 2162), (-613, 2162), (-622, 2154)]), (11, [(-650, 2176), (-645, 2168), (-639, 2168), (-636, 2175), (-641, 2182), (-650, 2180)]),
           (10, [(-712, 2121), (-706, 2108), (-701, 2112), (-701, 2124), (-706, 2128)]), (9, [(-694, 2134), (-688, 2134), (-685, 2148), (-690, 2152), (-694, 2144)]),
           # Änggårdsbergen: the long slab at (-1065, 3640), and the slabs among the pines south-east of it
           (4, [(-1084, 3622), (-1060, 3618), (-1040, 3650), (-1008, 3660), (-1002, 3690), (-1002, 3730), (-1010, 3742), (-1050, 3746), (-1072, 3738), (-1066, 3700), (-1040, 3684), (-1060, 3672), (-1088, 3664)]),
           (13, [(-1080, 3626), (-1068, 3622), (-1058, 3636), (-1050, 3652), (-1046, 3664), (-1050, 3672), (-1056, 3664), (-1060, 3654), (-1070, 3650), (-1076, 3640)]), (10, [(-1087, 3652), (-1079, 3652), (-1069, 3657), (-1070, 3664), (-1077, 3663), (-1085, 3657)]),
           (12, [(-1042, 3688), (-1034, 3688), (-1022, 3692), (-1018, 3712), (-1024, 3716), (-1030, 3718), (-1034, 3706)]), (11, [(-1054, 3700), (-1047, 3700), (-1040, 3708), (-1041, 3714), (-1047, 3712)]),
           (12, [(-1048, 3726), (-1038, 3724), (-1034, 3734), (-1036, 3742), (-1046, 3742), (-1050, 3735)]), (10, [(-1070, 3720), (-1062, 3720), (-1057, 3730), (-1062, 3735), (-1068, 3732)]),
           (10, [(-1020, 3722), (-1012, 3726), (-1011, 3736), (-1018, 3738)]), (10, [(-1024, 3658), (-1016, 3660), (-1015, 3668), (-1021, 3668)]),
           # The hill east of Annedal: heath as far as its western foot, and slabs in it
           (4, [(-343, 1674), (-327, 1665), (-318, 1655), (-298, 1650), (-284, 1662), (-284, 1716), (-322, 1716), (-339, 1712)]),
           (12, [(-296, 1662), (-291, 1662), (-288, 1672), (-291, 1681), (-296, 1680), (-295, 1671)]), (9, [(-338, 1690), (-331, 1689), (-326, 1700), (-330, 1702)]), (9, [(-330, 1671), (-325, 1674), (-313, 1677), (-313, 1683), (-320, 1682), (-328, 1678)]),
           # The wooded knoll in the court at (-4283, -2237), Norra Biskopsgården: heath under the trees, slabs in the north, the west and the south-west
           (4, [(-4300, -2262), (-4293, -2268), (-4283, -2268), (-4272, -2265), (-4270, -2256), (-4267, -2249), (-4262, -2242), (-4261, -2232), (-4256, -2224), (-4253, -2215), (-4260, -2207), (-4272, -2205), (-4285, -2208), (-4297, -2214), (-4305, -2220), (-4306, -2235), (-4305, -2248)]),
           (15, [(-4298, -2262), (-4290, -2267), (-4278, -2266), (-4276, -2262), (-4285, -2261), (-4295, -2258)]), (15, [(-4299, -2244), (-4290, -2243), (-4283, -2254), (-4284, -2258), (-4291, -2254), (-4298, -2248)]), (12, [(-4278, -2259), (-4273, -2258), (-4272, -2253), (-4278, -2252)]),
           (15, [(-4301, -2216), (-4296, -2221), (-4289, -2222), (-4289, -2215), (-4292, -2212), (-4299, -2212)]), (12, [(-4272, -2209), (-4265, -2209), (-4265, -2204), (-4271, -2204)]),
           # The bare one in the court at (-4272, -1629): three long slabs, and broken rock between them
           (4, [(-4299, -1641), (-4292, -1648), (-4260, -1649), (-4250, -1636), (-4251, -1628), (-4260, -1625), (-4261, -1612), (-4265, -1610), (-4264, -1603), (-4258, -1598), (-4262, -1595), (-4286, -1596), (-4285, -1602), (-4287, -1609), (-4290, -1618), (-4291, -1638)]),
           (13, [(-4285, -1648), (-4260, -1648), (-4256, -1638), (-4254, -1630), (-4263, -1624), (-4270, -1626), (-4270, -1633), (-4279, -1634), (-4284, -1640)]), (10, [(-4277, -1633), (-4270, -1633), (-4262, -1625), (-4262, -1621), (-4277, -1621)]),
           (14, [(-4282, -1620), (-4270, -1621), (-4261, -1620), (-4261, -1614), (-4270, -1611), (-4280, -1612)]), (14, [(-4276, -1607), (-4266, -1607), (-4262, -1596), (-4270, -1595), (-4283, -1596), (-4276, -1601)]), (9, [(-4298, -1645), (-4291, -1647), (-4290, -1640), (-4298, -1639)])]


def by_hand(levels):
    """The same levels, 0 to 15, with the rock of BY_HAND."""
    for bare, ring in BY_HAND:
        share = rasterize([shapely.Polygon([(x, -z) for x, z in ring])], (ROWS * CELL, COLS * CELL), transform=Affine(1, 0, X0, 0, -1, -Z0), dtype="uint8")
        levels = np.maximum(levels, np.round(share.reshape(ROWS, CELL, COLS, CELL).mean((1, 3), dtype=np.float32) * bare).astype(np.uint8))
    return levels


def photos(raw):
    """photo(x0, north, w, h): that part of the aerial photo, red, green, blue at PX pixels per m, x0 and north in m. Where the photo of 2025 is blank, that of 2021 in its tones; where both are, 0."""
    new = dict(zip(KM, crowns.photo(raw, KM)))
    small = lambda path: np.asarray(Image.open(path).convert("RGB").resize((250, 250), Image.BOX)).astype(np.float32)
    old, both = {}, []
    for (i, j), path in new.items():
        blank = small(path).min(2) > 250
        if not blank.any():
            continue
        old[i, j] = kept = path.with_name(path.name.replace("2025", "2021"))
        if not kept.exists():
            box = (ORIGIN[0] + i * 1000 / M_LON, ORIGIN[1] + j * 1000 / M_LAT, ORIGIN[0] + (i + 1) * 1000 / M_LON, ORIGIN[1] + (j + 1) * 1000 / M_LAT)
            data = urllib.request.urlopen(crowns.PHOTO.replace("orto_2025", "orto_2021") + ",".join(f"{v:.8f}" for v in box), timeout=180).read()
            if data[:2] != b"\xff\xd8":
                sys.exit(f"no picture for tile {i}, {j}: {data[:200]}")
            kept.write_bytes(data)
        a, b = small(path), small(kept)
        there = ~ndi.binary_dilation(blank, iterations=2) & (b.min(2) < 250)
        both.append(np.stack([a[there], b[there]], 1))
    both = np.concatenate(both)
    tone = [np.polyfit(both[:, 1, k], both[:, 0, k], 1) for k in range(3)]
    print("2021 in the tones of 2025:", *(f"{a:.2f} x {b:+.0f}" for a, b in tone))
    kept = {}

    def tile(i, j):
        if (i, j) not in kept:
            if len(kept) > 12:
                kept.pop(next(iter(kept)))
            im = np.asarray(Image.open(new[i, j]).convert("RGB")).astype(np.float32)
            if (i, j) in old:
                before = np.asarray(Image.open(old[i, j]).convert("RGB")).astype(np.float32)
                blank = ndi.binary_dilation(im.min(2) > 250, iterations=3)
                toned = np.stack([before[..., k] * tone[k][0] + tone[k][1] + YELLOW[k] for k in range(3)], 2)
                im = np.where(blank[..., None], np.where(before.min(2, keepdims=True) > 250, 0, toned), im)
            kept[i, j] = im
        return kept[i, j]

    def photo(x0, north, w, h):
        out = np.zeros((h * PX, w * PX, 3), np.float32)
        for j in range((north - 1) // 1000, (north - h) // 1000 - 1, -1):
            for i in range(x0 // 1000, (x0 + w - 1) // 1000 + 1):
                if (i, j) not in new:
                    continue
                a, b, top, low = max(x0, i * 1000), min(x0 + w, (i + 1) * 1000), min(north, (j + 1) * 1000), max(north - h, j * 1000)
                out[(north - top) * PX:(north - low) * PX, (a - x0) * PX:(b - x0) * PX] = tile(i, j)[((j + 1) * 1000 - top) * PX:((j + 1) * 1000 - low) * PX, (a - i * 1000) * PX:(b - i * 1000) * PX]
        return out
    return photo


def soil(raw):
    """Where bedrock lies at the surface or right under it."""
    path = raw / "sgu_soil_all.json"
    if not path.exists():
        found, url = [], SOIL
        while url:
            page = json.loads(urllib.request.urlopen(url, timeout=120).read())
            found += page["features"]
            url = next((link["href"] for link in page["links"] if link["rel"] == "next"), None)
        path.write_text(json.dumps(found))
    return [proj_geom(shapely.from_geojson(json.dumps(f["geometry"]))).buffer(0) for f in json.loads(path.read_text()) if f["properties"]["jg2"] == BEDROCK]


def seen(photo):
    """What the photo tells of each cell: its colours, its grain, and how much of it is grey and light."""
    out, side, rim = {}, 160, 2  # cells of a piece, and round it
    even = lambda a, n: ndi.uniform_filter(a, n)
    spread = lambda a, n: np.sqrt(np.maximum(even(a * a, n) - even(a, n) ** 2, 0))
    each = lambda a: a.reshape(a.shape[0] // (CELL * PX), CELL * PX, -1, CELL * PX).mean((1, 3))
    for r in range(0, ROWS, side):
        for c in range(0, COLS, side):
            h, w = min(side, ROWS - r), min(side, COLS - c)
            im = photo(X0 + (c - rim) * CELL, -Z0 - (r - rim) * CELL, (w + 2 * rim) * CELL, (h + 2 * rim) * CELL)
            light = im.mean(2)
            red, green, blue = (ndi.gaussian_filter(im[..., k], 1.2) for k in range(3))
            soft = (red + green + blue) / 3
            warm = (red - blue) / np.maximum(soft, 30)
            grey = 1 / (1 + np.exp(np.clip((warm - GREY) / SOFT, -50, 50))) / (1 + np.exp((DARK - soft) / 7))
            values = {"grey": grey, "light": soft, "warm": warm, "green": (2 * green - red - blue) / np.maximum(soft, 30), "dark": (soft < 62) * 1.0,
                      "slab": grey * np.exp(-(spread(light, 5) / 9) ** 2), "fine": np.abs(light - soft), "coarse": spread(light, CELL * PX)}
            for name, a in values.items():
                out.setdefault(name, np.zeros((ROWS, COLS), np.float32))[r:r + h, c:c + w] = each(a)[rim:rim + h, rim:rim + w]
    return out


def fit(X, y, weight):
    """Logistic regression, held back by STIFF."""
    b, hold = np.zeros(X.shape[1]), STIFF * len(y) * np.eye(X.shape[1])
    hold[0, 0] = 1e-6
    for _ in range(40):
        p = 1 / (1 + np.exp(-X @ b))
        b = b + np.linalg.solve((X * (weight * np.maximum(p * (1 - p), 1e-5))[:, None]).T @ X + hold, X.T @ (weight * (y - p)) - hold @ b)
    return b


def main(raw, data):
    raw, data = pathlib.Path(raw), pathlib.Path(data)
    grid = Affine(CELL, 0, X0, 0, -CELL, -Z0)
    paint = lambda shapes, touched=False: rasterize(((g, 1) for g in shapes if not g.is_empty), (ROWS, COLS), transform=grid, all_touched=touched, dtype="uint8").astype(bool)
    away = lambda there: ndi.distance_transform_edt(~there) * CELL

    def layer(name):
        t = pq.read_table(raw / "outer" / f"{name}.parquet", columns=["geometry", "class"])
        return [(proj_geom(g), c) for g, c in zip(shapely.from_wkb(t["geometry"].to_numpy(zero_copy_only=False)), t["class"].to_pylist())]
    # The share of each cell that is free of streets and houses: a street 3 m wide must not take 6 m of rock on either side.
    fine = Affine(1, 0, X0, 0, -1, -Z0)
    taken = [g.buffer(WIDTH.get(c, 4) / 2, cap_style="flat") for g, c in layer("segments")] + [g.buffer(1.5) for g, _ in layer("buildings")] + [g if g.area else g.buffer(1) for g, _ in layer("water")]
    free = 1 - rasterize(((g, 1) for g in taken if not g.is_empty), (ROWS * CELL, COLS * CELL), transform=fine, dtype="uint8").reshape(ROWS, CELL, COLS, CELL).mean((1, 3), dtype=np.float32)
    streets, houses = away(paint([g for g, _ in layer("segments")], True)), away(paint([g for g, _ in layer("buildings")], True))
    laid = paint([g for g, c in layer("land_use") if g.area and c in LAID])
    play = [shapely.Polygon(np.reshape(r["r"][0], (-1, 2)) / 10, [np.reshape(q, (-1, 2)) / 10 for q in r["r"][1:]]).buffer(0) for r in json.loads((data / "rocks.json").read_text())["rocks"]]
    west, south, east, north = json.loads((data / "meta.json").read_text())["extent_m"]
    inside = shapely.box(west, south, east, north)
    mapped = paint(play + [g.difference(inside) for g, c in layer("land") if g.area and c == "bare_rock"])
    bedrock = away(paint(soil(raw))) < INEXACT
    print("maps read", flush=True)

    x, z = np.meshgrid(X0 + (np.arange(COLS) + 0.5) * CELL, Z0 + (np.arange(ROWS) + 0.5) * CELL)
    ground, known = (a.reshape(x.shape) for a in Scan(raw, X0, Z0, X0 + COLS * CELL, Z0 + ROWS * CELL).at(x.ravel(), z.ravel()))
    ground = ground[tuple(ndi.distance_transform_edt(~known, return_distances=False, return_indices=True))]  # past the edge of the scan as at the edge: no cliff there
    slope = np.hypot(*np.gradient(ground, CELL)) * known
    bumps = np.sqrt(np.maximum(ndi.uniform_filter(ndi.laplace(ground) ** 2, 3), 0)) * known

    look = seen(photos(raw))
    print("photo read", flush=True)
    facts = [ndi.uniform_filter(a, n) for name, a in look.items() for n in (3, 7)]
    facts += [slope, np.log(0.05 + bumps), np.log(3 + streets), np.log(5 + houses)]
    at = lambda places: tuple(np.array([((z - Z0) // CELL, (x - X0) // CELL) for x, z in places]).T)
    spots = np.concatenate([np.array(at(ROCK)).T, np.array(at(OTHER)).T])
    y = np.repeat([1.0, 0.0], [len(ROCK), len(OTHER)])
    X = np.stack([f[tuple(spots.T)] for f in facts], 1)
    mean, wide = X.mean(0), X.std(0)
    whole = lambda X: (lambda t: np.concatenate([np.ones((len(t), 1)), t, t * t], 1))(np.clip((X - mean) / wide, -4, 4))
    # How well it does on examples it has not seen: whole squares of 300 m are held back in turn.
    fold, right = (spots // 50 @ [7919, 104729]) % 10, np.zeros(len(y))
    for k in range(10):
        out = fold == k
        right[out] = whole(X[out]) @ fit(whole(X[~out]), y[~out], np.ones((~out).sum()))
    said = right > 0
    print(f"{len(y)} examples; of those held back {(said == y).mean():.0%} right, {said[y > 0].mean():.0%} of the rock found, {y[said].mean():.0%} of what it calls rock is", flush=True)
    b = fit(whole(X), y, np.ones(len(y)))
    sure = np.stack([1 / (1 + np.exp(-whole(np.stack([f[r] for f in facts], 1)) @ b)) for r in range(ROWS)])

    natural = bedrock & ~laid & (look["green"] < GREEN) & (free > 0.25)
    street = 1 - free  # is grey too, and not rock
    clear = np.maximum(look["grey"] - street, 0)
    grey = np.where(natural, clear, 0)
    about = ndi.uniform_filter(sure * grey, 3) / np.maximum(ndi.uniform_filter(grey, 3), 0.03)  # of the grey ground round here
    t = np.clip((about - SURE[0]) / (SURE[1] - SURE[0]), 0, 1)
    bare = np.where(mapped & (look["green"] < GREEN), look["grey"], grey * t * t * (3 - 2 * t))
    # A rock face is hardly seen from above: there the maps know better, if the photo shows some grey at all and not the brown of a wood.
    # The cell at its foot is half street, so the steepest of the neighbours counts; the street itself lies on top of this ground.
    bare = np.where(mapped & (look["green"] < GREEN) & (look["grey"] > 0.2) & (ndi.maximum_filter(slope, 3) > FACE), np.maximum(bare, 0.8), bare)
    patch, n = ndi.label(bare > 0.3, np.ones((3, 3)))
    large = ndi.sum(bare, patch, np.arange(n + 1)) * CELL ** 2 > LEAST
    large[0] = False
    bare = np.where(ndi.maximum_filter(large[patch], 3) | mapped, bare, 0)
    rocky = ndi.maximum_filter(bare > 0.4, 2 * HEATH[1] + 1)
    heath = natural & rocky & (free > 0.75)
    levels = by_hand(np.round(np.where(heath, np.maximum(bare, HEATH[0]), bare) * 15).astype(np.uint8))
    body = np.array([X0, Z0, COLS, ROWS], "<i4").tobytes() + levels.tobytes()
    (data / "bare-rock.bin").write_bytes(gzip.compress(body, 9, mtime=0))
    print(f"{bare.sum() * CELL ** 2 / 1e4:.0f} ha of rock, {(bare * mapped).sum() * CELL ** 2 / 1e4:.0f} of them on the {mapped.sum() * CELL ** 2 / 1e4:.0f} ha that maps call rock; {heath.sum() * CELL ** 2 / 1e4:.0f} ha of heath and rock; {(data / 'bare-rock.bin').stat().st_size / 1000:.0f} kB")


if __name__ == "__main__":
    main(*(sys.argv[1:] or ["data-raw", "public/data"]))
