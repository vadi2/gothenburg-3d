"""The roller coasters and the log flume of the amusement park, from the City of Gothenburg's survey (T09). src/features/landmarks-city/coasters.js builds them.

Usage: python3 -I pipeline/coasters.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp)
Source: Baskarta SHP by Göteborgs Stad, CC0, no account needed: "anlaggningar_l", lines of the type "Specialområde", drawn in three dimensions from aerial photographs.
The survey has the tracks in pieces, without what lies under a roof, in a tunnel or below other tracks: those stretches are the points written out here, by eye.
The wooden one and the children's one have a line along either edge; the track is the middle of the two.
The flume's way is the one on the map (its pieces in water.json, OpenStreetMap). Its height: the survey has the upper lift and the footbridge over the hill; the rest is read off
the shadow of the trough in the aerial photo of 2025 and off the ground below it, by eye. For the flume the height is that of the water.

Writes coasters.json: {name: [x, y, height, up x, up y, up height, speed, ...]}, a point every STEP metres of the track, whose end meets its start. x east and y north like
every layer, but in centimetres, the height over the game's zero in centimetres too; up: which way the riders' heads point, in hundredths; speed of a train, in decimetres a second.
"""
import json, math, pathlib, sys, zipfile

import numpy as np
import shapefile

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from measure_heights import M_LAT, M_LON, ORIGIN, SITE, TO_MAP, Remote

QUAY = 2.0  # m above the sea that is y = 0 in the game, as in build_terrain.py
STEP, FINE = 2.0, 0.25  # m between the points of the file, and while it is worked out
G, SLOW, TURN = 9.81, 2.5, 22  # m/s2; m/s, the least a train does outside the station; m before and after the middle of a loop or roll in which it may turn over

