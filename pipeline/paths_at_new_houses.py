"""Footpaths of the map that run into two houses built by hand (T52) -> public/data/roads.json.

Usage: python3 -I pipeline/paths_at_new_houses.py [DATA_DIR]   (default: public/data)
The path to the old entrance of Naturhistoriska museet ends at its door, not in the closed court behind it, and the one in the Botanical Garden runs along the north ends of the
new glasshouses, which the map's path is older than. That it runs there is a guess: the ground was a building site in the photo of 2025. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

PATHS = [  # before, after: points in decimetres
    ([(-9981, -18909), (-10029, -18906), (-10135, -18882)], [(-9981, -18909), (-10024, -18906)]),
    ([(-7887, -26766), (-8011, -26737), (-8100, -26716), (-8223, -26712), (-8270, -26711), (-8291, -26726)], [(-7887, -26766), (-8000, -26728), (-8090, -26686), (-8223, -26680), (-8270, -26680)]),
    ([(-8266, -26534), (-8268, -26567), (-8273, -26657), (-8276, -26694), (-8270, -26711)], [(-8266, -26534), (-8268, -26567), (-8273, -26657), (-8270, -26680)]),  # meets it
]


def main(data):
    file = data / "roads.json"
    roads = json.loads(file.read_text(encoding="utf-8"))
    flat = lambda points: [v for q in points for v in q]
    moved = 0
    for s in roads["segments"]:
        for old, new in PATHS:
            if s["p"] == flat(old):
                s["p"] = flat(new)
                moved += 1
    if moved:
        pack.write_layer(file, roads)
    print(f"{moved} paths moved")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
