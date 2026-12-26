"""Small lawns between house and pavement in the inner city, a square of slabs, and lawns, beds and paving in yards, where inner_yards.py finds only scraps (T42), and one yard in Brämaregården (T43).
Outlines read off the city's aerial photo of 2025 (Göteborgs Stad, CC0).

Usage: python3 -I pipeline/front_lawns.py [DATA_DIR]   (default: public/data)
Run it after inner_yards.py; needs numpy and shapely. Running it again changes nothing. It takes out what inner_yards.py laid under its own pieces.
"""
import json, pathlib, sys

import numpy as np
from shapely import union_all
from shapely.geometry import LineString, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# x east and z south of Gustaf Adolfs torg, m
AREAS = [
    # Arkivgatan's west side: between them the way to the café and its chairs, and a path
    ("garden", [(580.4, 1009), (585.6, 1010), (585.3, 1024.6), (580.7, 1024.6)]),
    ("garden", [(579.2, 1043.2), (583.6, 1043.2), (583.2, 1048.3), (578.6, 1048.3)]),
    ("garden", [(578.5, 1049), (583, 1049), (582.4, 1058.8), (577.7, 1058.8)]),
    ("garden", [(577.5, 1060.4), (581.9, 1060.4), (581.2, 1070.6), (576.6, 1070.6)]),  # not over (580, 1060): src/features/people.js would take the whole 40 m square for a park
    # the corner of Götabergsgatan
    ("garden", [(203.2, 713), (205, 712.4), (210.5, 720.5), (214.8, 729), (214.3, 731), (210.5, 731.6), (207.8, 729.8), (209.5, 726.5), (208.2, 722)]),
    # Brämaregården, the largest yard: too wide for inner_yards.py to take for one (T43)
    ("garden", [(-1149.5, -1236), (-1138, -1235), (-1136, -1228.5), (-1128, -1228), (-1126, -1212), (-1150, -1212), (-1151, -1225)]),
    ("garden", [(-1143.5, -1264), (-1137, -1262), (-1136, -1238), (-1142, -1238)]),
    ("court", [(-1119, -1262), (-1086.5, -1261), (-1087.5, -1238.5), (-1119, -1238.5)]),  # gravel under the trees of the preschool
    ("garden", [(-1124, -1237), (-1066, -1236), (-1065, -1225), (-1124, -1226)]),
    ("garden", [(-1065, -1258), (-1047, -1257), (-1045.5, -1246), (-1047, -1236), (-1043.5, -1224), (-1064, -1222)]),
    ("garden", [(-1044, -1257), (-1024, -1257), (-1022, -1250), (-1037, -1224), (-1041, -1226), (-1044.5, -1237), (-1042.8, -1246)]),
    # Stora Nygatan's little square
    ("plaza", [(303, 308), (311, 312.5), (322, 312.5), (331, 309), (337, 312), (336, 318), (329, 326), (318, 337), (308.5, 337), (307.5, 322)]),
    # between the houses and the pavement on Stampgatan, where the grid has the grass of the river bank
    ("plaza", [(837.5, -60), (884, -60), (884, -51.5), (837.5, -51)]),
    # before the café at the park, where the terrain's grid has half the grass of the park
    ("plaza", [(22, 796), (34, 793.6), (36.7, 798.8), (42.3, 820.5), (41.8, 823.7), (38.1, 826.1), (30, 828.6)]),
    # Mölndal, before the yellow house at (2415, 3745), between the paved ways to its doors, off the photo of 2021 (T59)
    ("garden", [(2390.5, 3759.2), (2395.4, 3757.7), (2396.6, 3761.2), (2393.2, 3762.6), (2391, 3761.5)]),
    ("garden", [(2397.5, 3757), (2405, 3754.7), (2406.7, 3758.6), (2398.5, 3761)]),
    ("garden", [(2408, 3753.8), (2424.5, 3748.7), (2425.8, 3752.6), (2409.3, 3757.7)]),
    ("garden", [(2427.2, 3747.9), (2434.8, 3745.5), (2436.2, 3749.3), (2428.3, 3751.8)]),
    ("garden", [(2437.8, 3744.6), (2443, 3743), (2445, 3745.4), (2438.6, 3748.4)]),
    # Along the street east of the motorway, off the same photo (T59): round the gatehouse at (2958, 4097), the corners of the halls' yards, the bank with a hedge, and the garden of the old house among the halls. Grass, as people.js would make parks of gardens this large
    ("grass", [(2925, 4078.2), (2928.2, 4078), (2929, 4083.2), (2949.5, 4080.8), (2953.6, 4083), (2931.8, 4088.6), (2934, 4103), (2939, 4106), (2932.7, 4108.6)]),
    ("grass", [(2947.7, 4098.2), (2950.5, 4097.7), (2951.8, 4101), (2958.2, 4101), (2949.5, 4104.3)]),
    ("grass", [(2908.5, 4123), (2920, 4122), (2922.5, 4125.5), (2920.5, 4128.5), (2908.5, 4132.3), (2907.5, 4127)]),
    ("grass", [(2950, 4166), (2955.5, 4164.5), (2956.8, 4167), (2950.5, 4174)]),
    ("grass", [(2892, 4046), (2897, 4046), (2903.5, 4056), (2901, 4060), (2893, 4060.5)]),
    ("grass", [(2827.7, 4198.9), (2849.9, 4196.4), (2850, 4197.2), (2834.6, 4199.2), (2833, 4205), (2829, 4203.6)]),
    ("grass", [(2903, 4203), (2935.5, 4199), (2937.8, 4202), (2904.4, 4207.8)]),
    ("grass", [(2921, 4234.5), (2942, 4236.7), (2953, 4265.5), (2954.4, 4294.4), (2942, 4300), (2926.7, 4296.7), (2919, 4279), (2912, 4263), (2912, 4248)]),
    # Smaragden on Sten Sturegatan, between the house and the fences of the survey; the gap is the way in from the gate (T42)
    ("grass", [(793, 408.6), (796.9, 413.7), (791.6, 417.6), (786.8, 411.7)]),
    ("grass", [(798, 415.1), (809.4, 430), (805, 433), (803.4, 432.6), (800.9, 429.7), (800, 428.7), (792.7, 419)]),
    # Föreningsgatan: the strip along the eastern fence of the villa with the football pitch, and round number 23, off the photo of 2025 (T42)
    ("grass", [(-107.7, 1330.9), (-102.9, 1329.4), (-95.4, 1350.2), (-96.3, 1353), (-99.8, 1351.8)]),
    ("grass", [(-45.4, 1349.8), (-38.6, 1348.9), (-38.6, 1356), (-45, 1359.8)]),
    ("grass", [(-30.3, 1347.3), (-18.7, 1346.2), (-16.4, 1348.4), (-16.4, 1354), (-30.3, 1356)]),
    ("grass", [(-43, 1369.4), (-34, 1373.4), (-15.3, 1373), (-15.3, 1377.4), (-32.3, 1377.9), (-43.4, 1373)]),
    # Linnégatan's west side south of the church: small lawns between the paved ways to the doors (T47). Their hedges: src/yards/linnegatan-west-gardens.js
    ("garden", [(-900.2, 1376.7), (-894.8, 1376), (-894.2, 1378.8), (-899.8, 1379.8)]),
    ("garden", [(-899.3, 1381.5), (-893.3, 1380.8), (-892.5, 1385.7), (-897.9, 1386.8)]),
    ("garden", [(-897.1, 1389.2), (-891.5, 1388.5), (-890.7, 1394.2), (-896.3, 1395.2)]),
    ("garden", [(-894.3, 1395.9), (-890.8, 1395), (-890, 1398.3), (-894, 1399)]),
    ("garden", [(-891, 1414.2), (-886.7, 1412.7), (-885.7, 1419.6), (-890, 1421)]),
    ("garden", [(-889, 1424.3), (-884.6, 1423.8), (-883.8, 1429.2), (-887.9, 1430.8)]),
    ("garden", [(-887.1, 1433.3), (-883.2, 1432.3), (-882.7, 1434.8), (-886.7, 1435.4)]),
    ("garden", [(-885.4, 1442.7), (-880.8, 1441.5), (-879.2, 1451.7), (-883.3, 1453.3)]),
    ("garden", [(-880.2, 1460.4), (-877.5, 1459.8), (-875.4, 1475.8), (-878.8, 1476.5)]),
    # Three yards off the same photo, its shade brightened (T42). The planted end of the long one at (499, 946) in Vasastaden: two lawns with slabs round them
    ("garden", [(479.2, 923), (483.4, 919.7), (486.4, 922.1), (482.6, 926.2)]),
    ("garden", [(487, 925.1), (488.3, 924.3), (492.4, 930.3), (491.6, 932.9), (489.8, 934), (487.9, 932.9), (488.3, 930.7)]),
    ("plaza", [(484.8, 919.2), (487.3, 917.2), (490, 918.3), (491.4, 922.3), (497.2, 928.6), (498.4, 929.2), (490.2, 935.6), (489.9, 934.3), (491.9, 933.1), (492.7, 930.3), (488.4, 924), (486.7, 925), (488, 930.7), (487.4, 933.2), (489.7, 934.3), (490, 935.7), (485.8, 935.5), (482.6, 933.2), (482.4, 930.9), (477.9, 926.5), (479, 923.3), (482.6, 926.5), (486.7, 922.1)]),
    # The deep yard at (-770, 1660) in Linnéstaden, up to the clipped hedge on its south side
    ("garden", [(-780, 1653), (-766, 1652.3), (-753.5, 1653), (-753.5, 1656), (-762, 1656.5), (-764.8, 1659), (-764.5, 1665.5), (-762.5, 1667.2), (-766.7, 1667), (-770.8, 1668.3), (-773.7, 1666.2), (-777.3, 1669.5), (-781, 1666), (-781.5, 1660), (-779, 1657)]),
    # The terraces at (29, 1293) in Annedal: the garden at the bottom with three places of slabs, and above it the paved way between beds
    ("garden", [(4, 1287.2), (18.8, 1285), (19.8, 1287.5), (23.5, 1288.8), (27.1, 1287), (27.1, 1290.5), (22, 1290.6), (18.2, 1293), (17.8, 1294.2), (4.9, 1296.6)]),
    ("flowerbed", [(27.4, 1284), (31.7, 1283.2), (31.7, 1288.2), (34.3, 1290.3), (28.2, 1292.5), (27.4, 1291)]),
    ("plaza", [(19.2, 1285), (26.9, 1284), (26.9, 1286.7), (23.5, 1288.4), (20.1, 1287.2)]),
    ("plaza", [(32, 1283), (37.9, 1282), (39.2, 1288.6), (34.5, 1290), (32, 1288)]),
    ("plaza", [(18.5, 1293.1), (22, 1290.9), (27.1, 1290.8), (27.9, 1292.6), (18.1, 1294.2)]),
    ("flowerbed", [(3.6, 1285), (4.6, 1283), (8, 1280.8), (10.4, 1280.4), (11.5, 1282.8), (20.4, 1281.5), (20.5, 1282.2)]),
    ("flowerbed", [(29, 1277.3), (34.3, 1276), (34.5, 1278), (29.5, 1280)]),
    ("flowerbed", [(36, 1276), (44, 1275), (44.5, 1277.5), (40, 1278.5), (41.2, 1285), (39.7, 1284.8), (38.7, 1279.2), (36, 1278.3)]),
    ("flowerbed", [(47, 1275.5), (50, 1275), (53.5, 1279), (53.5, 1282.5), (51.5, 1283), (48.5, 1279.5)]),
    ("flowerbed", [(8.5, 1275.6), (17.5, 1272.3), (20.3, 1272), (25.5, 1271.5), (25, 1273), (9, 1275.9)]),
    ("flowerbed", [(-2, 1275.4), (5.8, 1274.4), (5.5, 1276.2), (-0.5, 1277.9), (-2, 1278)]),
    ("flowerbed", [(30, 1270.8), (45, 1267.7), (45, 1269.9), (36, 1271.9), (30, 1272.7)]),
    ("flowerbed", [(47.5, 1268), (51.5, 1266.5), (51, 1269), (48, 1269.5)]),
    ("plaza", [(-2.5, 1279), (9, 1276.2), (25, 1273.4), (36, 1272.2), (46, 1270.2), (51, 1269.5), (53.5, 1271), (57.5, 1278), (54.5, 1280), (53.4, 1278), (50.2, 1274.7), (46.8, 1275.2), (44.3, 1274.7), (36, 1275.7), (28.7, 1277), (29, 1280.1), (20.5, 1281), (20, 1275.9), (10.4, 1277.9), (10.6, 1280), (8, 1280.4), (4.2, 1282.7), (3, 1285.2), (2.9, 1290), (-2.5, 1290)]),
    # The yard at (889, 893) off Avenyn, under its long wall: a lawn and, beside it, old paving
    ("garden", [(878, 875.3), (886.3, 868.8), (893.8, 876), (890.3, 878.5), (889.5, 888), (888, 887.5), (881, 881)]),
    ("plaza", [(890.6, 883), (897, 879), (906, 891.5), (900.5, 896), (899, 896), (890.5, 886)]),
]
WALL, PATH, STREET = 0.5, 1.2, 3.2  # m kept clear of a wall, and from the middle of a path and of a street
LEAST = 5  # m2
WALKS = {"footway", "path", "cycleway", "pedestrian", "steps"}


