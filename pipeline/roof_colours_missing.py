"""The colours of roofs that are new since roof_colours.py ran: sheds, garages and the parts of houses that were cut up. Reads only houses without a colour in roofs.json and
changes no other line of it.

Usage: python3 -I pipeline/roof_colours_missing.py WEST NORTH EAST SOUTH [RAW_DIR] [DATA_DIR]   (metres, x and z of the game; defaults: data-raw public/data; needs pillow and numpy)
The photos are those of roof_colours.py (2025) and, beyond the city's border, roof_colours_molndal.py (2021), fetched as there.
"""
import json, pathlib, sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
import roof_colours as city
import roof_colours_molndal as border


def main(west, north, east, south, raw, data):
    meta, path = json.loads((data / "meta.json").read_text()), data / "roofs.json"
    roofs = json.loads(path.read_text())["roofs"]
    known = {tuple(r["p"]) for r in roofs}
    houses = [b for b in json.loads((data / "buildings.json").read_text())["buildings"]
              if west <= city.middle(b)[0] < east and -south < city.middle(b)[1] <= -north and city.middle_m(b) not in known]
    new = {}

    def read(some, photo, colour):
        for b in some:
            col = colour(b, photo)
            if col is not None:
                new[city.middle_m(b)] = "#" + "".join(f"{min(255, int(v / 8 + .5) * 8):02x}" for v in col)

    inside = [b for b in houses if city.middle(b)[1] >= border.SOUTH]
    beyond = [b for b in houses if city.middle(b)[1] < border.SOUTH]
    if inside:
        # Which of the two photos a house is from: the one whose lean fits its outline better. For houses as low as these it hardly matters.
        read(inside, city.Photo(city.fetch(raw / "orto", meta)), lambda b, photo: city.dominant(city.roof_pixels(b, photo, int(np.argmax(city.roof_pixels(b, photo))))))
    if beyond:
        lon, lat = meta["origin"]
        photo = city.Photo(border.fetch(raw / "orto", lon, lat, set().union(*map(border.tiles_of, beyond))))
        city.leans = border.leans
        read(beyond, photo, border.read)
    order = lambda p: (p[0] // 256, p[1], p[0])  # as roof_colours.py
    for p, k in new.items():
        roofs.insert(next((i for i, r in enumerate(roofs) if order(r["p"]) > order(p)), len(roofs)), {"p": list(p), "k": k})
    pack.write_layer(path, {"roofs": roofs})
    print(f"{len(new)} of {len(houses)} roofs read")


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) < 4:
        sys.exit(__doc__)
    main(*map(float, a[:4]), pathlib.Path(a[4] if len(a) > 4 else "data-raw"), pathlib.Path(a[5] if len(a) > 5 else "public/data"))
