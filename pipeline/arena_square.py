"""The open floor in front of Scandinavium, after photos of its entrance: paving, a row of posts at the doors, pines at the east end.

Usage: python3 -I pipeline/arena_square.py [DATA_DIR]   (default: public/data)
Run after build_city.py and build_trees.py. The outline runs from under the walls of the arena to under the pavements of Valhallagatan
and Skånegatan, in the metres of build_city.py. The map has a row of eight conifers there; photos show none before the doors and pines
further east. Where exactly the posts stand is an estimate. Running it twice changes nothing.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

OUTLINE = [(1282.8, -829.3), (1282.6, -825.4), (1277.5, -794.9), (1201.9, -805.4), (1189.1, -811), (1173.7, -815.1), (1171.6, -816.6), (1166.7, -821.7), (1165.4, -824.7), (1163.6, -831.7),
           (1167.6, -857.5), (1192, -854), (1202.4, -850.5), (1200.7, -847), (1194.7, -838.1), (1192.6, -837.3), (1200.1, -831.3), (1199.5, -830.1), (1208.2, -825), (1217.6, -821.4),
           (1226, -819.4), (1234.2, -818.3), (1247.2, -818.4), (1255.6, -819.7), (1257.1, -816.8), (1258.9, -816.2), (1260.5, -816.7), (1261.7, -818), (1261.6, -821), (1263.7, -821.6),
           (1263.2, -823.7), (1272.9, -827.7), (1270.5, -831.5)]
HALL, REACH, POSTS = (1240.8, -892.9), 82.5, range(-20, 5, 3)  # the middle of the round hall, m from there to the posts, degrees east of north
BARE, GROVE = ((1190, -815), (1222, -805)), ((1222, -812), (1272, -798))  # no trees; pines


def pairs(flat):
    return list(zip(flat[::2], flat[1::2]))


def main(data):
    def load(name):
        return json.loads((data / f"{name}.json").read_text())

    def save(name, layer):
        path = data / f"{name}.json"
        path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
        pack.write_bin(path, layer)

    land = load("landuse")
    square = {"r": [dm(OUTLINE)], "c": "plaza"}
    if square not in land["landuse"]:
        land["landuse"].append(square)
    save("landuse", land)

    layer = load("trees")
    trees = layer["trees"]
    within = lambda p, box: all(a * 10 <= v <= b * 10 for v, a, b in zip(p, *box))
    grove = [p for p in pairs(trees["needle"]) if within(p, GROVE)]
    trees["needle"] = [v for p in pairs(trees["needle"]) if not within(p, GROVE) and not within(p, BARE) for v in p]
    trees["pine"] += [v for p in grove for v in p]
    save("trees", layer)

    layer = load("furniture")
    posts = layer["points"]["bollard"]
    row = dm([(HALL[0] + REACH * math.sin(math.radians(a)), HALL[1] + REACH * math.cos(math.radians(a))) for a in POSTS])
    posts += [v for p in pairs(row) if p not in pairs(posts) for v in p]
    save("furniture", layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
