"""Small green places that the map has wrong or not at all (T46): the entrance park of Slottsskogsvallen, Fjärdingsparken, some woods, thickets and gaps in them, a gravel pitch and a nursery, the paths of a cemetery, some places in the west of Slottsskogen, and the beds of Botaniska trädgården.

Usage: python3 -I pipeline/small_parks.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pillow, pyproj, pyshp, scipy, shapely, tifffile)
Run it after all other scripts that change landuse, roads, trees, cemetery-walls, park-hedges, park-fences or canopy. Running it again changes nothing.
Sources, all by Göteborgs Stad, CC0, no account needed: the aerial photos of 2023 (the entrance park), 2025 and, where that ends, 2021, outlines read off them to about half a metre,
and the survey of the ground (Baskarta SHP) for the entrance park's walls (lines "Mur", with the height of the top) and its hedges, which the survey outlines as fences ("Staket"). How tall the woods are: canopy.py.

The entrance park was built in 2021, after the map's outlines: a triangle of rolled pink gravel round the old basin, a labyrinth of hedges, a yard of asphalt with
a stage and a court of concrete steps. src/features/entrance-park.js sets the stage, the steps and the mirrors, src/yards/entrance-ground.js the pads and lines on the ground.
"""
import json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import canopy
import pack
from build_city import dm
from cemetery_walls import QUAY, outline
from crowns import KM, NORTH, WEST
from measure_heights import M_LAT, M_LON, ORIGIN, Remote

# World metres, x east and z south, as in the game.
TRIANGLE = [(-1674.4, 3061.8), (-1670.2, 3061), (-1664.6, 3069), (-1586.4, 3056.6), (-1583.4, 3051.4), (-1573, 3053.6), (-1573, 3055), (-1594.4, 3096), (-1604.7, 3115.6), (-1595, 3120.6),
            (-1592, 3122), (-1593.2, 3124.2), (-1605.6, 3118.4), (-1619.3, 3146), (-1619.3, 3172.6), (-1628.9, 3172.6), (-1628.9, 3146.2), (-1665, 3089.8), (-1675.2, 3072.6)]
LABYRINTH = [(-1573, 3055), (-1564, 3056.4), (-1561.2, 3059.8), (-1568.2, 3074), (-1577, 3088.6), (-1583.2, 3101.6), (-1594.4, 3096)]
LAWN = [(-1564, 3056.4), (-1551, 3056.2), (-1546, 3059.8), (-1543.4, 3066), (-1546.6, 3069.6), (-1550, 3066.6), (-1555, 3063), (-1556.6, 3067.4), (-1555.8, 3074), (-1558.2, 3079), (-1557.6, 3082), (-1562.4, 3090.6),
        (-1567.9, 3095.2), (-1570.4, 3100.6), (-1575.6, 3097.8), (-1577, 3088.6), (-1568.2, 3074), (-1561.2, 3059.8)]
YARD = [(-1551, 3056.2), (-1541, 3056.6), (-1536, 3060), (-1535.2, 3067.4), (-1537.9, 3070), (-1540.4, 3068.8), (-1545.8, 3079.4), (-1541, 3081.9), (-1544.1, 3088), (-1546.2, 3087), (-1550.9, 3095.9), (-1545.5, 3098.7),
        (-1551.3, 3110.1), (-1546.1, 3113), (-1549.6, 3120), (-1545.9, 3122), (-1553.9, 3137.7), (-1558.6, 3135.6), (-1567, 3131.6), (-1577, 3130.4), (-1585, 3126.4), (-1590.6, 3122.6), (-1579, 3099.4),
        (-1570.4, 3100.6), (-1567.9, 3095.2), (-1562.4, 3090.6), (-1557.6, 3082), (-1558.2, 3079), (-1555.8, 3074), (-1556.6, 3067.4), (-1555, 3063), (-1550, 3066.6), (-1546.6, 3069.6), (-1543.4, 3066), (-1546, 3059.8)]
COURT = [(-1594.4, 3096), (-1583.2, 3101.6), (-1592, 3122), (-1595, 3120.6), (-1604.7, 3115.6)]
PARK = (-1610, 3055, -1526, 3140)  # x, z: every fence of park_fences.py in here is the outline of a hedge
# The middle lines of the hedges and the walls. A wall's first number is its top above the sea, m.
HEDGES = [
    [(-1561.4, 3091), (-1557.1, 3082.3)], [(-1574.4, 3097.7), (-1570.3, 3099.8)], [(-1529.5, 3056.9), (-1534.7, 3067.8)], [(-1539.5, 3070), (-1544.1, 3079.2)], [(-1545.4, 3088.1), (-1549.2, 3095.8)],
    [(-1559, 3105.5), (-1564.7, 3102.7)], [(-1557, 3102.3), (-1555.1, 3098.5)], [(-1549.3, 3058.3), (-1551.3, 3061.9)], [(-1556.2, 3124.2), (-1558.6, 3128.9)], [(-1560.9, 3135.1), (-1566.1, 3132.3)], [(-1552.2, 3117.8), (-1556.5, 3115.5)],
    # the labyrinth; two ends stop half a metre early, or park-hedges.js would leave out their last piece, too near the path
    [(-1593.2, 3096.9), (-1586.5, 3084.1)], [(-1584.9, 3080.8), (-1572.2, 3056)], [(-1576.7, 3089.2), (-1581.8, 3099.2)], [(-1580.2, 3094.2), (-1586, 3091.4)], [(-1585.6, 3100.3), (-1588.8, 3098.4), (-1586.6, 3094.2)],
    [(-1575.1, 3086.1), (-1572.9, 3081.6), (-1579.4, 3078.2)], [(-1572, 3078.1), (-1577.1, 3075.5), (-1575.1, 3071.7)], [(-1574.2, 3069.8), (-1572.4, 3066.2), (-1566.3, 3069.2)],
    [(-1565.6, 3065.7), (-1570.7, 3063), (-1569.3, 3060.2)], [(-1568.7, 3057.4), (-1562.3, 3060.3), (-1564, 3063.7)],
]
WALLS = [
    (21.8, (-1553.6, 3137.9), (-1545.5, 3121.8)), (22.2, (-1535.7, 3067.4), (-1530.3, 3056.2), (-1527.2, 3057.7)),
    (21.8, (-1548.9, 3119.7), (-1545.7, 3112.8), (-1550.9, 3110), (-1545.1, 3098.6), (-1550.5, 3095.8), (-1546.1, 3087.4), (-1544, 3088.4), (-1540.7, 3081.7), (-1545.4, 3079.3), (-1540.3, 3069.1), (-1537.6, 3070.5), (-1536.6, 3068.8)),
    (21.5, (-1554.3, 3062.8), (-1557, 3061.4)), (21.8, (-1545.3, 3060.1), (-1550, 3057.6)), (21.5, (-1556.1, 3073.5), (-1553.7, 3068.7), (-1556.5, 3067.2)), (21.7, (-1547.8, 3068.9), (-1545.2, 3070.1), (-1544.3, 3068.2)),
    (21.6, (-1556.1, 3082.7), (-1558.6, 3087.6)), (21.6, (-1554, 3098.8), (-1556.3, 3103.1), (-1560.5, 3100.9)), (21.5, (-1558.5, 3104.6), (-1564, 3101.8), (-1560.4, 3094.6)), (21.3, (-1567.7, 3095.3), (-1570.3, 3100.5)),
    (21.6, (-1552.6, 3118.6), (-1556.9, 3116.5), (-1558.2, 3119)), (21.5, (-1558.5, 3122.8), (-1555.4, 3124.3)), (21.3, (-1560.7, 3112.2), (-1564.2, 3110.3)),
    # seats on the slope above, looking down at the stage
    (24.1, (-1529.1, 3076.2), (-1531, 3075.3), (-1534, 3081.1), (-1532.2, 3082.1)), (25.6, (-1529.5, 3094.3), (-1531.5, 3093.3), (-1528.9, 3088), (-1526.8, 3089.1)), (26.1, (-1528.9, 3100.4), (-1531.6, 3105.7), (-1530, 3106.5)),
    (25.1, (-1522.3, 3077), (-1519.6, 3071.7), (-1517.1, 3073)), (26.6, (-1522.4, 3093), (-1519.8, 3087.6), (-1517.8, 3088.6)), (21.6, (-1555.2, 3150.8), (-1558.7, 3157.7), (-1555.3, 3159.4)),
]
MADE, THICK, HIGH = "concrete", 4, 5  # as cemetery-walls.js calls it; dm; dm above the ground, all of them within a hand