# A piece of the survey: "from x,z to x,z" (m of the game), whichever way round it was drawn. A list: points (x, z, height above the sea) by eye.
# `soft`: m over which the track is smoothed; `pull`: from where to where a chain or a row of magnets pulls the train, and how fast it is at the end, m/s; `brake`: from where the
# brakes work; `splash`: from there on `still` is lost per metre instead of `drag`; `drag`: what of the height a train loses per metre; `most`: how far it banks, degrees; `over`: where the riders are upside down.
RIDES = {
    "wood": dict(soft=2.5, pull=[((1775, 1526, 6), (1778.5, 1573, 39), 2.6)], brake=(1770, 1587, 7.1), drag=0.012, most=50, track=[
        [((1757.3, 1525.8), (1759.9, 1584.5)), ((1753.9, 1531.9), (1762.6, 1581.3))],  # either edge
        [((1759.9, 1584.5), (1736.1, 1499.4)), ((1762.6, 1581.3), (1733.1, 1490.0))],
        [(1733.2, 1487, 12.6), (1729.5, 1482, 13.2), (1724, 1480, 13.3), (1718.5, 1481.5, 13), (1714, 1486.5, 12.2), (1712.2, 1494, 10.8)],  # the turn below the other two
        [((1713.9, 1503.7), (1761.2, 1573.3)), ((1732.6, 1537.0), (1758.5, 1576.2))],
        [(1762, 1581, 12.6), (1761, 1589, 13.6), (1755, 1594.5, 14), (1747, 1595, 13.6), (1739.5, 1591, 12), (1735.5, 1583, 9.5), (1734.5, 1572, 7.6), (1734.6, 1557, 9.6),
         (1734.6, 1540, 6.8), (1734.6, 1520, 9.4), (1734.4, 1502, 8), (1733, 1490, 12), (1729, 1482.5, 16), (1723, 1480, 18.4), (1716, 1482, 19.6), (1711.5, 1488.5, 19.6), (1710.8, 1497, 18.8)],
        [((1710.9, 1505.2), (1764.1, 1553.5)), ((1713.9, 1503.7), (1761.3, 1554.5))],
        [(1759.5, 1545, 6.8), (1756.5, 1536, 6.7)]]),
    "dive": dict(soft=2, pull=[((1688, 1556, 9), (1622, 1561, 46.6), 2.6)], brake=(1714, 1564, 9.2), drag=0.02, most=70, over=[(1618.3, 1510.2, 33.9), (1661.5, 1613, 23.5), (1657.5, 1603.5, 15.5)], track=[
        ((1690.3, 1555.0), (1621.4, 1534.4)), [(1621.3, 1530, -3.6), (1621.3, 1523, -2.4)], ((1621.2, 1518.2), (1690.3, 1555.0))]),
    "hill": dict(soft=2, pull=[((1530, 1356, 10), (1455, 1380, 55.3), 2.6)], brake=(1553, 1417, 9.8), drag=0.017, most=65, track=[
        ((1531.3, 1355.7), (1468.0, 1389.9)), ((1468.0, 1389.9), (1460.9, 1411.0)), ((1460.9, 1411.0, 37.8), (1465.6, 1454.7, 38.4)), ((1465.6, 1454.7, 38.4), (1465.6, 1454.7, 35.3)),
        ((1465.6, 1454.7, 35.3), (1460.9, 1411.0, 42.4)), ((1460.9, 1411.0), (1498.7, 1379.3)), ((1498.7, 1379.3), (1555.5, 1402.9)), [(1549, 1391, 9.8), (1543, 1376, 9.8), (1541.2, 1366, 9.8), (1541.3, 1360, 9.8), (1539.5, 1356, 9.8), (1536, 1354.6, 9.8)]]),
    "launch": dict(soft=1.5, back=True, pull=[((1429.4, 1251.3, 20.6), (1454.3, 1305.1, 27.9), 25), ((1545.8, 1493.4, 20.3), (1534.2, 1418.5, 33.3), 24.5)], brake=(1418, 1350, 41), drag=0.02,
                   most=70, over=[(1455.6, 1328.5, 47.1), (1514, 1317.6, 35), (1521, 1348, 31), (1550.3, 1424.2, 29.2), (1558.7, 1468, 19.2), (1524, 1410, 58.3), (1431.4, 1370.8, 45.8)], track=[
        ((1398.5, 1308.0), (1545.8, 1493.4)), [(1547, 1500.5, 20.2), (1549.5, 1504.5, 20.3)], ((1553.4, 1506.4), (1519.8, 1347.2)), ((1519.8, 1347.2), (1421.2, 1286.5)),
        [(1412, 1293, 36.6), (1404, 1300.5, 37)]]),
    "small": dict(soft=1.5, pull=[((1578, 1348.8, 7.3), (1566.6, 1345.3, 7.2), 4.5)], brake=(1566.6, 1345.3, 7.2), drag=0.02, most=25, track=[
        [(1578, 1348.8, 7.3), (1585, 1347.2, 7.3), (1590.5, 1344.3, 7.2)],  # the platform is in the long house
        [((1594.9, 1340.8), (1566.6, 1345.3)), ((1612.7, 1331.0), (1564.5, 1345.9))], [(1568.2, 1348.2, 7.2), (1571.5, 1349.6, 7.2)]]),
    "flume": dict(soft=1, pull=[((1546, 1616, 6.8), (1494.6, 1570.7, 24.5), 1.6), ((1547.4, 1455.2, 23.2), (1501, 1451.7, 33.4), 1.6)], brake=(1572, 1602, 6.8), drag=0.15, still=0.55, splash=(1558, 1578.6, 6.8), most=0, track=[[
        (1564, 1607.8, 6.8), (1553.4, 1615.3, 6.8), (1550.2, 1616.1, 6.8), (1546.4, 1616, 6.8), (1544.4, 1615, 6.9), (1536.7, 1608.2, 10), (1496.5, 1572.4, 23.9), (1494.6, 1570.7, 24.4),
        (1488.3, 1564.4, 24.5), (1481.1, 1557.2, 24.5), (1479.4, 1552.8, 24.5), (1480.1, 1548.5, 24.5), (1482.8, 1545.5, 24.5), (1486.4, 1544, 24.5), (1490.2, 1544.1, 24.5),
        (1504.2, 1550.7, 24.5), (1507.6, 1551.3, 24.5), (1511.3, 1550.1, 24.5), (1527.4, 1543.5, 24.3), (1534.2, 1538.1, 24.1), (1548.4, 1517.6, 23.7), (1551, 1513, 23.6), (1552.1, 1507.9, 23.5),
        (1550.6, 1482.7, 23.2), (1551.2, 1478.4, 23.2), (1554.6, 1468, 23.2), (1555.7, 1462.9, 23.2), (1555.2, 1459.7, 23.2), (1552.8, 1457.2, 23.2), (1547.4, 1455.2, 23.2), (1540, 1454.3, 24.6),
        (1526.9, 1452.7, 27.3), (1502.5, 1451.8, 33.2), (1500.5, 1451.7, 33.4), (1494.3, 1451.4, 33.2), (1490.2, 1451.5, 33), (1486.9, 1453.4, 32.7), (1485.3, 1456.5, 32.4), (1477.1, 1486.8, 31.6),
        (1475, 1489.6, 31.5), (1471, 1490.9, 31.4), (1454.8, 1490.6, 31.2), (1449.8, 1491.3, 31.2), (1446.8, 1494.1, 31.1), (1445.7, 1497.5, 31.1), (1446.8, 1500.8, 31), (1449.5, 1504.6, 31),
        (1451.5, 1507, 30.6), (1476.5, 1538, 22.9), (1478.5, 1540.8, 22.7), (1482.5, 1546.5, 22.4), (1486.3, 1551.9, 22.2), (1490.2, 1555, 22.1), (1494, 1556.8, 21.9), (1515.5, 1564.9, 21.7), (1532, 1569.9, 21.7),
        (1534, 1570.5, 21.4), (1554, 1576.8, 7.4), (1556.5, 1577.8, 6.8), (1565.6, 1581.5, 6.8), (1574.9, 1585.9, 6.8), (1578.2, 1589.1, 6.8), (1579.5, 1593.2, 6.8), (1578.1, 1596.9, 6.8), (1574, 1600.6, 6.8)]]),
}
# Points of the survey that lie on one rail and then on the other: the two ends (their numbers in the piece) and what is between them.
MEND = {((1690.3, 1555.0), (1621.4, 1534.4)): (33, 60, [(1621.7, 1559.5, 46.6), (1621.7, 1557.4, 46), (1621.7, 1555.6, 44), (1621.7, 1554.9, 40), (1621.7, 1554.6, 34), (1621.7, 1554.3, 27),
                                                      (1621.7, 1553.4, 20), (1621.7, 1551.4, 13)])}


