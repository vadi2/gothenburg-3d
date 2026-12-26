"""Small lawns between house and pavement in the inner city, and a square of slabs, where inner_yards.py finds only scraps (T42), and one yard in Brämaregården (T43).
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
        if item.get("yard") not in (1, 2, 3) and not (item.get("new") and item["c"] in ("garden", "grass", "plaza", "court")):
            return True
        g = shape(item["r"])
        return g.intersection(all_of_it).area < 0.4 * g.area
    kept = [o for o in layer["landuse"] if stays(o)]
    print(f"{len(new)} areas laid, {len(layer['landuse']) - len(kept)} taken out")
    layer["landuse"] = kept + new
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
