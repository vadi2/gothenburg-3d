"""Single streets and paths that lie elsewhere on the city's aerial photo of 2025 (CC0) than on the map (T45), and paths of reddish asphalt.

Usage: python3 -I pipeline/seen_streets.py public/data        (after build_city.py, which calls fix(); running it twice changes nothing)

A cause that many streets share belongs in street_middles.py, street_widths.py or path_edges.py. This is for what only an eye finds.
"""
import json, math, pathlib, sys

from shapely.geometry import LineString, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack, road_ends

SAME = 3    # dm: a crossing or a signal so near to a point of a street stands on it
NEAR = 3.0  # m: the steps before this one may have moved an end by as much

# World metres, x east and z south, as in the game's address. "ends": where the map has the two ends. "line": where it runs instead.
# "at": single points that move, by where the map has them. What is joined to a point that moves comes along, but not to the end of what is "cut" short.
# "c", "sc", "w" (dm), "wk" (dm of it to walk on), "s" (the surface, as in path_surfaces.py), "ln", "np" (as in no_pavements.py), "pv" (as in pavement_widths.py) and "ow" (1: one-way as drawn) are set as they stand; "sc", "s", "f" or "ow": None takes it away. "split": first cut in two at this point of the map's line, or of "line" where the map has none there. "drop": it is not there, or with "twice" only one of the two there. "new": the map has no such path or bay ("n": its street).
SEEN = [
    # The line of a divided cycle path stays on one side: by Dag Hammarskjöldsleden in the photo of 2025; by Kvillestråket no line shows, but it is one path in OpenStreetMap, with walkers on the other side before and after this piece (T49)
    {"ends": [(-1796.0, 4480.0), (-1750.4, 4141.1)], "f": 2}, {"ends": [(-1425.6, -2712.0), (-1351.9, -2538.3)], "f": 3},
    # Viktor Rydbergsgatan west of Götaplatsen: cars stand at both kerbs, and the way for bikes up the hill is a lane painted between them and the lane of the cars, not a path behind the kerb.
    # The street parts in two only at the island of the crossing (photo of 2025, T49). The painted line: MORE in bike_lanes.py
    {"ends": [(641.2, 1174.5), (694.8, 1133.6)], "w": 93, "line": [(641.2, 1174.5), (646.2, 1171.1), (653.2, 1165.8), (659.2, 1161.2), (669.0, 1154.4), (681.7, 1144.6), (697.5, 1132.4), (710.3, 1122.7)]},
    {"ends": [(710.3, 1122.7), (739.1, 1103.5)], "w": 48, "np": [0, 1, 200, 0], "line": [(710.3, 1122.7), (717.1, 1120.2), (725.8, 1114.6), (733.9, 1108.0), (739.1, 1103.5)]},
    {"ends": [(737.9, 1095.0), (710.3, 1122.7)], "w": 42, "line": [(737.9, 1095.0), (729.0, 1102.0), (721.3, 1108.6), (714.7, 1115.3), (710.3, 1122.7)]},
    {"ends": [(658.2, 1171.3), (725.8, 1114.6)], "w": 16, "line": [(658.2, 1171.3), (659.8, 1168.7), (662.6, 1164.1), (671.3, 1157.4), (684.0, 1147.7), (699.8, 1135.5), (712.6, 1125.8), (718.8, 1120.8), (725.8, 1114.6)]},
    {"ends": [(660.5, 1163.9), (713.6, 1123.9)], "new": True, "c": "layby", "n": "Viktor Rydbergsgatan", "w": 31, "line": [(660.5, 1163.9), (664.7, 1163.7), (672.1, 1158.5), (684.8, 1148.8), (700.6, 1136.5), (712.2, 1127.8), (713.6, 1123.9)]},
    {"ends": [(661.5, 1156.0), (710.5, 1119.0)], "new": True, "c": "layby", "n": "Viktor Rydbergsgatan", "w": 31, "line": [(661.5, 1156.0), (663.0, 1152.2), (665.9, 1150.2), (678.6, 1140.4), (694.4, 1128.2), (706.4, 1119.2), (710.5, 1119.0)]},
    {"ends": [(898.7, 990.3), (658.2, 1171.3)], "at": {(708.8, 1132.9): (709.8, 1134.2), (693.5, 1144.8): (694.3, 1146.0), (676.6, 1157.0): (677.8, 1158.6), (663.4, 1167.1): (666.0, 1167.1)}},  # and the footway beside them ran through the parked cars
    # Streets that covered part of the cycle path beside them, and the path, laid between the kerbs and houses that the city has measured (T49)
    # Landsvägsgatan in Haga: a lane of 3.3 m, then the path behind a kerb, then the pavement along the houses
    {"ends": [(-795.2, 854.3), (-803.6, 881.4)], "w": 36, "at": {(-800.0, 862.1): (-799.6, 862.2)}},
    {"ends": [(-803.6, 881.4), (-811.1, 919.8)], "w": 34, "at": {(-805.1, 891.0): (-806.5, 890.6), (-808.5, 910.3): (-811.1, 909.5), (-811.1, 919.8): (-813.4, 919.1)}},
    {"ends": [(-811.1, 919.8), (-840.9, 1037.4)], "w": 34, "at": {(-811.1, 919.8): (-813.4, 919.1), (-812.9, 929.4): (-815.7, 928.6), (-814.9, 939.1): (-818.0, 938.2), (-817.8, 948.5): (-820.5, 948.7), (-821.0, 957.8): (-822.6, 957.3), (-830.4, 996.0): (-831.5, 995.7), (-838.8, 1024.4): (-838.5, 1024.5)}},
    {"ends": [(-795.2, 854.3), (-835.4, 1034.9)], "w": 48, "wk": 17, "at": {(-795.9, 858.8): (-794.8, 859.0), (-797.3, 868.1): (-796.9, 868.2), (-801.0, 887.7): (-801.6, 887.5), (-801.4, 889.7): (-802.1, 889.5), (-802.6, 893.5): (-803.0, 893.4), (-803.0, 895.4): (-803.5, 895.3), (-806.3, 905.0): (-805.8, 905.1), (-805.5, 911.1): (-807.1, 910.6), (-806.7, 916.9): (-808.5, 916.4), (-806.7, 920.9): (-809.4, 920.1), (-808.7, 924.4): (-810.4, 923.9), (-811.9, 933.8): (-812.7, 933.6), (-813.0, 937.7): (-813.6, 937.5), (-815.6, 949.4): (-816.4, 949.7), (-820.9, 970.7): (-821.5, 970.5), (-823.5, 982.4): (-824.2, 982.2), (-828.7, 1003.7): (-829.2, 1003.5), (-830.5, 1011.5): (-831.1, 1011.3), (-831.7, 1017.4): (-832.5, 1017.2)}},
    # Vasaplatsen
    {"ends": [(155.1, 803.9), (52.6, 688.2)], "at": {(143.0, 789.2): (143.7, 788.7), (142.1, 787.4): (142.6, 787.1), (141.0, 785.8): (141.4, 785.5), (136.1, 779.5): (136.7, 779.1), (129.0, 770.0): (129.6, 769.6), (122.9, 762.3): (123.6, 761.8)}},
    # Berzeliigatan
    {"ends": [(786.7, 1060.9), (746.3, 1087.8)], "w": 52, "at": {(765.2, 1073.4): (766.1, 1074.5), (758.5, 1077.6): (759.7, 1079.1), (755.2, 1081.0): (755.9, 1081.9)}},
    {"ends": [(879.8, 975.2), (516.7, 1439.0)], "at": {(762.2, 1072.2): (761.8, 1071.7), (760.6, 1073.3): (760.3, 1072.9), (753.8, 1077.6): (753.5, 1077.2), (749.3, 1081.5): (748.8, 1080.8), (744.4, 1085.5): (743.8, 1084.7), (741.3, 1087.6): (740.8, 1087.0), (735.2, 1091.4): (735.4, 1091.7), (732.6, 1092.6): (733.4, 1093.7)}},
    # Stora Badhusgatan: between the kerb and the houses there is less room than the paths had from their neighbours
    {"ends": [(-667.1, 444.7), (-436.9, 133.7)], "split": (-449.5, 191.0)}, {"ends": [(-447.4, 130.8), (-544.2, 262.1)], "split": (-464.5, 190.3)},
    {"ends": [(-446.5, 146.9), (-462.2, 197.8)], "w": 92, "at": {(-446.9, 149.0): (-446.6, 149.1), (-451.8, 167.7): (-452.6, 167.4), (-453.6, 177.3): (-452.5, 177.7), (-456.0, 186.7): (-455.6, 186.9)}},
    {"ends": [(-449.5, 191.0), (-436.9, 133.7)], "w": 40, "at": {(-447.3, 182.6): (-446.9, 182.7), (-445.2, 172.8): (-444.7, 173.0), (-444.6, 166.8): (-443.7, 167.2), (-443.4, 160.9): (-442.5, 161.3), (-442.9, 159.0): (-442.0, 159.4), (-440.8, 149.2): (-439.4, 149.8), (-436.9, 133.7): (-435.2, 134.4)}},
    {"ends": [(-436.9, 133.7), (-429.3, 109.0)], "w": 40, "at": {(-436.9, 133.7): (-435.2, 134.4), (-435.1, 126.1): (-433.0, 127.0), (-434.2, 124.7): (-432.6, 125.4)}},
    {"ends": [(-447.4, 130.8), (-464.5, 190.3)], "w": 28, "at": {(-449.5, 145.6): (-451.5, 144.8), (-450.7, 147.7): (-452.3, 147.0), (-453.4, 156.0): (-455.5, 155.1), (-454.6, 159.8): (-457.2, 158.7), (-457.3, 169.5): (-460.3, 168.2)}},
    {"ends": [(-691.4, 553.7), (-666.1, 475.3)], "w": 34, "at": {(-691.4, 553.7): (-690.7, 553.9), (-690.5, 551.8): (-690.0, 551.9), (-689.4, 546.8): (-688.5, 547.1), (-688.3, 544.0): (-687.6, 544.2), (-682.5, 526.8): (-682.2, 526.9)}},
    # Norra Allégatan
    {"ends": [(-793.5, 761.1), (-883.9, 745.5)], "w": 77},
    {"ends": [(-769.7, 788.6), (-865.9, 756.4)], "at": {(-801.7, 766.5): (-801.9, 767.6), (-849.9, 758.2): (-850.1, 759.1), (-855.9, 757.4): (-856.1, 758.4)}},
    # Eklandagatan
    {"ends": [(1272.3, 1848.8), (1246.4, 1753.6)], "w": 96, "at": {(1255.5, 1787.2): (1255.0, 1787.3), (1251.5, 1772.2): (1250.9, 1772.4), (1249.8, 1765.7): (1249.1, 1765.9)}},
    # Skansen Kronan: the paths behind the cannons end before them; the map has them run through the cannons, where the photo has grass (T01)
    {"ends": [(-694.6, 1203.2), (-705.9, 1199.1)], "line": [(-694.6, 1203.2), (-693.8, 1200.6), (-693.6, 1198.6), (-693.7, 1197.0), (-694.0, 1195.5), (-695.1, 1192.7), (-698.0, 1189.4)]},
    {"ends": [(-699.9, 1240.3), (-711.3, 1204.8)], "line": [(-699.9, 1240.3), (-703.1, 1237.5), (-706.6, 1232.1), (-708.5, 1229.7), (-713.8, 1226.9), (-718.1, 1224.5), (-718.7, 1224.2), (-722.9, 1219.9), (-724.2, 1217.5)]},
    # Centralstationen: the low strips between the tracks, for the carts of those who work there: no streets, and no tyre marks (T24, src/features/train-platforms.js)
    {"ends": [(397.5, -209.4), (669.4, -296.1)], "drop": True}, {"ends": [(386.1, -243.7), (557.5, -299.7)], "drop": True}, {"ends": [(391.9, -226.1), (663.7, -309.6)], "drop": True},
    # The lanes of the bus station at Heden: asphalt like all the ground there, where the map has pavers
    *({"ends": ends, "s": None} for ends in (
        [(494.3, 539.0), (517.7, 513.2)], [(482.9, 528.1), (509.3, 502.0)], [(487.7, 533.5), (513.2, 506.9)],
        [(479.3, 524.1), (505.5, 497.2)], [(472.6, 516.0), (499.2, 487.1)], [(475.7, 520.2), (501.4, 491.8)])),
    # and the two lanes round the hall beside it: one field of reddish asphalt
    {"ends": [(573.4, 471.4), (517.7, 513.2)], "s": None}, {"ends": [(573.5, 462.7), (514.0, 508.0)], "s": None},
    # Rosenlundsgatan at Stora Badhusgatan: round the corner of the house the cycle path has no slabs beside it, they lay on the carriageway (T16)
    {"ends": [(-694.6, 558.7), (-666.1, 475.3)], "split": (-691.4, 553.7)}, {"ends": [(-694.6, 558.7), (-691.4, 553.7)], "s": None},
    # Norra Liden, round the oval house: asphalt from its wall to the parking bays, no pavement and no kerb (T16)
    {"ends": [(-464.8, 286.1), (-388.3, 339.1)], "np": [0, 7]},
    # Vasagatan and Viktoriagatan: no kerb and paving in the asphalt between the tram's curve and its straight track
    {"ends": [(-69.4, 1029.5), (18.8, 1001.9)], "np": [0, 5, 172, 0]},
    # Götabergsgatan by Geijersgatan: cars stand between it and the lane beside it, where the game had a pavement that ran out into a point
    {"ends": [(487.3, 1107.1), (515.5, 1146.2)], "np": [0, 6, 440, 0]},
    # Södra Sjöfarten beside the trunk road's ramp: no roundabout, one link of two lanes up to Norra Sjöfarten
    {"ends": [(24.4, -452.9), (11.2, -439.0)], "drop": True},
    {"ends": [(11.2, -439.0), (9.9, -421.2)], "drop": True},
    {"ends": [(9.9, -421.2), (14.0, -420.5)], "line": [(9.9, -421.2), (23.4, -419.1)], "w": 78, "np": [0, 1]},
    {"ends": [(23.4, -419.1), (33.3, -410.8)], "line": [(23.4, -419.1), (27.5, -416.0), (33.3, -410.8)], "np": [0, 1]},
    {"ends": [(23.4, -419.1), (11.2, -439.0)], "line": [(23.4, -419.1), (21.6, -427.0), (21.4, -435.0), (22.2, -444.0), (24.4, -452.9)], "ow": None, "w": 78, "np": [0, 3]},
    # Backavägen and Södra Deltavägen: crossroads with signals on open asphalt, the ring of the old roundabout is gone (the ground: seen_ground.py)
    {"ends": [(-586.4, -1798.2), (-587.3, -1791.3)], "drop": True},
    {"ends": [(-584.0, -1783.5), (-577.8, -1779.2)], "drop": True},
    {"ends": [(-577.8, -1779.2), (-565.9, -1802.1)], "drop": True},
    {"ends": [(-565.9, -1802.1), (-586.4, -1798.2)], "drop": True},
    {"ends": [(-577.8, -1779.2), (-572.4, -1789.8)], "np": [0, 7]},
    {"ends": [(-572.4, -1789.8), (-565.9, -1802.1)], "np": [0, 7]},
    {"ends": [(-586.4, -1798.2), (-572.4, -1789.8)], "np": [0, 7]},
    # its slip lane to the south runs between islands; the map has the middle piece twice
    {"ends": [(-587.3, -1791.3), (-584.0, -1783.5)], "drop": True, "twice": True},
    {"ends": [(-587.3, -1791.3), (-584.0, -1783.5)], "np": [0, 5]},
    {"ends": [(-619.3, -1823.8), (-587.3, -1791.3)], "np": [0, 1]},
    {"ends": [(-584.0, -1783.5), (-582.4, -1769.7)], "np": [0, 3]},
    {"ends": [(-582.4, -1769.7), (-577.8, -1779.2)], "np": [0, 3]},
    # The railway tunnel's building sites: a pit full of water where the slip road went round north of Liseberg (Sofierogatan is the way there now),
    *({"ends": ends, "drop": True} for ends in (
        [(1576.4, 1094.8), (1653.3, 1173.4)], [(1653.3, 1173.4), (1738.3, 1199.6)], [(1708.4, 1105.7), (1640.7, 1153.4)], [(1640.7, 1153.4), (1641.6, 1086.9)], [(1695.6, 1187.7), (1694.2, 1173.9)])),
    # and Olof Wijksgatan closed along the music school's east wall, from Johannebergsgatan to the drive south of the pit
    # The district court's southern door, Ullevigatan: a paved walk past it and round the tower, no street with cars (T40)
    {"ends": [(897.9, 81.3), (994, 104.9)], "line": [(897.9, 81.3), (905, 82.4), (985, 82.4), (990.4, 84), (992.4, 98.3), (994, 104.9)], "c": "pedestrian", "w": 60},
    {"ends": [(978.4, 1242.3), (986.1, 1149.4)], "split": (982.8, 1229.0)},
    {"ends": [(982.8, 1229.0), (986.1, 1149.4)], "drop": True},
    # and the lane with a turning loop on the hill behind the concert hall: rock and crushed stone, where lorries drive as they come
    {"ends": [(848.5, 1127.9), (852.8, 1143.0)], "drop": True},
    # The two paths of slabs along the south-western edge of Heden (the gravel, birches and benches between them: seen_ground.py, yard_trees.py, src/yards/seen-yards.js)
    {"ends": [(576.8, 632.7), (510.4, 559.6)],
     "line": [(576.8, 632.7), (568.3, 625.0), (563.8, 620.2), (559.8, 616.0), (555.2, 612.0), (543.0, 600.2), (532.0, 590.2), (522.0, 580.6), (516.3, 574.0), (513.0, 569.6), (510.9, 564.8), (510.4, 559.6)]},
    {"ends": [(579.8, 630.6), (606.2, 510.9)], "w": 40,
     "line": [(581.5, 629.4), (575.0, 620.0), (567.0, 610.0), (559.5, 600.0), (551.5, 590.0), (543.0, 580.0), (538.5, 574.8), (611.7, 517.3), (606.2, 510.9)]},
    # Sanna: the footway goes round the preschool's small green pitch, trodden in the grass, not across it (src/yards/school-yards.js)
    {"ends": [(-3258.1, 2430.9), (-3134.5, 2408.5)], "split": (-3173.8, 2425.4)},
    {"ends": [(-3173.8, 2425.4), (-3134.5, 2408.5)], "c": "path",
     "line": [(-3173.8, 2425.4), (-3165.0, 2426.6), (-3155.0, 2424.0), (-3146.5, 2419.0), (-3141.5, 2413.0), (-3134.5, 2408.5)]},
    # Liseberg: shrubs round the southern leg of the big wheel, no path under it
    {"ends": [(1376.5, 1254.4), (1343.8, 1237.2)], "split": (1348.3, 1248.0)},
    {"ends": [(1376.5, 1254.4), (1348.3, 1248.0)], "drop": True},
    # Masthugget: the footway behind the house begins in its yard, not up on the bare rock
    {"ends": [(-1227.4, 1665.0), (-1273.6, 1776.9)], "split": (-1220.4, 1666.1)},
    {"ends": [(-1227.4, 1665.0), (-1220.4, 1666.1)], "drop": True},
    # The covered footbridge from the trade fair to Focushuset: its two ways run inside it, a floor above the street (src/features/landmarks/focushuset.js)
    {"ends": [(1511.2, 940.4), (1452.8, 951.9)], "drop": True},
    {"ends": [(1510.6, 936.1), (1452.3, 947.9)], "drop": True},
    # Gunnebogatan's bridge in Mölndal: a second lane begins on it, without a square step in its edge (not seen: the city's photo ends before it)
    {"ends": [(2815.4, 4719.1), (2801.2, 4719.0)], "w": 78},
    {"ends": [(2924.2, 4731.7), (2956.2, 4741.3)], "w": 80},
    # Kallebäcks Torggata winds between the beds and the houses; the map has it straight, through the beds
    {"ends": [(2597.0, 3001.2), (2622.9, 3075.7)],
     "line": [(2604.5, 3000.5), (2607.0, 3006.0), (2607.2, 3014.0), (2605.5, 3022.0), (2605.5, 3029.0), (2607.7, 3038.0), (2612.0, 3046.0),
              (2619.0, 3055.0), (2625.5, 3062.5), (2629.0, 3068.0), (2630.2, 3073.0)]},
    {"ends": [(2592.8, 2989.1), (2604.5, 3000.5)], "line": [(2592.8, 2989.1), (2600.0, 2993.5), (2604.5, 3000.5)]},
    # the drive on through the court north of it: beds
    {"ends": [(2540.4, 2921.2), (2672.2, 2934.1)], "cut": True,
     "line": [(2540.4, 2921.2), (2540.0, 2924.6), (2540.3, 2928.7), (2544.8, 2935.1), (2560.6, 2944.7), (2573.7, 2951.2), (2578.4, 2944.6)]},
    # Gamla Boråsvägen east of the bend: wood, no carriageway
    {"ends": [(3725.2, 2763.9), (3625.4, 2792.5)], "c": "path"},
    # Gundla Mosse past the last house
    {"ends": [(3700.4, 2335.3), (3666.1, 2300.2)], "w": 35},
    # Skår: the paths through the courts of the terraces, in the middle between the beds of the city's survey (src/yards/skar-terraces.js)
    {"ends": [(2435.8, 1128.6), (2410.8, 1006.3)], "at": {(2430.3, 1107.4): (2430.4, 1105.8), (2406.9, 1016.5): (2407.5, 1016.5)}},
    {"ends": [(2451.2, 1049.2), (2430.4, 1105.8)], "at": {(2442.1, 1104.6): (2442.1, 1102.9)}, "w": 14},
    {"ends": [(2383.4, 1142.1), (2369.4, 1070.3)], "at": {(2365.9, 1076.2): (2366.3, 1076.2)}},
    # the lane between the gardens above Spaljégången
    {"ends": [(2049.4, 789.0), (2081.2, 767.4)], "line": [(2049.4, 789.0), (2060.0, 782.0), (2067.0, 776.0), (2074.0, 771.0), (2084.0, 765.3)], "w": 30},
    # Stötgatan ends at the last two drives
    {"ends": [(2393.1, 594.7), (2394.8, 637.0)], "at": {(2394.8, 635.9): (2394.8, 633.0), (2394.8, 637.0): (2394.8, 634.0)}},
    # the lane through the brewery's yard, through the middle of both gates (src/features/landmarks/lyckholms.js)
    {"ends": [(1885.7, 2040.9), (1889.3, 2195.0)], "at": {(1885.0, 2163.5): (1884.5, 2163.0), (1886.4, 2176.1): (1887.7, 2176.1)}, "w": 37},
    # the railway's store by Malmsjögatan: open gravel with bundles of rails, no lane across it (T28, src/yards/rail-store.js)
    {"ends": [(2893.2, -2015.7), (2825.8, -1997.3)], "drop": True},
    # an aisle on the roof of a parking deck in Högsbo, drawn on the ground under it
    {"ends": [(-2181.8, 4228.0), (-2159.3, 4172.6)], "drop": True},
    # Högsbo sjukhus: the lane north of the row of cars, between their bonnets and the kerb of the car park
    {"ends": [(-2189.0, 4541.3), (-2138.3, 4544.3)], "w": 50, "np": [0, 7],
     "at": {(-2189.0, 4541.3): (-2189.0, 4540.0), (-2168.1, 4541.4): (-2168.1, 4540.3), (-2159.8, 4542.9): (-2159.8, 4541.2),
            (-2151.5, 4543.0): (-2151.5, 4541.8), (-2145.6, 4544.0): (-2145.6, 4542.4)}},
    # Synhållsgatan by the shops: what is left between the two rows of cars, which src/yards/far-yards-south.js has
    {"ends": [(-1891.2, 4838.7), (-2097.4, 4812.4)], "w": 58, "np": [910, 3]},
    {"ends": [(-1978.8, 4825.0), (-2017.3, 4820.5)], "drop": True},
    {"ends": [(-2012.8, 4820.9), (-2052.8, 4816.1)], "drop": True},
    # and the pavement north of it: along the cars there is only grass
    {"ends": [(-2014.3, 4813.5), (-1890.1, 4826.2)], "split": (-1980.5, 4817.3)},
    {"ends": [(-2014.3, 4813.5), (-1980.5, 4817.3)], "drop": True},
    {"ends": [(-1980.5, 4817.3), (-1890.1, 4826.2)], "line": [(-1977.5, 4810.3), (-1977.5, 4817.6), (-1908.4, 4826.0), (-1897.1, 4826.7), (-1890.1, 4826.2)]},
    # the aisle of the car park by the works further east: a little further north, and on to the turning circle
    {"ends": [(-1480.0, 4744.7), (-1576.1, 4763.0)], "line": [(-1459.0, 4738.6), (-1480.0, 4742.6), (-1530.0, 4752.0), (-1570.5, 4760.6), (-1576.1, 4763.0)]},
    # short aisles of car parks in Högsbo that run through a row of cars
    {"ends": [(-1719.3, 4698.0), (-1735.1, 4703.0)], "line": [(-1719.3, 4698.0), (-1731.2, 4701.8)]},
    {"ends": [(-1715.3, 4717.6), (-1736.0, 4722.0)], "drop": True},
    {"ends": [(-1658.4, 4830.6), (-1670.0, 4833.3)], "drop": True},
    {"ends": [(-2770.7, 4730.8), (-2739.2, 4742.5)], "drop": True},
    {"ends": [(-2664.4, 4644.2), (-2663.7, 4663.3)], "drop": True},
    {"ends": [(-2646.0, 4644.8), (-2645.5, 4664.1)], "drop": True},
    # the path into the wood by the football ground starts south of the hut, not between the parked cars north of it
    {"ends": [(-3289.3, 4826.4), (-3360.2, 4720.2)], "cut": True,
     "line": [(-3289.3, 4826.4), (-3292.0, 4797.9), (-3295.2, 4788.9), (-3298.4, 4778.1), (-3307.3, 4766.6), (-3315.0, 4755.7), (-3334.0, 4736.5), (-3343.0, 4736.5), (-3358.8, 4742.8)]},
    # Länsmansgårdens kyrka: across the square, not along the foot of its wall (src/features/landmarks/hisingen-churches.js)
    {"ends": [(-4429.4, -2887.5), (-4383.7, -2877.6)], "cut": True, "line": [(-4429.4, -2887.5), (-4406.7, -2888.5), (-4390.0, -2888.0), (-4382.2, -2886.7)]},
    # Almedalsvägen bends round the hall that stands on its old line, where Grafiska Vägen starts
    {"ends": [(2118.7, 2602.5), (2145.9, 2676.0)], "split": (2159.8, 2597.5)},
    {"ends": [(2118.7, 2602.5), (2159.8, 2597.5)], "drop": True},
    {"ends": [(2159.8, 2597.5), (2145.9, 2676.0)], "at": {(2159.8, 2597.5): (2159.0, 2594.8)}},
    {"ends": [(2133.7, 2596.0), (2173.7, 2577.0)], "line": [(2134.5, 2604.5), (2147.0, 2599.3), (2159.0, 2594.8), (2170.0, 2591.5), (2178.0, 2589.0)]},
    # the old prison's yard in Härlanda: one floor of gravel, no paths in it
    {"ends": [(2971.7, -1094.5), (2937.8, -1049.0)], "drop": True},
    {"ends": [(2971.7, -1094.5), (2947.4, -1083.9)], "drop": True},
    # Thorild Wulffsgatan south of the fork: a lane
    {"ends": [(-1017.4, 3241.1), (-980.1, 3149.4)], "split": (-985.3, 3199.2)},
    {"ends": [(-1017.4, 3241.1), (-985.3, 3199.2)], "w": 30},
    # Medicinareberget: the aisle ends in the yard behind the house of steel at (-441,2184), older than the house on the map
    {"ends": [(-436.4, 2157.4), (-440.5, 2192.6)], "cut": True,
     "line": [(-436.4, 2157.4), (-440.1, 2159.6), (-446.7, 2163.6), (-454.1, 2169.5), (-456.5, 2173.0), (-457.5, 2177.0)]},
    # and the path behind that house started on the aisle, under its floor
    {"ends": [(-449.1, 2183.6), (-527.1, 2212.6)], "split": (-458.7, 2197.0)},
    {"ends": [(-449.1, 2183.6), (-458.7, 2197.0)], "drop": True},
    # the lane beside the office at Mölndalsån passes south of its wall, not through it
    {"ends": [(1732.9, 1939.2), (1735.4, 2090.2)], "split": (1781.2, 2073.1)},
    {"ends": [(1781.2, 2073.1), (1735.4, 2090.2)], "cut": True, "line": [(1755.2, 2097.7), (1748.0, 2094.0), (1741.0, 2091.4), (1735.4, 2090.2)], "w": 35},
    # the car park on Hagforsgatan is one open floor: Munkforsgatan runs beside an aisle that is there already, Nykroppagatan over the cars
    {"ends": [(4496.8, -1770.2), (4484.1, -1745.3)], "split": (4523.6, -1724.4)},
    {"ends": [(4523.6, -1724.4), (4484.1, -1745.3)], "drop": True},
    {"ends": [(4496.8, -1770.2), (4523.6, -1724.4)], "c": "path"},
    {"ends": [(4441.8, -1680.0), (4500.5, -1637.5)], "drop": True},
    # Björcksgatan between the two blocks: wide, with cars on both sides (the row in the west is in traced_bays.py)
    {"ends": [(3571.6, -1168.5), (3570.1, -1118.3)], "line": [(3572.7, -1168.5), (3572.7, -1147.0), (3570.8, -1136.0), (3570.1, -1118.3)], "w": 84},
    {"ends": [(3572.7, -1168.5), (3572.9, -1177.7)], "w": 60},
    # a lane under the eaves of a shed by Sankt Sigfridsgatan, into a hut
    {"ends": [(2180.9, 1781.7), (2220.8, 1770.5)], "drop": True},
    # a path round a house near (9,1358), under its walls: only the piece to its door is there
    {"ends": [(4.5, 1370.8), (11.8, 1367.6)], "cut": True, "line": [(4.5, 1370.8), (1.5, 1371.0), (1.3, 1368.2)]},
    # the building site of Sahlgrenska Life: the hospital's old roads are gone, the plot is crushed stone (sahlgrenska_life.py)
    {"ends": [(-481.5, 2740.3), (-501.5, 2625.3)], "split": (-521.5, 2700.4)},
    {"ends": [(-521.5, 2700.4), (-501.5, 2625.3)], "drop": True},
    {"ends": [(-501.5, 2625.3), (-535.1, 2638.3)], "drop": True},
    {"ends": [(-405.5, 2646.9), (-521.5, 2700.4)], "drop": True},
    # the recycling works in Brunnsbo: containers stand in rows on three of the map's lanes and by the house; the way through is the open strip between them
    {"ends": [(1055.3, -2038.3), (1035.1, -2017.5)], "drop": True},
    {"ends": [(1013.1, -1994.8), (1035.1, -2017.5)], "drop": True},
    {"ends": [(1035.1, -2017.5), (1013.1, -1994.8)], "drop": True},
    {"ends": [(1055.3, -2038.3), (915.7, -2141.0)],
     "line": [(1055.3, -2038.3), (1036.3, -2050.5), (1021.4, -2058.1), (1000.0, -2065.0), (984.0, -2067.5), (962.0, -2079.5), (950.0, -2092.0), (939.8, -2103.3), (934.2, -2107.9),
              (927.9, -2116.0), (915.7, -2141.0)]},
    {"ends": [(1037.2, -1974.1), (1013.1, -1994.8)],
     "line": [(1037.2, -1974.1), (1025.7, -1991.0), (1017.5, -2004.0), (1017.1, -2032.9), (1020.0, -2050.0), (1021.4, -2058.1)]},
    # through the restaurant at the foot of Skansberget and up from its balcony, between its tables (skansberget-terrace.js): the way of its guests
    {"ends": [(-382.5, 1212.7), (-402.4, 1228.2)], "drop": True},
    {"ends": [(-402.4, 1228.2), (-403.4, 1230.1)], "drop": True},
    {"ends": [(-403.4, 1230.1), (-401.0, 1230.7)], "drop": True},
    {"ends": [(-398.5, 1227.7), (-401.0, 1230.7)], "drop": True},
    {"ends": [(-404.9, 1228.7), (-403.4, 1230.1)], "drop": True},
    {"ends": [(-398.5, 1227.7), (-389.9, 1224.9)], "at": {(-398.5, 1227.7): (-396.6, 1226.2)}},
    # and the steps and the path beside it, in the middle of the gap to the next house instead of along its wall
    {"ends": [(-375.4, 1211.2), (-375.5, 1214.9)], "at": {(-375.4, 1211.2): (-373.0, 1211.2), (-375.5, 1214.9): (-372.7, 1214.9)}},
    {"ends": [(-375.5, 1214.9), (-380.1, 1227.5)], "at": {(-375.7, 1223.9): (-373.4, 1223.9)}},
    # the plot before the manor house at Klippan: bare stone and thin grass where the map's lane goes on; only the paved path does
    {"ends": [(-3441.7, 1843.2), (-3395.7, 1959.1)], "split": (-3377.7, 1920.3)},
    {"ends": [(-3377.7, 1920.3), (-3395.7, 1959.1)], "drop": True},
    # Rambergsstaden: the lane bends round the halls' northern corner, between them and the parked cars
    {"ends": [(-2818.4, -1074.1), (-2918.5, -1065.2)],
     "line": [(-2818.4, -1074.1), (-2841.2, -1105.5), (-2851.3, -1117.6), (-2863.9, -1115.7), (-2891.0, -1095.0), (-2901.0, -1087.5), (-2910.0, -1081.0), (-2915.0, -1075.0), (-2918.5, -1065.2)]},
    # Grafiska vägen: the lane along the southern wall of the northern hall leaves room for the cars that stand against it (traced_bays.py)
    {"ends": [(2390.2, 3211.4), (2288.2, 3237.9)], "line": [(2390.7, 3215.3), (2358.0, 3223.9), (2350.0, 3221.9), (2288.2, 3237.9)]},
    {"ends": [(2427.2, 3211.4), (2390.7, 3215.3)], "split": (2423.3, 3200.7)},
    {"ends": [(2423.3, 3200.7), (2390.7, 3215.3)], "line": [(2425.0, 3206.3), (2390.7, 3215.3)]},
    # Södra Hildedalsgatan in Tuve: in the middle between its two measured edges
    {"ends": [(-1333.6, -2780.7), (-1030.5, -2775.8)], "at": {(-1277.6, -2703.8): (-1277.6, -2704.3), (-1266.4, -2703.0): (-1266.4, -2703.7), (-1239.2, -2702.8): (-1239.2, -2703.4),
     (-1220.2, -2702.7): (-1220.2, -2703.0), (-1214.5, -2702.7): (-1214.5, -2702.9)}},
    # and the lanes in the yards of the works, clear of the cars that stand along them (src/yards/tuve-works-yard.js, tuvevagen-works-yard.js)
    {"ends": [(-1103.9, -2700.3), (-1153.9, -2701.5)], "at": {(-1104.0, -2663.9): (-1104.0, -2663.0), (-1144.7, -2664.1): (-1144.7, -2663.1), (-1150.0, -2665.7): (-1151.0, -2663.8), (-1153.8, -2670.2): (-1154.2, -2668.0)}},
    {"ends": [(-1057.6, -2700.7), (-1057.9, -2674.0)], "at": {(-1057.8, -2686.8): (-1055.4, -2686.8), (-1057.9, -2674.0): (-1055.4, -2674.0)}},
    {"ends": [(-1164.8, -2701.7), (-1166.5, -2648.4)], "at": {(-1164.9, -2697.4): (-1165.5, -2697.4), (-1166.5, -2648.4): (-1167.3, -2648.4)}},
    {"ends": [(-1022.8, -2679.3), (-1018.3, -2751.9)], "line": [(-1027.0, -2679.3), (-1026.0, -2692.0), (-1022.5, -2706.0), (-1019.3, -2720.0), (-1018.3, -2751.9)]},
    {"ends": [(-1042.8, -2706.7), (-1023.4, -2690.6)], "at": {(-1023.4, -2690.6): (-1026.0, -2692.0)}},
    {"ends": [(-1113.8, -2901.0), (-1115.6, -2794.3)], "at": {(-1113.8, -2901.0): (-1116.0, -2901.0), (-1114.5, -2854.5): (-1116.0, -2854.5), (-1114.9, -2848.9): (-1116.0, -2848.9)}},
    {"ends": [(-1129.6, -3038.2), (-1129.3, -3070.3)], "at": {(-1113.0, -3035.7): (-1113.4, -3038.0)}},
    {"ends": [(-1505.3, -3183.4), (-1511.6, -3147.6)], "at": {(-1510.1, -3168.5): (-1511.2, -3168.5), (-1511.6, -3147.6): (-1512.4, -3147.6)}},
    # Parkgatan: three lanes as far as the way into the car park, two after it
    {"ends": [(417.6, 528.2), (695.9, 309.4)], "split": (558.6, 420.4)},
    {"ends": [(417.6, 528.2), (558.6, 420.4)], "w": 93, "ln": 3},
    {"ends": [(558.6, 420.4), (695.9, 309.4)], "split": (570.5, 411.1)},
    {"ends": [(558.6, 420.4), (570.5, 411.1)], "w": 81, "ln": 2},
    {"ends": [(570.5, 411.1), (695.9, 309.4)], "w": 70, "ln": 2},
    # as wide as on the photo: street_widths.py finds a bay, a tram's lane or an island there and takes that for the kerb
    {"ends": [(1082.0, -50.9), (1079.6, -234.5)], "w": 71},
    {"ends": [(214.7, 1807.0), (327.6, 1785.7)], "w": 89},
    {"ends": [(1256.6, 1300.3), (1308.8, 1419.0)], "w": 66},
    {"ends": [(-1924.7, 887.7), (-1991.8, 920.8)], "w": 57},
    {"ends": [(-3862.6, 2918.1), (-3849.5, 2923.0)], "w": 110},
    {"ends": [(-476.5, -1940.2), (-444.3, -1901.3)], "w": 77},
    {"ends": [(-2894.2, 1417.1), (-2897.5, 1428.4)], "w": 62},
    # Stampgatan carries both tracks of the tram: it runs in the middle between them from Baldersgatan on, not along the houses
    {"ends": [(1189.9, -173.1), (1117.0, -55.0)], "w": 70, "at": {(1181.6, -152.8): (1182.9, -152.8)},
     "line": [(1194.4, -173.1), (1187.0, -159.8), (1182.9, -152.8), (1172.4, -134.4), (1139.5, -75.2), (1134.3, -67.1), (1128.7, -62.5), (1125.3, -59.8), (1121.9, -57.6), (1117.0, -55.0)]},
    # Masthuggsterrassen round the corner of the house: between the two edges of the lane, not along the foot of the wall
    {"ends": [(-1617.8, 943.7), (-1438.1, 994.8)], "w": 35, "at": {(-1558.9, 985.2): (-1555.5, 982.0)},
     "line": [(-1617.8, 943.7), (-1612.1, 946.0), (-1606.1, 949.6), (-1600.9, 950.6), (-1588.8, 947.4), (-1579.0, 946.4), (-1574.5, 947.6), (-1571.0, 951.5), (-1569.2, 955.5),
              (-1559.5, 975.5), (-1555.5, 982.0), (-1551.0, 985.7), (-1546.5, 986.2), (-1540.0, 983.8), (-1525.0, 976.8), (-1514.9, 971.4), (-1507.1, 971.8), (-1503.2, 976.6),
              (-1489.6, 1004.9), (-1485.7, 1009.1), (-1471.6, 1004.9), (-1446.1, 995.9), (-1438.1, 994.8)]},
    # the turning place between the wings of the house at (-324,1183): the way in is wide, with a narrow island in the middle
    {"ends": [(-331.1, 1207.3), (-323.8, 1181.5)], "w": 72, "line": [(-331.1, 1207.3), (-330.6, 1203.4), (-328.5, 1188.7), (-327.6, 1183.2)]},
    # Bangårdsgatan at the corner of the parking deck
    {"ends": [(1249.6, -447.6), (1021.9, -332.4)], "w": 56, "at": {(1055.4, -342.2): (1055.4, -341.4)}},
    # Valdemar Noréns Gata bends between its kerb and the cycle path
    {"ends": [(-960.1, -290.1), (-1188.2, -140.6)], "at": {(-1121.8, -214.1): (-1121.8, -216.0), (-1137.7, -209.7): (-1131.3, -214.7)}},
    # Valhallagatan's last metres, north of the kerb and not over it
    {"ends": [(1439.2, 935.8), (1469.5, 762.7)], "at": {(1439.2, 935.8): (1441.2, 933.7), (1449.3, 933.6): (1449.3, 930.3), (1456.2, 928.5): (1455.6, 926.5)}},
    # Hjalmar Brantingsgatan by Vågmästareplatsen: three lanes, as far as the grass in the south
    {"ends": [(-604.3, -1446.5), (-456.0, -1455.0)], "w": 107,
     "at": {(-581.3, -1447.4): (-581.3, -1445.0), (-565.2, -1447.3): (-565.2, -1444.9), (-552.7, -1447.5): (-552.7, -1445.3), (-541.2, -1448.4): (-541.2, -1446.6),
            (-521.2, -1450.6): (-521.2, -1449.3), (-519.7, -1450.8): (-519.7, -1449.5), (-516.1, -1451.3): (-516.1, -1450.0), (-494.7, -1454.3): (-494.7, -1452.3), (-477.6, -1455.4): (-477.6, -1453.9),
            (-473.7, -1455.5): (-473.7, -1454.0), (-466.3, -1455.5): (-466.3, -1454.2)}},
    # Första Långgatan: one lane each way since 2026, right beside the grass with the trams in it (T10, docs/reference/forsta-langgatan-2026.md)
    {"ends": [(-1390.0, 876.7), (-1231.0, 845.8)], "w": 50, "ln": 1, "at": {(-1247.7, 849.0): (-1247.7, 850.0)}},
    {"ends": [(-1219.4, 843.6), (-1053.0, 813.7)], "w": 50, "ln": 1, "at": {(-1150.0, 831.9): (-1150.0, 831.0)},
     "line": [(-1219.4, 843.6), (-1211.0, 843.0), (-1184.8, 837.9), (-1150.0, 831.0), (-1096.4, 820.1), (-1066.0, 814.2), (-1053.0, 813.7)]},
    {"ends": [(-1053.0, 813.7), (-887.9, 784.9)], "w": 50, "ln": 1, "at": {(-953.9, 794.4): (-953.9, 792.6)}},
    {"ends": [(-904.8, 750.6), (-1056.3, 797.3)], "at": {(-922.8, 774.2): (-922.8, 773.1), (-928.0, 775.9): (-928.0, 774.1), (-937.8, 777.4): (-937.8, 775.8)}},
    # Mölndalsvägen beside the trams: two lanes in the north of Krokslätt, more where they turn off
    {"ends": [(1654.8, 1960.8), (1552.5, 1779.4)], "split": (1586.4, 1838.9)},
    {"ends": [(1654.8, 1960.8), (1586.4, 1838.9)], "split": (1611.1, 1882.9)},
    {"ends": [(1654.8, 1960.8), (1611.1, 1882.9)], "w": 66, "ln": 2},
    {"ends": [(1611.1, 1882.9), (1586.4, 1838.9)], "w": 83, "ln": 2},
    # and towards Mölndal: one lane between the trams and the cycle path, and two before the crossing in the north
    {"ends": [(2153.3, 3020.6), (1996.1, 2599.2)], "split": (2028.7, 2691.0)},
    {"ends": [(2153.3, 3020.6), (2028.7, 2691.0)], "w": 35, "ln": 1, "at": {(2148.1, 3005.4): (2147.7, 3005.6)},
     "line": [(2153.3, 3020.6), (2150.1, 3013.2), (2147.7, 3005.6), (2144.0, 2998.5), (2134.6, 2976.4), (2127.4, 2961.1), (2116.0, 2938.1), (2102.9, 2905.5), (2070.1, 2814.5),
              (2041.5, 2736.1), (2026.4, 2691.8)]},
    {"ends": [(2026.4, 2691.8), (1996.1, 2599.2)], "split": (2011.4, 2641.4)},
    {"ends": [(2026.4, 2691.8), (2011.4, 2641.4)], "w": 55, "ln": 1, "line": [(2026.4, 2691.8), (2023.0, 2679.9), (2010.9, 2641.7)]},
    {"ends": [(2010.9, 2641.7), (1996.1, 2599.2)], "w": 75, "ln": 2, "at": {(1999.8, 2608.1): (1999.5, 2608.2)},
     "line": [(2010.9, 2641.7), (2001.8, 2615.6), (1999.5, 2608.2), (1996.1, 2599.2)]},
    # a path into a house goes no farther than where the way round the house leaves it (a row of garages on the map, a block of flats on the photo)
    {"ends": [(3046.0, -1551.1), (3195.0, -1620.6)], "cut": True,
     "line": [(3046.0, -1551.1), (3033.1, -1561.9), (3100.4, -1650.9), (3118.3, -1669.8), (3171.9, -1670.6), (3175.8, -1670.7), (3183.5, -1650.6)]},
    # Grimmereds by: its reddish lane ends at the way down to the cycle path, and goes on in grey (REDDISH)
    {"ends": [(-4420.9, 4733.4), (-4330.0, 4742.1)], "split": (-4370.3, 4787.5)},
    # the works beside it: lengthwise under the roof of one, and into the corner of a hall; its drive keeps off the walls, and so does that of the hall south of it
    {"ends": [(-4086.3, 5131.4), (-4132.1, 5150.0)], "drop": True},
    {"ends": [(-4231.3, 4966.5), (-4234.1, 4959.2)], "drop": True},
    {"ends": [(-4231.3, 4966.5), (-4256.4, 4938.0)], "at": {(-4216.3, 4922.3): (-4216.5, 4921.0), (-4243.2, 4932.8): (-4244.0, 4931.9)}},
    {"ends": [(-4135.6, 5034.1), (-4111.4, 5081.7)], "at": {(-4124.2, 5053.2): (-4124.8, 5053.0), (-4119.8, 5061.6): (-4120.4, 5061.9)}},
    # its yard: the lane ends before the cars that stand across it, and the steps by the garage of the black rows end behind the bays, not through a car
    {"ends": [(-4245.2, 4925.3), (-4178.1, 4894.8)], "cut": True, "line": [(-4245.2, 4925.3), (-4237.3, 4922.2), (-4227.4, 4915.7), (-4213.1, 4908.4), (-4184.4, 4897.2)]},
    {"ends": [(-4362.8, 4551.4), (-4376.0, 4550.5)], "cut": True, "line": [(-4372.8, 4550.7), (-4376.0, 4550.5)]},
    # aisles whose cars src/features/grimmered-yard-cars.js has, bay by bay off the photo: beside an aisle the game would lay bays of its own, in the same places
    {"ends": [(-4395.9, 4683.2), (-4444.2, 4700.1)], "sc": None},
    {"ends": [(-4440.8, 4679.2), (-4403.1, 4684.4)], "sc": None},
    {"ends": [(-4360.5, 4502.1), (-4363.0, 4561.9)], "sc": None},
    {"ends": [(-4273.9, 4801.8), (-4266.1, 4821.3)], "sc": None},
    {"ends": [(-4257.2, 4800.5), (-4251.2, 4815.3)], "sc": None},
    {"ends": [(-4291.0, 4805.0), (-4282.1, 4827.6)], "sc": None},
    # the ramp before its bridge over the cycle path, on which another joins it from the left: the asphalt widens before the bridge, not at its end
    {"ends": [(-4469.0, 5102.8), (-4480.7, 5122.0)], "w": 83},
    # paths beside garages, east and west of Grimmeredsvägen: through the gap between two, not through the wall; one that cut the corner of a garage is left out; and round a shed
    {"ends": [(-4025.1, 4736.5), (-4040.5, 4775.2)], "at": {(-4025.1, 4736.5): (-4025.1, 4735.2), (-4051.4, 4736.6): (-4051.4, 4735.2), (-4053.4, 4736.6): (-4053.4, 4735.2)}},
    {"ends": [(-4025.1, 4746.8), (-4019.3, 4749.2)], "drop": True},
    {"ends": [(-4186.3, 4731.0), (-4151.3, 4732.0)], "line": [(-4186.3, 4731.0), (-4179.0, 4730.5), (-4170.0, 4730.5), (-4151.3, 4732.0)]},
    # Gullbergsvass: the lane to the works in the east goes round the new car park, not through it (T42)
    {"ends": [(834.8, -1225.3), (965.5, -1203.0)], "cut": True, "line": [(919.3, -1277.3), (927, -1268), (937, -1262), (956, -1236), (977, -1203)]},
    # Kapellgången, and further on Landala torg and the square by Nordostpassagen: their paths end where the asphalt begins (BLACK)
    {"ends": [(162.5, 1327.8), (206.8, 1459.1)], "line": [(162.5, 1327.8), (189.3, 1401.8), (202.5, 1445.1), (206.8, 1459.1)], "split": (202.5, 1445.1)},
    {"ends": [(323.4, 1469.1), (327.3, 1513.9)], "split": (334.1, 1500.8)},
    {"ends": [(-1182.6, 1563.6), (-1100.3, 1504.3)], "split": (-1156.3, 1563.6)},
    {"ends": [(-1156.3, 1563.6), (-1100.3, 1504.3)], "split": (-1138.7, 1514.9)},
    # Paths of the reports in issue #1422 and docs/found/t49.md (T49). The cycle path west of the long house by Lana, beside the parking bays and not through them; the path from the west meets it further north
    {"ends": [(894.1, 2052.9), (873.4, 1936.5)],
     "line": [(894.1, 2052.9), (894.3, 2040.0), (892.9, 2034.3), (891.4, 2028.0), (892.3, 2022.9), (894.6, 2017.1), (897.5, 2011.1), (899.3, 2005.7), (899.4, 2001.4), (896.8, 1997.1),
              (892.6, 1990.3), (878.4, 1974.5), (873.1, 1940.6), (873.4, 1936.5)]},
    {"ends": [(896.4, 2038.0), (836.0, 1947.2)], "line": [(891.4, 2028.0), (883.6, 2023.6), (870.6, 2016.0), (851.5, 1979.0), (836.0, 1947.2)]},
    # Bromeliusgatan: the cycle path ends on the walk behind the parked cars, and the walk goes round them
    {"ends": [(3560.1, -1370.5), (3585.1, -1525.0)], "split": (3567.9, -1378.1)},
    {"ends": [(3560.1, -1370.5), (3567.9, -1378.1)], "drop": True},
    {"ends": [(3580.4, -1540.8), (3563.5, -1373.8)], "split": (3582.5, -1362.0)},
    {"ends": [(3582.5, -1362.0), (3563.5, -1373.8)], "line": [(3582.5, -1362.0), (3580.0, -1365.0), (3577.5, -1368.7), (3572.5, -1374.7), (3567.9, -1378.1)], "cut": True},
    # two tracks through the building site between Skeppsbron and Rosenlundsgatan, over the cycle path
    {"ends": [(-759.5, 438.1), (-819.3, 543.4)], "drop": True},
    {"ends": [(-759.5, 438.1), (-739.6, 411.0)], "drop": True},
    # Nya Allén: the gravel of the park begins behind the cycle path
    {"ends": [(-158.0, 772.0), (-146.5, 826.3)], "split": (-145.9, 794.4)},
    {"ends": [(-158.0, 772.0), (-145.9, 794.4)], "s": 1},
    # between two garages, not over the corner of one
    {"ends": [(-4330.0, 4699.0), (-4304.4, 4691.6)], "line": [(-4330.0, 4699.0), (-4328.8, 4697.8), (-4326.0, 4697.0), (-4304.4, 4691.6)]},
    # the path past two playgrounds, in the middle of its asphalt
    {"ends": [(-4825.0, 4663.0), (-4795.4, 4731.4)], "at": {(-4816.9, 4685.0): (-4816.2, 4684.8), (-4809.0, 4700.5): (-4808.0, 4700.2), (-4803.7, 4711.7): (-4802.9, 4711.4)}},
    # not there: a path down a bank with a hedge, an aisle over a green pitch, a path through a playground's sand, one between parked cars
    {"ends": [(-3175.3, 3439.3), (-3193.0, 3469.6)], "drop": True},
    {"ends": [(2037.7, 3162.0), (2030.2, 3139.6)], "drop": True},
    {"ends": [(-3586.3, 3769.5), (-3531.2, 3762.0)], "split": (-3566.2, 3758.7)},
    {"ends": [(-3586.3, 3769.5), (-3566.2, 3758.7)], "drop": True},
    {"ends": [(1044.7, 2671.3), (981.6, 2788.5)], "split": (1022.1, 2719.2)},
    {"ends": [(1022.1, 2719.2), (981.6, 2788.5)], "split": (1003.5, 2740.8)},
    {"ends": [(1022.1, 2719.2), (1003.5, 2740.8)], "drop": True},
    # Sprängkullsgatan, from the university's entrance to Pilgatan: no asphalt for bikes and no line, but slabs from the kerb to the wall (street photos of April 2025). Trees and bike stands stand in
    # a strip of 1.4 m along the kerb, everybody rides and walks on the 2.4 m behind it, between the city's edge of the cycle path and the house (T49)
    {"ends": [(-594.0, 1490.8), (-360.3, 853.0)], "split": (-460.8, 1242.3)},
    {"ends": [(-460.8, 1242.3), (-360.3, 853.0)], "split": (-395.4, 1149.1)},
    {"ends": [(-460.8, 1242.3), (-395.4, 1149.1)], "c": "path", "s": 2, "f": None, "w": 24, "line": [
        (-460.8, 1242.3), (-458.7, 1239.3), (-454.8, 1234.8), (-450.6, 1230.6), (-446.5, 1226.1), (-434.7, 1212.5), (-430.6, 1208.2), (-426.7, 1203.5), (-422.6, 1199.3),
        (-418.7, 1194.7), (-410.8, 1185.8), (-406.4, 1181.6), (-403.2, 1177.0), (-401.3, 1171.3), (-395.4, 1149.1)]},
    # The same south of it: a photo from the street of December 2024 shows parking bays, setts with trees and pale slabs up to the wall, no line and no bike painted. As far as (-540.2, 1372.9) the houses stand farther back
    {"ends": [(-594.0, 1490.8), (-460.8, 1242.3)], "split": (-540.2, 1372.9)},
    {"ends": [(-594.0, 1490.8), (-540.2, 1372.9)], "c": "path", "s": 2, "f": None, "w": 34, "line": [
        (-594.0, 1490.8), (-590.1, 1486.1), (-586.6, 1481.2), (-583.4, 1476.2), (-580.9, 1472.1), (-577.1, 1465.9), (-574.5, 1461.3), (-572.1, 1456.8), (-569.3, 1451.4),
        (-566.9, 1446.1), (-563.7, 1439.0), (-557.5, 1426.2), (-553.0, 1415.1), (-549.4, 1403.6), (-547.2, 1395.9), (-541.6, 1376.6), (-540.2, 1372.9)],
     "at": {(-582.4, 1471.2): (-580.9, 1472.1), (-576.0, 1460.5): (-574.5, 1461.3), (-573.5, 1456.0): (-572.1, 1456.8), (-570.6, 1450.8): (-569.3, 1451.4), (-568.1, 1445.5): (-566.9, 1446.1)}},
    {"ends": [(-540.2, 1372.9), (-460.8, 1242.3)], "c": "path", "s": 2, "f": None, "w": 24, "line": [
        (-540.2, 1372.9), (-538.1, 1365.3), (-536.3, 1359.4), (-532.2, 1343.9), (-531.3, 1341.8), (-529.4, 1337.4), (-527.4, 1330.8), (-526.7, 1327.4), (-520.2, 1314.3),
        (-515.5, 1305.4), (-512.6, 1300.2), (-510.4, 1296.8), (-504.7, 1289.3), (-499.3, 1282.6), (-497.9, 1281.2), (-491.4, 1273.5), (-485.6, 1266.4), (-483.3, 1262.1),
        (-481.0, 1256.6), (-480.0, 1254.9), (-477.1, 1251.4), (-470.4, 1245.2), (-466.5, 1245.3), (-464.3, 1244.2), (-462.4, 1243.5), (-460.8, 1242.3)],
     "at": {(-530.5, 1342.1): (-531.3, 1341.8), (-528.7, 1337.6): (-529.4, 1337.4), (-526.4, 1327.5): (-526.7, 1327.4), (-504.4, 1289.5): (-504.7, 1289.3)}},
    # Litteraturgatan's western carriageway has grass on both sides, then paint in the middle, and farther south reddish paving there
    {"ends": [(400.8, -3450.0), (356.4, -3131.4)], "np": [0, 3]},
    {"ends": [(358.3, -3130.7), (367.6, -3103.8)], "np": [0, 3]},
    {"ends": [(367.6, -3103.8), (398.3, -3021.4)], "np": [0, 2]},
    # Hjalmar Brantingsgatan: past the island by the motorway as wide as in the photo of 2021 (in 2025 there were works), and east of the bridge between the barrier and the edge.
    # There only the barrier stands between it and the slip road
    {"ends": [(-651.1, -1447.2), (-604.3, -1446.5)], "w": 90},
    {"ends": [(-456.0, -1455.0), (-201.1, -1256.0)], "np": [0, 1, 915, 3, 1901, 1], "line": [(-456.0, -1455.0), (-447.0, -1454.5), (-436.6, -1453.6), (-427.6, -1452.4), (-401.7, -1447.0), (-388.9, -1443.9),
        (-369.6, -1439.4), (-366.2, -1438.4), (-341.1, -1429.8), (-320.9, -1420.9), (-305.0, -1412.4), (-293.1, -1405.0), (-278.1, -1395.2), (-267.6, -1387.7), (-262.5, -1383.0), (-258.1, -1379.1),
        (-244.5, -1364.1), (-233.2, -1349.0), (-227.7, -1340.0), (-222.5, -1329.5), (-216.9, -1316.0), (-212.7, -1301.5), (-204.5, -1269.5), (-201.1, -1256.0)]},
    # the road between the platform at Gamlestaden and the trams: clear of the western track
    {"ends": [(2221.8, -2170.7), (2239.3, -2268.7)], "line": [(2221.8, -2170.7), (2226.9, -2201.8), (2228.0, -2211.1), (2231.6, -2236.0), (2234.4, -2256.3), (2236.9, -2268.7)]},
    # Squares, where the map has streets round a floor that is one from house to house. Below Skansen Kronan's tower the asphalt ends at the tunnel, beyond it all is gravel.
    {"ends": [(-695.3, 1216.5), (-707.9, 1204.0)], "drop": True},
    # north of the square before the police only a footpath of slabs comes in
    {"ends": [(971.1, 131.9), (972.0, 203.8)], "c": "footway", "s": 1, "w": 30},
    # Chapmans torg: no road round the middle, and the way along the houses is grey pavers, level with the square
    {"ends": [(-2806.1, 1495.8), (-2822.0, 1514.8)], "drop": True},
    {"ends": [(-2822.0, 1514.8), (-2806.1, 1495.8)], "s": 4, "w": 45, "np": [0, 7]},
    {"ends": [(-2873.8, 1526.3), (-2822.0, 1514.8)], "s": 4, "np": [0, 7]},
    # Sankt Pauli kyrka: a floor before its front (seen_ground.py) and the drive south of it, none round the choir
    {"ends": [(2200.8, -788.2), (2201.5, -784.0)], "drop": True},
    {"ends": [(2201.5, -784.0), (2200.8, -788.2)], "w": 36, "np": [0, 7], "line": [(2201.5, -784.0), (2168.3, -779.4), (2160.0, -783.2), (2152.0, -790.0)]},
    # Rosenlund's road bridge was taken down in 2019
    {"ends": [(-352.9, 716.5), (-349.0, 785.9)], "drop": True},
    # Bastionsplatsen: slabs up to the houses, no street between
    {"ends": [(340.4, 309.0), (309.1, 314.0)], "drop": True},
    {"ends": [(309.1, 314.0), (311.8, 343.3)], "drop": True},
    {"ends": [(311.8, 343.3), (340.4, 309.0)], "w": 72},
    # Linnégatan: the stairs climb beside the northern wall of the house of 1968, not in it
    {"ends": [(-885.6, 1268.5), (-826.2, 1256.4)], "line": [(-885.6, 1268.5), (-878.6, 1266.8), (-870.3, 1263.3), (-832.9, 1255.6), (-826.2, 1255.0)]},
    # a footway of 4 m into the face of a rock
    {"ends": [(-920.6, 1453.6), (-924.3, 1453.7)], "drop": True},
    # Skånegatan past the arena: the aerial photo of 2025 shows 2.4 m of asphalt for bikes beside the planting and 3.4 m of slabs up to the houses; farther north there are 5.2 m
    # between the planting and the other edge, or the wall of the house. The edges were measured in a few places only
    {"ends": [(1159.6, 792.4), (1101.4, 336.4)], "split": (1123.0, 523.8)},
    {"ends": [(1159.6, 792.4), (1123.0, 523.8)], "w": 58, "wk": 34, "line": [
        (1159.6, 792.4), (1158.3, 788.6), (1157.7, 784.0), (1157.7, 783.8), (1156.5, 774.9), (1151.6, 738.2), (1146.7, 699.5), (1143.5, 673.7), (1140.8, 654.9),
        (1139.6, 644.2), (1135.3, 610.2), (1134.7, 606.7), (1133.4, 596.3), (1127.9, 554.7), (1126.5, 542.0), (1125.1, 530.9), (1124.3, 523.6)],
     "at": {(1156.8, 784.2): (1157.7, 784.0), (1145.4, 699.7): (1146.7, 699.5), (1139.6, 655.0): (1140.8, 654.9), (1138.5, 644.3): (1139.6, 644.2), (1134.4, 610.3): (1135.3, 610.2), (1133.8, 606.8): (1134.7, 606.7), (1132.4, 596.4): (1133.4, 596.3), (1125.5, 542.1): (1126.5, 542.0)}},
    {"ends": [(1123.0, 523.8), (1101.4, 336.4)], "w": 52, "wk": 28, "line": [
        (1124.3, 523.6), (1123.1, 515.0), (1122.1, 506.2), (1120.6, 495.1), (1117.7, 474.0), (1117.1, 466.2), (1115.9, 459.5), (1115.1, 453.5), (1114.4, 450.8), (1113.1, 444.4),
        (1112.4, 436.0), (1109.5, 413.6), (1106.6, 392.0), (1104.7, 374.0), (1103.6, 360.0), (1102.4, 349.0), (1101.4, 336.4)],
     "at": {(1120.6, 506.4): (1122.1, 506.2), (1116.4, 474.1): (1117.7, 474.0), (1116.0, 466.3): (1117.1, 466.2), (1113.8, 450.9): (1114.4, 450.8), (1103.3, 359.7): (1103.6, 360.0)}},
    # South of Örgrytevägen by Åvägen (whole_paths.py makes it 5 m wide): the measured edges come together to 4.3 and then 3.7 m towards the crossing
    {"ends": [(1570.0, 1062.8), (1654.0, 1043.7)], "split": (1616.1, 1044.6)}, {"ends": [(1616.1, 1044.6), (1654.0, 1043.7)], "w": 41},
    # Stora Badhusgatan before Merkurhuset: a one-way lane of asphalt along the kerb, 1.6 m, then a row of eight trees, then slabs for walking (the city's aerial photo of 2025).
    # Its kerb goes on from the wider path before it, the line does not.
    {"ends": [(-597.8, 321.2), (-686.3, 432.4)], "split": (-654.1, 386.3)},
    {"ends": [(-654.1, 386.3), (-686.3, 432.4)], "w": 16, "f": None, "s": None, "line": [(-654.1, 386.3), (-655.2, 389.1), (-661.5, 398.2), (-672.7, 414.8), (-685.2, 433.2)]},
    {"ends": [(-654.1, 386.3), (-685.2, 433.2)], "new": True, "c": "footway", "s": 2, "w": 22, "line": [(-654.1, 386.3), (-658.6, 388.7), (-684.4, 426.9), (-685.2, 433.2)]},
    # Linnéplatsen, the way into Slottsskogen: the street ends on the square's paving, which goes on to the park. The long walk there is asphalt for 35 m and pale gravel after that (aerial photo of 2025).
    {"ends": [(-911.1, 1800.7), (-897.3, 1861.5)], "split": (-922.0, 1859.6)},
    {"ends": [(-922.0, 1859.6), (-897.3, 1861.5)], "c": "pedestrian"},
    {"ends": [(-914.3, 1864.1), (-915.9, 1869.4)], "c": "pedestrian"},
    {"ends": [(-957.3, 2099.8), (-915.9, 1869.4)], "split": (-960.4, 2078.0), "line": [
        (-957.3, 2099.8), (-957.9, 2094.7), (-959.7, 2084.4), (-960.4, 2078.0), (-961.0, 2070.5), (-961.4, 2054.5), (-961.6, 2046.7), (-961.2, 2035.6), (-959.8, 2024.4), (-955.3, 2007.8),
        (-951.1, 1991.1), (-946.7, 1974.4), (-942.2, 1957.8), (-938.2, 1942.2), (-933.2, 1924.4), (-928.3, 1908.0), (-924.6, 1899.6), (-918.6, 1872.8), (-915.9, 1869.4)]},
    {"ends": [(-960.4, 2078.0), (-915.9, 1869.4)], "split": (-928.3, 1908.0)},
    {"ends": [(-960.4, 2078.0), (-928.3, 1908.0)], "c": "path", "s": 3, "w": 60},
    {"ends": [(-928.3, 1908.0), (-915.9, 1869.4)], "c": "path", "s": 1},
    # Lundby nya kyrka: the drive passes 2 m further west on the aerial photo, clear of the tower and the northern wing (src/features/landmarks/lundby-nya-kyrka.js)
    {"ends": [(-3073.5, -19.8), (-3103.4, 2.4)], "at": {(-3094.4, -11.7): (-3095.0, -13.2), (-3098.2, -9.5): (-3099.8, -11.2), (-3101.4, -5.7): (-3102.8, -6.9), (-3102.6, -4.3): (-3104.0, -4.6), (-3103.4, 2.4): (-3105.4, 2.6)}},
    {"ends": [(-3124.3, -43.0), (-3073.5, -19.8)], "w": 30, "at": {(-3049.2, -6.0): (-3048.9, -6.0), (-3049.1, -0.9): (-3048.8, -0.9), (-3073.5, -19.8): (-3073.2, -21.0), (-3050.7, -12.4): (-3050.0, -13.6), (-3103.4, 2.4): (-3105.4, 2.6), (-3099.6, 14.7): (-3102.2, 15.3), (-3097.8, 16.0): (-3099.5, 17.2)}},
    # Molinsgatan: cars stand where the map has the path. Behind the kerb there is one strip of 2.3 m, for all, and the lawn begins
    {"ends": [(334.1, 1192.9), (290.2, 1111.5)], "at": {(326.5, 1184.1): (327.2, 1183.7)}, "line": [(334.1, 1192.9), (332.3, 1192.1), (330.7, 1190.9), (329.3, 1189.6), (328.3, 1187.8), (327.2, 1183.7), (317.1, 1160.2), (315.4, 1156.5), (310.1, 1145.9), (308.5, 1142.3), (303.1, 1131.7), (298.9, 1122.8), (296.3, 1119.5), (293.5, 1116.5), (290.2, 1111.5)], "w": 24, "f": 1},
    {"ends": [(334.1, 1192.9), (295.1, 1111.3)], "drop": True},
    # Vasaplatsen in front of the terraces: from the island to the kerb of the cycle path
    {"ends": [(145.2, 798.0), (117.3, 757.6)], "at": {(128.4, 774.2): (126.6, 775.3), (126.8, 771.3): (124.7, 772.8)}, "line": [(145.2, 798.0), (137.9, 790.5), (136.1, 788.0), (131.4, 781.6), (126.6, 775.3), (124.7, 772.8), (119.7, 766.1), (117.3, 757.6)], "w": 84},
    # Per Dubbsgatan, down from the hospital: its right edge is the kerb of the path, the left one the wall
    {"ends": [(-725.2, 2350.7), (-813.9, 2022.8)], "line": [(-725.2, 2350.7), (-726.6, 2348.5), (-728.4, 2346.1), (-729.9, 2343.7), (-731.1, 2341.1), (-732.2, 2338.6), (-734.9, 2334.4), (-736.1, 2332.6), (-740.7, 2329.7), (-745.4, 2326.6), (-747.1, 2325.0), (-749.1, 2323.2), (-756.7, 2316.2), (-764.4, 2308.4), (-769.6, 2302.0), (-774.8, 2295.0), (-780.0, 2287.7), (-785.0, 2280.3), (-787.5, 2275.8), (-789.5, 2271.4), (-791.1, 2267.3), (-792.6, 2263.0), (-793.5, 2259.4), (-794.8, 2255.7), (-795.9, 2251.5), (-796.6, 2247.6), (-797.4, 2243.3), (-798.0, 2238.3), (-798.3, 2233.0), (-797.9, 2223.3), (-797.5, 2209.7), (-796.1, 2194.5), (-795.4, 2187.0), (-791.8, 2151.0), (-790.7, 2141.2), (-789.9, 2132.9), (-789.8, 2128.9), (-790.0, 2125.3), (-790.1, 2121.7), (-790.6, 2116.6), (-791.7, 2111.6), (-795.0, 2100.3), (-800.6, 2082.6), (-801.5, 2079.6), (-802.6, 2076.3), (-804.9, 2069.8), (-808.7, 2055.6), (-810.5, 2050.3), (-812.0, 2045.7), (-812.3, 2043.9), (-812.5, 2042.3), (-812.6, 2040.5), (-812.6, 2036.8), (-812.4, 2032.5), (-812.5, 2028.7), (-813.1, 2025.6), (-813.9, 2022.8)]},
    # Karl Gustavsgatan: all between the houses and the kerb
    {"ends": [(106.7, 1318.0), (234.9, 1524.5)], "line": [(106.7, 1318.0), (109.5, 1323.5), (110.1, 1325.3), (113.6, 1332.6), (117.0, 1337.5), (119.6, 1341.0), (120.8, 1342.6), (122.7, 1345.6), (123.5, 1346.8), (124.3, 1348.9), (129.3, 1355.7), (132.5, 1360.7), (136.6, 1367.4), (137.3, 1369.2), (139.0, 1372.9), (141.9, 1378.2), (146.9, 1391.3), (147.7, 1393.2), (149.6, 1396.9), (152.4, 1399.6), (156.6, 1403.9), (163.4, 1411.7), (167.0, 1420.7), (168.6, 1424.4), (173.3, 1438.2), (176.5, 1447.2), (178.3, 1452.9), (182.9, 1466.2), (183.7, 1468.0), (184.8, 1469.7), (186.3, 1471.5), (201.0, 1487.0), (215.0, 1501.9), (217.1, 1504.2), (226.0, 1513.6), (231.1, 1519.5), (233.2, 1522.3), (234.9, 1524.5)], "w": 54},
    # Landsvägsgatan: a lane of 3.8 m between the parked cars and the kerb of the cycle path
    {"ends": [(-840.9, 1037.4), (-860.9, 1119.7)], "line": [(-840.9, 1037.4), (-852.7, 1082.9), (-859.5, 1110.6), (-860.9, 1119.7)], "w": 38},
    # Molinsgatan itself goes to the kerb where those cars stand
    {"ends": [(284.2, 1104.8), (325.6, 1195.5)], "at": {(320.7, 1185.7): (321.3, 1185.4)}, "line": [(284.2, 1104.8), (286.4, 1111.7), (290.1, 1119.7), (291.7, 1123.0), (294.5, 1129.0), (300.4, 1141.6), (303.4, 1147.8), (321.3, 1185.4), (325.6, 1195.5)], "w": 115},
    # Below Hisingsbron's ramp: a painted island with three posts, 6 m across, in the middle of a ring. Two lanes come from the south on either side of a long island, one goes on north, and the buses come down west of it.
    # Which way each goes is as in OpenStreetMap of December 2026. The bike path runs east of it all, over the way into the bus station.
    {"ends": [(259.9, -267.4), (246.3, -316.7)], "ow": 1, "w": 45, "line": [(259.9, -267.4), (259.2, -277.0), (256.6, -289.0), (253.2, -302.0), (250.9, -310.5), (249.9, -316.6)]},
    {"ends": [(249.9, -316.6), (197.7, -498.9)], "ow": 1, "w": 47, "line": [(249.9, -316.6), (248.5, -324.0), (247.9, -331.0), (247.7, -343.0), (246.7, -351.5), (243.6, -359.0), (238.5, -367.5), (229.4, -383.0), (227.8, -387.6), (225.7, -395.6),
        (220.8, -411.5), (220.0, -415.3), (219.2, -427.1), (216.9, -461.4), (215.0, -467.3), (206.6, -478.4), (200.7, -485.7), (198.1, -494.1), (197.7, -498.9)]},
    {"ends": [(214.5, -409.6), (249.9, -316.6)], "w": 52, "line": [(214.5, -409.6), (216.8, -401.0), (220.2, -392.6), (224.5, -383.1), (226.4, -379.4), (231.5, -369.3), (237.4, -359.5), (240.3, -351.5), (241.2, -343.0), (241.0, -330.0),
        (240.2, -324.0), (237.8, -318.3), (237.6, -314.6), (239.7, -310.9), (243.6, -309.4), (246.4, -309.8), (248.9, -311.6), (249.9, -316.6)]},
    {"ends": [(248.2, -264.0), (243.6, -309.4)], "new": True, "c": "service", "ow": 1, "w": 45, "line": [(248.2, -264.0), (250.6, -270.0), (250.8, -277.0), (248.3, -289.0), (245.9, -301.0), (243.6, -309.4)]},
    {"ends": [(248.5, -324.0), (240.2, -324.0)], "new": True, "c": "service", "ow": 1, "w": 50, "line": [(248.5, -324.0), (240.2, -324.0)]},
    {"ends": [(249.9, -316.6), (261.1, -316.6)], "w": 54, "line": [(249.9, -316.6), (256.6, -316.7), (261.1, -316.6)]},
    {"ends": [(334.0, -144.9), (295.0, -494.1)], "at": {(260.0, -278.4): (263.2, -278.4), (258.3, -288.4): (261.8, -288.4), (256.3, -296.1): (260.9, -296.1), (255.4, -300.0): (260.2, -300.0), (250.9, -316.7): (256.6, -316.7), (249.5, -323.3): (255.2, -323.3),
        (248.1, -333.2): (253.7, -333.2), (247.9, -335.2): (253.5, -335.2), (246.9, -353.2): (251.2, -353.2), (246.6, -355.2): (250.3, -355.2), (243.6, -362.6): (246.6, -362.6), (239.6, -371.7): (241.4, -371.7)}},
    # Round a car dealer's hall by Södra Hildedalsgatan: between the cars and the hall, not on the cars.
    {"ends": [(-1335.0, -2754.4), (-1381.2, -2712.0)], "w": 35, "line": [(-1335.0, -2754.4), (-1340.6, -2752.9), (-1347.7, -2755.3), (-1351.5, -2756.8), (-1360.0, -2756.4), (-1370.0, -2753.2), (-1379.3, -2749.4), (-1388.0, -2746.0), (-1391.6, -2742.0),
        (-1391.9, -2738.4), (-1388.7, -2728.7), (-1381.2, -2712.0)]},
    {"ends": [(-1351.5, -2756.8), (-1335.0, -2723.5)], "w": 30, "line": [(-1351.5, -2756.8), (-1347.0, -2748.0), (-1341.5, -2736.0), (-1335.0, -2723.5)]},
    {"ends": [(-1335.0, -2723.5), (-1312.0, -2691.0)], "w": 30, "line": [(-1335.0, -2723.5), (-1327.3, -2710.0), (-1321.5, -2702.0), (-1314.6, -2693.6)]},
    {"ends": [(-1330.0, -2651.5), (-1302.8, -2710.6)], "w": 35, "line": [(-1330.0, -2651.5), (-1326.1, -2652.0), (-1318.2, -2656.5), (-1315.2, -2663.0), (-1314.5, -2674.2), (-1314.6, -2693.6), (-1311.5, -2700.5), (-1306.0, -2706.5), (-1302.8, -2710.6)]},
    # In the depot by Nellickevägen: only the lane east of the painted bays. On the one west of them stand goods (src/yards/krokslatt-yards.js).
    {"ends": [(1807.8, 1734.0), (1799.8, 1736.6)], "cut": True, "w": 24, "line": [(1799.8, 1736.6), (1799.6, 1722.0), (1801.2, 1709.0), (1808.6, 1697.0), (1808.2, 1686.0), (1804.8, 1668.0), (1802.3, 1655.0), (1801.2, 1645.0), (1797.3, 1626.0), (1795.4, 1613.0)]},
]
# Paths of a reddish asphalt: most of their length lies in one of these outlines. They get "s": 7, as the numbers of path_surfaces.py and street_setts.py go up to 6.
REDDISH = [[(-4456, 4687), (-4448, 4687), (-4438, 4728), (-4400, 4693), (-4330, 4685), (-4330, 4712), (-4350, 4716), (-4350, 4738), (-4334, 4741), (-4334, 4752),
            (-4400, 4754), (-4404, 4781), (-4374, 4781), (-4369.5, 4787), (-4369.5, 4792), (-4469, 4812), (-4485, 4808), (-4485, 4740)]]  # Grimmereds by; for the paving beside them RED in grimmered_grounds.py

