"""Five basins with stone edges in the wood by Skatås and a pond east of Rosendal, all beyond the map's water: their outlines off the city's aerial photo of 2025 (CC0), to about 0.3 m.

Usage: python3 -I pipeline/basins.py [DATA_DIR]   (default: public/data)
Run after build_city.py, and after build_terrain.py if that runs: it levels the ground under them, by the edges' height in the city's height model (Höjdmodell 2022, CC0):
64.0 m above the sea round the five, which all have the same level, and their water 0.3 m lower in reality (the game draws it at the ground); 68.9 m round the pond. Running it twice changes nothing. The lawns and the drive between them: src/yards/riding-ground.js.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
import paddling_pool
from shapely.geometry import MultiPolygon, Polygon

DARK = "basin"  # not a name anybody uses: src/features/water.js draws their water nearly black, as it is on the photo
QUAY = 2.0  # m above the sea that is y = 0 in the game, as in build_terrain.py
BASINS = [  # x east, z south, in metres
    [(4153.8, 1494.4), (4170.9, 1517.5), (4153.1, 1531.2), (4135.0, 1507.5)],
    [(4176.9, 1525.0), (4194.0, 1548.8), (4176.2, 1561.9), (4158.4, 1538.5)],
    [(4199.8, 1555.6), (4217.9, 1579.0), (4199.8, 1592.5), (4181.9, 1569.0)],
    [(4125.0, 1515.6), (4142.5, 1538.8), (4125.0, 1552.2), (4106.9, 1528.8)],
    [(4148.5, 1546.5), (4165.9, 1569.4), (4148.5, 1581.9), (4130.6, 1558.8)],
    # the round pond between the two long houses east of Rosendal, paved along its west side; the rim elsewhere is a guess
    [(4668.5, -841.8), (4668.0, -838.9), (4666.7, -836.4), (4664.7, -834.7), (4662.3, -834.1), (4659.9, -834.7), (4657.9, -836.4), (4656.6, -838.9), (4656.1, -841.8), (4656.6, -844.7), (4657.9, -847.2), (4659.9, -848.9), (4662.3, -849.5), (4664.7, -848.9), (4666.7, -847.2), (4668.0, -844.7)],
]

if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data") / "water.json"
    layer = json.loads(path.read_text())
    # A reflecting pool is still, dark and has a rim of stone (src/features/pond-shores.js).
    basins = [{"r": [[round(v * 10) * s for x, z in ring for v, s in ((x, 1), (z, -1))]], "c": "reflecting_pool", "n": DARK} for ring in BASINS]
    layer["water"] = [w for w in layer["water"] if w not in basins]
    layer["water"][len(layer["water"]) // 2:len(layer["water"]) // 2] = basins  # not at the end, where other sessions add theirs
    pack.write_layer(path, layer)
    for level, rings in (64.0, BASINS[:5]), (68.9, BASINS[5:]):
        paddling_pool.ground(path.parent, MultiPolygon([Polygon([(x, -z) for x, z in ring]) for ring in rings]), level - QUAY)
    print(len(basins), "basins")
