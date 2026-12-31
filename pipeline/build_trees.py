"""Real trees: every tree mapped in OpenStreetMap, and the outlines of woods (T02).

Usage: python3 -I pipeline/extract_overture.py data-raw land land_cover land_use buildings segments infrastructure water
       python3 -I pipeline/build_trees.py data-raw public/data

Writes trees.json and its packed twin trees.bin:
  trees: {kind: [x, y, x, y, ...]}  decimetres like every layer. kind: "broad" | "birch" | "needle" | "leafy" (neither birch nor conifer, by a photo) | "belt" (added between the mapped ones in a closed belt: BELTS) | "hornbeam", "maple", "lowmaple", "poplar" (by hand: HORNBEAMS, MAPLES, POPLARS) | "pollard", "low", "gean", "lime", "avenue" (ROWS) | "old" (ANCIENT) | "willow" (WILLOWS) | "smallwillow" (GOLDEN) | "alder" (at the very edge of water: alders(), RIVERSIDE) | "quay" (QUAY) | "bank" (KINDS in small_parks.py) | "any" (not mapped)
  woods: [{r: rings}]               forest and wood, which are only partly mapped tree by tree. After the mapped ones come
                                    those that only satellites have seen (ESA WorldCover 2021, 10 m), see seen_from_space()
Mapped tree rows become single trees where nobody has drawn those one by one.
"""
import gzip, json, pathlib, sys
import numpy as np
import pyarrow.parquet as pq
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_city import CLIP, lines, polys, proj_geom, rings, write

GRID = 4          # dm; trees are mapped from aerial photos, so finer positions would only cost download size
APART = 1.5       # m; closer than this it is the same tree mapped twice
ROW_STEP = 8.0    # m between the trees of a mapped row
HOUSE = 14.0      # m; nearer to a house than this it is a garden, not a wood
WILD = {"residential", "industrial", "nature_reserve", "strict_nature_reserve", "species_management_area"}  # land uses that can have woods in them
KNOLL = 22        # m; nobody mows or builds right beside bare rock, so a belt of trees this wide stands round it (seen at Dr Linds gata)
# Leafy places that satellites miss, read off air photos (docs/reference), m, north up. At Näckrosen the crowns touch round the court, the
# library and the pond, and only the lawn between them is open. The slope of Skateberget is one belt of trees from the houses down to the street
LEAFY = [
    shapely.Point(1025, -1236).buffer(50), shapely.Point(1102, -1312).buffer(55), shapely.Point(961, -1352).buffer(50),
    shapely.Polygon([(-1938, 12), (-1918, -2), (-1917, -62), (-1904, -72), (-1904, -112), (-1914, -138), (-1934, -166), (-1940, -150),
                     (-1922, -108), (-1938, -84), (-1950, -62), (-1974, -76), (-1962, -40), (-1943, -2)]),
]
# Trädgårdsföreningen: dense groups round open lawns, GROUPS in src/yards/park.js as well. Trees are added where there is room
PARK = [
    shapely.Polygon([(452, -137), (470, -131), (498, -121), (501, -128), (498, -140), (480, -145), (455, -146)]),
    shapely.Polygon([(495, -82), (508, -80), (512, -86), (505, -110), (480, -122), (455, -133), (425, -143), (445, -131), (470, -113), (485, -98)]),
    shapely.Polygon([(477, -205), (492, -204), (499, -212), (497, -228), (488, -238), (478, -222)]),
    shapely.Polygon([(508, -223), (520, -221), (530, -235), (550, -250), (546, -257), (530, -250), (514, -238)]),
    shapely.Polygon([(482, -345), (492, -316), (498, -330), (482, -362)]),
]
# Belts of old trees whose crowns close into one roof, traced from the city's aerial photo of 2025. The first two are
# GROUPS as well. Where they reach over the water, main() cuts them off at the bank
BELTS = [
    shapely.Polygon([(408, -146), (418, -157), (422, -176), (436, -193), (437, -238), (428, -258), (407, -268), (404, -312), (405, -345), (400, -374),
                     (384, -381), (377, -352), (374, -320), (367, -275), (373, -235), (367, -206), (383, -165)]),  # from the moat to the lawns
    shapely.Polygon([(632, -62), (641, -62), (643, -120), (640, -172), (631, -202), (615, -232), (602, -260), (577, -257), (578, -242), (590, -228), (598, -209),
                     (612, -204), (624, -188), (630, -165), (630, -120)]),  # along the fence to Nya Allén
    shapely.Polygon([(-32, -548), (-10, -541), (30, -546), (48, -556), (46, -566), (24, -560), (0, -560), (-14, -568), (-16, -590), (0, -602), (28, -604),
                     (52, -598), (66, -640), (62, -672), (30, -652), (-10, -622), (-42, -600), (-36, -572)]),  # Kungsparken, east of Raoul Wallenbergs Gata, round the open lawn
    shapely.Polygon([(-50, -625), (-20, -645), (10, -665), (35, -690), (20, -700), (-30, -716), (-70, -735), (-88, -748), (-75, -718), (-62, -690), (-48, -660)]),  # west of it
    shapely.Polygon([(-62, -622), (-52, -628), (-62, -655), (-80, -680), (-110, -697), (-150, -708), (-150, -700), (-110, -688), (-85, -670), (-70, -645)]),  # by the water there
    shapely.Polygon([(1471.5, -950), (1479, -950), (1478, -965), (1487, -985), (1491, -1000), (1498, -1020), (1505, -1030), (1510, -1042), (1515, -1055), (1523, -1066),
                     (1515, -1069), (1508, -1056), (1502, -1044), (1496, -1032), (1488, -1016), (1481, -1002), (1475, -986), (1472, -968)]),  # the bank before the exhibition hall, from its footbridge to Örgrytevägen
    shapely.Polygon([(1488, -1034), (1496, -1036), (1502, -1050), (1506, -1072), (1486, -1074), (1485, -1055)]),  # the grove at its south end
    shapely.Polygon([(240, -1120), (250, -1115), (260, -1113), (271, -1114), (280, -1120), (286, -1128), (285, -1137), (279, -1139), (272, -1136), (262, -1139), (256, -1146), (249, -1149),
                     (243, -1137)]),  # Molinsparken, north of its round lawn
    shapely.Polygon([(363, -513), (368, -505), (376, -500), (384, -508), (393, -517), (386, -522), (372, -531.5), (366, -527)]),  # the corner between Avenyn, Parkgatan and Södra Vägen, north of its path
]
# Gibraltargatan: the strip between the large car park and the street, dense in the same photo; only every other tree of it is mapped
STRIP = shapely.LineString([(785, -1962), (799, -1988), (814, -2021), (831, -2053), (846, -2087), (862, -2120), (872, -2145)]).buffer(3.8, cap_style="flat")
# Woods that a photo shows to be closed and without conifers: the outline as in src/yards/thicket.js, and the hill round it, where no trees are added
HILLS = [
    (shapely.Polygon([(-700, -1078), (-683, -1079), (-655, -1119), (-629, -1132), (-590, -1215), (-618, -1222), (-609, -1234), (-601, -1270), (-619, -1259), (-615, -1293),
                      (-642, -1291), (-650, -1255), (-655, -1233), (-664, -1200), (-673, -1180), (-690, -1160), (-705, -1130)]),
     shapely.box(-840, -1378, -563, -1062)),  # Skansen Kronan
]
HILL_ROOM = 4.0   # m between the trees on a hill closed with thin ones
# Bratteråsberget: a closed wood of thin birches, aspens and oaks down to the roads, no conifers (the city's aerial photo of 2025)
MIXED = (shapely.Polygon([(-3175, -238), (-3154, -274), (-3161, -293), (-3142, -302), (-3126, -336), (-3122, -368), (-3142, -381), (-3143, -398), (-3123, -418), (-3130, -441), (-3140, -472), (-3160, -475), (-3181, -472), (-3199, -465), (-3205, -441), (-3199, -412), (-3208, -408), (-3216, -427), (-3232, -431), (-3241, -370), (-3249, -342), (-3273, -325), (-3277, -313), (-3264, -296), (-3250, -285), (-3205, -254)]),
         ("birch", "leafy", "scrub", "leafy"))  # outline, sorts. crowns.py puts the city's surveyed trees in the place of these
