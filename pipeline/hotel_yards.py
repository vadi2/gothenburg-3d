"""The lawns in and beside Hotel Heden, which the map leaves blank and the game therefore paves (T40).

Usage: python3 -I pipeline/hotel_yards.py [DATA_DIR]   (default: public/data)
Run it after build_city.py; running it again changes nothing. Outlines from the city's aerial photo of 2025, docs/reference/heden.md; the third yard is a terrace and stays paved.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack

LAWNS = [  # decimetres east and north
    [8385, -5895, 8385, -6012, 8735, -6012, 8735, -5895],  # the northern yard
    [8378, -6158, 8378, -6282, 8638, -6282, 8638, -6158],  # the second yard
    [8895, -5740, 8895, -6060, 9025, -6060, 9025, -5905, 8915, -5740],  # towards Sten Sturegatan
]


def main(data):
    path = data / "landuse.json"
    land, ours = json.loads(path.read_text(encoding="utf-8")), [{"r": [r], "c": "grass", "new": 1} for r in LAWNS]
    land["landuse"] = [o for o in land["landuse"] if o["r"][0] not in LAWNS] + ours
    pack.write_layer(path, land)
    print(f"{len(ours)} lawns")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
