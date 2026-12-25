"""Ground in the west that the map does not know, or no longer right: the allotments of Hagen, just beyond the old edge of the map, and the building site in Sanna.
Outlines read off the city's aerial photo of 2025 (Göteborgs Stad, CC0). src/yards/allotments.js puts plots on the allotments.

Usage: python3 -I pipeline/west_ground.py [DATA_DIR]   (default: public/data)
Run after build_city.py and ghosts.py; needs shapely. Running it twice changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# x east and z south of Gustaf Adolfs torg, m
AREAS = {
    "allotments": [(-4167, 3133.5), (-4150, 3167), (-4236, 3216.5), (-4254, 3182)],  # between Långedragsvägen and the tram, 100 by 38 m
    "bare": [(-3666, 2943.5), (-3603, 2954.5), (-3596.5, 2955), (-3589, 2960.5), (-3592.5, 2985.5), (-3615.5, 2981.5), (-3643, 2977), (-3676, 2970.5), (-3682, 2962), (-3672, 2952.5)],  # where two houses stood until 2021 at least
}


def main(data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    for kind, outline in AREAS.items():
        area = {"r": [dm([(x, -z) for x, z in outline])], "c": kind, "new": 1}
        if area not in layer["landuse"]:
            layer["landuse"].append(area)
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