# Thickets of birch, willow and bushes, 5 to 10 m high, traced from a drone photo (docs/reference/eriksberg.md); the same outlines as in
# src/yards/thicket.js. Satellites miss them, so they are woods here as well. Then the pines and the old trees that stand out in that photo
THICKETS = [
    shapely.Polygon([(-2915, -323), (-2925, -294), (-2935, -274), (-2940, -262), (-2942, -247), (-2938, -226), (-2958, -226), (-2964, -246), (-2958, -256),
                     (-2952, -266), (-2942, -288), (-2929, -322), (-2917, -350)]),  # Eriksberg, between the drive and Celsiusgatan
    shapely.Polygon([(-2860, -373), (-2879, -340), (-2905, -331), (-2915, -329), (-2917, -350), (-2902, -357), (-2868, -379)]),  # the end of the ridge
    shapely.Polygon([(-2881, -315), (-2890, -318), (-2898, -300), (-2907, -286), (-2915, -270), (-2922, -258), (-2926, -247), (-2927, -228), (-2918, -228),
                     (-2916, -248), (-2909, -265), (-2900, -281), (-2892, -295)]),  # above the busway
    shapely.Polygon([(-2840, -358), (-2861, -342), (-2876, -334), (-2874, -341), (-2858, -366), (-2844, -388), (-2833, -388)]),  # north of the office
    shapely.Polygon([(-2961, -340), (-2976, -331), (-2979, -310), (-2972, -310), (-2965, -328)]),  # west of the car park
    shapely.Polygon([(-2970, -286), (-2981, -286), (-2981, -272), (-2977, -258), (-2969, -260), (-2968, -276)]),
]
# The hill under Masthuggskyrkan, read off the city's aerial photo of 2025: closed growth down both flanks, and the hollows on top, where only low bushes
# grow (HOLLOWS in src/yards/thicket.js; no trees are added). The last of the flanks is on Bratteråsberget. crowns.py takes the bare rock away in all of them
FLANKS = [
    shapely.Polygon([(-1838, -1088), (-1820, -1084), (-1806, -1090), (-1800, -1100), (-1796, -1115), (-1797, -1145), (-1802, -1158), (-1804, -1175), (-1800, -1190), (-1802, -1200), (-1818, -1196), (-1822, -1188), (-1826, -1172), (-1826, -1132), (-1831, -1112), (-1838, -1105)]),  # the hill under Masthuggskyrkan: down to the houses in Bangatan
    shapely.Polygon([(-1778, -962), (-1770, -968), (-1757, -979), (-1746, -988), (-1730, -1000), (-1712, -1006), (-1706, -1012), (-1707, -1030), (-1720, -1034), (-1746, -1036), (-1753, -1020), (-1752, -1003), (-1762, -1000), (-1764, -1010), (-1776, -1010), (-1780, -1000), (-1781, -985)]),  # its slope to the north-east
    shapely.Polygon([(-1833, -968), (-1822, -972), (-1818, -985), (-1825, -1000), (-1832, -1004)]),  # and to the north-west
    shapely.Polygon([(-1838, -1052), (-1826, -1052), (-1822, -1066), (-1812, -1064), (-1806, -1072), (-1804, -1088), (-1820, -1084), (-1828, -1076), (-1838, -1074)]),  # above the yards
    shapely.Polygon([(-1752, -1156), (-1744, -1157), (-1740, -1168), (-1743, -1180), (-1750, -1178), (-1753, -1168)]),  # by the bend of the street
    shapely.Polygon([(-1672, -1095), (-1661, -1095), (-1659, -1126), (-1668, -1126), (-1671, -1110)]),  # by the allotments
    shapely.Polygon([(-3216, -446), (-3205, -466), (-3191, -466), (-3191, -483), (-3196, -500), (-3213, -499), (-3218, -472)]),  # Bratteråsberget: between the rocks of its south end
]
HOLLOWS = [
    shapely.Polygon([(-1779, -1047), (-1768, -1050), (-1767, -1066), (-1777, -1064)]),
    shapely.Polygon([(-1761, -1064), (-1753, -1064), (-1751, -1079), (-1759, -1080)]),
    shapely.Polygon([(-1801, -1016), (-1794, -1016), (-1792, -1034), (-1800, -1040)]),
    shapely.Polygon([(-1713, -1098), (-1704, -1098), (-1705, -1116), (-1712, -1116)]),
    shapely.Polygon([(-1711, -1142), (-1704, -1142), (-1703, -1160), (-1711, -1164)]),
    shapely.Polygon([(-1700, -1167), (-1691, -1172), (-1686, -1182), (-1692, -1187), (-1701, -1177)]),
    shapely.Polygon([(-1799, -1056), (-1788, -1053), (-1785, -1064), (-1796, -1072)]),
    shapely.Polygon([(-1728, -1040), (-1712, -1040), (-1700, -1052), (-1706, -1062), (-1722, -1052)]),
    shapely.Polygon([(-1800, -1176), (-1786, -1172), (-1770, -1176), (-1772, -1184), (-1788, -1184), (-1798, -1192)]),
]
THICKETS += FLANKS
PINES = [(-2849, -347), (-2867, -338), (-2850, -371), (-2843, -363), (-2857, -347), (-2874, -337), (-2853, -357), (-2846, -379), (-2861, -352), (-2919, -372)]
# The Botanical garden's mirror pool (docs/reference/botanic-pool-ship-hotel.md): the egg-shaped hornbeams along both sides, where trees are mapped, and
# above the steps two Japanese maples, a tall one and a low one before it, where the city's aerial photo of 2025 shows round crowns in the line of sight
HORNBEAMS = [(-958.0, -2713.2), (-947.2, -2721.6), (-937.2, -2729.6), (-968.8, -2727.2), (-957.2, -2734.0)]
MAPLES = [(-909.6, -2752.0), (-918.5, -2751.0)]
# Bjurslätts Torg: tall and as narrow as poplars, some 5 m wide, by their shadows in the city's aerial photo of 2025; mapped, but not as what they are
POPLARS = [(-2394.4, 2484), (-2394.8, 2479.2), (-2392.8, 2473.6), (-2390.4, 2468.8), (-2378.8, 2462.4), (-2367.2, 2464.4), (-2358.8, 2485.6), (-2357.6, 2479.6)]
# Rows of one shape (y north): Östra Hamngatan's limes, cut back to the same knots (docs/reference/stora-nygatan-ostra-hamngatan.md), and the low, broad
# trees before the ground floors on both sides of the stops at Kungsportsplatsen. Olskroken, from the city's aerial photo of 2025 and docs/reference/margarine-works.md:
# the cherries on the north side of Ejdergatan, crown to crown, and the six large ones of Svangatan's limes. The canopy map has the cherries uneven and mostly too low, and hardly sees the limes.
# Vasagatan's middle walk from Haga to where the young trees before Avenyn begin: its two rows of old limes, block by block, without the three planted lately
# in the southern one. Their crowns are 7 to 8 m wide in the city's aerial photo of 2025, whatever the canopy map says in the shade of the houses
VASAGATAN = [[(-232, -1064.4), (-89.6, -1021.6)], [(-230, -1073.5), (-87, -1030)], [(-64, -1014.2), (8, -991.5)], [(-54, -1020.4), (12, -999.6)],
             [(25, -986.8), (86, -967.4)], [(26, -994.5), (79.2, -982.5), (88, -976.2)], [(99, -964.5), (150, -949.5)], [(102, -972.8), (151, -959)],
             [(180, -934.8), (218.5, -904.8)], [(176.5, -951), (228, -908)], [(227, -898.3), (281.5, -855.5)], [(232, -905), (286.5, -864)],
             [(294, -846), (342.5, -809), (378.5, -780.3)], [(299.5, -853), (310.5, -845.5)], [(334, -827.5), (349, -817)], [(370, -798.8), (386, -787)]]
