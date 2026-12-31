"""The rapids in Liseberg: one course from the lift to the turquoise bay by the station, not a pond with canals in it (T17).

Usage: python3 -I pipeline/rapids.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Running it twice changes nothing. The outline and the middle are OpenStreetMap's; the turquoise bend in the west, with its planted island, is off the city's
aerial photo of 2025 (CC0), to about 0.3 m: the map cut that corner. src/features/rapids.js builds it.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from shapely.geometry import LineString, Polygon

NAME, KIND = "Kållerado", "rapids"
BOX = (1735, 1783, 1390, 1512)  # m, x from, to, z from, to: the middle lines in here lie in this course or under the station's roof
# x east, z south, in metres. (from, to, points instead): from and to are points of the map that stay
BEND = [((1699.7, 1472.4), (1696.0, 1445.7), [(1693.9, 1472.8), (1688.1, 1471.5), (1684.2, 1468.3), (1682.3, 1464.4), (1682.3, 1459.9), (1683.6, 1456.1), (1686.5, 1453.0), (1689.2, 1450.8), (1692.3, 1448.3)]),
        ((1696.2, 1453.9), (1713.0, 1448.2), [(1693.9, 1453.5), (1689.4, 1455.0), (1686.5, 1457.6), (1685.9, 1461.9), (1686.8, 1465.7), (1690.6, 1468.6), (1695.2, 1468.3), (1698.4, 1466.4), (1700.9, 1463.2),
                                               (1702.9, 1460.6), (1704.8, 1457.4), (1706.7, 1452.9), (1708.7, 1450.9)])]
MIDDLE = [((1748.9, 1403.2), (1749.6, 1450.0), [(1750.4, 1407.0), (1753.9, 1412.6), (1755.9, 1418.0), (1756.6, 1422.0), (1756.4, 1431.0), (1754.9, 1438.0), (1752.6, 1443.0), (1751.0, 1447.2)]),  # east of the narrow island
          ((1703.7, 1447.1), (1719.8, 1452.7), [(1698.0, 1449.0), (1693.0, 1450.9), (1688.0, 1453.4), (1684.8, 1457.0), (1684.0, 1460.6), (1684.5, 1465.0), (1687.2, 1469.0), (1691.6, 1470.7), (1696.6, 1470.2),
                                                 (1700.7, 1467.6), (1703.9, 1463.8), (1707.6, 1459.0), (1711.6, 1454.6), (1715.6, 1452.8)])]
ENDS = {(1743.4, 1459.7), (1744.0, 1462.6), (1736.7, 1466.4), (1777.7, 1479.8), (1775.1, 1481.8), (1770.8, 1483.2)}  # where it goes under a roof: these corners stay sharp


def points(flat):
    return [(x / 10, -y / 10) for x, y in zip(flat[::2], flat[1::2])]


def flat(line):
    return [v for x, z in line for v in (round(x * 10), round(-z * 10))]


def instead(line, changes):
    for a, b, new in changes:
        line = line[:line.index(a) + 1] + new + line[line.index(b):]
    return line


def rounded(ring):
    """Every corner cut once, but those of ENDS."""
    out = []
    for i, p in enumerate(ring):
        a, b = ring[i - 1], ring[(i + 1) % len(ring)]
        out += [p] if p in ENDS else [tuple(p[k] + (q[k] - p[k]) / 4 for k in (0, 1)) for q in (a, b)]
    return out


HALF = 2.0  # m: a raft is 2.9 m across, and must get round every bend between the walls; the game rounds the middle once more


def centred(line, rings):
    """The middle, a point every metre, moved halfway between the two shores where the course is narrow."""
    shores, middle = [LineString(r + r[:1]) for r in rings], LineString(line)
    n = round(middle.length)
    for _ in range(3):
        at = [middle.interpolate(i / n, normalized=True) for i in range(n + 1)]
        moved = []
        for i, p in enumerate(at):
            a, b = at[max(0, i - 2)], at[min(n, i + 2)]
            long = a.distance(b)
            nx, nz = (a.y - b.y) / long, (b.x - a.x) / long
            free = []
            for side in (1, -1):
                ray = LineString([(p.x, p.y), (p.x + nx * side * 6, p.y + nz * side * 6)])
                free.append(min((p.distance(s.intersection(ray)) for s in shores if s.intersects(ray)), default=6))
            m = (free[0] - free[1]) / 2 if sum(free) < 6 and 3 < i < n - 3 else 0
            moved.append((nx * m, nz * m))
        mean = [tuple(sum(q[k] for q in moved[max(0, i - 2):i + 3]) / len(moved[max(0, i - 2):i + 3]) for k in (0, 1)) for i in range(n + 1)]  # no kinks
        middle = LineString([(p.x + x, p.y + z) for p, (x, z) in zip(at, mean)])
    return list(middle.simplify(0.05).coords)


def wide_enough(rings, middle):
    """The outline, with room for a raft all along the middle, but for the last metres under the roof."""
    line = LineString(middle)
    way = LineString([line.interpolate(d) for d in range(4, int(line.length) - 3)])
    water = Polygon(rings[0], rings[1:]).union(way.buffer(HALF, quad_segs=3)).simplify(0.05)
    assert water.geom_type == "Polygon" and len(water.interiors) == len(rings) - 1, "two lanes ran together"
    return [list(r.coords)[:-1] for r in (water.exterior, *water.interiors)]


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data") / "water.json"
    layer = json.loads(path.read_text())
    if any(w["c"] == KIND for w in layer["water"]):
        sys.exit("the rapids are there already")
    x0, x1, z0, z1 = BOX
    out, dropped = [], 0
    for w in layer["water"]:
        if w.get("n") == NAME:
            outer, *islands = map(points, w["r"])
            w = course = {"r": [rounded(r) for r in (instead(outer, BEND), *islands)], "c": KIND, "n": NAME}
        elif w["c"] == "canal" and w.get("l") and all(x0 < x < x1 and z0 < z < z1 for x, z in points(w["l"])[:1]):
            line = points(w["l"])
            if len(line) < 50:
                dropped += 1
                continue
            w = middle = {"l": instead(line, MIDDLE), "c": KIND}
        out.append(w)
    middle["l"] = centred(middle["l"], course["r"])
    course["r"] = [flat(r) for r in wide_enough(course["r"], middle["l"])]
    middle["l"] = flat(middle["l"])
    layer["water"] = out
    pack.write_layer(path, layer)
    print("the rapids,", dropped, "canals under or in them left out")
