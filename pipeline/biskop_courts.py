"""Playgrounds, patios and car bays between the houses of Norra Biskopsgården east of the tram (T59) -> src/yards/far/biskop-courts.js.

Usage: python3 -I pipeline/biskop_courts.py public/data      after missing_houses.py and beyond_edge_parking.py: nothing is laid under a house, a car park, a street or a path
Traced on the city's aerial photo of 2025 (CC0) to about half a metre, in metres, x east and z south. Where each thing stands is seen; which sort it is was guessed from its shadow.
"""
import json, pathlib, sys

import shapely
import shapely.affinity
from shapely import LineString, Point, Polygon

SAND, PINK, SLABS, EARTH, GREEN, RED, DARK = "#a78a6e", "#94827a", "#8f8a86", "#85776a", "#3f8f5b", "#8a4b40", "#4c4a4b"
ASPHALT = "asphalt"
AREA = shapely.box(-4390, -2538, -3973, -1500)
HALF = {"footway": 0.9, "path": 0.8, "steps": 0.8, "cycleway": 1.2, "service": 1.9}  # m from the middle of a way to where a surface ends under it
STREET, WALL, SCRAP, THIN = 3.2, 0.15, 1.5, 0.3  # m, m, m2, m: a strip no wider than that is left out


def disc(x, z, r, rz=None):
    return shapely.affinity.scale(Point(x, z).buffer(r, quad_segs=5), 1, (rz or r) / r)


def walk(wide, *line):
    return LineString(line).buffer(wide / 2, join_style="round", cap_style="flat", quad_segs=3)