ROWS = [("pollard", shapely.Polygon([(74, -100), (104, -98), (155, -290), (140, -320), (130, -320)])),
        ("low", shapely.Polygon([(168, -312), (194, -302), (204, -358), (192, -362), (168, -330)])), ("low", shapely.Polygon([(143, -344), (152, -342), (178, -380), (168, -386)])),
        ("gean", shapely.LineString([(2193, 1515), (2302, 1496.3)]).buffer(3)),
        ("gean", shapely.box(-592, -980, -579, -975)),  # two large ones before the school on Haga Nygata, crowns 7 m wide in the same photo, with red berries in autumn (docs/reference/haga-square.md)
        *(("lime", shapely.LineString(p).buffer(2.5)) for p in ([(2223, 1428), (2232, 1426.5)], [(2246, 1424), (2256, 1422.5)], [(2271, 1420), (2272, 1419.5)], [(2287, 1418), (2288.5, 1417.5)])),
        *(("avenue", shapely.LineString(p).buffer(2.5)) for p in VASAGATAN)]
OLD = [(-2880, -381), (-2884, -389), (-2893, -369), (-2894, -380), (-2953, -282), (-2956, -276), (-2955, -266)]
# Plikta, the playground in Slottsskogen (docs/reference/playgrounds-and-small-places.md): the closed wood on the slope behind it, south and north of
# the steps, the same outlines as in src/yards/thicket.js, and the old ash and maple between the things to play on
SLOPE = [shapely.Polygon([(-1283, -1926), (-1272, -1980), (-1290, -1979), (-1310, -1969), (-1316, -1958), (-1303, -1950), (-1297, -1938), (-1290, -1926)]),
         shapely.Polygon([(-1271, -1993), (-1290, -1987), (-1277, -2001), (-1266, -2020), (-1253, -2008), (-1262, -1998)])]
