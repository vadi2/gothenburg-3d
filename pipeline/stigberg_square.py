"""Stigbergstorget: paves the ground round its two kiosks, where the map has nothing and the game grew grass, opens the bed of trees in the square,
and sets the low granite walls of 2010 beside the two rows of limes. The ground is read off the city's aerial photo of 2025 (Göteborgs Stad, CC0), good to about a metre;
src/core/street-stone.js picks the stone. The eastern wall is a line "Mur" in the city's Baskarta (CC0); the western one is not in it: aerial photo, and an assumed height of 0.5 m.

Usage: python3 -I pipeline/stigberg_square.py [DATA_DIR]   (default: public/data)
Run after build_city.py and cemetery_walls.py. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# x east and z south of Gustaf Adolfs torg, m.
KIOSKS = [(-1996, 938.8), (-1971.5, 928.6), (-1967.5, 938.5), (-1970.4, 941.1), (-1988.6, 950.2), (-1991, 950.2)]  # along the footway, the trees, the edge of the car park, the corner of Allmänna vägen
BED = [(-1944.5, 921.5), (-1936.5, 919), (-1934, 931), (-1935.5, 941.5), (-1939.5, 942)]
# (x, z, height of the top above the quays, above the higher side, above the lower side), m; src/features/cemetery-walls.js draws them.
WALLS = [
    [(-1935.3, 943, 17.35, 0.3, 0.4), (-1938.8, 944.8, 17.3, 0.4, 0.6), (-1941.7, 933.6, 17.3, 0.4, 0.5), (-1945.2, 920.3, 17.3, 0.3, 0.4), (-1941.7, 919, 17.3, 0.2, 0.3)],
    [(-1967.9, 927, 16.3, 0.5, 0.5), (-1964, 936.2, 16, 0.5, 0.6), (-1960, 945.7, 15.8, 0.5, 0.6), (-1956.7, 953.4, 16.1, 0.5, 0.6)],
]
LAMP, LAMP_IS = (-19390, -9406), (-19386, -9403)  # dm: the lamp beside the eastern wall in the map, and in the Baskarta. The map's place lies where the wall bends round a tree
SQUARE = [-19338, -9146]  # its first corner in the map, dm


def flat(points):
    return dm([(x, -z) for x, z in points])


def here(p):
    return abs(p[0] + 19500) < 300 and abs(p[1] + 9350) < 300  # dm: does this wall begin at the square?


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    items = layer["landuse"]
    (square,) = [item for item in items if item["c"] == "plaza" and item["r"][0][:2] == SQUARE]
    square["r"] = [square["r"][0], flat(BED)]
    area = {"r": [flat(KIOSKS)], "c": "plaza", "new": 1}  # see pack.py
    if area not in items:
        items.insert(items.index(square) + 1, area)
    pack.write_layer(path, layer)

    path = data / "cemetery-walls.json"
    layer = json.loads(path.read_text())
    ours = [{"s": "ashlar", "t": 4, "p": [round(v * 10) for x, z, *high in wall for v in (x, -z, *high)]} for wall in WALLS]
    layer["walls"] = sorted([w for w in layer["walls"] if not here(w["p"])] + ours, key=lambda w: w["p"])
    path.write_text(json.dumps(layer, separators=(",", ":")))

    path = data / "furniture.json"
    layer = json.loads(path.read_text())
    lamps = layer["points"]["street_lamp"]
    at = next((i for i in range(0, len(lamps), 2) if tuple(lamps[i:i + 2]) == LAMP), None)
    if at is not None:
        lamps[at:at + 2] = LAMP_IS
        pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
