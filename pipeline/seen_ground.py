"""Ground in the inner city that the map or the other scripts have wrong, read by eye off the city's aerial photo of 2025 (Ortofoto, CC0), to about a metre (T42).

Usage: python3 -I pipeline/seen_ground.py [public/data]    after build_city.py (the pond), car_park_ground.py, building_sites.py, inner_yards.py and rail_yards.py. Running it twice changes nothing.

What lies under an outline is cut away, in landuse.json and among the areas of car-parks.json, and the ground below is laid there, less houses and streets.
The rows of cars on it are in traced_bays.py. The photo does not tell asphalt from fine grey stone for certain: under rows of parked cars it is taken for asphalt.
"""
import json, math, pathlib, sys

from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from car_park_ground import STREETS, line, shape
from inner_yards import in_place

ASPHALT, LAWN, SAND = {"c": "asphalt", "yard": 1}, {"c": "grass"}, {"c": "sand"}
RED, GREY, BALLAST, DRY = {"c": "bare", "yard": 4}, {"c": "bare", "yard": 5}, {"c": "bare", "yard": 24}, {"c": "meadow", "yard": 12}
GRAVEL, GREY_GRAVEL, SLABS, BED = {"c": "gravel"}, {"c": "gravel", "yard": 9}, {"c": "plaza", "yard": 2}, {"c": "flowerbed"}
LEAST = 3  # m2
# "edges": the outline goes to the edges of the streets as they are drawn and is not cut by STREETS, which leaves room for a pavement
USES = {"residential", "commercial", "retail", "industrial", "construction", "brownfield", "greenfield", "railway", "school", "university", "education", "religious", "park", "kindergarten"}  # say what a place is for: left whole


def way(wide, *points):
    return list(LineString(points).buffer(wide / 2, cap_style="flat", join_style="mitre", mitre_limit=2).exterior.coords)[:-1]


def disc(x, z, r):
    return [(x + r * math.cos(a * math.pi / 8), z + r * math.sin(a * math.pi / 8)) for a in range(16)]