def survey(raw):
    """Every line of the survey near the park as points (x, z, height above the sea), in metres of the game."""
    folder, names = raw / "city", [f"anlaggningar_l.{e}" for e in ("shx", "dbf", "shp")]
    folder.mkdir(parents=True, exist_ok=True)
    if not all((folder / n).exists() for n in names):
        with zipfile.ZipFile(Remote(f"{SITE}/downloads/baskarta/baskarta_shp_v2.zip")) as z:
            for n in names:
                (folder / n).write_bytes(z.read(n))
    r = shapefile.Reader(str(folder / "anlaggningar_l.shp"), encoding="utf-8", encodingErrors="replace")
    for i, rec in enumerate(r.iterRecords(fields=["typ"])):
        if not rec["typ"].startswith("Specialomr"):
            continue
        s = r.shape(i)
        lon, lat = TO_MAP.transform(*np.array(s.points)[:, :2].T)
        x, z = (lon - ORIGIN[0]) * M_LON, (ORIGIN[1] - lat) * M_LAT
        if 1300 < x[0] < 1850 and 1150 < z[0] < 1720:
            yield np.c_[x, z, s.z]


def piece(lines, a, b):
    """The line from a to b."""
    off = lambda p, q: np.abs(p[:len(q)] - q).max()
    best, line = min(((max(off(l[0], a), off(l[-1], b)), k, l) for k, l in enumerate(l for m in lines for l in (m, m[::-1]))), key=lambda v: v[:2])[::2]
    if best > 0.2:
        raise SystemExit(f"no line from {a} to {b} in the survey any more")
    if (a, b) in MEND:
        i, j, new = MEND[a, b]
        line = np.r_[line[:i], new, line[j:]]
    return line


