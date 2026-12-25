"""The houses of the old brewery at Almedal on the walls of the city's base map (CC0): Overture has them up to 3 m off.

Usage: python3 -I pipeline/brewery_outlines.py [DATA_DIR]   (default: public/data; twice changes nothing)

The model on them is src/features/landmarks/lyckholms.js; docs/reference/lyckholms.md says how the walls were read.
"""
import json, math, pathlib, sys

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack
from roof_colours import middle_m

# The row's own grid as in the model, in metres: its north-west corner (x east, z south), and how far it is turned.
ORIGIN, TURN = (1888.9, 2173.4), math.radians(14.05)
MALTHOUSE = [18497, -21468, 18688, -21369, 18820, -21628, 18919, -21603, 18948, -21719, 18889, -21734, 18664, -21789]  # dm, y north


def row(*corners):
    """From metres on that grid to dm on the map."""
    c, s = math.cos(TURN), math.sin(TURN)
    return [round(10 * v) for x, z in corners for v in (ORIGIN[0] + x * c + z * s, -ORIGIN[1] + x * s - z * c)]


# A point in each house, in dm, and its walls.
HOUSES = [
    ((18680, -21580), MALTHOUSE),
    ((19120, -21760), row((0, 12.7), (0, 0), (45.7, 0), (45.7, 12.7))),  # the old malthouse and the brewhouse
    ((19310, -21820), row((32.3, 12.7), (47.4, 12.7), (47.4, 21.6), (32.3, 19.7))),  # the brewhouse of 1951
    ((19000, -21660), row((6, 0), (6.2, -11.9), (20.2, -11.9), (20.2, -8), (25, -8), (25, -0.4), (27.8, -0.4), (27.8, -7), (32.1, -7), (32.1, 0))),  # the houses in the yard
    ((19260, -21600), row((32.1, 0), (32.1, -13.1), (45.7, -13.1), (45.7, 0))),  # the engine room
    ((19450, -21670), row((45.7, 0), (68.7, 0), (68.7, 12), (45.7, 12.7))),  # the fermenting cellar
    ((19660, -21330), row((68.7, -65.6), (100.5, -65.6), (100.5, 24.4), (68.7, 24.4))),  # the store
]


def shape(ring):
    return shapely.Polygon(list(zip(ring[::2], ring[1::2])))


def main(data):
    city, colours = (json.loads((data / f"{name}.json").read_text(encoding="utf-8")) for name in ("buildings", "roofs"))
    for at, ring in HOUSES:
        house, = [b for b in city["buildings"] if abs(b["r"][0][0] - at[0]) < 2000 and abs(b["r"][0][1] - at[1]) < 2000 and shape(b["r"][0]).contains(shapely.Point(at))]
        old = list(middle_m(house))
        house["r"] = [ring]
        for r in colours["roofs"]:
            if r["p"] == old:
                r["p"] = list(middle_m(house))
    pack.write_layer(data / "buildings.json", city)
    pack.write_layer(data / "roofs.json", colours)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