# Where the paths run now, by what they were in the map: their first and last point there, dm. None: gone. CUT: the points of the map's line that are left out;
# in the yard nothing but white lines shows where people run, see src/yards/entrance-ground.js.
BASIN = [(-1668, 3071.8), (-1640, 3067.3), (-1577.5, 3057.8), (-1582.6, 3069), (-1606, 3114), (-1607.5, 3117), (-1619.4, 3140), (-1624.2, 3149), (-1636, 3130), (-1662.6, 3089.3), (-1668, 3071.8)]
PATHS = {
    # above the wall at the foot of Skansberget, not through the hedge on it
    (-5919, -12244, -5962, -12954): [(-591.9, 1224.4), (-589.6, 1230.6), (-587.9, 1235.2), (-587.4, 1238), (-587.6, 1243.8), (-588.6, 1253.2), (-589.6, 1258), (-591, 1265.9), (-592.7, 1281), (-593.4, 1290), (-596.2, 1295.4)],
    (-16149, -31260, -15884, -30688): [*BASIN[7:], *BASIN[1:3]],
    (-15719, -30461, -16242, -31893): [(-1577, 3052.5), *BASIN[2:8], (-1624.3, 3176.9)],
    (-15919, -31233, -16086, -31146): [(-1591.9, 3123.3), BASIN[5]],
    (-16332, -31257, -16613, -31457): [BASIN[8], (-1661.3, 3145.7)],
    (-16598, -30865, -16877, -31069): [BASIN[9], (-1687.7, 3106.9)],
    (-16744, -30608, -16644, -30741): [(-1674.4, 3060.8), BASIN[0]],
    (-14553, 18648, -13360, 18467): [(-1455.3, -1864.8), (-1443, -1868.7), (-1429, -1870.4), (-1413, -1870.6), (-1398, -1870), (-1386, -1867.6), (-1368, -1863), (-1353, -1858), (-1336, -1846.7)],  # in Fjärdingsparken
    (-16222, -31769, -15669, -30425): None,  # a drive
    (3976, -2308, 3657, -4176): [(397.6, 230.8), (393.7, 232.9), (389.2, 236.1), (386.9, 238.3), (384.6, 240.9), (383.7, 242.8), (383.2, 244.8), (383.2, 246.7), (383.5, 251.8), (384, 254.5), (385.3, 259),
                                 (385.7, 268.2), (384, 275.8), (386, 288.3), (391.3, 327.8), (392.5, 341.2), (392.9, 344.9), (391, 357.8), (379.8, 378.9), (374.3, 386), (362.7, 398.1),
                                 (362.8, 406), (364.1, 411.9), (365.7, 417.6)],  # in Trädgårdsföreningen: the map had it 1.5 m too far east, on the surveyed fence beside it
    (-15439, -30508, -15670, -31037): None,  # across the pads and walls of the yard
    (-1320, -3071, -218, -3072): [(-132, 307.1), (-117.7, 314.7), (-102.7, 314), (-97.9, 316.3), (-93.2, 318.1), (-86.9, 318.4), (-78.5, 316.7), (-72.6, 312.6), (-57.4, 305.8), (-52.5, 297.6), (-37.3, 302.6), (-33.9, 303.7)],  # by the cathedral: up to the paving
    (-18557, -27418, -18364, -27482): None,  # in the orchard, see ROUNDS
    (-18360, -28511, -17993, -29260): None,  # three across the gravel of FIELD, where nothing marks a way
    (-18360, -28511, -18332, -29869): None,
    (-17993, -29260, -17734, -29794): None,
    (-18929, -28699, -18946, -28699): None,  # a ring in the round place, and the piece that closes it
    (-18946, -28699, -18929, -28699): None,
    (-15598, -30601, -15470, -30750): [(-1559.8, 3060.1), (-1554.8, 3052.3)],
}
CUT, LANES_END = (-15783, -30979, -16946, -32186), (-1560.4, 3137)
PLOTS = (-1158, 3468)  # the kitchen gardens in Änggården: the shade of the wood on them had been taken for evergreens
PAVED = [[(-1571.9, 3046.1), (-1577, 3052.5)], [(-1624.3, 3176.9), (-1624.2, 3189.3)]]  # both ends of the walk, across the pavement and the lane: asphalt
CROSSED = [[(1371.5, -572.5), (1366, -577), (1352, -588), (1344, -594.4), (1335, -602.5)], [(1351, -588.8), (1340, -578), (1330, -568), (1321.5, -560.5)]]  # the gravel paths of the walled cemetery by the railway at Svingeln, by the photo: its graves stand along them
BIRCHES = [(-1655, 3090), (-1640, 3070), (-1613, 3066), (-1600, 3086), (-1613, 3114), (-1636, 3118)]  # weeping birches round the basin, older than the park
MORE = [(-1649.8, 3090.2)]
FELLED = [(-1579.2, 3100.4), (-1589.6, 3120.4), (-1620, 2363.6), (-1640, 2204.8), (-651.6, 2740.4), (-650, 2745.2),
          (2314.4, 2783.6), (2324.4, 2802.4), (2328.4, 2816.4), (2339.6, 2834.4), (2351.6, 2863.6), (2358.4, 2878.4), (3794.4, -510.4), (3799.2, -500.8)]
# On the lane and beside it, in the pens, on the lawn by Botaniska's glasshouses, on bare ground between railway and motorway, and in a car park: nothing stands there