def along(p, step):
    """The points of a line, evenly spaced."""
    p = p[np.r_[True, np.linalg.norm(np.diff(p, axis=0), axis=1) > 0.05]]
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    at = np.linspace(0, d[-1], round(d[-1] / step) + 1)
    return np.c_[tuple(np.interp(at, d, p[:, k]) for k in range(3))]


def middle(left, right):
    """Halfway between two edges, as far as there are two; where the second one starts later, as far from the first as further on."""
    a, b = along(left, FINE), along(right, FINE)
    near = np.array([np.linalg.norm((b - p)[:, :2], axis=1) + np.abs(b[:, 2] - p[2]) * 0.5 for p in a])
    j, out = near.argmin(1), []
    offset = b[j] - a
    ends = (j == 0) | (j == len(b) - 1)
    good = ~ends & (near.min(1) < 5)
    side = np.r_[np.diff(a, axis=0), [a[-1] - a[-2]]] @ np.array([[0, 1, 0], [-1, 0, 0], [0, 0, 0]])
    side /= np.linalg.norm(side, axis=1)[:, None]
    wide = np.median((offset * side).sum(1)[good])
    return along(np.where(good[:, None], a + offset / 2, a + side * wide / 2), 3)


def smooth(p, metres):
    """A ring of points, smoothed over so many metres."""
    n = int(4 * metres / FINE)
    w = np.exp(-0.5 * (np.arange(-n, n + 1) * FINE / metres) ** 2)
    ring = np.r_[p[-n:], p, p[:n]]
    return np.c_[tuple(np.convolve(ring[:, k], w / w.sum(), "valid") for k in range(p.shape[1]))]


def ring(p):
    return along(np.r_[p, p[:1]], FINE)[:-1]


def rounded(p, bend=6):
    """A ring through these points without corners: Catmull and Rom's curve."""
    p = p[np.linalg.norm(p - np.roll(p, 1, 0), axis=1) > 0.3]
    a, b, c, d = np.roll(p, 1, 0), p, np.roll(p, -1, 0), np.roll(p, -2, 0)
    ab, bc, cd = (np.sqrt(np.linalg.norm(v - u, axis=1))[:, None] for u, v in ((a, b), (b, c), (c, d)))
    m1 = bc * ((b - a) / ab - (c - a) / (ab + bc) + (c - b) / bc)
    m2 = bc * ((c - b) / bc - (d - b) / (bc + cd) + (d - c) / cd)
    t = (np.arange(24) / 24)[None, :, None]
    h = lambda v: v[:, None, :]
    return ((2 * t**3 - 3 * t**2 + 1) * h(b) + (t**3 - 2 * t**2 + t) * h(m1) + (3 * t**2 - 2 * t**3) * h(c) + (t**3 - t**2) * h(m2)).reshape(-1, 3)


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None]


