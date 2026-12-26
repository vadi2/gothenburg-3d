"""Marks the yards of grey gravel in landuse.json ("gravel" with "yard": 9): those that are not reddish on the City of Gothenburg's aerial photo of 2025 (CC0).

Usage: python3 -I pipeline/gravel_tone.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data; needs pillow, numpy and shapely)
Runs after every script that lays gravel. Uses the photo that roof_colours.py keeps in RAW_DIR/orto. src/core/landuse-mesh.js gives them their colour. Running it twice changes nothing.
"""
import json, pathlib, sys

import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from roof_colours import PX, TILE, Photo, fetch

GREY = 9  # a mark of its own: kalltorp_courts.py, sahlgrenska_life.py and others clear every 6, 7 or 8 before they write theirs
REDDISH = 20  # red less blue, of 255: the pink-beige yard at (3218, 474) has 24, the grey ones at (2012, 637) and (3610, 360) 11 and 12
LEAST = 60  # m2: smaller ones are lost among shadows and what stands on them


def tone(rings, photo):
    """The median colour of an area, given in decimetres."""
    r, k = rings[0], PX / TILE
    px, a, c = photo.crop(min(r[::2]) / 10, min(r[1::2]) / 10, max(r[::2]) / 10, max(r[1::2]) / 10)
    im = Image.new("L", (px.shape[1], px.shape[0]))
    d = ImageDraw.Draw(im)
    for n, q in enumerate(rings):
        d.polygon([((x / 10 - photo.west * TILE) * k - a, (photo.north * TILE - y / 10) * k - c) for x, y in zip(q[::2], q[1::2])], fill=0 if n else 255)
    return np.median(px[np.asarray(im) > 0], axis=0)


def main(raw, data):
    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    photo = Photo(fetch(raw / "orto", json.loads((data / "meta.json").read_text())))
    for o in layer["landuse"]:
        if o["c"] != "gravel":
            continue
        r = o["r"][0]
        if Polygon(list(zip(r[::2], r[1::2]))).area < LEAST * 100:
            continue  # what small_parks.py marks by hand stays
        if o.get("yard") in (6, GREY):  # 6 until 25 December
            del o["yard"]
        red, _, blue = tone(o["r"], photo)
        if 0 < red - blue < REDDISH:  # bluer than grey: water, or asphalt in the shade
            o["yard"] = GREY
            print("grey", r[0] // 10, -r[1] // 10, round(red - blue))
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(*(pathlib.Path(a) for a in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
