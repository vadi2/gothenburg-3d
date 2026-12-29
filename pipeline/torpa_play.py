"""The ball court and the playgrounds between the long houses of Östra Torpa and in Rosendal, and the allotments east of Torpa, which the map of the game does not have: into landuse.json (T56).

Usage: python3 -I pipeline/torpa_play.py [DATA_DIR]    (default: public/data; after build_city.py and beyond_edge_green.py; it takes out the map's area CUT and adds what is missing: after a change in PLACES take the old ones out first)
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
    # The allotments beside Östra sjukhuset: with cottages north and south of the common lawn, along the hedges as on the photo; the vegetable plots in the wood west of them are the map's own
    ("allotments", [(4548, -1652), (4558, -1659), (4565, -1663), (4562, -1693), (4572, -1709), (4587, -1735), (4596, -1742), (4587, -1755), (4600, -1778), (4618, -1785), (4640, -1777), (4630, -1790), (4647, -1795), (4660, -1803), (4677, -1810), (4690, -1810), (4705, -1793), (4723, -1770), (4740, -1743), (4757, -1713), (4768, -1683), (4770, -1673), (4753, -1671), (4745, -1673), (4707, -1661), (4667, -1647), (4627, -1630), (4590, -1609), (4557, -1593), (4548, -1610)]),
    ("allotments", [(4578, -1569), (4627, -1597), (4672, -1617), (4673, -1622), (4710, -1627), (4714, -1633), (4752, -1638), (4755, -1656), (4770, -1663), (4780, -1623), (4787, -1580), (4773, -1543), (4763, -1520), (4763, -1497), (4747, -1490), (4732, -1500), (4720, -1508), (4690, -1517), (4668, -1523), (4653, -1533), (4637, -1533), (4615, -1547), (4612, -1552), (4577, -1567)]),
    # Rosendal: the students' playground, and the nursery's yard
    ("playground", [(4305.5, -507), (4313, -507.5), (4317.5, -505), (4325.5, -500), (4325, -490), (4321.5, -481.5), (4310, -481), (4307, -494)]),
    ("playground", [(4279.5, -803), (4286.5, -804.5), (4289, -795), (4294, -775), (4296.5, -758), (4288.5, -752.5), (4283.5, -762), (4281, -780)]),
]
# The map's area for the same allotments: it ends at the old edge of the game, x 4640, and takes in the common lawn. Told by its first corner, dm, y north
CUT = [45854, 15588]


def main(out="public/data"):
    path = pathlib.Path(out) / "landuse.json"
    data = json.loads(path.read_text())
    there = {tuple(a["r"][0]) for a in data["landuse"]}
    rings = [(kind, [round(v) for x, z in place for v in (x * 10, -z * 10)]) for kind, place in PLACES]
    new = [{"r": [ring], "c": kind} for kind, ring in rings if tuple(ring) not in there]
    kept = [a for a in data["landuse"] if a["c"] != "allotments" or a["r"][0][:2] != CUT]
    if new or len(kept) < len(data["landuse"]):
        data["landuse"] = kept + new
        pack.write_layer(path, data)


if __name__ == "__main__":
    main(*sys.argv[1:])
