"""The yards between the brick slabs of Landalabergen: walks of asphalt, squares of brick, lawns, the playground, front gardens and planted beds.

Usage: python3 -I pipeline/landala_yards.py [DATA_DIR]   (default: public/data)
Needs: pip install shapely. Run it after plot_edges.py and build_city.py; running it again changes nothing on data of 25 December. Later changes of others have moved lines since: look at the diff, and take only what you meant
(COURTS, the last of PLAY and the last three of WALKS went in like that).
The beds and the front gardens are the closed low walls of the city's survey (plot-edges.json), the rest is read off its aerial photo of 2025, to a
metre or so (docs/reference/landala.md). Writes the ground into landuse.json and the rows of shrubs into src/yards/landala-beds.js.
"""
import json, math, pathlib, sys

import shapely
from shapely.geometry import LineString, Point, Polygon

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
import pack

# All in world metres, x and z as in the game.
HERE = shapely.box(112, 1536, 292, 1796)    # Landalabergen: beds and front gardens
TOWN = shapely.union_all([shapely.box(-80, 1430, 410, 1805),  # all that this script lays; it takes away whatever is marked "new" in it
                          shapely.box(208, 1366, 242, 1424), shapely.box(606, 2510, 650, 2570),  # a narrow court, and the care home's yards below Mossen
                          shapely.box(300, 1212, 325, 1250), shapely.box(326, 2097, 380, 2148)])  # a parking yard, and the court of the octagonal house
WALK = [(117, 1541.5), (127, 1535), (133, 1538), (172, 1598), (177, 1602), (184, 1614), (214, 1661), (219, 1668), (227, 1679),
        (256.5, 1725), (264, 1739), (299, 1791), (281.5, 1799),  # up to the walls of the houses in the east (275.5, 1789), (274, 1779), (257, 1752), (247, 1741), (235, 1735),
        (232.5, 1725), (228, 1717), (221, 1711.5), (212, 1711), (206, 1704), (208.5, 1697), (206, 1686), (191, 1661), (171, 1630), (150, 1599), (141, 1580), (124, 1555), (116, 1545)]
