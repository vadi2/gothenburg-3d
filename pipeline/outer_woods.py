"""Woods beyond the edge of the map that no map has, and where the woods there are pine and spruce and where oak and birch, for the ground map of public/data/outskirts.bin (T46).

Usage: python3 -I pipeline/outer_woods.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after build_outskirts.py, which starts that file anew. Running it again changes a pixel or two at most: a gap may have closed round another. Sources, both as in crowns.py: canopy heights from space (Meta and
World Resources Institute, CC BY 4.0) and the city's photo of 2025 (CC0); some 110 squares of it more than that script needs are fetched into RAW_DIR.
It ends at the border of Mölndal and Partille: what lies beyond stays not known.

1. Where those heights show trees and the photo, which is the younger, has the look of crowns, the ground becomes wood: the surer the one is, the less the other has to be.
2. The map only says "wood". Bits 6-7 of its pixels now say how much of the wood around is green on that photo of early spring: see MIX.
3. Small gaps in the woods (GAP) become wood, and what SEEN, REEDS and CLEARED say by eye is laid.
4. The single trees of far-trees.txt that stand in a wood now, or no longer stand (FELLED), are taken out of that list.
"""
import gzip, json, pathlib, sys, time
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import shapely
import shapely.affinity
from PIL import Image
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge, beyond_edge_green, canopy, crowns, pack
from build_city import CLIP
from measure_heights import M_LAT, M_LON, ORIGIN, Remote

