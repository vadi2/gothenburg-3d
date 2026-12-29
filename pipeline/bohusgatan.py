"""The ground round the new block on Bohusgatan (T40): the map has the building site of some years ago, with the lanes across it.

Usage: python3 -I pipeline/bohusgatan.py [DATA_DIR]   (default: public/data)
Run it after build_city.py, inner_yards.py and missing_houses.py; running it again changes nothing. The four lanes across the plot go, the street west of it moves into the middle between the two
walls, and the site becomes a paved yard. Its lawns are a guess: docs/reference/bohusgatan-block.md.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack

GONE = [[8880, -4218, 8977, -4244], [9187, -3808, 9376, -4049], [9376, -4049, 9494, -3953], [9044, -3921, 9146, -4059]]  # dm east and north: how each lane starts
WEST = [8870, -4320, 8880, -4218], [(-92, 54.4), (-92, -6.2)]  # two points of the street, and where they lie now, in metres in the frame of src/features/landmarks/bohusgatan-block.js
MOUTH = [8505, -4342, 8780, -4122]  # the length of Bohusgatan that the street now meets
GROUND = {  # an area by its first corner: its new class and ring
    (9445, -3776): ("pedestrian", (-88.6, 1.6, -2.4, 49.8)),
    (9359, -3817): ("grass", (-38.8, -19.6, 15.2, 20.4)),
    (9207, -3932): ("grass", (-58.4, -40.2, 15.2, 20.4)),
    (9168, -4396): ("grass", (-50.5, -24, 24, 30.6)),
}


def dm(x, z):
    a = math.radians(36.3)
    return [round((948 + x * math.cos(a) + z * math.sin(a)) * 10), -round((369 - x * math.sin(a) + z * math.cos(a)) * 10)]


def main(data):
    land, laid = json.loads((data / "landuse.json").read_text(encoding="utf-8")), 0
    for o in land["landuse"]:
        new = GROUND.get(tuple(o["r"][0][:2]))
        if new and o["c"] in ("construction", "bare"):
            o["c"], (x0, x1, z0, z1) = new
            o["r"] = [[v for q in ((x0, z0), (x0, z1), (x1, z1), (x1, z0)) for v in dm(*q)]]
            o.pop("yard", None)
            laid += 1
    if laid:
        pack.write_layer(data / "landuse.json", land)
    roads = json.loads((data / "roads.json").read_text(encoding="utf-8"))
    kept, moved = [s for s in roads["segments"] if s["p"][:4] not in GONE], 0
    gone, (old, new) = len(roads["segments"]) - len(kept), WEST
    for s in list(kept):
        for i in range(0, len(s["p"]) - 3, 2):
            if s["p"][i:i + 4] == old:  # it ends in the new mouth; what crosses Bohusgatan further on becomes a street of its own
                rest = s["p"][i + 4:]
                s["p"][i:] = [v for q in new for v in dm(*q)]
                kept.insert(next(k for k, o in enumerate(kept) if o is s) + 1, {**s, "p": rest})
                moved += 1
                break
    if moved:
        for s in kept:
            for i in range(0, len(s["p"]) - 3, 2):
                if s["p"][i:i + 4] == MOUTH:
                    s["p"][i + 2:i + 2] = dm(*new[1])
                    break
    if gone or moved:
        roads["segments"] = kept
        pack.write_layer(data / "roads.json", roads)
    print(f"{laid} areas, {gone} lanes gone, {moved} moved")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