SLOPE_ROOM = 4.4  # m
SKIRT = [shapely.LineString(p).buffer(4.5, cap_style="flat") for p in ([(-1287, -1925), (-1276, -1979)], [(-1274, -1994), (-1257, -2009)])]  # low growth along the edge of that wood
SKIRT_ROOM = 2.2  # m
ANCIENT = [(-1211, -1984), (-1209, -1950), (-1243, -1973), (-1262, -1968), (-1239, -1928), (-1204, -1927)]
# The grove between the exhibition hall opposite Liseberg and Örgrytevägen: where their shadows begin in the city's aerial photo of 2025, some 24 m long. The canopy map has them 4 to 8 m high
ANCIENT += [(1487.5, -1062), (1491.5, -1064), (1496.3, -1064.5), (1501.8, -1061.5), (1494, -1043.5), (1490.3, -1047.5)]
# Round the English church in that photo: one north of it with a crown of 14 m, one as large in the south-west, four in the grove towards the villa
CHURCH = [(-300.5, -551.6), (-316.4, -589.8), (-304.8, -587.6), (-293.2, -584.4), (-283.6, -577.6), (-303.2, -578)]
ANCIENT += CHURCH
ANCIENT += [(555.2, -253.2), (430, -396)]  # two on the lawns of Trädgårdsföreningen, crowns of 10 to 14 m in that photo; low in the canopy map too
# Its fence to Nya Allén, where the crowns close in that photo and the canopy map has none at all, so that the belt was left open
ANCIENT += [(627, -187), (621.5, -192.5), (619.6, -198.4), (613.6, -202.4), (608.3, -199.7)]
# Göteborgs moské: two old weeping willows outside the fence, wide, with several thick leaning limbs, about as high as the hall's dome
WILLOWS = [(-1332.4, 818.4), (-1351.2, 799.6)]  # as surveyed
# Trädgårdsföreningen, beside the round fountain: a golden weeping willow, its crown 10 m across in the city's photo of 2025
GOLDEN = [(469.8, -275.6)]
# Plaskis: six limes behind the low rail on the long side of the pool, 8.7 m apart
LIMES = [(-2793.1 + 6.33 * i, -2382 - 5.96 * i) for i in range(6)]
# The canal's south side at Drottningtorget: 13 limes 1.5 m from the edge of the quay, among the parked bicycles; the map has them up to 1.4 m further inland, on the
# cycle path. Along the quay as in the city's aerial photo of 2025, where the last gap in the west and the one by the landing stage are wider too
QUAY = [(x, round(18.3 + 0.0167 * (x - 307), 1)) for x in (313.2, 322, 331.6, 338.4, 345.6, 353.2, 366.4, 374.8, 381.8, 389.4, 397, 404.4, 411.4)]
# Seminarieparken: the Japanese cherries along the way in from the street (city's survey, photo of 2025; the last two only from the photo), and
# the walk of trained trees, mapped as an avenue, which src/features/seminary-park.js draws
CHERRIES = [(-727.5, -1753), (-722.2, -1755.6), (-717.2, -1758.8), (-710.5, -1763.2), (-704.5, -1766.3), (-698.6, -1770.4), (-719.6, -1766.2), (-713.2, -1768.2), (-706.4, -1772.4)]
TRAINED = shapely.LineString([(-723.4, -1740.4), (-707, -1750), (-687.9, -1760.7)]).buffer(3.2)
YARD = [(-83, -271), (-70, -270.5), (-59, -266), (-49, -272), (-49, -284)]  # the cathedral's weeping birches, as high as the eaves round them
# Stora dammen in Slottsskogen: alders stand at the very edge of the water, close together, their crowns out over it (the city's aerial photo of
# 2025). Only about a third as many are mapped. BANK: roughly how far apart they stand, m; where the photo shows none: x0, y0, x1, y1, north up
POND, BANK = "Stora dammen", 5.6
OPEN_BANK = [(-1280, -2608, -1262, -2594), (-1245, -2582, -1230, -2572), (-1222, -2580, -1196, -2566), (-1169, -2619, -1155, -2608),
             (-1226, -2655, -1211, -2633), (-1270, -2689, -1262, -2682), (-1293, -2800, -1262, -2777),
             (-1206, -2632, -1183, -2622)]  # inlet, lawns, terrace, jetty, beach, reeds, the lawn before the restaurant
