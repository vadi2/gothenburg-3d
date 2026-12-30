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
LEAST = 3  # m2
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
        g = None if a["c"] in USES else shape(a["r"])
        if g is None or clear(g):
            after.append(a)
        else:
            after += [{**a, "r": rings(p)} for p in parts(g.difference(taken))]
    after += [{"r": rings(p), **mark, "new": 1} for mark, g in laid for p in parts(g.difference(hard))]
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