# Paths through yards of asphalt, of the same asphalt: the game draws none there (T42). They get "s": 8. The yards are in seen_ground.py and inner_yards.py.
BLACK = [[(158, 1326), (166, 1326), (193, 1400), (206, 1444), (199, 1446), (186, 1405)],  # Kapellgången
         [(286, 1505), (311, 1505), (321, 1501), (334, 1496), (349, 1500), (349, 1516), (322, 1522), (286, 1522)],  # Landala torg
         [(-1157, 1514), (-1136, 1514), (-1136, 1582), (-1157, 1582)],  # by Nordostpassagen
         [(1988, -1071), (2002, -1086), (2013, -1086), (2024, -1052), (2021, -1029), (2008, -1024), (1996, -1052)],  # the garden behind the long house in Olskroken: gravel and paving, not asphalt
         [(-341, 1494), (-329, 1493), (-327, 1497.6), (-309, 1508.4), (-309, 1513.6), (-314.6, 1521), (-329, 1518), (-347, 1519), (-352, 1521), (-352, 1511)]]  # the yard of Annedalsskolan, of pale asphalt or gravel

# Ringön: every street but Ringögatan is asphalt from wall to wall, without pavements or kerbs (T43)
RINGON = [
    [(621.7, -1631.2), (712.2, -1486.0)], [(523.2, -1594.2), (388.8, -1511.3)],
    [(388.8, -1511.3), (482.6, -1358.7)], [(388.8, -1511.3), (292.8, -1456.7)],
    [(188.8, -1629.8), (292.8, -1456.7)], [(292.8, -1456.7), (155.1, -1366.4)],
    [(476.5, -1942.5), (485.8, -1915.4)], [(485.8, -1915.4), (540.7, -1770.1)],
    [(485.8, -1915.4), (442.5, -1730.3)], [(251.1, -1822.0), (293.3, -1671.0)],
    [(293.3, -1671.0), (388.8, -1511.3)], [(442.5, -1730.3), (523.2, -1594.2)],
    [(611.1, -1646.7), (523.2, -1594.2)], [(611.1, -1646.7), (621.7, -1631.2)],
    [(540.7, -1770.1), (611.1, -1646.7)], [(621.7, -1631.2), (815.1, -1747.9)],
]
# Östra Hamngatan at Kungsportsplatsen turns after its first 10 cm: no pavement on the outside of those, for it was a torn fan with nothing beyond (T16)
SEEN.append({"ends": [(149.6, 334.0), (127.8, 351.6)], "np": [0, 5, 1, 0]})
SEEN += [{"ends": ends, "np": [0, 7]} for ends in RINGON]
# Panoramavägen up Ramberget: asphalt between rock, a railing and the wood, nowhere a pavement (T25)
SEEN += [{"ends": ends, "np": [0, 7]} for ends in (
    [(-1884.1, -1003.6), (-1806.4, -1051.3)], [(-1943.8, -1049.4), (-1884.1, -1003.6)], [(-2008.5, -902.5), (-1884.1, -1003.6)],
    [(-1766.0, -830.1), (-2008.5, -902.5)], [(-2008.5, -902.5), (-1766.0, -830.1)], [(-1803.3, -843.0), (-1766.0, -830.1)])]