# Mölndalsån before the exhibition hall opposite Liseberg: large trees as close to the water, their crowns out over it, one by one from the same photo
# (which kind they are it doesn't tell); where the river is narrower in the game, a step ashore
RIVERSIDE = [(1473.5, -956), (1472.5, -966), (1474, -975), (1475.2, -983.3), (1477.5, -990.9), (1480.4, -998.2), (1483.7, -1004.8), (1486.9, -1011.4), (1490.2, -1018.4), (1494.5, -1025),
             (1501, -1036), (1504, -1042), (1506.5, -1049), (1510, -1056), (1514.8, -1067.2)]
# The moat at Trädgårdsföreningen, in the same way: old trees and willows whose crowns reach 5 to 8 m out over the water
RIVERSIDE += [(377.2, -248.2), (375.7, -261), (372.9, -273.8), (373.8, -285.5), (375.2, -294.2), (376.1, -302.7), (377.6, -314), (379, -321), (379.5, -327.9), (380.6, -339.1),
              (380.8, -348.9), (379.2, -359.3), (353.8, -377.9), (341.9, -382.1)]
# Frihamnen, the bank south of the harbour pool (docs/reference/frihamnen-shore.md): willows, birches and bushes grown up by themselves, close together by the
# end of the path and thinner further south, in the outlines of BUSHES in src/bridges/frihamnen-shore.js (outline, m between two). The city's register has a few of them
SAPLINGS = [(shapely.Polygon([(-645, 993), (-650, 990), (-657, 984), (-661, 968), (-670, 936), (-665, 934), (-653, 957), (-645, 972), (-642, 984)]), 3.8),
            (shapely.Polygon([(-665, 930), (-672, 928), (-686, 886), (-699, 846), (-706, 820), (-716, 789), (-724, 752), (-721, 745), (-703, 797), (-695, 828), (-681, 872)]), 5.5)]
# Linnégatan: limes of its two rows that the map lacks, most of them at the crossings, from the same photo and the city's register of trees; west side, then east
LIMES += [(-896.3, -930), (-908, -962.2), (-920, -1002), (-926.4, -1022), (-941.6, -1070.4), (-943.6, -1078), (-946.3, -1092), (-917.2, -1239.6), (-909.3, -1280),
          (-905.2, -1300.8), (-903.2, -1310.8), (-892.6, -1362), (-886.4, -1392.4), (-866, -1492.5), (-854.8, -1601.2),
          (-890.8, -1270.5), (-887, -1290.5), (-872.8, -1358), (-848.4, -1477.2), (-845.6, -1490)]
