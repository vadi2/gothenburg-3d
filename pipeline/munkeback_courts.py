"""The ground between the houses of Nya Munkebäck, which the map leaves blank: a pale brown gravel walk behind the long houses, paths, planted courts (T56).

Usage: python3 -I pipeline/munkeback_courts.py [DATA_DIR]   (default: public/data)
Run after build_city.py; needs shapely. Running it twice changes nothing. Read off the city's aerial photo of 2025 (Göteborgs Stad, CC0), to about half a metre;
the ground of the two northern courts lies in shadow there: what grows in them is a guess.
"""
import json, pathlib, sys

from shapely.geometry import Polygon
from shapely.ops import unary_union

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# x east and z south of Gustaf Adolfs torg, m
GRAVEL = [
    [(3493.5, -1626.2), (3498, -1625.2), (3499.5, -1620), (3500, -1612.5), (3499, -1606.9), (3498.5, -1600), (3500, -1596), (3502.8, -1593.5), (3503.8, -1587.5), (3506.5, -1580), (3506.5, -1576.5), (3500, -1574.8), (3499.5, -1582.5), (3497.8, -1593), (3495.2, -1599.2), (3493, -1605), (3493.5, -1613.8)],  # the walk behind the long houses, north
    [(3501.2, -1565.6), (3507.8, -1565.6), (3507.9, -1554.2), (3509, -1550), (3510.6, -1543.8), (3513.1, -1537.2), (3512.8, -1523.8), (3508.5, -1518.8), (3508.8, -1530), (3506.2, -1537.5), (3504.4, -1543.8), (3500.6, -1551.2), (3501.2, -1560)],  # middle
    [(3507.2, -1510.6), (3513.5, -1510.2), (3513.1, -1501.2), (3514.8, -1492.5), (3516.2, -1484), (3518, -1481.5), (3518, -1465), (3523.8, -1460.8), (3525, -1455.2), (3523.1, -1450), (3524.8, -1445), (3529.8, -1441), (3529.8, -1435), (3525.2, -1434.8), (3524, -1438.8), (3520, -1448.8), (3516.9, -1452.5), (3514, -1458.8), (3514, -1470), (3512.5, -1478.8), (3509, -1486.2), (3507, -1497.5)],  # south
    [(3516.4, -1484.2), (3528.8, -1483.5), (3528.8, -1493.2), (3532.1, -1494.2), (3532.5, -1483.8), (3540, -1481.9), (3545.8, -1484.5), (3548.2, -1486), (3546.5, -1494.2), (3550.5, -1494.2), (3550.8, -1485.5), (3559.5, -1484.5), (3562.2, -1490), (3563.5, -1494), (3564, -1483.8), (3562.8, -1476.2), (3560.5, -1467), (3558.5, -1467), (3558.8, -1481.5), (3552.8, -1482.5), (3550, -1482.8), (3540, -1480.2), (3528.8, -1481.8), (3518.1, -1481.8)],  # path across the southern court
    [(3551.9, -1557), (3554.8, -1557), (3556.2, -1543.8), (3558.2, -1533.5), (3556.2, -1532.8), (3554.5, -1542.5), (3546.5, -1541), (3546, -1543.8), (3552, -1545)],  # path by the middle court
    [(3537.9, -1616.8), (3540.2, -1616.5), (3540.8, -1610), (3542.5, -1601), (3540.5, -1600.5), (3538.2, -1609.8)],  # path by the northern court
]
LAWNS = [
    [(3502.8, -1611.2), (3537.5, -1615.2), (3540.2, -1600.5), (3536.9, -1600.5), (3507, -1592.5), (3504.5, -1593.8)],  # northern court
    [(3514, -1554.2), (3545, -1555.2), (3546, -1543.8), (3554.5, -1542), (3556, -1533), (3548.8, -1534), (3547.5, -1537.8), (3518.1, -1534.4), (3513.2, -1537.5), (3510.8, -1543.8), (3509, -1550), (3508, -1554.2)],  # middle court
    [(3520, -1493.5), (3563.5, -1493.8), (3560.5, -1467), (3547.5, -1467.5), (3547.2, -1473.5), (3523.8, -1474.4), (3518.5, -1465), (3518, -1481.5), (3516.4, -1484.2)],  # southern court
]
AREA = Polygon([(3490, 1632), (3570, 1632), (3570, 1430), (3490, 1430)])  # m east and north: whatever gravel and garden lies in here is from this script
WALL = 0.6  # m that stay free along a wall


def shape(points):
    return Polygon([(x, -z) for x, z in points]).buffer(0)


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    ring = lambda r: Polygon([(r[i] / 10, r[i + 1] / 10) for i in range(0, len(r), 2)]).buffer(0)
    items = [a for a in layer["landuse"] if not (a["c"] in ("gravel", "garden") and AREA.contains(ring(a["r"][0])))]
    houses = unary_union([g for g in (ring(b["r"][0]) for b in json.loads((data / "buildings.json").read_text())["buildings"]) if g.intersects(AREA)]).buffer(WALL, join_style=2)
    gravel = unary_union([shape(p) for p in GRAVEL]) - houses
    lawns = unary_union([shape(p) for p in LAWNS]) - houses - gravel.buffer(0.1)
    new = [{"r": [dm(list(r.coords)[:-1]) for r in [p.exterior, *p.interiors]], "c": c, "new": 1}
           for c, g in (("garden", lawns), ("gravel", gravel)) for p in getattr(g, "geoms", [g]) if p.area > 5]
    at = max(i for i, a in enumerate(items) if ring(a["r"][0]).distance(AREA) < 30) + 1  # in among its neighbours, see pack.py
    items[at:at] = new
    layer["landuse"] = items
    pack.write_layer(path, layer)
    print(len(new), "pieces,", round(gravel.area), "m2 of gravel,", round(lawns.area), "m2 of court")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