AREA = -7000, -7000, 7000, 6000     # m, west, south, east, north: whole km round all of the ground map
WOOD, MEADOW, WATER, ROCK, ROAD = 1, 2, 4, 5, 24  # the first four: their places in KINDS of build_outskirts.py; the bits of a road
SIDE = 14000                        # m, of the square of canopy heights that begins in the north-west of AREA
TALL, LEAST_TALL, SURE = 5, 0.2, 0.95  # m; the least share of the ground around, 24 m wide, under crowns that high; and the least sum of that share and the chance that the photo shows crowns
# Woods read off the photo by eye, because their trees were too low when the heights were measured: x, z of the outline in m, z south.
SEEN = [
    # Round REEDS, west of the motorway: the belts on both sides of them, and the thickets inside the bend of the slip road to the north-east.
    [(-4316, 3372), (-4303, 3378), (-4291, 3403), (-4281, 3420), (-4279, 3453), (-4286, 3456), (-4299, 3437), (-4303, 3420), (-4299, 3402), (-4312, 3385)],
    [(-4247, 3369), (-4240, 3377), (-4249, 3423), (-4252, 3480), (-4261, 3476), (-4259, 3414), (-4248, 3378)],
    [(-4198, 3452), (-4178, 3446), (-4178, 3490), (-4192, 3486)],
    [(-4196, 3403), (-4188, 3406), (-4204, 3425), (-4211, 3455), (-4220, 3480), (-4226, 3480), (-4220, 3450), (-4213, 3425)],
    [(-4644, -573), (-4607, -586), (-4570, -591), (-4549, -567), (-4545, -545), (-4570, -542), (-4572, -509), (-4594, -488), (-4597, -467), (-4624, -470),
     (-4628, -436), (-4657, -428), (-4678, -436), (-4681, -473), (-4672, -515), (-4663, -552)],  # between the towers in Länsmansgården's south
    [(-716, -4677), (-709, -4668), (-698, -4654), (-681, -4645), (-656, -4650), (-647, -4657), (-626, -4666), (-620, -4688), (-606, -4688), (-606, -4600), (-716, -4600)],  # south and east of the hall in Hökälla
    [(-789, -4650), (-754, -4656), (-753, -4632), (-747, -4612), (-744, -4583), (-745, -4562), (-772, -4565), (-780, -4568), (-834, -4568), (-834, -4596), (-807, -4600), (-807, -4624), (-789, -4624)],  # round the long block there
    [(2896, -2808), (2940, -2834), (2987, -2843), (3029, -2865), (3092, -2849), (3142, -2824), (3174, -2770), (3209, -2688), (3187, -2650), (3130, -2616), (3066, -2609), (3041, -2625), (2978, -2631),
     (2940, -2657), (2921, -2695), (2902, -2751)],  # the hill round (3040, -2740): oaks round bare rock
    [(-4162, 1234), (-4108, 1234), (-4092, 1272), (-4076, 1306), (-4054, 1350), (-4042, 1384), (-4160, 1386)],  # west of the motorway to the bridge
    # North of the lane at (-4060, 2850), on both sides of two beds of reeds and between them.
    [(-4140, 2775), (-3975, 2775), (-3975, 2808), (-4050, 2810), (-4140, 2806)],
    [(-4140, 2806), (-4092, 2806), (-4091, 2838), (-4075, 2841), (-4074, 2812), (-4056, 2812), (-4054, 2852), (-4030, 2866), (-4044, 2872), (-4060, 2864), (-4095, 2848), (-4140, 2848)],
    [(-4030, 2812), (-3975, 2808), (-3975, 2875), (-4010, 2880), (-4018, 2866), (-4022, 2840)],
    [(-4065, 2335), (-3973, 2335), (-3973, 2410), (-3996, 2408), (-4006, 2411), (-4026, 2411), (-4026, 2455), (-4058, 2485), (-4066, 2485)],  # round the north end of the allotments there
    # The next, on all sides of the city, off the photo of 2025: belts too narrow for the rule below, and trees too young for the heights.
    [(-6064, 6048), (-6032, 6008), (-5984, 6015), (-6001, 6063), (-5998, 6119), (-6001, 6145), (-6032, 6145), (-6046, 6167), (-6105, 6145), (-6105, 6112), (-6072, 6084)],  # the rocky pine wood at (-6040, 6080)
    [(-1634, -5149), (-1605, -5149), (-1581, -5153), (-1574, -5144), (-1605, -5125), (-1625, -5108), (-1631, -5087), (-1650, -5059), (-1648, -5042), (-1651, -5028), (-1667, -5007), (-1677, -4987), (-1683, -4950), (-1691, -4950), (-1677, -5004), (-1665, -5045), (-1660, -5070), (-1651, -5097), (-1638, -5122)],  # between the main road and the golf course, in three pieces
    [(-1694, -4960), (-1686, -4960), (-1686, -4874), (-1675, -4846), (-1668, -4815), (-1667, -4740), (-1675, -4740), (-1689, -4815), (-1696, -4874)],
    [(-1675, -4760), (-1665, -4760), (-1661, -4715), (-1651, -4674), (-1632, -4632), (-1611, -4622), (-1635, -4615), (-1660, -4627), (-1667, -4656), (-1672, -4725)],
    [(2152, -4880), (2205, -4884), (2280, -4893), (2280, -4865), (2236, -4854), (2205, -4841), (2205, -4818), (2185, -4822), (2174, -4835), (2157, -4841), (2133, -4841), (2133, -4863), (2150, -4868)],  # the point of land at the river (2170, -4850) and the shore south of it
    [(2175, -4816), (2205, -4819), (2208, -4802), (2211, -4733), (2217, -4665), (2210, -4665), (2198, -4719), (2184, -4757), (2154, -4767), (2166, -4792)],
    [(321, -4072), (359, -4088), (383, -4081), (425, -4081), (450, -4074), (456, -4050), (438, -4015), (425, -4010), (380, -4010), (321, -4017)],  # the hill at (410, -4040): oaks and rock
    [(1287, -3860), (1299, -3839), (1291, -3790), (1284, -3732), (1279, -3652), (1261, -3652), (1273, -3732), (1282, -3801)],  # by the motorway at (1290, -3760), and by the railway beside it
    [(1325, -3801), (1322, -3756), (1322, -3662), (1311, -3652), (1308, -3732), (1318, -3784)],
    [(1298, -3615), (1291, -3535), (1280, -3466), (1270, -3470), (1284, -3535), (1291, -3612)],
    [(624, -3121), (673, -3121), (673, -3087), (624, -3095)],  # the hill at (650, -3105)
    [(-5008, 358), (-4956, 351), (-4880, 349), (-4866, 365), (-4873, 386), (-4883, 400), (-4897, 420), (-4921, 451), (-4949, 444), (-4977, 434), (-4977, 386), (-5004, 382)],  # round the tank at (-4915, 385)
    [(-4402, 1312), (-4371, 1302), (-4357, 1312), (-4368, 1330), (-4378, 1354), (-4381, 1392), (-4392, 1406), (-4423, 1413), (-4425, 1399), (-4451, 1399), (-4423, 1350), (-4413, 1319)],  # the rock at (-4396, 1360), on both sides of a row of parked cars
    [(-4471, 1437), (-4395, 1416), (-4368, 1399), (-4350, 1406), (-4340, 1444), (-4343, 1468), (-4485, 1470)],
    [(-5369, 3896), (-5350, 3896), (-5333, 3910), (-5340, 3948), (-5347, 3972), (-5375, 3990), (-5378, 3934), (-5361, 3924)],  # the hill between the houses at (-5365, 3944)
    [(4137, -5139), (4147, -5154), (4161, -5154), (4159, -5113), (4140, -5092), (4120, -5064), (4099, -5023), (4092, -5002), (4071, -4995), (4075, -5057), (4106, -5078)],  # pines behind the school at (4105, -5065)
    [(-5400, -4766), (-5400, -4726), (-5348, -4707), (-5286, -4662), (-5237, -4627), (-5180, -4596), (-5180, -4627), (-5234, -4662), (-5296, -4700), (-5348, -4738)],  # the belt along the main road at (-5290, -4680), in three pieces
    [(-5414, -4784), (-5370, -4742), (-5370, -4713), (-5410, -4749)],
    [(-5200, -4621), (-5179, -4607), (-5162, -4590), (-5141, -4569), (-5148, -4562), (-5200, -4585)],
    [(-8, -4192), (6, -4216), (30, -4227), (51, -4216), (59, -4209), (51, -4195), (23, -4175), (13, -4164), (-5, -4171)],  # the slopes on both sides of the pitch at (20, -4270)
    [(7, -4340), (32, -4333), (87, -4312), (108, -4299), (149, -4295), (149, -4285), (87, -4285), (45, -4309), (7, -4319)],
    [(146, -3800), (164, -3797), (167, -3776), (195, -3776), (209, -3752), (167, -3738), (153, -3755), (140, -3779)],  # along the road at (170, -3780)
    [(607, -3697), (641, -3702), (655, -3685), (652, -3661), (635, -3654), (614, -3657), (602, -3664)],  # the knoll at (620, -3665)
    [(4708, -3819), (4735, -3819), (4735, -3785), (4708, -3760), (4701, -3729), (4683, -3695), (4676, -3671), (4666, -3632), (4651, -3632), (4656, -3674), (4663, -3702), (4676, -3733), (4687, -3757), (4697, -3781)],  # between the meadow and the villas at (4700, -3730), in two pieces
    [(4622, -3605), (4637, -3598), (4634, -3574), (4610, -3551), (4592, -3551), (4603, -3584), (4620, -3598)],
    [(1670, -3382), (1712, -3382), (1753, -3368), (1789, -3368), (1791, -3354), (1774, -3337), (1770, -3320), (1760, -3302), (1746, -3327), (1670, -3340)],  # by the river at (1780, -3355)
    [(2188, -3358), (2197, -3358), (2200, -3275), (2202, -3240), (2171, -3237), (2160, -3244), (2171, -3285), (2181, -3330)],  # between motorway and railway at (2184, -3255)
    [(1035, -2897), (1039, -2868), (1015, -2816), (997, -2802), (997, -2785), (973, -2771), (942, -2771), (942, -2799), (952, -2809), (959, -2840), (987, -2864), (1018, -2892)],  # inside the slip road at (1000, -2820)
    [(4558, -2809), (4593, -2823), (4641, -2834), (4695, -2851), (4695, -2828), (4669, -2816), (4627, -2802), (4561, -2782)],  # the south bank at (4585, -2810)
    [(-5216, 889), (-5154, 896), (-5093, 903), (-5093, 920), (-5188, 915), (-5216, 912)],  # below the railway at (-5203, 885)
    [(-4377, 604), (-4368, 607), (-4354, 655), (-4347, 683), (-4334, 718), (-4330, 742), (-4341, 777), (-4361, 783), (-4354, 735), (-4358, 690), (-4368, 645)],  # along the motorway at (-4362, 679)
    [(-4305, 1537), (-4284, 1571), (-4267, 1620), (-4267, 1654), (-4289, 1647), (-4296, 1623), (-4319, 1623), (-4305, 1585)],  # the wood at (-4340, 1605), three edges of it
    [(-4450, 1498), (-4388, 1498), (-4377, 1540), (-4395, 1550), (-4429, 1550), (-4443, 1537)],
    [(-4450, 1620), (-4408, 1623), (-4422, 1654), (-4450, 1661)],
    [(-5013, 3668), (-4944, 3627), (-4937, 3637), (-4937, 3651), (-4971, 3672), (-5016, 3692)],  # south of the main road at (-4979, 3657)
    [(1308, -4543), (1318, -4551), (1330, -4550), (1341, -4538), (1341, -4527), (1332, -4520), (1318, -4523), (1309, -4531)],  # in the bends of the slip roads at (1330, -4500)
    [(1300, -4480), (1305, -4487), (1322, -4486), (1340, -4478), (1343, -4460), (1338, -4449), (1325, -4452), (1310, -4456), (1300, -4468)],
    # These two were read off the photo of 2021, as that of 2025 ends north of them.
    [(425, 4130), (456, 4130), (470, 4150), (487, 4200), (497, 4235), (450, 4235), (444, 4190), (430, 4150)],  # a ravine in the woods of Toltorp
    [(1670, 4130), (1820, 4130), (1822, 4160), (1800, 4195), (1770, 4225), (1735, 4225), (1690, 4190)],  # a wet thicket south of the path
    # What the aerial photo of 2025 still shows as wood or thicket and no height does: the shore by the scrapyard, the rocky slope at (620, -3065), round the open tank at (-4915, 385), the
    # clearing at (-2512, 6080), the pylons at (2690, -4310), the slope below the school at (100, -4320), a wood at (5380, 290), the hill at (-4227, 756), beside Rya forest,
    # the belt along the main road at (-4979, 3657), brush beside the motorway at (2184, -3255).
    [(2150, -4770), (2178, -4790), (2190, -4812), (2203, -4815), (2203, -4790), (2207, -4740), (2213, -4697), (2202, -4697), (2193, -4745), (2184, -4760), (2165, -4762)],
    [(575, -3090), (600, -3120), (670, -3120), (670, -3015), (578, -3015), (583, -3050)],
    [(-4893, 360), (-4845, 362), (-4850, 378), (-4868, 395), (-4880, 425), (-4893, 440), (-4905, 440), (-4905, 400)],
    [(-2548, 6030), (-2520, 6030), (-2515, 6063), (-2532, 6063), (-2533, 6098), (-2514, 6100), (-2515, 6130), (-2538, 6130), (-2543, 6095), (-2546, 6060)],
    [(2640, -4370), (2740, -4370), (2740, -4265), (2680, -4255), (2640, -4265)],
    [(25, -4335), (45, -4340), (80, -4322), (115, -4312), (160, -4300), (160, -4285), (115, -4295), (75, -4305), (35, -4320)],
    [(5345, 235), (5415, 235), (5420, 330), (5350, 330)],
    [(-4285, 705), (-4190, 705), (-4170, 765), (-4225, 768), (-4255, 745), (-4275, 722)],
    [(-4375, 1556), (-4345, 1535), (-4312, 1535), (-4300, 1580), (-4340, 1590)],
    [(-5018, 3668), (-5005, 3655), (-4975, 3642), (-4952, 3640), (-4952, 3650), (-4975, 3655), (-4998, 3668), (-5012, 3678)],
    [(2178, -3300), (2200, -3300), (2202, -3262), (2172, -3245), (2168, -3262)],
]
VERGE = 3                           # m from the edge of a street, a path or a house
LEAST = 0.3                         # ha: smaller groups of trees are no wood, but for SEEN
GAP, ROOFED = 0.35, 0.4            # ha; a patch of meadow or rock up to that size with wood on nearly all sides is wood too, if the chance that the photo shows crowns is that high on the mean
PATCH = 4                           # pixels: of all in such a square, 32 m wide, the bits are the same
MIX = [0.2, 0.5]                    # share of evergreens: up to the first the bits are 1, up to the second 2, then 3. 0: not known, no wood, or trees.js has the real trees