# Name: [(ground, outline), ...], x east and z south in m. Of two that overlap the first one stays whole.
GROUND = {
    "Landala torg, round the lawn and before the huts": [(ASPHALT, [
        (316, 1502), (318.5, 1505), (321, 1506), (327, 1505), (331, 1502), (333.5, 1499), (333.5, 1494.5), (336, 1494.5), (336, 1500), (337.5, 1506), (340.5, 1508), (341.5, 1505), (343.5, 1501), (346.5, 1500),
        (348, 1511.5), (351, 1512.3), (351, 1515.5), (346, 1514), (338, 1517), (328.5, 1520.5), (325.5, 1518), (322.5, 1517), (317.5, 1519.5), (314.5, 1520), (311, 1519.5), (313, 1514), (311.8, 1509), (311.8, 1505.5)]),
        (ASPHALT, [(288, 1512), (298, 1509), (305, 1504), (306.5, 1509), (307, 1515), (310, 1519), (315, 1519.5), (317.5, 1519.5), (322, 1518), (322, 1521), (317, 1524), (312, 1526), (306, 1529), (309, 1536), (302, 1539), (290, 1530)]),
        (LAWN, [(314.5, 1510), (317, 1508.5), (318.9, 1510), (318.9, 1513.5), (316.5, 1517), (314.3, 1516), (313.6, 1512)])],  # the bed
    "square between the slab blocks by Nordostpassagen": [
        (SAND, [(-1149.2, 1537), (-1148.6, 1534.4), (-1145.3, 1532.9), (-1143.4, 1533.6), (-1143.2, 1537.4), (-1145, 1538.6), (-1145, 1550.9), (-1149.3, 1550.9)]), (SAND, disc(-1146.2, 1561.8, 3)),
        (LAWN, [(-1150.7, 1521.5), (-1150, 1519), (-1141, 1512), (-1139, 1513), (-1138.8, 1521), (-1140.5, 1521), (-1142, 1519), (-1145.5, 1517.5), (-1149, 1521.5)]),
        (ASPHALT, [(-1154.5, 1511), (-1144, 1511), (-1138, 1511), (-1137.8, 1580), (-1155, 1580)])],
    "Gullbergsvass, the new car park": [(ASPHALT, [(846.8, -1221.5), (899, -1254.5), (916, -1223.6), (870.3, -1197)])],
    "Gullbergsvass, north-east of it": [(ASPHALT, [(901, -1262), (930, -1276), (937, -1270), (945, -1280), (962, -1285), (1000, -1235), (1008, -1215), (985, -1200), (945, -1198), (935, -1221), (916, -1222), (890, -1240)])],
    "Gullbergsvass, the knoll": [  # brown grass inside a ring of bushes
        (RED, [(870, -1196), (916, -1222), (905, -1213), (907, -1202), (926, -1197), (937, -1181), (932, -1176), (922, -1190), (905, -1194), (890, -1192), (880, -1180), (884, -1168), (893, -1162), (888, -1157), (874, -1166), (868, -1181)]),
        (DRY, [(838, -1216), (846, -1221), (870, -1196), (916, -1222), (935, -1221), (945, -1198), (944, -1190), (937, -1171), (920, -1139), (912, -1121), (897, -1118), (884, -1135), (870, -1155), (855, -1178), (838, -1200)])],
    "Gullbergsvass, east and south of the knoll": [(RED, [
        (945, -1198), (985, -1200), (998, -1168), (1008, -1152), (1008, -1140), (960, -1113), (925, -1092), (884, -1069), (893, -1085), (900, -1100), (897, -1118), (912, -1121), (920, -1139), (937, -1171), (944, -1190)])],
    "Gullbergsvass, the works yard": [(ASPHALT, [
        (690, -1142), (765, -1180), (786, -1181), (792.5, -1163), (800, -1152), (818, -1127), (815, -1114), (843.5, -1073), (847, -1062), (838, -1050), (843, -1047), (828.6, -1037), (805, -1011), (765, -990), (690, -990)])],
    "the old goods yard, where the tracks lay": [
        *((GREY, way(wide, *points)) for wide, points in [  # pale strips
            (2.6, [(1103, -1034), (1200, -1066), (1284, -1091)]), (2.2, [(1124, -1032), (1200, -1058), (1289, -1086)]), (1.6, [(1112, -1007.5), (1200, -1035), (1272, -1055.5)]), (2.4, [(1050, -1010.5), (1080, -1024.5)])]),
        (BALLAST, [(1050, -1030), (1067, -1040), (1144, -1068), (1188, -1081), (1310, -1111), (1322, -1110), (1320, -1085), (1304, -1050), (1278, -1048), (1229, -1030), (1139, -1002), (1097, -983), (1052, -957)])],
    "Kruthusgatan, round the end of the new railway bridge": [
        (ASPHALT, [(1446, -888), (1466, -886), (1469, -858), (1447, -857), (1440, -868)]),
        (ASPHALT, [(1470, -891), (1504, -899), (1507, -878), (1499, -875), (1475, -865)]),
        (ASPHALT, way(8, (1466, -896), (1476, -909), (1478, -921), (1519, -959))), (ASPHALT, way(8, (1477, -908), (1493, -905), (1504, -894), (1520, -890))),
        (RED, [(1281, -831), (1328, -862), (1349, -876), (1408, -897), (1429, -911), (1485, -961), (1499, -978), (1470, -944), (1432, -904), (1403, -872), (1405, -865), (1412, -863), (1418, -865), (1442, -899), (1480, -937),
               (1534, -998), (1543, -987), (1546, -958), (1539, -926), (1530, -904), (1518, -892), (1500, -886), (1469, -852), (1418, -843), (1408, -840), (1390, -830), (1382, -835), (1370, -848), (1328, -846), (1281, -818)])],
    "bus yard at (690, -480)": [(ASPHALT, [
        (606, -488), (632, -496), (640, -503), (646, -505), (700, -509), (745, -514), (760, -513), (776, -491), (790, -470), (797, -462), (803, -445), (806, -432), (776, -415), (762, -410), (742, -416), (725, -421),
        (700, -432), (680, -447), (660, -459), (640, -466), (620, -477)])],
    "cleared field north of the bus yard": [(RED, [(615, -575), (660, -582), (700, -588), (720, -588), (735, -582), (742, -570), (744, -550), (744, -535), (738, -527), (700, -521), (665, -521), (648, -523), (640, -531), (625, -555), (617, -566)])],
    "yard between the tracks by Kruthusgatan": [(ASPHALT, [(1225, -705.7), (1241.4, -724), (1270.7, -760), (1275.4, -747), (1279, -743.6), (1285.7, -728), (1269.3, -720), (1245.7, -705), (1232, -695), (1229, -699)])],
    "car park east of Lilla Bommen": [(ASPHALT, [
        (125, -635), (125, -631), (132, -613), (138, -588), (143, -568), (148, -551), (155, -554), (170, -564), (186, -578), (182, -581), (168.6, -602), (159, -618), (150, -639), (137, -639)])],
    "the oval court on Kvarnberget": [  # its southern part lay in the house's shadow: that it is asphalt is a guess
        (SLABS, way(2.2, (-481.5, 332), (-477.8, 321), (-472, 313), (-465.3, 306.2), (-456, 300.4), (-446, 297.3), (-436, 296.6), (-427, 298), (-419, 302.6), (-412.2, 309.6))),
        (SAND, [(-436.7, 318), (-429, 315.2), (-427.2, 320.6), (-429.3, 322.6), (-427.6, 330), (-432, 330.6), (-438, 326.6), (-436.4, 322)]),
        (LAWN, [(-446, 303.5), (-440, 302.7), (-434, 302.4), (-428, 304), (-421.5, 307.2), (-416.5, 311.5), (-413.3, 318), (-412.6, 324), (-416.5, 330.8), (-420, 330.5), (-423.5, 334), (-423.5, 338.5), (-430, 344.5), (-433, 350),
                (-443, 351.3), (-450, 354), (-456.5, 356), (-457, 359.5), (-464, 359.5), (-472, 357), (-473.5, 348), (-479, 344.5), (-478.5, 333), (-470.5, 330), (-469.8, 326), (-467.2, 322), (-467, 316.8), (-463, 315),
                (-458, 317.8), (-446, 318.5), (-443, 315.5), (-442.5, 310), (-444.5, 307)]),
        (GRAVEL, [(-460.5, 301.2), (-450, 290), (-430, 290), (-412, 298), (-404, 312), (-404, 330), (-409.5, 336), (-430, 330), (-458, 320), (-457.5, 313.5)]),
        (ASPHALT, [(-460.5, 301.2), (-470, 300), (-484, 315), (-488, 334), (-484, 350), (-474, 364), (-458, 374), (-440, 374), (-420, 362), (-406, 344), (-404, 330), (-440, 320), (-458, 320), (-457.5, 313.5)])],
    "the blue playground by Lilla Bommen": [  # beds and shrubs, on asphalt between its low walls
        (LAWN, [(31.2, -585.2), (49, -590.4), (50, -588.6), (43, -587), (38, -585.8), (31.5, -584)]), (LAWN, [(51.5, -590.6), (56, -591.8), (56, -588), (50.8, -587.4)]),
        (LAWN, [(35.6, -581.6), (38, -581.6), (37.6, -579.4), (35.4, -579.2)]), (LAWN, [(40.2, -582.3), (43, -582.8), (42.3, -580.2), (40.4, -580)]), (LAWN, [(39.2, -576.4), (41.4, -575.4), (40.6, -573.2), (39.8, -573.6)]),
        (LAWN, [(35, -569), (38, -569.2), (37, -566.4), (34.4, -566.8)]), (LAWN, [(33.8, -560), (37, -563), (41, -562.4), (41, -560), (36, -557.4)]),
        (ASPHALT, [(23.3, -577), (21.2, -586.5), (30.2, -588.7), (31.1, -585.6), (59.7, -593.3), (61.8, -586.6), (60.3, -583.8), (53.6, -584.6), (50.7, -580), (52.2, -575.8), (53.9, -574.4), (34.8, -541.4), (26.6, -577.8)])],
    "the railway tunnel's building sites": [  # crushed stone; the pits and what stands there: src/yards/station-pits.js. That the slope's foot in the west is bare, too, is a guess
        (GREY, [(1153, 1182), (1180, 1175), (1207, 1171.2), (1217, 1170), (1228.5, 1174.5), (1236.5, 1181.5), (1241, 1190), (1242.2, 1196), (1251.5, 1247), (1256, 1252), (1257, 1262), (1253, 1275), (1248, 1292), (1212, 1290), (1204, 1276), (1190, 1281),
                (1172, 1284), (1160, 1272), (1152, 1246), (1147, 1222), (1146, 1206), (1149, 1196)]),
        (GREY, [(1265.8, 1184), (1296, 1181), (1303, 1190), (1311, 1215), (1306, 1242), (1272.5, 1246)]),
        (GREY, [(-352, 846), (-284, 849.4), (-274, 855), (-276, 877), (-329, 895), (-345, 896), (-351, 880)]),
        (GREY, [(-396, 777.5), (-381, 773.3), (-345, 762.9), (-345, 790), (-396, 790)])],
    "yard behind the long house at Nordostpassagen": [(GRAVEL, [
        (-1218, 1661), (-1218.6, 1667), (-1216.5, 1671), (-1215.2, 1676), (-1215.6, 1686), (-1217, 1689), (-1218.8, 1692), (-1218.9, 1702), (-1221.5, 1703.5), (-1221.7, 1712), (-1224.4, 1715.4), (-1225.6, 1719),
        (-1226.4, 1730), (-1228, 1736), (-1229.4, 1742), (-1231, 1748), (-1231.5, 1758), (-1216, 1758), (-1204, 1661)])],
    "between the car park by Valhalla and the football ground": [  # up to the edge of the car park's area in car-parks.json
        (LAWN, [(1380.5, 574.6), (1395, 572.2), (1396.3, 579.4), (1382, 581.5)]),
        (ASPHALT, [(1360, 542.5), (1366, 541), (1370.3, 566.5), (1365.1, 567), (1366, 572.1), (1412.6, 564.9), (1411.6, 556.4), (1426, 552.6), (1425, 563), (1425.5, 577), (1381, 581.6), (1359, 586), (1356, 580), (1358, 573.5), (1362, 573)])],
    "between Operagatan and Södra Sjöfarten beside the ramp to the tunnel": [({**ASPHALT, "edges": 1}, [
        (18.7, -445.5), (17.8, -435), (18, -427), (19.6, -423.2), (9, -423.6), (-11.2, -416.2), (-17, -414.3), (-17, -416.9), (-10.7, -420.8), (-0.3, -430.4), (15.1, -442.7)])],
    "the crossroads of Backavägen and Södra Deltavägen": [({**ASPHALT, "edges": 1}, [
        (-587, -1799), (-584.5, -1786), (-578, -1777), (-572, -1774.5), (-563, -1779), (-558, -1786), (-557.5, -1797), (-558.5, -1808), (-568, -1808.5), (-580, -1807)])],
    "the strip with birches on the edge of Heden": [(GRAVEL, [  # between the two paths as roads.json has them, about 2 m south-west of where the photo has them
        (536.6, 576.4), (530, 573), (524, 577), (520.9, 580), (567, 622.2), (572.6, 624.4)])],
    "beds before the red brick house in Annedal": [  # the second one lay in shadow: that it is planted is a guess, its outline is the low wall of the survey
        (LAWN, [(-447, 1363), (-434, 1358), (-431.5, 1360.5), (-440.3, 1369.5), (-441.3, 1377), (-446, 1377.4)]),
        (LAWN, [(-448.2, 1383.4), (-445, 1384.6), (-444.2, 1381.9), (-442.5, 1382.5), (-445.2, 1392), (-450.8, 1394.4), (-453, 1385)])],
    "under the courts by Majviken, and the ramp down to the garage below them": [  # what lies under a house is left out
        (ASPHALT, [(-2671.1, 1340.8), (-2665.7, 1349.7), (-2655.7, 1346.4), (-2653.4, 1350.2), (-2640.5, 1345.9), (-2642.6, 1342.2), (-2632.8, 1336.7), (-2630.7, 1340.5), (-2625.1, 1337.3), (-2626.3, 1335.1), (-2613.1, 1327.8),
                   (-2616.2, 1322.1), (-2610.7, 1317.4), (-2617.4, 1305.5), (-2636.6, 1316.4), (-2650.7, 1327.5)]),
        (ASPHALT, [(-2671.6, 1351.4), (-2665.7, 1349.7), (-2655.7, 1346.4), (-2654.2, 1349.4), (-2656.1, 1351), (-2670.6, 1355.6)])],
    "before and round the cathedral": [  # raked gravel, wide open before the doors; the lilacs on the lawns are in src/yards/thicket.js
        (GRAVEL, [(-170, 294), (-150, 294.5), (-139, 295), (-134, 290), (-130, 284), (-125, 279), (-124.5, 270.5), (-121, 269.5), (-116, 269.5), (-114, 290), (-114, 309), (-93, 308), (-93, 314), (-103, 316),
                  (-116, 317), (-120, 319.5), (-128, 312.5), (-131, 311), (-135, 306.5), (-139, 307), (-145, 303), (-151, 300), (-166, 297.5), (-170, 296.5)]),
        (GRAVEL, [(-82, 273), (-76, 273), (-69, 274), (-61.5, 271), (-57, 269.5), (-50, 263), (-48.5, 266), (-55.5, 273), (-56.5, 285), (-55, 292), (-58, 300), (-62, 303.5), (-79, 308), (-79, 304), (-66, 296),
                  (-63, 290), (-63, 284), (-66, 281), (-72, 279.5), (-82, 280)]),
        (GRAVEL, [(-117, 281), (-108, 279), (-101, 275.5), (-97.5, 273), (-97, 282.5), (-107, 283), (-107, 285), (-117, 285)]),
        (LAWN, [(-157, 337.5), (-172.5, 299), (-175, 294), (-124.6, 279.3), (-124.6, 270.5), (-116, 269), (-114, 290), (-114, 316), (-103, 316), (-103, 320), (-116, 334)])],
    "round Stora Teatern, between the street and the slope down to the moat": [
        (SLABS, disc(221, 469, 12)),
        (GRAVEL, [(203.5, 450), (206, 446), (211.2, 447.7), (217.3, 453.8), (225.6, 454), (233.8, 460.8), (236.2, 466.2), (246.3, 475.7), (249.4, 474.5), (254.8, 474.3), (254.9, 475.3), (234.9, 492), (240, 510),
                  (222, 546), (216, 550.5), (208, 556.6), (202, 560), (197, 548), (192, 535), (193.5, 520), (193, 513), (187, 511), (190.5, 500), (193, 485), (197, 470)])],
    "square west of the tower of Vasakyrkan": [(GRAVEL, [
        (334, 1111.5), (337, 1112), (342, 1118), (348, 1121.5), (357, 1121), (360, 1117), (366, 1113), (367, 1116), (366.5, 1121), (368, 1125), (369, 1150), (372, 1153), (374, 1160), (356, 1161), (357, 1167),
        (350, 1170), (348, 1169), (350, 1160), (350, 1140), (345, 1129), (343, 1122), (336, 1113.5)])],
    "the northern field on Heden, round the green that is left": [(GRAVEL, [  # the green: NEW in pitch_looks.py
        (664, 401), (690, 386), (700, 378), (716, 380), (732, 398), (748, 420), (770, 446), (784, 455), (784, 460), (772, 466), (752, 480), (724, 502), (716, 504), (714, 502), (666, 437), (655, 420)])],
    "the yard of Burgårdens gymnasium": [(ASPHALT, [  # under its slabs and turf: src/yards/slab-floors.js
        (1181.3, 694.2), (1228.9, 687.4), (1231.9, 708), (1238.2, 751.8), (1227.4, 748.6), (1189.9, 753.9), (1184.1, 713.8)])],
    "slope between Molinsgatan and the university house": [  # dry grass between the wall and the lane, green by the house
        (DRY, [(360.5, 1240), (369.5, 1261), (380.5, 1280.5), (390.5, 1299), (394.5, 1306), (394, 1300), (391.5, 1290), (388.5, 1280), (386.8, 1270), (387.5, 1262), (390, 1256), (398, 1253.5), (397.5, 1245), (394, 1232), (383, 1229.5), (366, 1239)]),
        (LAWN, [(391, 1259), (399, 1255), (404, 1258), (409, 1270), (412, 1280), (425, 1312), (420, 1318), (403, 1325), (398, 1312), (397, 1300), (393, 1290), (391, 1280), (389.5, 1270)])],
    "walled car park by Älvsborgsbron in Klippan": [(ASPHALT, [(-3794.5, 1966.2), (-3777.6, 1960.6), (-3772.8, 1974.6), (-3778, 1977), (-3789.2, 1981.6)])],
    "the court of Residenset": [  # its southern half lay in shadow: that it is all paved is a guess
        (LAWN, [(-420.4, 149), (-413.4, 151), (-414.8, 157.2), (-421.4, 155.2)]), (LAWN, [(-409.2, 151.4), (-403.2, 152.8), (-401, 154.2), (-400.4, 156.4), (-401.4, 159), (-404, 160), (-410.4, 158.2)]),
        (SLABS, [(-422, 145.6), (-393.6, 153.6), (-397.8, 168), (-403, 188), (-417, 184), (-414.8, 173), (-428, 170)])],
    "round the English church": [  # under the trees fallen leaves lie: LEAF_FLOORS in src/yards/park-ground.js
        (LAWN, [(-311.4, 563.6), (-310, 550), (-307, 541.5), (-300.4, 537.8), (-295.6, 539.4), (-291.4, 546), (-287.8, 556), (-284.6, 566.5), (-281, 581), (-283.6, 585.6), (-296.4, 589.4), (-298.4, 592), (-303.6, 591.4), (-309.6, 594.6), (-318, 595.6), (-319, 588), (-314.6, 576)])],
    "Löjtnanten's yard in Haga": [  # half in shadow on the photo; what is lawn there is a guess
        (BED, [(-649.6, 913.4), (-635.4, 916.6), (-635.8, 922.4), (-637.2, 922.2), (-636.9, 917.8), (-649.8, 914.8)]),
        (BED, way(1.2, (-646.6, 925.1), (-640.6, 926.5))),
        (SLABS, [(-646.8, 918.2), (-645.8, 915.7), (-637, 917.8), (-637.3, 922), (-640, 923.6), (-646.2, 921.6)]),
        (LAWN, [(-653.6, 919), (-651.4, 911.4), (-631, 916.2), (-632.6, 922), (-635.6, 922.4), (-637.2, 924.6), (-640.6, 926), (-646.8, 924.6), (-653.6, 929), (-655.4, 928.6)])],
    "Haga park": [  # the containers and heaps of the railway works, which stood on the gravel by the pond, are left out
        (BED, [(-313, 957), (-314, 952), (-313.4, 949), (-311.4, 945), (-308, 942.4), (-305, 941.6), (-305, 943.6), (-308, 944.6), (-310.5, 947), (-312, 951), (-311.6, 957)]),
        (BED, [(-309.4, 954.4), (-309.2, 950.6), (-306.8, 947.6), (-303.6, 946.6), (-301.4, 947), (-304, 948), (-306.4, 949.4), (-307.4, 952), (-307, 953)]),
        (BED, [(-309.6, 960.8), (-308.6, 959.4), (-304, 955.4), (-303.7, 958), (-305, 961), (-307.5, 962.5), (-310, 962.4)]),
        (BED, [(-297.3, 950.4), (-295.8, 950), (-286.8, 963.4), (-286.2, 965.4), (-290, 964.4), (-295.5, 962.5), (-296, 959), (-295.6, 956), (-296, 952)]),
        (GRAVEL, [(-321, 933.6), (-309.2, 933.4), (-309, 939.4), (-321, 939.8)]),
        (GRAVEL, [(-318, 966.4), (-310, 967.4), (-300, 967.6), (-282, 967), (-272, 966), (-271.4, 958), (-272.4, 950), (-274, 940), (-277, 935), (-275, 930), (-270, 930), (-269.8, 942), (-266, 950), (-264, 979.6), (-267.5, 981), (-268, 985),
                  (-262, 987), (-245, 985.5), (-241, 983), (-240, 988), (-252, 988.5), (-262, 990), (-266, 1003), (-260, 1012), (-256, 1020), (-263, 1020), (-268, 1000), (-270, 990), (-274, 988), (-281, 989), (-286, 992),
                  (-287, 996), (-307, 996), (-310, 990), (-312, 984), (-312, 977), (-313, 972)])],
    "playground on Haga kyrkoplan": [(GREY_GRAVEL, [(-260.5, 941), (-248.8, 941), (-249.4, 950.2), (-245.4, 950.2), (-247.6, 980.2), (-264.6, 979.6), (-267, 977), (-269, 951), (-260.4, 949)])],
    "playground at the north end of Skanstorget": [(GRAVEL, [
        (-631, 1037), (-620, 1035.8), (-616.4, 1034), (-605, 1033.8), (-594.5, 1036.8), (-598, 1048), (-603, 1062), (-605, 1066), (-609, 1063.5), (-630, 1058.5), (-632, 1050)])],
    "playground in Annedal": [
        (LAWN, [(-442, 1790.4), (-438.4, 1790.2), (-437.6, 1791.4), (-440.4, 1796.4), (-442.4, 1796.4)]), (LAWN, [(-420.4, 1793.4), (-419, 1792.6), (-413.6, 1795.4), (-418.8, 1798.4), (-419, 1802.4), (-421, 1800), (-421.4, 1796)]),
        (LAWN, [(-443.5, 1799), (-430, 1807), (-424, 1808), (-419.4, 1812), (-421, 1822), (-449.4, 1808.4), (-448, 1804)]),
        (GRAVEL, [(-440, 1772), (-434.4, 1776), (-434, 1784), (-431, 1788.6), (-425, 1789), (-420, 1786.4), (-411, 1791), (-404, 1795.4), (-400, 1798), (-400.2, 1801.6), (-402, 1804.4), (-405, 1808), (-409, 1809.4),
                  (-412, 1813), (-419, 1812), (-449.4, 1808.4), (-458.6, 1802.6), (-443.6, 1777)])],
    "round the tracks between the grass and the roundabout on Första Långgatan": [(ASPHALT, [(-1216.5, 828), (-1208.5, 828), (-1207, 840.5), (-1216.5, 840.5)])],  # T10
}
# A shallow basin that lay empty in April, with sand in half of it; the map has a pond (x, z)
NO_POND = [(-1145, 1543)]