# Woods up to the street and the plots, where the map's wood ends too early, and gaps in it. The western side of Sanna is the edge of the map.
WOODS = {
    "Eklandagatan": [(1143, 1524), (1147, 1528), (1157.6, 1536), (1165.6, 1549), (1172, 1563.6), (1176, 1577), (1174, 1584), (1162, 1594), (1157.6, 1608), (1145, 1623), (1132, 1629), (1100, 1640), (1100, 1500), (1114, 1506), (1130, 1529)],
    "Jungmansgatan": [(-1300, 1580), (-1229, 1580), (-1225, 1619), (-1211, 1640), (-1229, 1649), (-1228, 1661), (-1214, 1670), (-1213, 1678), (-1217, 1692), (-1219, 1713), (-1225.5, 1722), (-1228, 1735), (-1230.5, 1750), (-1235, 1762), (-1239, 1771), (-1274, 1775), (-1300, 1775)],
    "Toltorp, a ravine": [(405, 4060), (440, 4060), (455, 4100), (458, 4141), (425, 4141), (412, 4100)],  # and on, beyond the edge: SEEN in outer_woods.py
    "Toltorp, a thicket": [(1722, 4133), (1815, 4136), (1820, 4141), (1722, 4141)],
    "A slip road in the east": [(3202, -1933), (3375, -1936), (3381, -1930), (3361, -1916), (3346, -1910), (3302, -1911), (3232, -1919), (3204, -1924)],  # between the railway yard and the slip road
    "Lundby": [(-2455, -468), (-2440, -470), (-2420, -476), (-2408, -474), (-2407, -468), (-2409, -453), (-2416, -436), (-2391, -433), (-2386, -430), (-2386, -416), (-2396, -403), (-2427, -403), (-2453, -416), (-2468, -434), (-2467, -438), (-2452, -439), (-2451, -460)],
    "Säveån": [(3413, -2495), (3444, -2507), (3478, -2515), (3530, -2517), (3574, -2522), (3622, -2538), (3649, -2526), (3632, -2495), (3601, -2488), (3574, -2461), (3543, -2480), (3523, -2483), (3489, -2470), (3471, -2471), (3448, -2451), (3410, -2451)],  # the southern bank
    "The rock by Snoilskygatan": [(2765, -605), (2798, -603), (2820, -586), (2839, -575), (2836, -562), (2795, -562), (2794, -556), (2779, -548), (2760, -537), (2746, -540), (2744, -562), (2746, -581)],
    "The slope by Celsiusgatan": [(-2840, 392), (-2827, 394), (-2823, 421), (-2824, 435), (-2823, 459), (-2824, 484), (-2842, 494), (-2843, 470), (-2844, 443), (-2842, 415)],
    "Between tram and street": [(3412, 119), (3412, 89), (3415, 58), (3413, 40), (3394, 39), (3394, 53), (3397, 82), (3403, 121)],
    "Along the tram": [(3412, 400), (3385, 458), (3379, 477), (3391, 469), (3410, 442), (3420, 409), (3421, 376)],
    "A grove by Humlegårdsgatan": [(2268, 734), (2290, 736), (2290, 754), (2280, 768), (2255, 770), (2255, 748), (2268, 745)],
    "The ruin at Klippan, east": [(-3543, 1944), (-3524, 1942), (-3520, 1915), (-3524, 1898), (-3546, 1902), (-3546, 1905), (-3544, 1904), (-3540, 1912), (-3539, 1911), (-3530, 1913), (-3533, 1932), (-3544, 1930)],
    "The ruin at Klippan, west": [(-3555, 1884), (-3570, 1890), (-3563, 1910), (-3576, 1915), (-3585, 1920), (-3579, 1926), (-3588, 1934), (-3577, 1946), (-3574, 1946), (-3568, 1930), (-3567, 1920), (-3556, 1903), (-3554, 1884)],
    "The ruin at Klippan, north": [(-3554, 1884), (-3533, 1883), (-3543, 1892), (-3548, 1900), (-3551, 1901)],
    "The ruin at Klippan, north-east": [(-3546, 1901), (-3541, 1892.5), (-3530, 1886), (-3521, 1887), (-3513, 1897), (-3511, 1914), (-3514, 1922), (-3519, 1922), (-3520, 1915), (-3524, 1898)],
    "Between slip road and street": [(-4180, 3450), (-4165, 3446), (-4140, 3452), (-4133, 3470), (-4134, 3487), (-4148, 3492), (-4158, 3493), (-4180, 3490)],
    "South of the fen": [(3711, 1801), (3740, 1801), (3750, 1821), (3758, 1830), (3758, 1880), (3700, 1880), (3700, 1835), (3707, 1818)],
    "The hill by Sannegårdshamnen": [(-2697, 262), (-2680, 230), (-2672, 185), (-2640, 172), (-2612, 180), (-2590, 222), (-2570, 262), (-2545, 285), (-2530, 320), (-2512, 335), (-2500, 370), (-2493, 420), (-2510, 440), (-2512, 480), (-2540, 505),
                                      (-2580, 512), (-2600, 512), (-2620, 508), (-2627, 470), (-2627, 430), (-2627, 368), (-2650, 364), (-2672, 352), (-2680, 330), (-2690, 300)],
    "Sanna": [(-3892, 2522), (-3914, 2523), (-3935, 2538), (-3950, 2555), (-3936, 2572), (-3934, 2590), (-3946, 2612), (-3962, 2630), (-3971, 2638), (-3971, 2694), (-3902, 2654)],
}
# Closed belts of old trees round Trädgårdsföreningen, over bare earth and leaves where the map has lawn: along the moat in the west, towards Nya Allén in the east and south,
# along the canal in the north, and round the paths south of the Palm House. The last: Molinsparken.
BELTS = [
    [(516, 37), (509, 49), (494, 61), (497, 80.5), (477.5, 104.5), (463, 114), (439, 129.6), (413, 145), (393.6, 159.6), (377, 183.5), (368.5, 207.5), (371, 220), (375.7, 251), (374.5, 294), (378, 339.6), (375.7, 358.7),
     (349, 378), (362, 402), (392.5, 385), (409, 371), (411.6, 342), (407, 313), (411.6, 287), (414, 270), (431, 246), (441.6, 235), (441.6, 203), (435.6, 188), (422, 181), (418.8, 169), (420, 157), (417.6, 150), (439, 145),
     (453.5, 147.6), (470, 145), (496.7, 143), (498, 121), (505, 102), (513.4, 75.7), (517, 59), (518, 40)],
    [(637, 115), (639, 163), (634.5, 194), (627, 218), (613, 249), (598.6, 278), (591, 286), (589, 271), (582, 259), (582, 230), (589, 211), (601, 208.5), (613, 201), (622.5, 187), (623.7, 163), (620, 129), (622.5, 115)],
    [(627, 29), (639, 34), (639, 115), (632, 115), (632, 86.7), (626, 60), (622.5, 41)],
    [(483.5, 330), (503, 356), (469, 383), (436, 397), (407, 423), (395, 426), (428.5, 397), (450, 380), (469, 361)],
    [(517, 0.4), (553, 0.4), (589, -0.8), (620, 6.4), (627.3, 29), (617.7, 14.8), (589, 7.6), (572, 10), (553, 14.8), (541, 18.4), (531.5, 19.6), (514.7, 12.4)],
    [(517, 220), (546, 239.6), (545, 256), (526.7, 259), (512, 232)],
    [(477.5, 207), (496, 207), (496, 236), (486, 236), (477, 215)],
    [(239, 1113.5), (277, 1114.5), (282.5, 1125), (285, 1137), (312, 1165), (314, 1181.6), (304, 1181.6), (285.5, 1171.5), (279, 1161), (277, 1139), (261, 1138.6), (245, 1145), (240, 1131)],
    # both sides of the path under Masthuggskyrkan, mostly rock: heath as well (src/yards/park-ground.js)
    [(-1824, 943), (-1780, 941), (-1777, 985), (-1779, 1002), (-1773, 1012), (-1781, 1025), (-1792, 1038), (-1766, 1038), (-1761, 1055), (-1767, 1065), (-1784, 1071), (-1793, 1092), (-1812, 1099), (-1829, 1088), (-1833, 1050), (-1829, 1020), (-1822, 985), (-1827, 965)],
    [(-1756, 1014), (-1735, 1010), (-1710, 1029), (-1694, 1041), (-1684, 1060), (-1682, 1100), (-1700, 1111), (-1717, 1101), (-1724, 1093), (-1746, 1086), (-1753, 1070), (-1750, 1050), (-1758, 1030)],
    [(-1674, 2224), (-1662, 2225), (-1645, 2228), (-1625, 2232), (-1610, 2240), (-1610, 2262), (-1640, 2272), (-1666, 2272), (-1670, 2250)],  # south of the deer pen
]
# Slopes under brushwood of some 1 to 4 m on the photo, too low for the heights of canopy.py: they were lawns with a few trees. Between two rows of
# houses in the west of Masthugget, on both sides of the rock on Skansberget, and inside a turning loop of the trams.
# Then the hill of Skansen Lejonet, west and north of the tower, the edge of the reed bed at (1480, 2505), and the hollows between the rocks under Masthuggskyrkan.
THICKETS = [
    [(3380, 473), (3389.5, 474.6), (3389.5, 488), (3380, 495), (3367, 503), (3360, 504.6), (3360, 489), (3373, 482)],  # with red twigs, between tram and street
    [(-1275, 1372), (-1259, 1372), (-1256, 1386), (-1252, 1400), (-1252, 1425), (-1249, 1440), (-1247, 1465), (-1261, 1465), (-1266, 1440), (-1270, 1415)],
    [(-772, 1202), (-764, 1200), (-753, 1212), (-740, 1226), (-737, 1234), (-745, 1240), (-748, 1250), (-757, 1252), (-772, 1264), (-779, 1256), (-783, 1246), (-776, 1228)],
    [(-737, 1240), (-722, 1244), (-710, 1262), (-711, 1288), (-740, 1288), (-746, 1262), (-738, 1254)],
    [(523, 2911), (530, 2918), (531, 2945), (527, 2958), (505, 2960), (495, 2946), (505, 2937), (516, 2922)],
    [(1283, -795), (1300, -812), (1318, -822), (1330, -826), (1332, -812), (1322, -803), (1313, -790), (1310, -778), (1300, -772), (1285, -776)],
    [(1340, -836), (1362, -834), (1380, -826), (1384, -818), (1366, -816), (1354, -820), (1345, -824)],
    [(1500, 2482), (1512, 2478), (1520, 2500), (1518, 2530), (1505, 2535), (1500, 2520), (1505, 2505)],
    [(-1753, 1019), (-1735, 1014), (-1715, 1030), (-1700, 1042), (-1704, 1048), (-1720, 1042), (-1738, 1034), (-1750, 1034)],
    [(-1742, 1052), (-1730, 1046), (-1712, 1060), (-1700, 1080), (-1708, 1086), (-1725, 1070)],
    [(-1783, 985), (-1789, 1004), (-1800, 1020), (-1794, 1027), (-1783, 1016)],
    [(-1826, 1030), (-1800, 1037), (-1796, 1046), (-1814, 1052), (-1828, 1048)],
    [(-1800, 1052), (-1778, 1056), (-1788, 1070), (-1798, 1086), (-1810, 1074)],
]
STEMS = 3.6  # m between two bushes in them
TIP = [(-3208, 458), (-3185, 450), (-3156, 455), (-3150, 475), (-3155, 500), (-3166, 514), (-3190, 527), (-3208, 527), (-3216, 510), (-3216, 480)]  # the southern tip of Bratteråsberget
# Low thin wood where canopy.py sees nothing, on the hill by Sannegårdshamnen: its top, and the rock on its south-western side; and on TIP. (m between two stems, outline)
THIN = [
    (5.5, [(-2650, 262), (-2620, 238), (-2592, 240), (-2573, 276), (-2547, 300), (-2532, 332), (-2518, 372), (-2516, 420), (-2532, 470), (-2545, 498), (-2572, 498), (-2572, 430), (-2582, 392), (-2598, 370), (-2628, 362), (-2640, 330), (-2652, 300)]),
    (9, [(-2628, 366), (-2616, 361), (-2599, 370), (-2582, 392), (-2572, 430), (-2572, 498), (-2612, 500), (-2622, 470), (-2616, 446), (-2628, 427)]),
    (7, TIP),
    # under the tall trees between Trädgårdsföreningen and Nya Allén, where the lawn could be seen from the street
    (6, [(600, 214), (618, 203), (621, 215), (612, 240), (597, 271), (592, 264), (596, 240), (598, 226)]),
    (8, [(625, 118), (636, 118), (637, 163), (632, 194), (624, 205), (621, 197), (625, 165)]),
]
ROUGH = [(-1984, -499), (-1978, -512), (-1960, -522), (-1900, -521), (-1822, -529), (-1822, -492), (-1900, -484), (-1984, -478)]  # long dry grass between the motorway and the port railway below Ramberget
UNMOWN = 12  # src/core/landuse-mesh.js
LEVELLED = [(2841, 3867), (2848, 3860.6), (2861, 3854.7), (2870.5, 3850), (2884.7, 3850), (2890.6, 3861.8), (2894.2, 3878.4), (2897.7, 3906.8), (2901.3, 3922.2), (2894.2, 3923.4), (2894.2, 3926.2), (2878.8, 3928.1),
            (2875.2, 3932.9), (2868.1, 3921), (2858.7, 3899.7), (2849.2, 3880.8)]  # a yard of gravel by the railway in Mölndal, off the photo of 2021: that of 2025 ends north of it