WALKS = [  # the wide ones elsewhere
    [(180, 1710), (192, 1713), (199.5, 1713.5), (198, 1719), (196, 1725), (195.7, 1732), (198, 1740), (202.5, 1745.5), (208, 1748), (214, 1749.5), (222, 1749), (229, 1745.5), (233, 1739), (235, 1746),
     (229, 1749), (225.5, 1756), (227, 1763), (232, 1768), (204, 1768), (203, 1757), (200, 1750), (197, 1744), (194.5, 1735), (192.5, 1729)],  # west and south round the playground, to the slabs
    [(304, 1672), (313, 1669.5), (316, 1676), (315.5, 1690), (311, 1692.5), (306, 1684)],  # round the playground between the slabs of the 1970s
    [(229.5, 1398), (234, 1398), (237.5, 1408), (231, 1408)],  # beside the path in the narrow court, where it is wider
    [(621, 2513.5), (624, 2517.5), (628, 2522.5), (629.5, 2528), (629, 2534), (627, 2540), (625, 2538.5), (625.8, 2531), (625, 2525), (622.5, 2520), (620.3, 2518)],
    [(610, 2542.5), (620, 2536.5), (627, 2540), (630, 2531), (634, 2533), (639, 2537.5), (642, 2542.5), (644.5, 2548), (646, 2555), (644, 2561), (630, 2558)],  # up to its curved fence, in the shade
    [(169, 1430), (174.5, 1430), (180, 1447), (184, 1462), (190, 1470), (197, 1477), (204, 1484), (215, 1493), (221, 1498), (223, 1504), (214, 1508.5), (204, 1513), (201, 1511.5), (209, 1504), (211, 1498), (203, 1491.5), (199, 1492), (196, 1489.5),
     (191, 1492.5), (196, 1497), (189, 1499), (183, 1493.5), (180, 1492), (181, 1498), (184, 1505), (190, 1513), (184, 1515.5), (176, 1500.5), (166, 1485.5), (160, 1471.5), (167, 1473), (174, 1474.5), (180, 1473), (181, 1468), (176, 1452), (170, 1443)],  # the yard between the two long bent houses
    [(207.5, 1455.8), (213.5, 1452), (218.5, 1459), (226, 1463), (227.5, 1475), (229, 1481), (232, 1488), (227, 1492), (222, 1497), (219, 1495), (229.5, 1484.5), (225, 1479), (214, 1470), (205, 1461.5), (200.5, 1456), (198.5, 1446)],  # and the lane behind the eastern one
    [(338.5, 1553.5), (342.5, 1549.5), (366, 1588), (376, 1592), (380.5, 1592), (390, 1622), (386, 1630), (379, 1619)],  # along the large block by Aschebergsgatan
]
COURTS = [  # asphalt round the lawns that the map has there already
    Polygon([(-26.5, 1572), (-22.5, 1572.5), (-21.5, 1577), (-19.5, 1580.5), (-12, 1580.5), (-6, 1577), (0, 1573), (1.5, 1590), (2.5, 1596), (-3.5, 1593), (-73, 1637), (-74.5, 1629), (-74, 1611), (-70, 1606), (-65, 1606.8), (-58, 1603.8),
             (-50.5, 1599.8), (-48, 1597), (-48.5, 1593), (-51.8, 1590), (-48, 1587), (-44.2, 1585.3), (-44.2, 1590), (-41.5, 1592.3), (-37, 1592.6), (-34, 1591.2), (-30, 1588.5), (-27, 1585.5)]),  # the drive between the three highest slabs, and the courts at its doors
    Point(345.2, 2131).buffer(16.2).difference(Point(345.2, 2131).buffer(10.3)),  # the drive round the octagonal house
    Polygon([(361.5, 2098.5), (364, 2100), (377, 2124), (373, 2121), (370.3, 2122.5), (371.5, 2128), (371, 2134), (367, 2134), (366.6, 2126), (364, 2119.5), (361.5, 2116), (362.5, 2108), (362.5, 2103)]),  # and from the eastern corner to the shelter
    Polygon([(303.5, 1214.5), (307, 1215.5), (311, 1222.5), (314.5, 1230.5), (317, 1234), (320, 1240), (322.5, 1248), (313.5, 1246.5), (308.5, 1237), (301.7, 1220)]),  # the parking yard behind the block at 325,1230
    shapely.box(7, 1550.8, 17.2, 1571),  # round the play yard at Gibraltargatan
]
DOOR_PATHS = [  # from the path between the slabs of the 1970s to their stairs
    [(302, 1671.5), (314, 1668.5)], [(325, 1705.5), (335.5, 1701.5)], [(331.5, 1724), (345, 1717.5)], [(347, 1739), (355.5, 1734)],
]
DOOR_PATH = 2.2  # m wide
BRICK = [  # squares to sit on beside the walk
    [(125, 1555), (130, 1552), (133, 1555.3), (128.5, 1557.7)], [(131, 1563.7), (136.2, 1561), (137.7, 1563.3), (133.2, 1566)],
    [(140.2, 1579.3), (145.8, 1575.8), (152.4, 1586.5), (149.4, 1592), (146.5, 1590.5)], [(161.5, 1612), (167.7, 1608), (180.5, 1629), (174.5, 1634)],
    [(182.6, 1644), (187.6, 1641), (197, 1655.5), (190.5, 1659)], [(196, 1671), (204, 1666), (213.5, 1679.8), (206.5, 1684.5)],
]
LAWN = [[(128.5, 1557.8), (132, 1555.7), (136, 1561), (131, 1563.6)], [(133.3, 1566.1), (137.8, 1563.4), (145.7, 1575.7), (140.2, 1579.2)],
        [(175, 1634.3), (181.2, 1631.2), (187.3, 1640.9), (182.4, 1643.8)], [(262.5, 1761), (265, 1759.5), (277, 1778), (275, 1780)],
        [(184.5, 1493), (190.5, 1494.2), (198.5, 1492), (202.5, 1494.5), (208.5, 1500.8), (203, 1506), (191.5, 1510.5), (185.5, 1503.5)],  # between Karl Gustavsgatan's long brick houses: also in src/yards/karl-gustavsgatan-court.js
        [(630 + 3.4 * math.cos(a / 4), 2545 + 3.4 * math.sin(a / 4)) for a in range(25)]]  # a round bed