# The path behind the long house in Olskroken runs over the garden's own gravel in the north (T42)
SEEN += [{"ends": [(2021.8, -1120.5), (2030.6, -985.8)], "split": (2019.8, -1105.8)},
         {"ends": [(2019.8, -1105.8), (2030.6, -985.8)], "split": (1996.2, -1052.5), "line": [(2019.8, -1105.8), (2001.2, -1084.0), (1992.5, -1071.6), (1991.8, -1067.2), (1991.0, -1062.7), (1996.2, -1052.5), (2009.5, -1026.6), (2030.6, -985.8)]},
         {"ends": [(2019.8, -1105.8), (1996.2, -1052.5)], "s": 8},
         {"ends": [(1991.8, -1067.2), (2021.5, -1053.7)], "at": {(2007.6, -1066.9): (2007.6, -1067.4), (2009.5, -1066.8): (2011.0, -1067.4), (2013.6, -1066.1): (2015.6, -1067.5), (2016.3, -1063.2): (2018.3, -1063.2)}}]  # round the pavilion's posts
# The yard of Annedalsskolan: the paths end at its edge (T42)
SEEN += [{"ends": [(-357.2, 1532.6), (-322.8, 1513.7)], "split": (-345.3, 1517.7)}, {"ends": [(-301.3, 1517.7), (-314.2, 1514.0)], "split": (-311.5, 1512.0)}, {"ends": [(-323.5, 1532.9), (-318.3, 1514.2)], "split": (-320.0, 1521.6)}]
# Geijersgatan's northern pavement ends at the front gardens, 3.8 m from the kerb (T42); they are in FRONT_GARDENS in src/yards/front-gardens.js
SEEN.append({"ends": [(587.3, 1096.1), (487.3, 1107.1)], "pv": [0, 38]})
# The way over the quay south of the containers: the map's corner lies in them
SEEN.append({"ends": [(745.6, -1519.7), (823.8, -1572.6)], "at": {(745.6, -1519.7): (748.5, -1519.7), (733.6, -1505.8): (741.5, -1506.5)}})


