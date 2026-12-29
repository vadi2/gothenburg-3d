"""Garden pools that the map lacks: three in Skår north of z 1700, traced in the city's aerial photo of 2025 (docs/reference/skar-north.md), one by Delsjön, and those of Sävedalen (docs/reference/savedalen.md).

Usage: python3 -I pipeline/skar_pools.py [DATA_DIR]   (default: public/data)
Run after build_city.py. Running it twice changes nothing. build_terrain.py, if it follows, levels the ground round them; until then two stand on a slope, which src/features/garden-pools.js evens out. What they look like: src/yards/pools.js.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm


def round_pool(x, y, r):
    return [(x + r * math.cos(i * math.pi / 6), y + r * math.sin(i * math.pi / 6)) for i in range(12)]


POOLS = [  # x east, y north, metres
    [(2560.7, -1495.0), (2561.3, -1499.7), (2569.6, -1498.0), (2569.0, -1493.4)],
    [(2640.9, -1570.7), (2642.1, -1574.7), (2650.0, -1571.3), (2649.0, -1567.8)],
    round_pool(2061.3, -1250.7, 1.8),
    [(3437.2, -2404.8), (3443.8, -2400.0), (3446.0, -2402.8), (3440.2, -2408.0)],  # by Delsjön (T55), under its cover in the photo
    # Sävedalen in Partille (T67), traced in the photo of 2021: to about half a metre; five of them, from 5465, 2349 on, lay under their winter covers
    round_pool(5584.3, 2157.6, 1.9),
    round_pool(5972.2, 958.2, 2.0),
    round_pool(6016.4, 1867.6, 2.4),
    [(5465.3, 2434.6), (5473.3, 2435.0), (5473.1, 2439.5), (5465.1, 2439.2)],
    [(5498.0, 2143.8), (5503.3, 2141.4), (5504.4, 2143.7), (5499.0, 2146.1)],
    [(5506.9, 2132.2), (5505.2, 2128.4), (5512.3, 2125.3), (5514.0, 2129.0)],
    [(5683.2, 1863.5), (5676.3, 1862.2), (5677.1, 1858.1), (5684.0, 1859.5)],
    [(5948.8, 1219.2), (5942.4, 1222.3), (5940.9, 1219.1), (5947.3, 1216.0)],
    [(6142.4, 2306.0), (6139.0, 2310.4), (6137.0, 2308.9), (6140.4, 2304.4)],
    [(6199.4, 2157.1), (6196.3, 2156.8), (6196.6, 2151.8), (6199.8, 2152.0)],
    [(6332.1, 2460.0), (6327.4, 2458.6), (6328.3, 2455.7), (6333.0, 2457.1)],
    [(6347.3, 1875.3), (6351.5, 1870.2), (6354.2, 1872.5), (6350.0, 1877.5)],
    [(5951.8, 1255.1), (5959.9, 1252.1), (5958.6, 1248.3), (5950.5, 1251.3)],
    [(5465.6, 2349.2), (5470.4, 2349.4), (5471.0, 2339.0), (5466.2, 2339.0)],
    [(5528.1, 2436.7), (5532.2, 2436.7), (5532.2, 2429.5), (5528.1, 2429.5)],
    [(5292.8, 2531.6), (5301.0, 2534.4), (5301.7, 2529.8), (5293.4, 2528.4)],
    [(5549.1, 2311.6), (5553.8, 2311.6), (5554.0, 2302.2), (5549.6, 2302.2)],
    [(5375.3, 2361.3), (5383.9, 2361.5), (5383.8, 2356.9), (5375.7, 2356.7)],
    # beside a wall in the map: 0.8 m further north than the photo has them, for one to walk between
    [(6064.3, 1956.7), (6072.8, 1956.8), (6073.0, 1952.2), (6064.3, 1952.1)],
    [(5800.9, 2288.4), (5806.4, 2288.8), (5806.6, 2284.8), (5801.1, 2284.6)],
]

path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data") / "water.json"
layer = json.loads(path.read_text())
new = [w for w in ({"r": [dm(p)], "c": "swimming_pool", "n": None} for p in POOLS) if w not in layer["water"]]
if new:
    layer["water"] += new
    pack.write_layer(path, layer)
print(f"{len(new)} pools added")