FEN = [(3666, 1757), (3667, 1770), (3673, 1778), (3677, 1791), (3672, 1800), (3680, 1810), (3673, 1824), (3678, 1838), (3679, 1858), (3684, 1864), (3687, 1880), (3695, 1880), (3698, 1852), (3699, 1832), (3707, 1818),
       (3711, 1800), (3740, 1800), (3756, 1820), (3758, 1805), (3745, 1795), (3735, 1783), (3729, 1770), (3722, 1762), (3700, 1757)]  # pale reeds beside the golf course by Delsjön
WEEDS = [[(-1899, 2729), (-1885, 2728), (-1872, 2722), (-1855, 2720), (-1851, 2722), (-1852, 2733), (-1859, 2738), (-1860, 2743), (-1869, 2748), (-1875, 2749.5), (-1893, 2749), (-1901, 2748), (-1902, 2740)],
         [(-1901, 2751), (-1893, 2751), (-1887, 2764), (-1875, 2786), (-1870, 2804), (-1874, 2809), (-1884, 2791), (-1898, 2762)]]  # tall and yellow, north and west of Slottsskogen's orchard
OPENED = [[(-1990, -560), (-1822, -560), (-1822, -480), (-1990, -480)], LEVELLED]  # no wood any more. The first: rough grass between the motorway and the railway, and a few saplings
# Gravel, an open place and allotments inside the map; beyond its eastern edge a pitch of reddish gravel without lines, and a nursery with beds on both sides of its sheds and its yard. (kind, outline); the later on top.
GROUND = [
    ("gravel", LEVELLED),
    ("gravel", [(-3713.9, 420.3), (-3693.9, 429.4), (-3701, 440.6), (-3710, 440.6), (-3721, 433.4)]),  # the open place at (-3703, 433)
    ("allotments", [(-2818.8, 3968.6), (-2802.5, 3967.7), (-2800.6, 3996.8), (-2813.4, 3999.5)]),
    ("gravel", [(4273.5, -309), (4302, -323), (4307, -320), (4316, -308), (4323, -287), (4329, -273), (4333.5, -261), (4327, -257), (4315, -257), (4301, -244), (4296, -251), (4293, -268), (4287, -288), (4280, -303)]),
    ("gravel", [(4044, -563), (4051, -554), (4056, -556), (4076, -544), (4071.5, -537.5), (4078, -520), (4082, -513), (4076, -508), (4066, -514), (4030.5, -542)]),
    ("allotments", [(4044, -563), (4050, -551), (4046, -544), (4059, -538), (4054, -532), (4070, -520), (4066, -514), (4048, -526), (4030.5, -542)]),
    ("allotments", [(4056, -556), (4076, -544), (4071.5, -537.5), (4053, -550)]),
]