# Beds of reeds that were lawn, read off the photo in the same way: one west of the motorway at (-4280, 3400), two north of the lane at (-4060, 2850).
REEDS = [
    [(-4309, 3348), (-4291, 3362), (-4277, 3367.5), (-4257, 3371), (-4248, 3378), (-4253, 3395), (-4259, 3414), (-4260, 3455), (-4261, 3476), (-4268, 3476), (-4277, 3459), (-4281, 3419), (-4290, 3404),
     (-4301, 3382), (-4309, 3375)],
    [(-4092, 2821), (-4074, 2821), (-4074, 2845), (-4084, 2845), (-4092, 2834)],
    [(-4055, 2812), (-4037, 2812), (-4030, 2832), (-4018, 2850), (-4018, 2870), (-4028, 2866), (-4046, 2858), (-4055, 2845)],
    [(3895, 1325), (3905, 1290), (3935, 1262), (3955, 1240), (3961, 1250), (3963, 1290), (3955, 1310), (3925, 1335), (3905, 1345)],  # marsh by the road at (3935, 1300)
]

# No wood any more, or none ever: lawn there on the photo.
CLEARED = [
    [(-6352, -4693), (-6300, -4697), (-6283, -4692), (-6278, -4645), (-6260, -4612), (-6255, -4588), (-6285, -4570), (-6315, -4560), (-6340, -4546), (-6352, -4533), (-6395, -4538), (-6402, -4558), (-6375, -4577),
     (-6365, -4600), (-6358, -4625), (-6340, -4637), (-6352, -4660)],  # the gardens and the yard of the hamlet at (-6325, -4590)
    [(-6252, -4650), (-6218, -4642), (-6214, -4604), (-6250, -4598)],
    [(-3560, -5145), (-3528, -5147), (-3533, -5122), (-3568, -5070), (-3598, -5090)],  # the riding ring at (-3560, -5085) and the cars beside it
]
# Trees that the heights from space still show and the photo no longer does: the car park of the hall at (-5775, -2477).
FELLED = [[(-5850, -2560), (-5715, -2560), (-5712, -2500), (-5745, -2440), (-5800, -2395), (-5830, -2400), (-5850, -2450)]]