CLIPPED = ("Linnégatan", 7.5, shapely.box(-960, -1790, -820, -860))  # limes cut to upright walls: the street, m from the middle of it, where (docs/reference/linnegatan.md)
THICK_ROOM = 2.9  # m between the trees of a thicket
BAY_ROOM = 6.8    # m from the middle of a row of parking bays to the bushes of a thicket
PARK_ROOM = 5.6   # m from the next tree
BELT_ROOM = 7.0   # m, the trees are larger there
BANK_ROOM = 1.8   # m from the water to a tree of a belt
STREET = {"motorway": 13, "trunk": 11, "primary": 9, "secondary": 8, "tertiary": 7, "path": 0, "footway": 0, "steps": 0, "track": 0, "bridleway": 0, "cycleway": 0}  # m kept free from the middle; others 6
TILE = 640        # dm; trees are stored tile by tile, so that the steps between them stay small


def kind(tags):
    name = " ".join(tags.get(k, "") for k in ("genus", "species", "taxon", "species:sv", "genus:sv")).lower()
    if "betula" in name or "björk" in name:
        return "birch"
    if tags.get("leaf_type") == "needleleaved":
        return "needle"
    return "broad" if tags.get("leaf_type") == "broadleaved" or name.strip() else "any"


def paving(out):
    """Where the game draws yards and squares as paving (build_terrain.py): ferns and forest floor would look silly there."""
    head = json.loads((pathlib.Path(out) / "terrain.json").read_text())
    p, side = head["paved"], head["cell"] * head["paved"]["step"]
    share = np.frombuffer(gzip.decompress((pathlib.Path(out) / "terrain.bin").read_bytes())[-p["cols"] * p["rows"]:], np.uint8).reshape(p["rows"], p["cols"]) >> 4
    row, col = np.nonzero(share > 5)  # of 15
    x, y = head["x0"] + col * side, -head["z0"] - row * side
    return shapely.union_all(shapely.box(x - side / 2, y - side / 2, x + side / 2, y + side / 2))


def seen_from_space(raw, out, mapped):
    """Woods, where the map says neither wood nor anything else that would keep the ground open: from the tree cover seen from space,
    the ground round bare rock, and air photos."""
    def read(name, *columns):
        for r in pq.read_table(pathlib.Path(raw) / f"{name}.parquet", columns=["geometry", *columns]).to_pylist():
            g = proj_geom(shapely.from_wkb(r["geometry"])).intersection(CLIP)
            if not g.is_empty:
                yield g, *(r[c] for c in columns)
    area = lambda g: g.geom_type.endswith("Polygon")
    cover = [g for g, kind, map_ in read("land_cover", "subtype", "cartography") if kind == "forest" and map_["max_zoom"] >= 15]
    bare = [g for g, c in read("land", "class") if area(g) and c in ("bare_rock", "beach", "sand")]
    bare += [g for g, c in read("infrastructure", "class") if area(g) and c in ("parking", "bridge", "platform", "pier", "quay")]
    taken = mapped + bare + [paving(out)]
    wild = [shapely.union_all([g for g, c in read("land", "class") if area(g) and c == "bare_rock"]).buffer(KNOLL, 4)]
    # Lawns between houses are drawn as grass on the map; where a photo shows crowns touching, they don't count.
    lawns = [g for g, c in read("land_use", "class") if area(g) and c == "grass"]
    taken += [g for g, c in read("land_use", "class") if area(g) and c not in WILD and c != "grass"]
    taken += [g for g, c in read("land", "class") if area(g) and c in ("grass", "wetland")]
    houses = [g for g, in read("buildings")]
    taken += [g.buffer(3, 4) for g, in read("water")]
    for g, kind, c in read("segments", "subtype", "class"):
        room = 7 if kind == "rail" else STREET.get(c, 6) if kind == "road" else 0
        if room:
            taken.append(g.buffer(room, 4))
    union = lambda shapes: shapely.union_all([shapely.make_valid(g) for g in shapes])
    taken, cover, wild, leafy, lawns, houses = (union(g) for g in (taken, cover, wild, LEAFY + PARK + BELTS, lawns, houses))
    # No strips narrower than 12 m. Beside rock the wood comes right up to the walls.
    woods = cover.difference(houses.buffer(HOUSE, 4)).union(wild.difference(houses.buffer(4, 4))).difference(lawns).union(leafy.difference(houses.buffer(4, 4))).difference(taken)
    return [p for p in polys(woods.buffer(-6, 4).buffer(6, 4)) if p.area > 700]


def saplings(there):
    """The young growth in SAPLINGS, 2.5 m from every tree that is there: x, y."""
    rand, found = np.random.default_rng(2025), []
    known = shapely.STRtree(shapely.points(there))
    for outline, room in SAPLINGS:
        x0, y0, x1, y1 = outline.bounds
        for x in np.arange(x0, x1, room):
            for y in np.arange(y0, y1, room):
                p = shapely.Point(x + room * 0.7 * rand.random(), y + room * 0.7 * rand.random())
                if outline.contains(p) and not len(known.query(p, predicate="dwithin", distance=2.5)):
                    found.append((round(p.x, 1), round(p.y, 1)))
    return found