def shape(rings):
    return Polygon(np.reshape(rings[0], (-1, 2)) / 10, [np.reshape(r, (-1, 2)) / 10 for r in rings[1:]]).buffer(0)


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    read = lambda name, key: json.loads((data / f"{name}.json").read_text(encoding="utf-8"))[key]
    wanted = [(kind, Polygon([(x, -z) for x, z in ring])) for kind, ring in AREAS]
    all_of_it = union_all([g for _, g in wanted]).buffer(0.3)
    near = lambda shapes: [g for g in shapes if g.intersects(all_of_it)]
    keep_out = near(shape(b["r"]).buffer(WALL, join_style="mitre") for b in read("buildings", "buildings"))
    keep_out += near(LineString(np.reshape(s["p"], (-1, 2)) / 10).buffer(PATH if s["c"] in WALKS else STREET) for s in read("roads", "segments") if len(s["p"]) >= 4 and not s.get("tu"))
    taken = union_all(keep_out)

    new = []
    for kind, area in wanted:
        left = area.difference(taken)
        parts = [p.simplify(0.1) for p in getattr(left, "geoms", [left]) if p.area >= LEAST]
        if not parts:
            print(f"nothing left of: {kind} at {area.centroid}", file=sys.stderr)
        new += [{"r": [dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors)], "c": kind, "new": 1} for p in parts]

    def stays(item):
        if item.get("yard") not in (1, 2, 3) and not (item.get("new") and item["c"] in ("garden", "flowerbed", "grass", "plaza", "court")):
            return True
        g = shape(item["r"])
        return g.intersection(all_of_it).area < 0.4 * g.area
    kept = [o for o in layer["landuse"] if stays(o)]
    print(f"{len(new)} areas laid, {len(layer['landuse']) - len(kept)} taken out")
    layer["landuse"] = kept + new
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