# Fjärdingsparken on Hisingen, finished in November 2023: a mown meadow dug out to hold the rain of a cloudburst, with beds round it, and beds in pink gravel
# south of the path. The fenced rings of the survey (park-fences.json) in RINGS, x0, z0, x1, z1, are beds as well.
FJARDING = [
    ("meadow", [(-1445.7, -1892.7), (-1443.3, -1896.3), (-1440, -1899.7), (-1435.3, -1902.7), (-1429.3, -1905.3), (-1423.3, -1906.8), (-1417.3, -1907.5), (-1412, -1906.5), (-1406.7, -1904.1), (-1400, -1900.3), (-1395.3, -1897), (-1392, -1893.7), (-1390, -1890.8), (-1386.7, -1891.7), (-1386, -1886.7), (-1383.7, -1880.7), (-1387, -1880.7), (-1387.7, -1876), (-1390, -1870.1), (-1394.7, -1871.2), (-1400, -1872), (-1410, -1872.8), (-1420, -1873.3), (-1430, -1873.7), (-1436.7, -1873), (-1442.7, -1871.9), (-1445.7, -1876), (-1447.7, -1882), (-1447.3, -1887.3)]),
    ("gravel", [(-1443.3, -1862.3), (-1437.3, -1860.3), (-1424.7, -1855.7), (-1419.3, -1854.6), (-1412, -1855.9), (-1406.7, -1853.7), (-1406.7, -1850.3), (-1412, -1847), (-1422.7, -1844.3), (-1434.7, -1842.1), (-1444, -1841), (-1446.7, -1838.6), (-1454.7, -1838.3), (-1457.1, -1845), (-1455.7, -1851.7), (-1450.7, -1855), (-1448, -1859)]),
    ("flowerbed", [(-1458.7, -1907.7), (-1430.7, -1907.2), (-1429.2, -1905.3), (-1435.3, -1902.7), (-1440, -1899.7), (-1443.3, -1896.3), (-1445.7, -1892.7), (-1450, -1893.7), (-1455.7, -1896.3), (-1459, -1900), (-1459.3, -1904.7)]),
    ("flowerbed", [(-1405.3, -1905.5), (-1386.7, -1905), (-1378.7, -1904.7), (-1377.7, -1902.3), (-1381.3, -1900.7), (-1384.7, -1897.7), (-1386.7, -1893.3), (-1390, -1890.8), (-1392, -1893.7), (-1395.3, -1897), (-1400, -1900.3), (-1406.7, -1904.1)]),
    ("flowerbed", [(-1366, -1903.3), (-1350.3, -1903), (-1346.4, -1903), (-1346.4, -1888), (-1352.7, -1892), (-1356.7, -1897), (-1362, -1900.7)]),
    ("flowerbed", [(-1387, -1880.7), (-1383.7, -1880.7), (-1381.3, -1878), (-1376.7, -1874), (-1371.3, -1871.3), (-1365.3, -1869.9), (-1362.8, -1869.3), (-1361.7, -1862.5), (-1367.3, -1864.3), (-1377.3, -1867.7), (-1390, -1870.1), (-1387.7, -1876)]),
]
# The west of Slottsskogen: two yards of the animal park, and in the orchard two rounds of grey gravel, one with a path of its own that nobody can see on the photo.
YARDS = [
    ("gravel", [(-1588, 2131), (-1580, 2129.5), (-1571, 2130.5), (-1563, 2133), (-1561.6, 2138), (-1565, 2146), (-1569, 2150), (-1569.4, 2143.6), (-1569.8, 2138.6), (-1585, 2138.4), (-1588, 2139.6)]),
    ("gravel", [(-1549.5, 2162.5), (-1543, 2164), (-1531, 2166), (-1526, 2168.5), (-1521.6, 2173), (-1519.6, 2184), (-1534, 2185.6), (-1543.5, 2185.8), (-1545.6, 2177), (-1548, 2169)]),
]
# Botaniska, by the photo of 2021 (its shade is lighter): the beds of the formal garden that the map lacks (the one in the south-west lies in shade: drawn as the mirror of its
# neighbour), and the planted rockeries on both sides of it.
BOTANISKA = [
    ("flowerbed", [(-763.5, 2942.2), (-757, 2940.8), (-748.4, 2939.2), (-748.2, 2943.6), (-763, 2946.4)]),
    ("flowerbed", [(-762, 2951), (-747.4, 2948), (-744, 2950), (-749, 2951), (-761.4, 2953.4)]),
    ("flowerbed", [(-712.4, 2942.6), (-711.4, 2939.8), (-700.4, 2936), (-699.2, 2938), (-706, 2940.6)]),
    ("flowerbed", [(-730.6, 2946), (-728.8, 2952), (-733.4, 2951.6)]),
    ("flowerbed", [(-724.8, 2945.2), (-720.6, 2947.6), (-721.2, 2949), (-724.2, 2950)]),
    ("flowerbed", [(-765.4, 2938.2), (-749, 2935.2), (-744, 2931.4), (-743.8, 2930.2), (-749, 2933.4), (-766, 2936.6)]),
    ("flowerbed", [(-728, 2925.2), (-722, 2925.4), (-716, 2927.2), (-714.2, 2928.2), (-708.6, 2925.6), (-709, 2924.4), (-714, 2926.4), (-722, 2924.4), (-728, 2924.4)]),
    ("flowerbed", [(-740.6, 2952.8), (-736, 2954.2), (-731, 2954.4), (-727.4, 2953.8), (-726.6, 2956.6), (-731, 2957.8), (-737, 2957.4), (-741, 2955.8)]),
    ("flowerbed", [(-724.4, 2953.2), (-719, 2951.4), (-714, 2947.6), (-711.6, 2945), (-706, 2943), (-697, 2940.2), (-695, 2941), (-702, 2944), (-710, 2946.8), (-714, 2950.4), (-718, 2953.4), (-723.6, 2956)]),
]
ROUNDS = [((-1855.8, 2741.8), 4.2), ((-1883.2, 2756.8), 3.1)]
# The big gravel field in the south-west of Slottsskogen and the two round places beside it. Every lawn round them is in the map, but not they themselves: they are what these outlines, drawn through the lawns, leave.
FIELD = [
    [(-1866, 2844.5), (-1859, 2839.6), (-1852, 2836.4), (-1844, 2833.2), (-1838, 2843), (-1836, 2850.2), (-1833, 2851.4), (-1825, 2850), (-1800, 2912), (-1799, 2924.4), (-1797.6, 2929.4), (-1785, 2935),
     (-1755, 3015), (-1749.4, 3024.4), (-1748, 3028), (-1745, 3034), (-1750, 3040), (-1757, 3042), (-1761, 3042.6), (-1765, 3050), (-1795, 3053), (-1798, 3048), (-1801, 3046), (-1803.4, 3043), (-1808, 3042),
     (-1812.5, 3033), (-1812, 3030.6), (-1816, 3027), (-1825, 3024), (-1835, 3000), (-1836.6, 2992.6), (-1838.4, 2988.4), (-1845, 2985), (-1862, 2950), (-1872, 2925), (-1873, 2908.6), (-1873.6, 2905), (-1876, 2900),
     (-1880, 2880), (-1878, 2860), (-1870, 2848)],
    [(-1898, 2843), (-1889, 2841), (-1886, 2843.4), (-1884, 2849), (-1880.4, 2855), (-1880, 2864), (-1883, 2872), (-1889, 2877), (-1896.4, 2877.6), (-1899.4, 2878.4), (-1906, 2876), (-1912, 2868), (-1912.4, 2856), (-1908, 2850), (-1903, 2845)],
    [(-1857, 2834), (-1846, 2834), (-1845.6, 2824), (-1850, 2823.4), (-1857, 2825)],
]
KNOLL = [(-2077, 1580), (-2068, 1572), (-2050, 1564), (-2045, 1568), (-2039, 1583), (-2034, 1593), (-2044, 1596), (-2052, 1592), (-2060, 1598), (-2068, 1596)]  # bare rock and brown grass in the court of Borgen
GRAVEL_PATHS = {(12686, -2719)}  # asphalt in the map: the eastern avenue to Stora Katrinelund, by where it begins
STARTS = {(-18932, -28533): (-18872, -28436), (-19003, -28665): (-18980, -28765)}  # two paths ran on into the western round place: their first point in the map, and now
DOGS = [(-1756, 2027), (-1746, 2027), (-1756, 2050)]  # in both halves of the dog park by Slottsskogsvallen's pitches: gravel, not lawn
# Liseberg: a planted strip of 1.7 m between the lawns and the main walk, by the outer edge of each, and the round bed at its beginning. Its hedge: src/yards/liseberg-beds.js
WALK_BEDS = [[(1424.5, 1158.4), (1432.4, 1158.9), (1434.4, 1161.8), (1445.4, 1164.9), (1453.4, 1180.6), (1464.4, 1198.5), (1468.4, 1206.5)], [(1473, 1215), (1479.2, 1227.5)]]
SOWN = [shapely.LineString(p).buffer(1.7, single_sided=True, join_style="mitre").exterior.coords[:-1] for p in WALK_BEDS] + [shapely.Point(1428.4, 1165.4).buffer(4, 5).exterior.coords[:-1]]
KINDS = {  # trees that are something else than the photo made of them, or that it did not find: a Lombardy poplar some 20 m high, by its shadow, and in Azaleadalen low evergreen bushes, by the heights of canopy.py
    "poplar": [(-1901.2, 2289.2)],
    "birch": [(-2051.6, 1567.2), (-2046.4, 1574), (-2042.4, 1582.8), (-2038.4, 1590.8), (-2069.6, 1577.2), (-2066, 1590)],  # in the court of Borgen
    # Crowns on the castle hill at Klippan, off the photo of 2021
    "broad": [(-3557.6, 1900), (-3553.6, 1888), (-3548.8, 1893.2), (-3566, 1908), (-3536, 1897.2), (-3540, 1906), (-3526.4, 1890.8), (-3528.4, 1900), (-3531.6, 1917.2), (-3529.2, 1924), (-3536, 1942.4), (-3554, 1935.2)],
    # Dark conifers in a row, off the photo and the heights: along the west of Västra kyrkogården, and by Storatorpsvägen.
    "cityneedle": [(-3360, 2732), (-3355.6, 2735.2), (-3355.6, 2747.2), (-3358, 2750), (-3354.4, 2752.4), (-3357.6, 2757.2), (-3355.2, 2763.2), (-3357, 2765.2), (-3354, 2769.6), (-3351.6, 2777.2), (-3350, 2783.2),
                   (3165.2, 797.2), (3169.2, 794.8), (3173.6, 796.4), (3178, 795.2), (3167.6, 801.6), (3172, 801.2), (3176, 799.6), (3164.4, 805.6), (3169.2, 807.2), (3173.6, 805.2)],
    "scrub": [(-1896.4, 2860.8), (-1786.4, 2342.4), (-1781.6, 2331.6), (-1781.2, 2338.8), (-1778.8, 2339.2), (-1772.8, 2341.6)],
}
# Playgrounds that src/yards/west-play.js lays by hand: the map's outline (its first corner, dm) takes in the lawns round them. The outline of what the photo shows, or None for nothing but lawn.
REDRAWN = {
    (-38962, -10213): [(-3893.5, 1022.7), (-3890.6, 1030.3), (-3888.4, 1031.7), (-3885.5, 1037.4), (-3883.3, 1039.3), (-3883.1, 1041.4), (-3880.9, 1042.9), (-3865.0, 1028.7), (-3863.6, 1028.0), (-3860.6, 1018.4), (-3860.2, 1015.2), (-3864.6, 1014.3), (-3865.8, 1015.7), (-3867.6, 1016.1), (-3869.9, 1014.7), (-3874.1, 1014.3), (-3877.2, 1015.9), (-3884.2, 1016.3), (-3885.7, 1017.1), (-3889.4, 1017.3), (-3891.7, 1018.5)],
    (-35959, -10280): [(-3608.7, 1048.1), (-3608.7, 1049.8), (-3599.5, 1048.9), (-3597.1, 1047.3), (-3592.1, 1048.6), (-3590.6, 1050.1), (-3589.0, 1056.1), (-3587.4, 1057.8), (-3584.4, 1055.2), (-3575.8, 1053.0), (-3572.8, 1049.3), (-3574.0, 1033.8), (-3578.7, 1032.7), (-3592.5, 1034.2), (-3594.5, 1032.7), (-3594.9, 1028.4), (-3604.7, 1029.4), (-3604.4, 1045.7), (-3605.8, 1047.6)],
    (-34635, -10787): None,
    (-25896, -13792): None,
    (-25876, -18524): None,
    (-38108, 4221): None,
    (26333, -2231): None,
    (-28348, -22586): None,
    (-28089, -22129): [(-2822.7, 2224.3), (-2818.3, 2231.7), (-2811.2, 2227.7), (-2804.0, 2220.5), (-2809.2, 2213.9)],
    (-36442, 10876): None,
    (-36355, 10536): [(-3649.5, -1063.9), (-3644.3, -1055.1), (-3638.3, -1054.8), (-3636.2, -1056.2), (-3639.2, -1067.5), (-3644.0, -1072.3)],
    (-23627, 10180): [(-2384.5, -1037.9), (-2383.3, -1032.8), (-2383.5, -1026.8), (-2380.9, -1025.9), (-2378.4, -1026.3), (-2367.5, -1021.1), (-2362.2, -1019.8), (-2361.5, -1029.1), (-2366.4, -1044.1), (-2372.3, -1050.8), (-2379.0, -1042.1)],
    (-33908, -24828): [(-3388.0, 2476.4), (-3388.0, 2485.8), (-3385.5, 2487.6), (-3383.9, 2491.7), (-3381.6, 2493.4), (-3379.5, 2499.7), (-3361.6, 2499.7), (-3362.0, 2491.2), (-3366.1, 2484.3), (-3371.8, 2480.3), (-3378.9, 2480.7), (-3380.5, 2478.5), (-3384.5, 2475.2)],
}
CRUSHED = [("bare", [(1628, -2341), (1650, -2331), (1723, -2305), (1722, -2300), (1776, -2280), (1778, -2275), (1768, -2252), (1675, -2252), (1684, -2280), (1621, -2303), (1616, -2312)])]  # cleared land south of the bridges at Marieholm
RINGS = (-1450, -1895, -1400, -1838)


