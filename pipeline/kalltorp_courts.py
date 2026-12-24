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
    # Beyond the edge of the map, round the houses that beyond_edge.py brings in
    # The yard of the school east of Björcksgatan
    [39265, 9715, 39569, 9528, 39365, 9222, 39469, 9148, 39300, 9025, 39262, 9112, 39119, 9185, 38931, 8906, 38875, 8975, 39040, 9300, 38981, 9350,
     39038, 9419, 39181, 9638, 39200, 9656],
    # In front of it, where cars turn
    [39181, 10100, 39312, 10062, 39194, 9925, 38838, 9369, 38756, 9394, 38688, 9288, 38631, 9500, 38688, 9562, 38788, 9500, 38888, 9550, 38900, 9625,
     39088, 9962],
    # Behind it
    [39406, 9969, 39475, 10025, 39788, 9800, 39788, 9750, 39712, 9769, 39644, 9688, 39375, 9875],
    # Parking along the rows of 1936 to 1938, from the west
    [39233, 10956, 39311, 10922, 38556, 9756, 38489, 9789],
    [39953, 10967, 40033, 10917, 39537, 10125, 39463, 10142],
    [40642, 10900, 40708, 10867, 40033, 9783, 39933, 9808],
    # Between the houses north of them
    [38367, 11233, 38578, 11233, 38578, 11167, 38367, 11167],
    [39040, 11667, 39111, 11633, 38844, 11178, 38756, 11189],
    [39689, 11644, 39756, 11611, 39533, 11233, 39489, 11167, 39433, 11178],
]


def main(data):
    path = data / "car-parks.json"
    areas = json.loads(path.read_text(encoding="utf-8"))["areas"]
    areas = sorted(areas + [[c] for c in COURTS if [c] not in areas])
    path.write_text('{"areas":[\n' + ",\n".join(json.dumps(a, separators=(",", ":")) for a in areas) + "\n]}\n", encoding="utf-8")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
