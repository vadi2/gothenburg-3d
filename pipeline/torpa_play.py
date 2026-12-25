"""The ball court and the playgrounds between the long houses of Östra Torpa and in Rosendal, and the allotments east of Torpa, which the map of the game does not have: into landuse.json (T56).

Usage: python3 -I pipeline/torpa_play.py [DATA_DIR]    (default: public/data; after build_city.py; it only adds what is missing: after a change in PLACES take the old ones out first)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre. The colour of the court is in src/features/pitches.js, BESIDE.
What stands on a playground is invented by src/yards/play.js, as everywhere.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

# m, x east and z south, as in the game
PLACES = [
    ("pitch", [(4435.3, -1750.6), (4442.8, -1746.9), (4433.4, -1732.8), (4427.4, -1736.9)]),
    ("playground", [(4442.5, -1758), (4447.6, -1755.1), (4443.8, -1748.8), (4438.8, -1751.9)]),
    ("playground", [(4443.8, -1771.6), (4449.1, -1773.1), (4453.6, -1770.5), (4452.2, -1766.9), (4449.4, -1762.8), (4443.8, -1765.9)]),
    ("playground", [(4412.5, -1583.8), (4416.3, -1583.8), (4419.7, -1582.2), (4422.5, -1578.8), (4422.5, -1575), (4419.1, -1572.2), (4410.6, -1573.1), (4409.7, -1577.5)]),
    ("playground", [(4377.1, -1667.6), (4383.6, -1663.6), (4378.6, -1655.7), (4371.4, -1660.7)]),
    # The allotments beside Östra sjukhuset as far as the map has streets, x 4640: with cottages north and south of the green, and the field of vegetable plots in the wood, round the lawn of its hut
    ("allotments", [(4596, -1757), (4606, -1770), (4621, -1778), (4640, -1763), (4640, -1632), (4624, -1628), (4590, -1609), (4566, -1598), (4552, -1606), (4549, -1636), (4560, -1657), (4556, -1690), (4566, -1704), (4580, -1704), (4588, -1722), (4594, -1738)]),
    ("allotments", [(4592, -1576), (4606, -1583), (4622, -1594), (4640, -1602), (4640, -1537), (4627, -1540), (4611, -1548), (4596, -1558)]),
    ("allotments", [(4491, -1534), (4500, -1541), (4517, -1546), (4537, -1570), (4551, -1574), (4575, -1561), (4600, -1547), (4599, -1535), (4580, -1521), (4564, -1510), (4555, -1510.5), (4546, -1521.5), (4541, -1520), (4535, -1512), (4529, -1511), (4512, -1494), (4503, -1506), (4492, -1518), (4490, -1525)]),
    # Rosendal: the students' playground, and the nursery's yard
    ("playground", [(4305.5, -507), (4313, -507.5), (4317.5, -505), (4325.5, -500), (4325, -490), (4321.5, -481.5), (4310, -481), (4307, -494)]),
    ("playground", [(4279.5, -803), (4286.5, -804.5), (4289, -795), (4294, -775), (4296.5, -758), (4288.5, -752.5), (4283.5, -762), (4281, -780)]),
]


def main(out="public/data"):
    path = pathlib.Path(out) / "landuse.json"
    data = json.loads(path.read_text())
    there = {tuple(a["r"][0]) for a in data["landuse"]}
    rings = [(kind, [round(v) for x, z in place for v in (x * 10, -z * 10)]) for kind, place in PLACES]
    new = [{"r": [ring], "c": kind} for kind, ring in rings if tuple(ring) not in there]
    if new:
        data["landuse"] += new
        pack.write_layer(path, data)


if __name__ == "__main__":
    main(*sys.argv[1:])
