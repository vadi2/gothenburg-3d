"""Asphalt courts in Kålltorp that the map does not know, traced in the city's aerial photo of 2025 (CC0) -> public/data/car-parks.json (T56).

Usage: python3 -I pipeline/kalltorp_courts.py [DATA_DIR]   (default: public/data)
Run after car_park_ground.py, whose file it adds to. Running it twice changes nothing.
"""
import json, pathlib, sys

# Rings in decimetres east and north
COURTS = [
    # Between Härlanda church, its parish hall and the street
    [33165, 13422, 33206, 13375, 33278, 13285, 33306, 13265, 33444, 13338, 33519, 13394, 33645, 13428, 33745, 13285, 33612, 13230, 33575, 13194, 33538, 13152,
     33250, 12965, 33228, 13019, 33312, 13119, 33215, 13240, 33162, 13319, 33148, 13388],
]


def main(data):
    path = data / "car-parks.json"
    areas = json.loads(path.read_text(encoding="utf-8"))["areas"]
    areas = sorted(areas + [[c] for c in COURTS if [c] not in areas])
    path.write_text('{"areas":[\n' + ",\n".join(json.dumps(a, separators=(",", ":")) for a in areas) + "\n]}\n", encoding="utf-8")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