PLAY = [[(216.5, 1714), (220.5, 1714), (226.5, 1718.5), (230, 1725.5), (230.3, 1734), (227.3, 1740.5), (221.5, 1744.8), (214, 1746), (210.3, 1745), (210.6, 1740), (213, 1722), (215, 1717)],
        [(162.5, 1452.5), (166, 1452), (169.5, 1455), (171.5, 1461), (169.5, 1466), (165.5, 1466.5), (162.3, 1462)], [(306, 1677), (310, 1675.5), (313, 1680), (313.5, 1686.5), (310.2, 1689), (306, 1684)],
        [(341.5, 1664), (377.5, 1640.5), (386, 1638.5), (391.5, 1650), (392.5, 1661), (387, 1672), (378, 1675.5), (360, 1687), (352, 1676)],  # the preschool south of the hospital
        [(616.6, 2531.5), (618.8, 2527.5), (622.2, 2522), (625, 2525), (625.8, 2531), (625, 2538.5), (620, 2535.8)],  # green, by the care home
        [(7.3, 1557.2), (15.5, 1556.8), (16.8, 1563), (16.8, 1567.6), (7.8, 1568)]]  # beside the highest slab at Gibraltargatan
SAND = [[(37.2, 1508), (45.5, 1511), (49, 1525), (49.5, 1545), (47, 1562.5), (40, 1564)],  # both sides of the trees east of Landalabergen's highest slabs
        [(63.5, 1515), (70, 1511), (76, 1518), (80.5, 1530), (82.5, 1542), (79.5, 1550), (73, 1553), (66, 1550), (62, 1540), (60.5, 1525)],
        [(255.2, 1629), (273.6, 1617.2), (277, 1624), (278, 1631), (275, 1637), (268, 1637), (262, 1633), (259.6, 1635.6)]]  # and the yard of the school
HEDGES = [[(218, 1712.6), (222, 1713), (227.8, 1717.3), (231.4, 1725), (231.7, 1734.3), (228.5, 1741.5), (222, 1746.3), (214, 1747.5), (209.5, 1746.5)]]  # round the playground
SHRUBS = [  # brown masses in the photo, which was taken in March. At least 0.7 m from walls and railings: surveyed-edges.js leaves out what a plant stands in
    [(-52, 1520), (-47, 1534)], [(-55, 1535.5), (-46, 1537)], [(-45, 1543), (-32.5, 1542.3)], [(-46, 1573), (-32, 1572.5)],  # between the two long slabs
    [(8, 1510.5), (14.5, 1510.5)], [(6.4, 1512), (6.8, 1521)], [(9, 1547.5), (17, 1548)],  # round the lawn at Gibraltargatan's slab
    [(392.3, 1650.5), (394.2, 1660), (389, 1673)], [(359.6, 1686.6), (376, 1676.2)],  # round the preschool's yard
    [(296, 1643), (298, 1649)], [(314.5, 1699), (319, 1706)], [(328, 1711), (332, 1713.3), (336.3, 1719)], [(327.5, 1693), (329, 1696.5)],  # between the slabs of the 1970s
    [(204.5, 1723), (204, 1729)], [(204, 1733), (204.6, 1737.5)],  # in the half of the ring without playthings
    [(221.5, 1382.5), (222, 1388)], [(223, 1392.5), (224.3, 1397)], [(226.8, 1404.3), (230.3, 1403.6)],  # in the narrow court
    [(157.2, 1328.2), (159.4, 1332.2)], [(162.2, 1341), (164.9, 1349)], [(168.3, 1358.8), (171.1, 1367)], [(174.4, 1376.9), (177.2, 1385)], [(181.2, 1394), (182.2, 1397.2)],  # in the walled beds of Kapellgången's court
]
NARROW, GARDEN = 2.7, 4.8  # m: how wide a bed with one row of shrubs is at most, and a front garden with its planted wall on the outside
BAND = 1.0  # m from the outer edge of a front garden to the middle of its shrubs
FACE = (-0.84, 0.54)  # which way the front gardens look
SMALL = 6.0  # m2
TREE, BENCH, SHORT = 1.0, 1.7, 1.5  # m from the middle of a row of shrubs to a tree and to the middle of a bench, and the shortest row
CLEAR = 1.0  # m from a low wall to the ground where things to play on may stand
FOOT = {"footway", "path", "cycleway", "pedestrian", "steps"}
PATH, LANE = 1.0, 1.4  # m from the middle of a path and of a lane that the asphalt leaves free: the game draws those itself