def pace(p, ride):
    """How fast a train is at every point, m/s: it falls and climbs without a motor, but for the chains and magnets in `pull` and the brakes before the station."""
    near = lambda at: int(np.linalg.norm(p - at, axis=1).argmin())
    n, v = len(p), np.zeros(len(p))
    pulls = [(near(a), near(b), speed) for a, b, speed in ride["pull"]]
    brake, splash = near(ride["brake"]), near(ride["splash"]) if "splash" in ride else n
    now = SLOW
    for i in range(n):
        square = now**2 - 2 * G * (p[i, 2] - p[i - 1, 2] + ride["still" if i > splash else "drag"] * FINE) if i else now**2
        now = math.sqrt(max(square, SLOW**2))
        for a, b, speed in pulls:
            if a <= i <= b:
                now = speed if speed < 6 else max(now, 3) + (speed - max(now, 3)) / max(b - i, 1)
        if i > brake:
            now = min(now, SLOW + (v[brake] - SLOW) * (1 - (i - brake) / (n - brake)) ** 0.5)
        v[i] = now
    return v


def banked(p, v, ride):
    """Which way the heads of the riders point: as upright as the bend allows, and where a train turns over (`over`), away from what presses
    them into the seats."""
    way = unit(np.roll(p, -1, 0) - np.roll(p, 1, 0))
    curve = smooth((np.roll(way, -1, 0) - np.roll(way, 1, 0)) / (2 * FINE), 2.5)
    push = curve * v[:, None] ** 2 / G
    level = unit(np.cross(way, [0, 0, 1.0]))
    most = math.tan(math.radians(ride["most"]))
    upright = np.cross(level, way)
    upright *= np.sign(upright[:, 2])[:, None]
    up = aim = smooth(unit(upright + level * np.clip((push * level).sum(1), -most, most)[:, None]), 3)
    across = lambda u: unit(u - (u * way).sum(1)[:, None] * way)
    if "over" in ride:
        force = push + [0, 0, 1]
        force -= (force * way).sum(1)[:, None] * way
        over = [int(np.linalg.norm(p - at, axis=1).argmin()) for at in ride["over"]]
        free = np.abs(way[:, 2]) > 0.8
        for i in over:
            free |= np.abs(np.arange(len(p)) - i) * FINE < TURN
        aim = np.where(free[:, None], unit(force), aim)
        weigh = np.where(free, np.clip(np.linalg.norm(force, axis=1) - 0.8, 0, 3) * 0.05, 1.0)
        for i in over:
            aim[i - 8:i + 9], weigh[i - 8:i + 9] = -unit(upright[i - 8:i + 9]), 1.0
        up = unit(aim)
        for _ in range(4000):  # a train turns over as evenly as that lets it
            up = across(unit(aim * weigh[:, None] * 0.05 + np.roll(up, 1, 0) + np.roll(up, -1, 0)))
    return across(unit(up))


def stretch(lines, t):
    if isinstance(t, tuple):
        return piece(lines, *t)
    return np.array(t, float) if np.isscalar(t[0][0]) else middle(*(piece(lines, *edge) for edge in t))


def work_out(raw):
    """{name: points, up, speed} of every ride, every FINE metres."""
    lines, rides = list(survey(pathlib.Path(raw))), {}
    for name, ride in RIDES.items():
        p = ring(rounded(np.concatenate([stretch(lines, t) for t in ride["track"]])[::-1 if ride.get("back") else 1]))
        p = ring(smooth(p, ride["soft"]))
        v = pace(p, ride)
        rides[name] = p, banked(p, v, ride), v
    return rides


def main(raw="data-raw", out="public/data"):
    lines = []
    for name, (p, up, v) in work_out(raw).items():
        at = np.round(np.linspace(0, len(p), round(len(p) * FINE / STEP), endpoint=False)).astype(int)
        rows = np.c_[p[at, 0], -p[at, 1], p[at, 2] - QUAY, up[at, 0], -up[at, 1], up[at, 2], v[at] / 10] * 100
        lines.append(f"{json.dumps(name)}:{json.dumps(np.round(rows).astype(int).ravel().tolist(), separators=(',', ':'))}")
    (pathlib.Path(out) / "coasters.json").write_text("{\n" + ",\n".join(lines) + "\n}\n", encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:])