def photographed(raw):
    """Where the photo shows something, a square per crowns.FINE m: beyond the border it is white or black."""
    side, (west, south, east, north) = 1000 // crowns.FINE, AREA
    whole = np.zeros(((north - south) // crowns.FINE, (east - west) // crowns.FINE), bool)
    for path in crowns.photo(raw, [(i, j) for j in range(south // 1000, north // 1000) for i in range(west // 1000, east // 1000)]):
        i, j = (int(v) for v in path.stem.split("_")[1:])
        light = np.asarray(Image.open(path).convert("L").resize((side, side), Image.Resampling.BOX))
        r, c = (north // 1000 - 1 - j) * side, (i - west // 1000) * side
        whole[r:r + side, c:c + side] = (light > 2) & (light < 253)
    return whole


def crowned(raw, share):
    """The chance that the photo shows crowns, per pixel of 8 m of all of AREA: learnt from where the heights say that all is tall and where nothing is. 0 without a photo."""
    (west, south, east, north), k = AREA, 1000 // (2 * crowns.CELL)
    F = np.zeros(((north - south) // 1000 * k, (east - west) // 1000 * k, 8), np.float32)
    paths = crowns.photo(raw, [(i, j) for j in range(south // 1000, north // 1000) for i in range(west // 1000, east // 1000)])
    with ProcessPoolExecutor(3) as pool:
        for path, f in zip(paths, pool.map(crowns.look, paths)):
            i, j = (int(v) for v in path.stem.split("_")[1:])
            r, c = (north // 1000 - 1 - j) * k, (i - west // 1000) * k
            F[r:r + k, c:c + k] = f.reshape(k, 2, k, 2, -1).mean((1, 3))
    seen = F[..., 3] > 0.02
    seen &= F[..., 3] < 0.98  # beyond the border it is black or white
    crown, bare = (share > 0.95) & seen, (share == 0) & seen
    return np.where(seen, crowns.learn(F, crown.ravel(), bare.ravel()), 0)


def beside(whole, head, at):
    """Which of these places are on or beside the streets, paths, hedges, beds and houses of the file, but for bridges: as in build_outskirts.py, no trees there. A planted roof looks like crowns."""
    n, points, houses, unit = head["streets"], head["points"], head["houses"], head["unit"]
    house, street = np.split(np.frombuffer(whole, np.uint8)[-(9 * houses + 2 * n + 4 * points):], [9 * houses])
    x, x_high, z, z_high, wide, deep, angle = house.reshape(9, houses)[:7].astype(int)
    z = np.cumsum(z | z_high << 8) & 65535  # differences
    kind, count, steps = street[:n], street[n:2 * n], street[2 * n:].reshape(2, 2, points).astype(int)
    steps = steps[:, 0] | steps[:, 1] << 8
    xy = np.cumsum(steps >> 1 ^ -(steps & 1), 1).T * unit * (1, -1) + (head["x0"], -head["z0"])
    lines = np.split(xy, np.cumsum(count.astype(int))[:-1])
    strips = [shapely.LineString(l).buffer(head["widths"][k & 15] / 2 + VERGE) for k, l in zip(kind, lines) if not k & 16 and len(l) > 1]
    for east, south, w, d, a in zip(head["x0"] + (x | x_high << 8) * unit, head["z0"] + z * unit, wide * unit / 2 + VERGE, deep * unit / 2 + VERGE, angle * 180 / 256):
        strips.append(shapely.affinity.translate(shapely.affinity.rotate(shapely.box(-w, -d, w, d), a), east, -south))
    return np.isin(np.arange(len(at)), shapely.STRtree(strips).query(shapely.points(at), "intersects")[0])


def main(raw="data-raw", out="public/data"):
    raw, path, t0 = pathlib.Path(raw), pathlib.Path(out) / "outskirts.bin", time.time()
    whole = bytearray(gzip.decompress(path.read_bytes()))
    first = whole.index(b"\n") + 1
    head = json.loads(whole[:first])
    first += 2 * head["cols"] * head["rows"]
    W, H, step, x0, y1 = head["width"], head["height"], int(head["pixel"]), int(head["x0"]), -int(head["z0"])
    ground = np.frombuffer(whole, np.uint8, W * H, first).reshape(H, W) & 63

    x, y = np.meshgrid(x0 + (np.arange(W) + 0.5) * step, y1 - (np.arange(H) + 0.5) * step)
    real = np.any([(x > a) & (x < c) & (y > b) & (y < d) for a, b, c, d in (CLIP.bounds, *(beyond_edge.STRIPS[name][0] for name in beyond_edge_green.STRIPS))], 0)
    tall = canopy.heights(raw, AREA[0], AREA[3], SIDE, ORIGIN, M_LON, M_LAT, Remote, "heights-outer")[:AREA[3] - AREA[1]] >= TALL
    share = tall.reshape(-1, step, SIDE // step, step).mean((1, 3), dtype=np.float32)
    down, right = (AREA[3] - y1) // step, (x0 - AREA[0]) // step
    around = lambda a: ndimage.uniform_filter(a, 3, mode="nearest")[down:down + H, right:right + W]
    kind = ground & 7
    free = (kind != WATER) & (ground & ROAD == 0) & (kind != WOOD) & ~real
    high, crown = around(share), around(crowned(raw, share))  # neither is sure alone: the heights miss young and bare trees, the photo mistakes brush and shadows for them
    trees = (high >= LEAST_TALL) & (crown > 0.5) & (high + crown >= SURE) & free
    trees = ndimage.binary_opening(trees, np.ones((3, 3)))  # a wood, not the edge of one
    within = lambda rings, x, y: shapely.contains_xy(shapely.union_all([shapely.Polygon([(a, -b) for a, b in ring]) for ring in rings]), x, y)
    inside = lambda rings: free & within(rings, x, y)
    by_eye = inside(SEEN)
    trees |= by_eye
    cleared = within(CLEARED, x, y)
    trees &= ~cleared
    ground[cleared & (kind == WOOD) & ~real] &= ROAD
    ground[within(REEDS, x, y) & (free | (kind == WOOD) & ~real)] = MEADOW
    for open_ground in (MEADOW, ROCK):
        gaps, n = ndimage.label((kind == open_ground) & free)
        index = np.arange(1, n + 1)
        size = np.bincount(gaps.ravel(), minlength=n + 1)[1:] * step ** 2 / 1e4
        roofed = ndimage.mean(crown, gaps, index) >= ROOFED
        for i in index[(size <= GAP) & roofed]:
            here = gaps == i
            rim = ndimage.binary_dilation(here) & ~here
            if (kind[rim] == WOOD).mean() > 0.9:
                trees |= here
    trees[trees] = ~beside(whole, head, np.c_[x[trees], y[trees]])
    parts, _ = ndimage.label(trees | (ground & 7 == WOOD))
    big = np.bincount(parts.ravel()) * step ** 2 / 1e4 >= LEAST
    big[0] = False
    found = trees & (big[parts] | by_eye)
    ground[found] = WOOD  # a tree of its own (bit 5) is one of many now

    wood, n = (ground & 7 == WOOD) & ~real, step // crowns.FINE
    top, left = (AREA[3] - y1) // crowns.FINE, (x0 - AREA[0]) // crowns.FINE
    pixels = lambda mask: mask[top:top + H * n, left:left + W * n].reshape(H, n, W, n).mean((1, 3))  # the share of each pixel that a mask covers
    known = wood & (pixels(photographed(raw)) > 0.9)
    green = np.where(known, pixels(beyond_edge_green.evergreens(raw, [AREA])[0]), 0)

    def patches(a):  # a sum over each patch and, for less, over what lies beside it
        a = np.pad(a.astype(float), [(0, -H % PATCH), (0, -W % PATCH)])
        return ndimage.gaussian_filter(a.reshape(a.shape[0] // PATCH, PATCH, -1, PATCH).sum((1, 3)), 0.5, mode="constant")
    sort = 1 + np.digitize(patches(green) / np.maximum(patches(known), 1e-6), MIX).astype(np.uint8)
    ground[known] |= (np.kron(sort, np.ones((PATCH, PATCH), np.uint8))[:H, :W] << 6)[known]
    whole[first:first + W * H] = ground.tobytes()
    old, new = path.stat().st_size, pack.compress(bytes(whole))
    path.write_bytes(new)
    listed = [line.split() for line in (path.parent / "far-trees.txt").read_text(encoding="utf-8").splitlines()]  # x and z in half metres: far_trees.py
    in_wood = lambda t: ground[int((int(t[1]) / 2 + y1) // step), int((int(t[0]) / 2 - x0) // step)] & 7 == WOOD
    felled = within(FELLED, np.array([int(t[0]) / 2 for t in listed]), np.array([int(t[1]) / -2 for t in listed]))
    single = [t for t, gone in zip(listed, felled) if not gone and not in_wood(t)]  # the game fills woods up by itself
    (path.parent / "far-trees.txt").write_text("".join(" ".join(t) + "\n" for t in single), encoding="utf-8")
    print(f"{len(listed) - len(single)} single trees left out, for they stand in a wood now or are felled")
    of = lambda k: green[known & (ground >> 6 == k)]
    print(f"{found.sum() * step ** 2 / 1e4:.0f} ha of wood that no map has;", f"{wood.sum() * step ** 2 / 1e6:.0f} km2 of wood, {known.sum() / wood.sum():.0%} on the photo;", ", ".join(f"{k}: {len(of(k)) / known.sum():.0%}, of which green {of(k).mean():.0%}" for k in (1, 2, 3)),
          f"; {old} -> {len(new)} bytes, {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main(*sys.argv[1:])