def corners(ring):
    return [(ring[i] / 10, -ring[i + 1] / 10) for i in range(0, len(ring), 2)]


def sides(rect):
    """The two long sides of a rectangle, the outer one of a front garden first, and its width."""
    c = list(rect.exterior.coords)
    if math.dist(c[0], c[1]) < math.dist(c[1], c[2]):
        c = c[1:] + c[1:2]
    pair = sorted([(c[0], c[1]), (c[3], c[2])], key=lambda s: -(s[0][0] * FACE[0] + s[0][1] * FACE[1]))
    return pair[0], pair[1], math.dist(c[1], c[2])


def between(a, b, share):
    """A line `share` of the way from side a to side b, a little shorter than they are."""
    p, q = ([a[i][k] + (b[i][k] - a[i][k]) * share for k in (0, 1)] for i in (0, 1))
    long = math.dist(p, q)
    cut = 0.5 / long
    return [[round(p[k] + (q[k] - p[k]) * t, 1) for k in (0, 1)] for t in (cut, 1 - cut)]


def beds(walls):
    """(lines of shrubs with their width, beds of flowers, front gardens)."""
    lines, flowers, gardens = [], [], []
    rings = [Polygon(corners(w[1:])) for w in walls if len(w) > 8]
    for ring in sorted((r for r in rings if r.is_valid and r.centroid.within(HERE)), key=lambda r: -r.minimum_rotated_rectangle.area):
        rect = ring.minimum_rotated_rectangle
        outer, inner, wide = sides(rect)
        if ring.area < 4 or any(rect.centroid.within(g) for g in gardens):
            continue
        if (rect.centroid.x - 180) * 0.838 - (rect.centroid.y - 1612) * 0.545 > 8 or rect.length > 45:  # behind the houses: the strips along the street are lawns
            continue
        if wide <= NARROW:
            lines.append((between(outer, inner, 0.5), min(1.3, wide - 0.5)))
        elif wide <= GARDEN and rect.length > 27 and len(ring.exterior.coords) < 12:
            lines.append((between(outer, inner, BAND / wide), 1.2))
            gardens.append(rect)
        else:
            flowers.append(ring)
    return lines, flowers, gardens


def past(rows, trees, benches):
    """The rows of shrubs without what is too near to a tree or a bench."""
    room = shapely.union_all([Point(p).buffer(far) for rings, far in ((trees, TREE), (benches, BENCH)) for r in rings for p in corners(r) if Point(p).within(TOWN)])
    for a, b, wide in rows:
        for part in shapely.get_parts(LineString([a, b]).difference(room)):
            if part.length > SHORT:
                yield [*([round(v, 1) for v in p] for p in part.coords), wide]


def flat(ring):
    """World metres to the layer's decimetres, x east and y north."""
    return [int(v) for x, z in ring for v in (round(x * 10), round(-z * 10))]