def dm(p):
    return round(p[0] * 10), round(-p[1] * 10)


def points(s):
    return list(zip(s["p"][::2], s["p"][1::2]))


def mostly_in(s, outlines):
    line = LineString(points(s))
    return any(line.intersection(outline).length > line.length / 2 for outline in outlines)


def fix(segs):
    """Puts them right in place. Returns how many it changed."""
    roads, changed = [s for s in segs if s["t"] == "road"], 0
    was_there, ends = list(segs), road_ends.loose_ends(segs)  # the list keeps the ids of what is dropped from being used again
    for seen in SEEN:
        a, b = (dm(p) for p in seen["ends"])
        line = [dm(p) for p in seen.get("line", [])]
        if seen.get("cut"):  # both its ends stay on what they meet, also if that lies a little differently after a fresh build
            for i in (0, -1):
                q = min((p for s in roads for p in points(s)), key=lambda p: math.dist(p, line[i]))
                line[i] = q if math.dist(q, line[i]) <= 10 else line[i]
        if line and any(points(s) == line for s in roads):
            continue
        if seen.get("new"):
            s = {"t": "road", **{k: seen[k] for k in ("c", "n", "w", "s", "ow") if k in seen}, "p": [v for p in line for v in p]}
            roads.append(s)
            segs.append(s)
            changed += 1
            continue
        at = dm(seen["split"]) if "split" in seen else None
        inner = lambda s: min((math.dist(p, at), k) for k, p in enumerate(points(s)[1:-1], 1)) if len(s["p"]) > 4 else (math.inf, 0)
        off = lambda s: max(math.dist(points(s)[0], a), math.dist(points(s)[-1], b)) if at is None or line or inner(s)[0] <= NEAR * 10 else math.inf
        s = min(roads, key=lambda s: (off(s), sum(k not in s for k, v in seen.items() if v is None)))  # of two between the same ends, the one that has what goes
        if off(s) > NEAR * 10:
            if not seen.keys() & {"split", "drop"}:  # these two are done then
                print("not on the map any more:", seen["ends"])
            continue
        if seen.get("drop"):
            if seen.get("twice") and sum(off(t) <= NEAR * 10 for t in roads) < 2:
                continue
            roads.remove(s)
            segs[:] = [t for t in segs if t is not s]
            changed += 1
            continue
        if at:
            s["p"] = [v for p in line for v in p] or s["p"]
            k = inner(s)[1]
            rest = {**s, "p": s["p"][2 * k:]}
            s["p"] = s["p"][:2 * k + 2]
            roads.append(rest)
            segs.append(rest)
            changed += 1
            continue
        before, old, move = json.dumps(s), points(s), {}
        if line:
            s["p"] = [v for p in line for v in p]
            if not seen.get("cut"):
                move = {old[0]: line[0], old[-1]: line[-1]}
        for was, now in seen.get("at", {}).items():
            p = min(old, key=lambda p: math.dist(p, dm(was)))
            if dm(now) in old:  # done already
                continue
            if math.dist(p, dm(was)) <= NEAR * 10:
                move[p] = dm(now)
            else:
                print("no point to move any more:", was, "of", seen["ends"])
        for t in roads if move else []:
            t["p"] = [v for p in points(t) for v in move.get(p, p)]
        s.update({k: seen[k] for k in ("c", "sc", "w", "wk", "s", "f", "ln", "np", "pv", "ow") if k in seen})
        for k in ("sc", "s", "f", "ow"):
            if s.get(k, "") is None:
                del s[k]
        changed += json.dumps(s) != before
    for kind, outlines in ((7, REDDISH), (8, BLACK)):
        outlines = [Polygon([dm(p) for p in ring]) for ring in outlines]
        for s in roads:
            if s["c"] in {"footway", "path"} and s.get("s") != kind and mostly_in(s, outlines):
                s["s"] = kind
                changed += 1
    # Only where this step opened or closed an end: the committed layer goes on past the edge that road_ends.py measures from.
    now = road_ends.loose_ends(segs)
    for s in roads:
        if now.get(id(s)) != ends.get(id(s)):
            s.pop("e", None)
            if now.get(id(s)):
                s["e"] = now[id(s)]
    return changed


