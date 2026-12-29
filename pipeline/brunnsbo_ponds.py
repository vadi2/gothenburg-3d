"""The two small ponds by the container yard below Brunnsbo that no map has: into water.json (T72).

Usage: python3 -I pipeline/brunnsbo_ponds.py [DATA_DIR]    (default: public/data; after pond_verges.py; it only adds what is missing)
Source: the city's aerial photo of 2025 (Ortofoto, CC0), read by eye to about half a metre.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack

# Where the middle line begins and ends (m, x east and z south), and how wide the pond is
PONDS = [(1077.2, -1865.4, 1083.4, -1871.2, 4.6), (1066.4, -1858.4, 1072.4, -1862.9, 3.6)]
STEPS = 6  # corners round each end


def outline(ax, az, bx, bz, wide):
    turn, ring = math.atan2(bz - az, bx - ax), []
    for x, z, start in ((bx, bz, turn - math.pi / 2), (ax, az, turn + math.pi / 2)):
        for i in range(STEPS + 1):
            a = start + math.pi * i / STEPS
            ring += [round((x + math.cos(a) * wide / 2) * 10), round(-(z + math.sin(a) * wide / 2) * 10)]
    return ring


def main(data):
    path = pathlib.Path(data) / "water.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    new = [w for w in ({"r": [outline(*p)], "c": "pond", "n": None} for p in PONDS) if w not in layer["water"]]
    if new:
        layer["water"] += new
        pack.write_layer(path, layer)
    print(f"{len(new)} ponds added")


if __name__ == "__main__":
    main(*(sys.argv[1:2] or ["public/data"]))