def parts(g, least=LEAST):
    g = g.buffer(-0.05, join_style="mitre").buffer(0.05, join_style="mitre")
    return [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area >= least]


def rings(p):
    """A polygon as the layers have it: flat rings in dm, the first corner not repeated."""
    p = p.simplify(0.05)
    return [[round(v * 10) for xy in r.coords[:-1] for v in xy] for r in (p.exterior, *(h for h in p.interiors if Polygon(h).area > 0.5))]


def main(out="public/data"):
    out = pathlib.Path(out)
    read = lambda name: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))
    laid, taken = [], Polygon()
    for pieces in GROUND.values():
        for mark, points in pieces:
            g = Polygon([(x, -z) for x, z in points]).buffer(0)
            laid.append((mark, g.difference(taken)))
            taken = taken.union(g)
    hard = [shape(b["r"]) for b in read("buildings")["buildings"] if b.get("c") != "roof"]
    hard += [line(s).buffer(STREETS[s["c"]], cap_style="flat") for s in read("roads")["segments"] if s["c"] in STREETS and not s.get("tu") and not s.get("br") and len(s["p"]) >= 4]
    hard = unary_union([h for h in hard if h.intersects(taken)])

    clear = lambda g: not g.intersects(taken) or g.intersection(taken).buffer(-0.1).is_empty  # a corner rounded to the decimetre is no overlap
    land = read("landuse")
    before = land["landuse"]
    after = []
    for a in before:
        g = shape(a["r"])
        if a["c"] in USES and not (a["c"] == "park" and g.difference(taken).area < 0.1 * g.area):  # a park that is all laid anew would lie on the asphalt
            g = None
        if g is None or clear(g):
            after.append(a)
        else:
            after += [{**a, "r": rings(p)} for p in parts(g.difference(taken))]
    after += [{"r": rings(p), **{k: v for k, v in mark.items() if k != "edges"}, "new": 1} for mark, g in laid for p in parts(g if "edges" in mark else g.difference(hard))]
    land["landuse"] = in_place(before, after)
    pack.write_layer(out / "landuse.json", land)

    areas = read("car-parks")["areas"]
    kept = []
    for a in areas:
        g = shape(a)
        kept += [a] if clear(g) else [rings(p) for p in parts(g.difference(taken))]
    if kept != areas:
        (out / "car-parks.json").write_text('{"areas":[\n' + ",\n".join(json.dumps(a, separators=(",", ":")) for a in kept) + "\n]}\n", encoding="utf-8")

    water = read("water")
    ponds = [w for w in water["water"] if not (w["c"] == "pond" and any(shape(w["r"]).covers(Polygon([(x, -z), (x + 0.1, -z), (x, 0.1 - z)])) for x, z in NO_POND))]
    if len(ponds) < len(water["water"]):
        water["water"] = ponds
        pack.write_layer(out / "water.json", water)
    print(f"{len(land['landuse']) - len(before):+d} pieces of ground, {len(kept) - len(areas):+d} areas of car parks, {len(ponds)} waters")


if __name__ == "__main__":
    main(*sys.argv[1:2])