def by_eye(segs):
    """The id() of the streets and paths whose line was drawn here: the steps that measure leave them where they are."""
    out = set()
    for seen in SEEN:
        if "line" in seen or "at" in seen:
            ends = seen.get("line", seen["ends"])
            a, b = (dm(seen.get("at", {}).get(p, p)) for p in (ends[0], ends[-1]))
            out |= {id(s) for s in segs if s["t"] == "road" and max(math.dist(points(s)[0], a), math.dist(points(s)[-1], b)) <= SAME}
    return out


def pavements(segs, key="np"):
    """Sets "np" as it was seen, once no_pavements.py has gone by the map; "pv", once pavement_widths.py has measured the others."""
    roads = [s for s in segs if s["t"] == "road"]
    for seen in SEEN:
        if key not in seen:
            continue
        ends = seen.get("line", seen["ends"])
        a, b = (dm(seen.get("at", {}).get(p, p)) for p in (ends[0], ends[-1]))
        off = lambda s: max(math.dist(points(s)[0], a), math.dist(points(s)[-1], b))
        s = min(roads, key=off)
        if off(s) <= NEAR * 10:
            s[key] = list(seen[key])


def take_along(pts):
    """Moves the crossings and signals [x, y, x, y ...] that stand on a point that "at" moves."""
    move = {dm(was): dm(now) for seen in SEEN for was, now in seen.get("at", {}).items()}
    for i in range(0, len(pts), 2):
        was = min(move, key=lambda p: math.dist(p, pts[i:i + 2]))
        if math.dist(was, pts[i:i + 2]) <= SAME:
            pts[i:i + 2] = move[was]


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1]) / "roads.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    n = fix(layer["segments"])
    print(n, "streets and paths put right")
    if n:
        pack.write_layer(path, layer)
