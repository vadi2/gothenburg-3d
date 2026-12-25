"""The parking bays of the car parks east of Kålltorp and Torpa, which no map has, and how full they are: into bays.json and car-park-fill.json (T56).

Usage: python3 -I pipeline/torpa_bays.py [DATA_DIR]    (default: public/data; after bays.py and car_park_fill.py; it only adds what is missing: after a change in ROWS take the old lines out first)
The map has lanes in some of them (parking_aisle in roads.json), and there the game lays bays of its own along both sides (src/traffic/parked.js) in place of these. Such a lane gets the share of cars
counted in the rows beside it.
Source: the city's aerial photo of 2025 (Ortofoto, CC0): the rows read by eye to about half a metre, the cars in them counted. The asphalt is in asphalt_yards.py.
"""
import json, math, pathlib, sys

from shapely.geometry import LineString, Point

LONG, WIDE = 48, 25  # dm: a bay
LEAST = 3  # bays beside a lane, to go by
BESIDE = 8.5  # m from the middle of a lane to the middle of the bays that are driven into from it, at most
# Middle of the first and of the last bay (m, x east and z south), number of bays, how many have a car; then which way the bays point, in degrees from east to north, if they are not square to the row
ROWS = [
    # the large car park in Torpa
    (4499.5, -1762.5, 4526, -1745, 13, 4), (4495.5, -1750.2, 4521, -1734, 12, 6), (4493.5, -1745.5, 4518, -1729, 12, 7), (4484, -1737.6, 4511, -1719.6, 13, 6), (4483.5, -1732.2, 4546, -1690, 30, 8),
    (4477, -1721.5, 4540.3, -1679.5, 30, 10), (4475.5, -1716.8, 4536, -1676.7, 29, 10), (4473.5, -1703.4, 4524, -1670, 24, 10), (4472.9, -1697.7, 4493, -1684.6, 10, 5), (4512.9, -1671.4, 4519, -1667.3, 3, 2),
    (4459, -1692.6, 4486, -1675, 13, 6), (4455.8, -1688.5, 4479, -1673.3, 11, 7), (4449.5, -1678.8, 4472.3, -1663.6, 11, 7), (4446.5, -1674, 4464, -1662.5, 9, 5), (4442, -1662.2, 4458, -1652, 8, 4),
    (4439, -1657.9, 4449, -1651.7, 5, 5), (4430, -1649.7, 4434, -1647.5, 2, 2), (4555.5, -1679.5, 4562.5, -1686, 4, 3), (4561, -1676, 4564, -1679.4, 2, 2),
    # round the shopping hall by the motorway
    (3836, -1957, 3849, -1927, 13, 2), (3846.5, -1960, 3855.4, -1940, 9, 2), (3851.5, -1962, 3861, -1943, 9, 2), (3863.5, -1965, 3871, -1947, 8, 2), (3877, -1934, 3880.5, -1924, 5, 3), (3866.5, -1926, 3869, -1919, 3, 1),
    (3757.5, -1878.6, 3759.5, -1873.8, 2, 2), (3768.7, -1880.3, 3770.8, -1875.8, 2, 1), (3779.4, -1891.2, 3780.4, -1888.4, 2, 2), (3801, -1891.2, 3802, -1888.4, 2, 2), (3815, -1899, 3816, -1896.2, 2, 1),
    (3730, -1924.5, 3785, -1947, 23, 7),
    # at the home for the old, and at the houses east of it
    (4655.3, -782.8, 4669.7, -791.3, 7, 7), (4658.5, -768, 4666.3, -772.6, 4, 3), (4683.8, -777.2, 4704, -788.4, 9, 7), (4678.5, -787.8, 4690, -794, 5, 3), (4684.5, -808.5, 4689.5, -800, 4, 1), (4694.5, -813, 4700, -803.5, 4, 1),
    # along the tram
    (4034, -1850, 4056, -1881, 15, 11), (4058, -1884, 4085, -1916, 16, 2), (4050, -1853.5, 4095, -1907, 27, 5), (4080.5, -1861.3, 4084.7, -1863, 2, 1),
    # by the main street and round the shop there
    (3884.8, -1890, 3903.5, -1842, 20, 10), (3895.7, -1893.5, 3914.8, -1844, 21, 10), (3916.6, -1907, 3915.5, -1898, 4, 4), (3917.4, -1893.5, 3929.3, -1862.3, 13, 12), (3929.3, -1906.3, 3930.4, -1903.6, 2, 2), (3928, -1900, 3929, -1897.4, 2, 2),
    (3936.8, -1887, 3939.3, -1879.8, 4, 4), (3938, -1870.9, 3938.9, -1868.4, 2, 2), (3946.2, -1866.7, 3947.2, -1863.7, 2, 2), (3952, -1913.6, 3956.2, -1903.5, 5, 4, 45),
    # inside the bend of the tram: nearly empty
    (3938.5, -1838, 3962, -1804, 17, 1), (3948.8, -1845.3, 3956.8, -1833.7, 6, 0), (3952.8, -1848.6, 3960.8, -1836.7, 6, 0), (3960, -1828.5, 3973.5, -1808.5, 10, 0), (3964, -1831.5, 3978, -1812, 10, 0), (3973, -1838, 3984, -1822, 8, 0),
    (3977, -1840.5, 3988, -1824.5, 8, 1), (3962.3, -1858.4, 3964.2, -1860.5, 2, 2), (3965, -1850, 3969, -1846.5, 3, 1), (3975.5, -1858, 3980.7, -1850.8, 4, 3), (3980, -1869, 3998, -1856.5, 9, 0),
]


def lanes(out):
    """The lanes between these rows, with the share of cars in the bays beside each."""
    middles = [(Point(x0 + (x1 - x0) * k / (n - 1), -z0 - (z1 - z0) * k / (n - 1)), cars / n) for x0, z0, x1, z1, n, cars, *_ in ROWS for k in range(n)]
    for s in json.loads((pathlib.Path(out) / "roads.json").read_text())["segments"]:
        p = s["p"]
        if s.get("sc") == "parking_aisle" and p[0] > 36000:
            lane = LineString([(x / 10, y / 10) for x, y in zip(p[::2], p[1::2])])
            beside = [share for middle, share in middles if lane.distance(middle) < BESIDE]
            if len(beside) >= LEAST:
                yield [*p[:2], *p[-2:], round(100 * sum(beside) / len(beside))]


def main(out="public/data", rows=ROWS):
    """rows: those of another district, see toltorp_bays.py; the lanes of a car park are only looked for here."""
    bays, fill = [], []
    for x0, z0, x1, z1, n, cars, *turn in rows:
        ends = [round(v * 10) for v in (x0, -z0, x1, -z1)]
        square = (math.degrees(math.atan2(z0 - z1, x1 - x0)) + 90) % 180
        bays.append([*ends, n, LONG, WIDE, round(turn[0] if turn else square, 1)])
        fill.append([*ends, round(100 * cars / n)])
    if rows is ROWS:
        fill += lanes(out)
    for name, new in (("bays", bays), ("car-park-fill", fill)):
        path = pathlib.Path(out) / f"{name}.json"
        text = path.read_text()
        there = {tuple(r[:4]) for r in json.loads(text)["rows"]}
        lines = [json.dumps(r, separators=(",", ":")) for r in new if tuple(r[:4]) not in there]
        if lines:
            head, tail = text.rsplit("\n]}", 1)
            path.write_text(",\n".join([head, *lines]) + "\n]}" + tail)


if __name__ == "__main__":
    main(*sys.argv[1:])
