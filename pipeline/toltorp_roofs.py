"""Gives the roofs south of the city border, west of x 2000, the colour and shape read off the city's aerial photos (docs/reference/toltorp.md).

Usage: python3 -I pipeline/toltorp_roofs.py [DATA_DIR]   (default: public/data; roof_colours.py and set_roofs.py run it at their end; twice changes nothing)

The city's photo of 2025 is blank outside the city, so roof_colours.py and read_roofs.py find nothing there. toltorp-roofs.json has one line a house:
p: middle of the house in m, x and north, as in public/data/roofs.json; k: colour, null where the roof is too small to read
there: such a house keeps the colour that roof_colours_molndal.py has found since;
s: shape, left out where the photo does not tell; a: the way the ridge runs, in degrees from east towards north.
A shape already tagged on the map stays. `rx` turns the ridge across the longer side, where the photo shows that.
"""
import json, math, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack
from roof_colours import middle_m


def long_side(b):
    """The direction of the house's longer side in degrees, as orientedBox() in src/buildings/shapes.js."""
    corners = np.array(shapely.oriented_envelope(shapely.Polygon(np.array(b["r"][0]).reshape(-1, 2))).exterior.coords)
    x, y = max(corners[1] - corners[0], corners[2] - corners[1], key=lambda side: math.hypot(*side))
    return math.degrees(math.atan2(y, x))


def main(data):
    seen = {tuple(r["p"]): r for r in json.loads(pathlib.Path(__file__).with_name("toltorp-roofs.json").read_text())}
    city, colours = (json.loads((data / f"{name}.json").read_text()) for name in ("buildings", "roofs"))
    shaped = 0
    for b in city["buildings"]:
        roof = seen.get(middle_m(b), {})
        if "s" not in roof or b.get("rs", roof["s"]) != roof["s"]:
            continue
        b["rs"] = roof["s"]
        b.pop("ro", None)
        b.pop("rx", None)
        if roof["s"] == "gabled" and abs((roof["a"] - long_side(b) + 90) % 180 - 90) > 45:
            b["rx"] = 1
        shaped += 1
    read = [{"p": r["p"], "k": r["k"]} for r in seen.values() if r.get("k")]
    kept = [r for r in colours["roofs"] if not seen.get(tuple(r["p"]), {}).get("k")]
    colours["roofs"] = sorted(kept + read, key=lambda r: (r["p"][0] // 256, r["p"][1], r["p"][0]))
    pack.write_layer(data / "buildings.json", city)
    pack.write_layer(data / "roofs.json", colours)
    print(f"{shaped} shapes and {len(read)} colours set")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