def alders(out):
    """Along the bank of the pond and of its island, a step ashore."""
    water = next(w for w in json.loads((pathlib.Path(out) / "water.json").read_text())["water"] if w.get("n") == POND)
    rand, found = np.random.default_rng(1874), []  # the year the park opened
    outer, *islands = (np.reshape(r, (-1, 2)) / 10 for r in water["r"])
    pond = shapely.Polygon(outer, islands)
    for line in (r for g in polys(pond.buffer(-0.01)) for r in (g.exterior, *g.interiors)):
        m = 0.0
        while m < line.length - BANK * 0.6:
            a, b = (line.interpolate((m + d) % line.length) for d in (-0.5, 0.5))
            q, off = line.interpolate(m), rand.uniform(0.5, 1.5) / max(1e-6, np.hypot(b.x - a.x, b.y - a.y))
            side = next((p for p in ((q.x - (b.y - a.y) * k, q.y + (b.x - a.x) * k) for k in (off, -off)) if not pond.contains(shapely.Point(p))), None)
            if side and not any(x0 < q.x < x1 and y0 < q.y < y1 for x0, y0, x1, y1 in OPEN_BANK):
                found.append((round(side[0], 1), round(side[1], 1)))
            m += BANK * rand.uniform(0.75, 1.35)
    return found


def near(pts, g):
    x0, y0, x1, y1 = g.buffer(BELT_ROOM).bounds
    return [q for q in pts if x0 < q[0] < x1 and y0 < q[1] < y1]