# The end of the drive to Lilla Änggården, from its yard to where the path crosses: gravel on the photo of 2025, a service road in the map, which is drawn as asphalt.
# What it is made of farther up cannot be seen under the trees.
GRAVELLED = (-11704, -33521), (-11543, -33275)

def flat(points):
    return dm([(x, -z) for x, z in points])


def ring(points):
    return shapely.Polygon([(x, -z) for x, z in points])


def bushes(area, step=STEMS):
    """Places all over an area, step m apart but in no rows, in dm."""
    x0, y0, x1, y1 = area.bounds
    x, y = (v.ravel() for v in np.meshgrid(np.arange(x0, x1, step), np.arange(y0, y1, step)))
    at = np.c_[x, y] + np.random.default_rng(46).uniform(0, step * 0.8, (len(x), 2))
    return [tuple(dm([p])) for p in at[shapely.contains_xy(area, at)]]


def once(areas):
    """Each outline once, the first of them, whatever marks it has."""
    first = {}
    for a in areas:
        first.setdefault(json.dumps(a["r"]), a)
    return list(first.values())


def main(raw="data-raw", data="public/data"):
    data = pathlib.Path(data)
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    save = lambda name, layer: (data / f"{name}.json").write_text(json.dumps(layer, separators=(",", ":")))

    layer = load("landuse")
    first = lambda c, x, z: next(o for o in layer["landuse"] if o["c"] == c and outline(o["r"]).contains(shapely.Point(x, -z)))
    basin = first("grass", -1650, 3091)["r"][0]  # what is new lies on top of everything (pack.py): the gravel leaves out the lawn round the basin
    corners = {tuple(o["r"][0][:2]): o for o in layer["landuse"] if o["c"] in ("playground", "grass")}
    for corner, shape in REDRAWN.items():
        o = corners.get(corner) or corners.get(tuple(flat(shape or [])[:2]))
        if not o:
            raise SystemExit(f"no playground begins at {corner}, nor at its new outline")
        o |= {"r": [flat(shape)]} if shape else {"c": "grass"}
    new = [("gravel", TRIANGLE, basin), ("gravel", LABYRINTH), ("gravel", COURT), ("gravel", YARD), ("grass", LAWN), *GROUND, *FJARDING, *CRUSHED, *YARDS, *BOTANISKA, *(("flowerbed", p) for p in SOWN)]
    ours = [{"r": [flat(p), *holes], "c": c, "new": 1} for c, p, *holes in new]
    in_rings = lambda p: RINGS[0] < p[0] / 10 < RINGS[2] and RINGS[1] < -p[1] / 10 < RINGS[3]
    ours += [{"r": [flat(shapely.Point(at).buffer(r, 6).exterior.coords[:-1])], "c": "gravel", "yard": 9, "new": 1} for at, r in ROUNDS]
    ours += [{"r": [flat(p)], "c": "meadow", "yard": UNMOWN, "new": 1} for p in (ROUGH, FEN, *WEEDS)]
    lawns = shapely.union_all([outline(o["r"]) for o in layer["landuse"] if o["c"] == "grass"])
    ours += [{"r": [dm(r.coords[:-1]) for r in (g.exterior, *g.interiors)], "c": "gravel", "new": 1} for p in FIELD for g in shapely.get_parts(ring(p).difference(lawns)) if g.area > 20]
    ours += [{"r": o["r"], "c": "gravel", "new": 1} for o in layer["landuse"] if o["c"] == "dog_park" and outline(o["r"]).intersects(ring(DOGS))]
    rings = [f["p"] for f in load("park-fences")["fences"] if f["p"][:2] == f["p"][-2:] and in_rings(f["p"])]
    ours += [{"r": [p[:-2]], "c": "flowerbed", "new": 1} for p in rings]
    earlier = lambda o: o.get("new") and o["c"] == "flowerbed" and in_rings(o["r"][0])  # as the survey had them before
    shape = lambda o: shapely.normalize(outline(o["r"]).simplify(0)).wkb  # the same area may begin at another corner
    mine = {shape(o) for o in ours}
    before = {id(o): at for o in layer["landuse"] if o.get("new") and (at := shape(o)) in mine}
    marks = {before[id(o)]: o["yard"] for o in layer["landuse"] if id(o) in before and o["c"] == "gravel" and "yard" in o}  # by gravel_tone.py: they stay
    ours = [o | {"yard": marks[at]} if o["c"] == "gravel" and (at := shape(o)) in marks else o for o in ours]
    items = [o for o in layer["landuse"] if id(o) not in before and not earlier(o)]
    old = 1 + items.index(first("park", -1560, 3080))  # not at the end, where every pull request meets
    layer["landuse"] = items[:old] + ours + items[old:]
    plots = outline(first("allotments", *PLOTS)["r"])
    pack.write_layer(data / "landuse.json", layer)

    layer = load("roads")
    segments = []
    for s in layer["segments"]:
        key = (*s["p"][:2], *s["p"][-2:])
        if key in PATHS and PATHS[key] is None:
            continue
        if key[:2] in GRAVEL_PATHS:
            s = s | {"s": 3}
        if key == CUT:
            south = next(i for i in range(0, len(s["p"]), 2) if s["p"][i + 1] < -LANES_END[1] * 10 and s["p"][i] < -15800)
            s = s | {"p": flat([LANES_END]) + s["p"][south:]}
        if key[:2] == GRAVELLED[0] and s["c"] == "service":
            at = next(i for i in range(0, len(s["p"]), 2) if tuple(s["p"][i:i + 2]) == GRAVELLED[1])
            segments.append({"t": s["t"], "c": "track", "p": s["p"][:at + 2], "new": 1})
            s = s | {"p": s["p"][at:]}
        if key[:2] in STARTS:
            at = next(i for i in range(0, len(s["p"]), 2) if tuple(s["p"][i:i + 2]) == STARTS[key[:2]])
            s = s | {"p": s["p"][at:]}
        segments.append(s | {"p": flat(PATHS[key])} if key in PATHS else s)
    ends = [{"t": "road", "c": "footway", "p": flat(p), "s": kind, "new": 1} for kind, lines in ((1, PAVED), (3, CROSSED)) for p in lines]
    layer["segments"] = segments + [s for s in ends if s not in segments]
    pack.write_layer(data / "roads.json", layer)

    layer = load("trees")
    round_basin = ring(BIRCHES)
    gone, more = ([tuple(flat([p])) for p in points] for points in (FELLED, MORE))
    stands = {kind: [q for q in zip(p[::2], p[1::2]) if q not in gone] for kind, p in layer["trees"].items()}
    birches = [q for kind, here in stands.items() if kind != "birch" for q in here if round_basin.contains(shapely.Point(q[0] / 10, q[1] / 10))]
    stands = {kind: here if kind == "birch" else [q for q in here if q not in birches] for kind, here in stands.items()}
    stands["scotspine"] = [q for q in stands["scotspine"] if not plots.contains(shapely.Point(q[0] / 10, q[1] / 10))]
    for kind, points in KINDS.items():
        here = [tuple(flat([p])) for p in points]
        stands = {k: [q for q in s if q not in here] if k != kind else s + [q for q in here if q not in s] for k, s in stands.items()}
    known = set(stands["birch"])
    stands["birch"] += [q for q in birches + more if q not in known]
    known = {q for here in stands.values() for q in here}
    stands["scrub"] += [q for step, p in [(STEMS, p) for p in THICKETS] + THIN for q in bushes(ring(p), step) if q not in known]
    layer["trees"] = {kind: [v for q in here for v in q] for kind, here in stands.items()}
    layer["groves"] = once(layer["groves"] + [{"r": [flat(p)]} for p in THICKETS + BELTS + [TIP, KNOLL]])  # brown leaves on the ground, not lawn
    for name, points in WOODS.items():
        wood = ring(points)
        near = [g for w in layer["woods"] if (g := outline(w["r"])).dwithin(wood, 1) and not g.equals_exact(wood, 0.1)]
        print(name, "touches", len(near), "woods")
        parts = [g for g in shapely.get_parts(wood.difference(shapely.union_all(near))) if g.area > 100]
        layer["woods"] = once(layer["woods"] + [{"r": [dm(r.coords[:-1]) for r in (g.exterior, *g.interiors)]} for g in parts])
    for p in OPENED:
        cut = lambda w: outline(w["r"]).intersects(ring(p).buffer(-1))
        left = lambda w: [{"r": [dm(r.coords[:-1]) for r in (g.exterior, *g.interiors)]} for g in shapely.get_parts(outline(w["r"]).difference(ring(p))) if g.area > 100]
        layer["woods"] = [part for w in layer["woods"] for part in (left(w) if cut(w) else [w])]
    pack.write_layer(data / "trees.json", layer)

    layer = load("canopy")  # it leaves out what no map called a wood
    tall = canopy.heights(pathlib.Path(raw), WEST, NORTH, KM * 1000, ORIGIN, M_LON, M_LAT, Remote)
    x, y = np.meshgrid(*(at + (np.arange(KM * 100) + 0.5) * canopy.SQUARE * way for at, way in ((WEST, 1), (NORTH, -1))))
    inside = shapely.contains_xy(shapely.union_all([ring(p) for p in WOODS.values()]), x, y)
    found = canopy.framed(canopy.squares(tall, np.empty((0, 2)), inside.repeat(canopy.SQUARE, 0).repeat(canopy.SQUARE, 1), WEST, NORTH), WEST)
    layer["rows"] = [{"h": "".join(b if a == "0" else a for a, b in zip(r["h"], f["h"]))} for r, f in zip(layer["rows"], found)]
    pack.write_layer(data / "canopy.json", layer)

    layer = load("cemetery-walls")
    ours = [{"s": MADE, "t": THICK, "p": [v for p in line for v in (*flat([p]), round((top - QUAY) * 10), HIGH, HIGH)]} for top, *line in WALLS]
    layer["walls"] = sorted([w for w in layer["walls"] if w["s"] != MADE] + ours, key=lambda w: w["p"])
    save("cemetery-walls", layer)

    here = lambda p: PARK[0] < p[0] / 10 < PARK[2] and PARK[1] < -p[1] / 10 < PARK[3]
    save("park-fences", {"fences": [f for f in load("park-fences")["fences"] if not here(f["p"])]})
    save("park-hedges", {"hedges": sorted([h for h in load("park-hedges")["hedges"] if not here(h)] + [flat(h) for h in HEDGES])})


if __name__ == "__main__":
    main(*sys.argv[1:])
