"""Three garden pools in Skår north of z 1700 that the map lacks, traced in the city's aerial photo of 2025 (docs/reference/skar-north.md).

Usage: python3 -I pipeline/skar_pools.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Running it twice changes nothing. build_terrain.py, if it follows, levels the ground round them; until then two stand on a slope, which src/features/garden-pools.js evens out. What they look like: src/yards/pools.js.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

ROUND = [(2061.3 + 1.8 * math.cos(i * math.pi / 6), -1250.7 + 1.8 * math.sin(i * math.pi / 6)) for i in range(12)]
POOLS = [  # x east, y north, metres
    [(2560.7, -1495.0), (2561.3, -1499.7), (2569.6, -1498.0), (2569.0, -1493.4)],
    [(2640.9, -1570.7), (2642.1, -1574.7), (2650.0, -1571.3), (2649.0, -1567.8)],
    ROUND,
]

path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data") / "water.json"
layer = json.loads(path.read_text())
new = [w for w in ({"r": [dm(p)], "c": "swimming_pool", "n": None} for p in POOLS) if w not in layer["water"]]
if new:
    layer["water"] += new
    pack.write_layer(path, layer)
print(f"{len(new)} pools added")