def main(data):
    walls = json.loads((data / "plot-edges.json").read_text(encoding="utf-8"))["Landala"]["blocks"]
    houses = [Polygon(corners(b["r"][0]), [corners(h) for h in b["r"][1:]]) for b in json.loads((data / "buildings.json").read_text(encoding="utf-8"))["buildings"]
              if len(b["r"][0]) > 5 and Polygon(corners(b["r"][0])).intersects(TOWN)]
    lines, flowers, gardens = beds(walls)
    taken, out = shapely.union_all(houses), []

    def cut(shapes):
        """The rings of what no area before took of this ground."""
        nonlocal taken
        parts = [p for g in shapes for p in shapely.get_parts(shapely.make_valid(g).difference(taken)) if p.geom_type == "Polygon" and p.area > SMALL]
        taken = shapely.union_all([taken, *shapes])
        return [[flat(r.coords[:-1]) for r in (p.exterior, *p.interiors)] for p in parts]

    def lay(shapes, **look):
        out.extend({"r": rings, **look, "new": 1} for rings in cut(shapes))

    lay(flowers, c="flowerbed")
    low = shapely.union_all([LineString(corners(w[1:])).buffer(CLEAR) for w in walls])  # or a swing stands across a wall
    lay([Polygon(p).difference(low) for p in PLAY], c="playground")
    lay([Polygon(p) for p in SAND], c="gravel")
    lay(gardens, c="garden", yard=1)
    lay([Polygon(p) for p in LAWN], c="grass")
    brick = cut([Polygon(p) for p in BRICK])
    ways = [LineString(corners(s["p"])).buffer(PATH if s["c"] in FOOT else LANE) for s in json.loads((data / "roads.json").read_text(encoding="utf-8"))["segments"]
            if s["t"] == "road" and len(s["p"]) > 3]
    path = data / "landuse.json"
    land = json.loads(path.read_text(encoding="utf-8"))
    lawns = shapely.union_all([Polygon(corners(a["r"][0])).buffer(0) for a in land["landuse"] if a["c"] == "grass" and "new" not in a])
    walk = shapely.union_all([*(Polygon(w).buffer(0) for w in (WALK, *WALKS)), *(c.difference(lawns) for c in COURTS), *(LineString(p).buffer(DOOR_PATH / 2, cap_style="flat") for p in DOOR_PATHS)])
    taken = shapely.union_all([taken, *(w for w in ways if w.intersects(walk))])
    lay(shapely.get_parts(walk), c="asphalt", yard=1)

    for a in land["landuse"]:  # gravel gives way to the asphalt of COURTS, or it shows through
        if a["c"] == "court" and (ground := Polygon(corners(a["r"][0]), [corners(h) for h in a["r"][1:]]).buffer(0)).intersects(paved := shapely.union_all(COURTS)):
            rest = max(shapely.get_parts(ground.difference(paved)), key=lambda p: p.area)
            a["r"] = [flat(r.coords[:-1]) for r in (rest.exterior, *rest.interiors)]
    land["landuse"] = [a for a in land["landuse"] if not ("new" in a and Point(corners(a["r"][0])[0]).within(TOWN))] + out  # "new": see pack.py
    pack.write_layer(path, land)
    rows = [[*line, round(wide, 1)] for line, wide in lines] + [[list(a), list(b), 1.3] for h in HEDGES + SHRUBS for a, b in zip(h, h[1:])]
    trees, points = (json.loads((data / name).read_text(encoding="utf-8")) for name in ("trees.json", "furniture.json"))
    rows = list(past(rows, trees["trees"].values(), [points["points"]["bench"]]))
    (ROOT.parent / "src/yards/landala-beds.js").write_text(
        "// Where shrubs stand in the walled beds and front gardens between the slabs of Landalabergen: from, to and how wide, in world metres.\n"
        "// Written by pipeline/landala_yards.py: change it there.\nexport const LANDALA_ROWS = [\n" + "".join(f"  {json.dumps(r)},\n" for r in rows)
        + "];\n/** Squares laid with brick, in decimetres like the layers of the map, x east and y north. */\nexport const LANDALA_BRICK = [\n"
        + "".join(f"  {json.dumps(rings)},\n" for rings in brick) + "];\n", encoding="utf-8")
    print(f"{len(out)} areas, {len(rows)} rows, {len(flowers)} beds, {len(gardens)} front gardens")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