# What lies on top comes first: each shape is cut out of those after it.
GROUND = [
    # the court with the garage's car park south of it: sand round an island of bushes, a green mat, the open asphalt before it, a pitch for boules
    (None, Polygon([(-4207, -2362.5), (-4203, -2366), (-4197.5, -2366), (-4196.8, -2362.5), (-4200.5, -2359.5), (-4203, -2357), (-4204.5, -2353), (-4204.8, -2349), (-4207, -2348.3), (-4210, -2351.5), (-4209, -2357)])),
    (GREEN, Polygon([(-4197, -2354.8), (-4192, -2356), (-4190.5, -2348.5), (-4197, -2348.5)])),
    (PINK, Polygon([(-4218.5, -2358), (-4213, -2364), (-4206, -2367.6), (-4201.5, -2368.2), (-4197, -2367), (-4193.8, -2363.5), (-4193, -2358.5), (-4191, -2348.3), (-4195.3, -2341.2), (-4199.5, -2344), (-4203.5, -2347.8), (-4206, -2346.8),
                    (-4211, -2349), (-4214, -2353.5)])),
    (ASPHALT, Polygon([(-4229, -2356.5), (-4223, -2358.7), (-4218.5, -2358), (-4214, -2353.5), (-4211, -2349), (-4206, -2346.8), (-4203.5, -2347.8), (-4199.5, -2344), (-4195.3, -2341.2), (-4195.8, -2339), (-4202, -2341.5), (-4209, -2344.2),
                       (-4217.5, -2343.5), (-4223, -2345), (-4230, -2348), (-4231.5, -2352)])),
    (PINK, Polygon([(-4232.3, -2342), (-4230.8, -2347), (-4218.2, -2343.4), (-4219.6, -2338.2)])),
    # the court with the wooded rock: a playground with a square of sand, a table on slabs, the path between them and the house
    (SAND, Polygon([(-4261.6, -2244.7), (-4258.8, -2244.8), (-4258.8, -2241.8), (-4261.6, -2241.7)])),
    (SLABS, Polygon([(-4265.8, -2259.2), (-4261.8, -2259.2), (-4261.4, -2254.3), (-4265.8, -2253)])),
    (PINK, Polygon([(-4265.9, -2252.6), (-4263, -2254), (-4258, -2254.6), (-4254.5, -2253), (-4253.2, -2249.5), (-4255, -2245.5), (-4255.8, -2241.5), (-4254, -2238), (-4250, -2235.5), (-4246.6, -2233.5), (-4246.3, -2228), (-4248.2, -2224.2),
                    (-4251, -2225), (-4253.5, -2229.5), (-4259, -2231), (-4260.5, -2235), (-4260.5, -2241), (-4265, -2247)])),
    (ASPHALT, walk(1.7, (-4260.9, -2263), (-4261.2, -2253.8))),
    # south of the next house: a pit of sand in a playground, two patios, a bed, the open asphalt at the corner
    (SAND, disc(-4279.3, -2134.9, 2.1)),
    (PINK, Polygon([(-4297.5, -2149), (-4294, -2150), (-4291, -2147), (-4288, -2144.5), (-4286, -2142), (-4280, -2139.5), (-4275.6, -2138.5), (-4275, -2131.2), (-4284, -2130.8), (-4284.2, -2127.5), (-4287, -2127), (-4288.5, -2131), (-4292, -2135),
                    (-4293.5, -2140), (-4296, -2143)])),
    (SLABS, Polygon([(-4302.7, -2148.2), (-4298, -2151), (-4296.6, -2148.6), (-4301, -2145.4)])),
    (SLABS, Polygon([(-4268.6, -2145), (-4264, -2145.4), (-4264, -2143.6), (-4261.5, -2143.6), (-4261.5, -2141.8), (-4264, -2141.8), (-4264, -2139.8), (-4268.6, -2140)])),
    (EARTH, Polygon([(-4261.8, -2158), (-4261.3, -2161.4), (-4252, -2159.6), (-4250, -2157.8), (-4255, -2157), (-4259.5, -2156.2)])),
    (EARTH, Polygon([(-4247.6, -2146), (-4245, -2146.4), (-4240.6, -2140), (-4240.4, -2136.6), (-4242.4, -2136), (-4247.6, -2142.6)])),
    (ASPHALT, Polygon([(-4250, -2125), (-4244, -2126.2), (-4237.5, -2125.8), (-4236.4, -2120), (-4234.6, -2108), (-4239, -2107.6), (-4240.2, -2117), (-4242.5, -2121.6), (-4249, -2122.6)])),
    # the nursery under sedum: sand north of it, its yard in the west with two green mats, slabs under tables
    (SAND, Polygon([(-4305, -2014.9), (-4285.5, -2014.3), (-4285.5, -2011), (-4276.5, -2010.6), (-4276.5, -2005.3), (-4297.8, -2005), (-4305.6, -2003.6), (-4306, -2009)])),
    (PINK, Polygon([(-4285.5, -2016.2), (-4281, -2019.8), (-4278, -2018.5), (-4276, -2013), (-4276.3, -2010.6), (-4285.5, -2011)])),
    (ASPHALT, Polygon([(-4317.4, -2014), (-4311.2, -2014), (-4311.6, -2006.9), (-4317.6, -2007)])),
    (GREEN, disc(-4298, -1954.2, 5.8, 6.1)),
    (SAND, Polygon([(-4294, -1935), (-4290.5, -1933.4), (-4285.5, -1932.3), (-4285, -1923), (-4289.5, -1924.8), (-4293.2, -1928), (-4295, -1931)])),
    (GREEN, disc(-4291.5, -1933.6, 5.2, 6)),
    (SAND, Polygon([(-4294.5, -1980.4), (-4289.8, -1985), (-4286.3, -1981.5), (-4285.4, -1974.8), (-4291.5, -1973.6), (-4295, -1974)])),
    (PINK, Polygon([(-4303.2, -1994), (-4296, -1995), (-4295.6, -1987.6), (-4300.6, -1987.4), (-4300.7, -1983), (-4295, -1980.5), (-4295, -1974), (-4295.5, -1970), (-4293.5, -1966.3), (-4286.5, -1967), (-4286.5, -1950), (-4286, -1935), (-4285, -1922.6),
                    (-4290, -1923), (-4297, -1928.5), (-4300, -1933), (-4300.2, -1940), (-4297, -1946), (-4296, -1950), (-4296.5, -1960), (-4300.8, -1961), (-4301, -1967.5), (-4300, -1971), (-4297, -1974.5), (-4296, -1978), (-4300, -1980.8), (-4306, -1981),
                    (-4306, -1982.8), (-4301.8, -1983), (-4302, -1987.6), (-4303.4, -1988)])),
    (ASPHALT, walk(2.6, (-4285.4, -1920.6), (-4275, -1919.4), (-4262, -1920.2))),
    (SLABS, Polygon([(-4300.8, -1904.8), (-4293.2, -1904.6), (-4292.8, -1894), (-4300, -1894)])),
    (SLABS, disc(-4310.4, -1909.2, 2.9, 1.9)),
    (ASPHALT, Polygon([(-4253.6, -1902.6), (-4247.6, -1903.4), (-4246, -1909.4), (-4241, -1909.6), (-4238.6, -1898), (-4250, -1898.4)])),
    # round the bare rock: sand by the shed, patios
    (SAND, Polygon([(-4260.6, -1607.4), (-4257, -1608.2), (-4254.8, -1605), (-4256, -1602.2), (-4260.4, -1602.8)])),
    (SLABS, Polygon([(-4257.4, -1650.2), (-4254, -1650.2), (-4254, -1646.8), (-4257.4, -1646.8)])),
    (SLABS, Polygon([(-4251.2, -1643.2), (-4247, -1643.2), (-4247, -1639.2), (-4251.2, -1639.2)])),
    (ASPHALT, Polygon([(-4250.2, -1630), (-4242, -1630), (-4242, -1625.4), (-4250.2, -1625.4)])),
    (ASPHALT, walk(4.2, (-4300.4, -1647), (-4245, -1655.6))),
    (ASPHALT, walk(4.4, (-4301.6, -1648.6), (-4293.6, -1594))),
    # the next court and what lies east of it: rubber round a climbing frame and under swings, patios
    (DARK, Polygon([(-4236.9, -1533.4), (-4232.4, -1532.6), (-4226.8, -1528.2), (-4234.4, -1525.2)])),
    (RED, Polygon([(-4242.9, -1539.4), (-4236, -1540), (-4229.6, -1540.6), (-4225.4, -1530), (-4226.6, -1528), (-4234.5, -1525.2), (-4238, -1531)])),
    (DARK, Polygon([(-4230, -1522.8), (-4223.2, -1525.8), (-4221.6, -1518.4), (-4230.4, -1515.8)])),
    (SLABS, Polygon([(-4252.2, -1547), (-4247.2, -1547), (-4247.2, -1539), (-4252.2, -1539)])),
    (SLABS, Polygon([(-4244.8, -1547.6), (-4236.8, -1547.6), (-4237.4, -1540.2), (-4243.2, -1539.8)])),
    (SLABS, Polygon([(-4220.8, -1549.6), (-4216, -1549), (-4211, -1545.6), (-4205.2, -1545.6), (-4205.2, -1543.4), (-4219.6, -1541.8)])),
    (ASPHALT, walk(4.2, (-4292.4, -1551.8), (-4236.4, -1560.2))),
    (ASPHALT, walk(3.6, (-4289.8, -1552), (-4283.8, -1510))),
    # the terraces in the east: a bay for each home, between it and the street
    (ASPHALT, Polygon([(-4049.6, -1772), (-3993, -1772), (-3993, -1761), (-4049.6, -1761)])),
    (ASPHALT, Polygon([(-4046, -1748), (-3996, -1748), (-3996, -1758), (-4046, -1758)])),
    (ASPHALT, Polygon([(-4066.4, -1667), (-4056, -1667), (-4056, -1610), (-4066.4, -1610)])),
    (ASPHALT, Polygon([(-4052, -1720.6), (-4044, -1720.6), (-4044, -1700.4), (-4052, -1700.4)])),
    (ASPHALT, Polygon([(-3990, -1727), (-3984, -1728.2), (-3978.6, -1707.6), (-3986.6, -1706)])),
    (ASPHALT, Polygon([(-4038, -1655), (-3981, -1670.6), (-3978, -1662.4), (-4035.6, -1646.6)])),
    (ASPHALT, Polygon([(-4013.4, -1637), (-3965, -1650.5), (-3967.4, -1658), (-4015.4, -1644.6)])),
    (ASPHALT, Polygon([(-4024.6, -1591.4), (-3994.4, -1571.2), (-3998.8, -1564), (-4030.4, -1583.8)])),
    (ASPHALT, Polygon([(-4040.6, -1600.6), (-4034.4, -1600.8), (-4027, -1590.4), (-4032, -1586.6), (-4043.6, -1592.8)])),
]