def main(raw, out):
    pts, kinds, rows, woods, shapes = [], [], [], [], []
    for r in pq.read_table(pathlib.Path(raw) / "land.parquet", columns=["class", "geometry", "source_tags"]).to_pylist():
        cls = r["class"]
        if cls not in ("tree", "tree_row", "forest", "wood"):
            continue
        g = proj_geom(shapely.from_wkb(r["geometry"])).intersection(CLIP)
        if g.is_empty:
            continue
        if cls == "tree" and g.geom_type == "Point":
            pts.append((g.x, g.y)); kinds.append(kind(dict(r["source_tags"] or [])))
        elif cls == "tree_row":
            rows += [(ln, kind(dict(r["source_tags"] or []))) for ln in lines(g)]
        elif cls in ("forest", "wood"):
            shapes += polys(g)
            for p in polys(g):
                rg = rings(p.simplify(1.5)) if p.area > 150 else None
                if rg:
                    woods.append({"r": rg})

    known = len(woods)
    woods += [{"r": rings(p)} for p in THICKETS]
    unmapped = seen_from_space(raw, out, shapes)
    woods += [{"r": rg} for p in unmapped if (rg := rings(p.simplify(2)))]
    print(f"{known} mapped woods, {len(woods) - known} more seen from space or round rocks, {sum(p.area for p in unmapped) / 1e4:.0f} ha")

    mapped = shapely.STRtree(shapely.points(pts))
    in_rows = 0
    for ln, k in rows:
        n = max(1, round(ln.length / ROW_STEP))
        for i in range(n + 1):
            p = ln.interpolate(i / n, normalized=True)
            if not len(mapped.query(p, predicate="dwithin", distance=ROW_STEP * 0.75)):
                pts.append((p.x, p.y)); kinds.append("broad" if k == "any" else k); in_rows += 1

    # What the photo shows in a thicket takes the place of what is mapped there.
    pts, kinds = map(list, zip(*[(p, k) for p, k in zip(pts, kinds) if not any(g.contains(shapely.Point(p)) for g in THICKETS)]))
    here = shapely.MultiPoint(LIMES + ANCIENT)
    pts, kinds = map(list, zip(*[(p, k) for p, k in zip(pts, kinds) if not here.dwithin(shapely.Point(p), 4)]))
    here = shapely.MultiPoint(WILLOWS + GOLDEN)
    pts, kinds = map(list, zip(*[(p, k) for p, k in zip(pts, kinds) if not here.dwithin(shapely.Point(p), 5)]))
    here = shapely.MultiPoint(CHERRIES).buffer(2.9).union(TRAINED)
    pts, kinds = map(list, zip(*[(p, k) for p, k in zip(pts, kinds) if not here.contains(shapely.Point(p))]))
    pts += PINES + OLD + LIMES + ANCIENT + YARD + CHERRIES + WILLOWS + GOLDEN; kinds += ["pine"] * len(PINES) + ["broad"] * (len(OLD) + len(LIMES)) + ["old"] * len(ANCIENT) + ["birch"] * len(YARD) + ["cherry"] * len(CHERRIES) + ["willow"] * len(WILLOWS) + ["smallwillow"] * len(GOLDEN)

    bank = alders(out) + RIVERSIDE  # in the place of what is mapped right beside them
    here = shapely.MultiPoint(bank)
    pts, kinds = map(list, zip(*[(p, k) for p, k in zip(pts, kinds) if not here.dwithin(shapely.Point(p), 3)]))
    pts += bank; kinds += ["alder"] * len(bank)

    here = shapely.MultiPoint(QUAY)
    pts, kinds = map(list, zip(*[(p, k) for p, k in zip(pts, kinds) if not here.dwithin(shapely.Point(p), 3.5)]))
    pts += QUAY; kinds += ["quay"] * len(QUAY)

    grown = saplings(pts)
    pts += grown; kinds += ["scrub"] * len(grown)

    here = shapely.MultiPoint(HORNBEAMS + MAPLES + POPLARS)
    pts, kinds = map(list, zip(*[(p, k) for p, k in zip(pts, kinds) if not here.dwithin(shapely.Point(p), 3)]))
    pts += HORNBEAMS + MAPLES + POPLARS; kinds += ["hornbeam"] * len(HORNBEAMS) + ["maple", "lowmaple"] + ["poplar"] * len(POPLARS)

    # On these hills the photos show no conifers.
    kinds = ["leafy" if k == "any" and any(h.contains(shapely.Point(p)) for _, h in HILLS) else k for p, k in zip(pts, kinds)]

    name, reach, where = CLIPPED
    street = shapely.union_all([proj_geom(shapely.from_wkb(r["geometry"])).intersection(where) for r in pq.read_table(pathlib.Path(raw) / "segments.parquet", columns=["geometry", "names", "subtype"]).to_pylist()
                                if r["subtype"] == "road" and (r["names"] or {}).get("primary") == name])
    kinds = ["clipped" if k == "broad" and where.contains(q := shapely.Point(p)) and street.dwithin(q, reach) else k for p, k in zip(pts, kinds)]
    kinds = [next((sort for sort, g in ROWS if k in ("broad", "birch") and g.contains(shapely.Point(p))), k) for p, k in zip(pts, kinds)]

    # A jittered grid over the groups of the park and those woods, always the same.
    before = len(pts)
    wet = shapely.union_all([shapely.make_valid(proj_geom(shapely.from_wkb(r["geometry"]))) for r in pq.read_table(pathlib.Path(raw) / "water.parquet", columns=["geometry"]).to_pylist()]).buffer(BANK_ROOM)
    bays = shapely.union_all([shapely.LineString([(r[0] / 10, r[1] / 10), (r[2] / 10 + 0.01, r[3] / 10)]).buffer(BAY_ROOM) for r in json.loads((pathlib.Path(out) / "bays.json").read_text())["rows"]])
    for g, sort, room in [(g, "any", PARK_ROOM) for g in PARK] + [(g, "belt", BELT_ROOM) for b in BELTS for g in polys(b.difference(wet))] + [(STRIP, "belt", PARK_ROOM)] + [(g, "leafy", HILL_ROOM) for g, _ in HILLS] + [(MIXED[0], MIXED[1], HILL_ROOM)] + [(g, "scrub", THICK_ROOM) for t in THICKETS for g in polys(t.difference(bays))] + [(g, "leafy", SLOPE_ROOM) for g in SLOPE] + [(g, "scrub", SKIRT_ROOM) for g in SKIRT]:
        x0, y0, x1, y1 = g.bounds
        rand = np.random.default_rng([1842, *(int(abs(v)) for v in g.bounds)])  # lots of its own, so that a change here leaves the others as they are
        for x in np.arange(x0, x1, 2.0):
            for y in np.arange(y0, y1, 2.0):
                p = (x + rand.uniform(-0.9, 0.9), y + rand.uniform(-0.9, 0.9))
                if g.contains(shapely.Point(p)) and all((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 > room ** 2 for q in near(pts, g)):
                    pts.append((round(p[0], 1), round(p[1], 1))); kinds.append(sort if isinstance(sort, str) else sort[rand.integers(len(sort))])
    print(f"{len(pts) - before} added in the park, on the hills and in thickets")

    tree = shapely.STRtree(shapely.points(pts))
    a, b = tree.query(shapely.points(pts), predicate="dwithin", distance=APART)
    twice = set(np.maximum(a, b)[a != b].tolist())
    out_trees = {}
    for i, ((x, y), k) in enumerate(zip(pts, kinds)):
        if i not in twice:
            out_trees.setdefault(k, []).append((round(x * 10 / GRID) * GRID, round(y * 10 / GRID) * GRID))

    def order(p):  # tiles in rows, back and forth; inside a tile from west to east
        ty = p[1] // TILE
        tx = p[0] // TILE
        return (ty, tx if ty % 2 else -tx, p)
    trees = {k: [v for p in sorted(set(ps), key=order) for v in p] for k, ps in sorted(out_trees.items())}
    file = pathlib.Path(out) / "trees.json"
    if file.exists() and (young := json.loads(file.read_text())["trees"].get("young")):
        trees["young"] = young  # planted by court_lawns.py, last in the list
    write(file, {"trees": trees, "woods": woods, "groves": []})  # groves: see crowns.py
    print({k: len(v) // 2 for k, v in trees.items()}, f"{in_rows} from rows, {len(twice)} mapped twice, {len(woods)} woods")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
