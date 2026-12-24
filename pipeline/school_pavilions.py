"""Adds the three light pavilions south of Lunden's sports hall. Neither the map nor the city's base map has them; the aerial photo of 2025
(Göteborgs Stad, CC0) does. Corners read off it where the walls meet the ground.

Usage: python3 -I pipeline/school_pavilions.py [DATA_DIR]   (default: public/data)
Run after split_blocks.py. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

HALL = [26333, -318]  # first corner of the sports hall, see blocks/lundenhallen.py
# Heights in dm from how far the walls lean in the photo and how long their shadows are, next to the hall's: to about a metre.
PAVILIONS = [
    {"r": [[25866, -858, 26224, -848, 26224, -751, 25866, -762]], "h": 68},
    {"r": [[25991, -1132, 26088, -1129, 26087, -852, 25989, -855]], "h": 40},  # the link between the two
    {"r": [[25958, -1229, 26378, -1217, 26378, -1121, 25958, -1134]], "h": 68},
]


def main(data):
    path = data / "buildings.json"
    layer = json.loads(path.read_text())
    houses = [b for b in layer["buildings"] if not any(b["r"] == p["r"] for p in PAVILIONS)]
    at = next(i for i, b in enumerate(houses) if b["r"][0][:2] == HALL) + 1
    houses[at:at] = [{**p, "c": None, "new": 1, "ro": "flat"} for p in PAVILIONS]  # "new": see pack.py
    layer["buildings"] = houses
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