def main(data):
    ring = lambda r: [(r[i] / 10, -r[i + 1] / 10) for i in range(0, len(r), 2)]
    load = lambda name: json.loads((data / f"{name}.json").read_text(encoding="utf-8"))
    shapes = [Polygon(ring(b["r"][0]), [ring(h) for h in b["r"][1:]]).buffer(WALL, join_style="mitre") for b in load("buildings")["buildings"]]
    shapes += [Polygon(ring(a[0] if isinstance(a[0], list) else a)) for a in load("car-parks")["areas"]]
    shapes += [LineString(ring(s["p"])).buffer(HALF.get(s["c"], STREET), cap_style="flat") for s in load("roads")["segments"] if s["t"] == "road" and len(s["p"]) > 3]
    taken = shapely.union_all([s for s in map(shapely.make_valid, shapes) if s.intersects(AREA)])
    yards, courts = [], []
    for surface, shape in GROUND:
        for p in shapely.get_parts(shape.difference(taken)):
            if surface and p.geom_type == "Polygon":
                p = p.buffer(-THIN / 2).buffer(THIN / 2, join_style="mitre")
                for q in shapely.get_parts(shapely.set_precision(p.simplify(0.05), 0.1)):
                    if q.area < SCRAP:
                        continue
                    rings = [[list(c) for c in r.coords[:-1]] for r in (q.exterior, *q.interiors)]
                    (yards if surface == ASPHALT else courts).append(rings if surface == ASPHALT else [surface, *rings])
        taken = taken.union(shape)
    js = lambda name, items: f"export const {name} = [\n" + "".join(f"  {json.dumps(i, separators=(',', ':'))},\n" for i in items) + "];\n"
    text = "// Made by pipeline/biskop_courts.py: don't edit. What one plays on there: biskop-play.js. Format: ../far.js\n" + js("YARDS", yards) + js("COURTS", courts)
    (pathlib.Path(__file__).resolve().parent.parent / "src/yards/far/biskop-courts.js").write_text(text, encoding="utf-8")
    print(len(yards), "pieces of asphalt,", len(courts), "of other ground")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(pathlib.Path(sys.argv[1]))
