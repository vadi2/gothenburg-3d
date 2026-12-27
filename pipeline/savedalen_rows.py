"""Roof colours of the row houses in southern Sävedalen, x 5460 to 5790, z -1090 to -570, home by home, read off the city's aerial photo of 2025, when moss had gone from many of them, or of 2021 where a tree shades the roof in the newer one. far_houses.py read them beside their place and gave some mossy roofs the orange of the next.

Usage: python3 -I pipeline/savedalen_rows.py RAW_DIR   (changes "k" in pipeline/far-houses-areas.json, a house a line; twice changes nothing; again after far_houses.py. The photos are kept in RAW_DIR/west)
Then: python3 -I pipeline/far_layers.py. The game keeps more of the tan tones than of others: `clay` in src/buildings/districts/savedalen.js. Source: orto_2025 by Göteborgs Stad, CC0.
"""
import json, pathlib, re, sys

import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_layers
from western_villas import PER_M, Photo

WEST, EAST, SOUTH, NORTH = 5460, 5790, 570, 1090  # m
LEAN = -0.5, -1.5  # m (east, south) from a house on the map to its roof in the photo: there the colours within a roof differ least
FAR_NORTH, FURTHER = 1011, (-1.8, 4)  # m: north of it are four rows of which the map is that far off
LEAN_2021 = 0.5, 0
SHADED = 370  # red, green and blue together: darker than this is the shadow of a tree, on nine homes; the photo of 2021 has them in even light
RIM = 1.2  # m along the edges that is left out

photos = {year: Photo(pathlib.Path(sys.argv[1]) / "west", year).crop(WEST, SOUTH, EAST, NORTH) for year in (2021, 2025)}


def tone(roof, year, east, south, least, most):
    """The median colour of the pixels between these percentiles of brightness."""
    pixels = photos[year]
    mask = Image.new("1", pixels.shape[1::-1])
    ImageDraw.Draw(mask).polygon([((x + east - WEST) * PER_M, (NORTH - y + south) * PER_M) for x, y in roof.buffer(-RIM, join_style=2).exterior.coords], fill=1)
    seen = pixels[np.asarray(mask)]
    light = seen.sum(1)
    return np.median(seen[(light >= np.percentile(light, least)) & (light <= np.percentile(light, most))], 0).astype(int)


lines, changed = far_layers.AREAS.read_text(encoding="utf-8").split("\n"), 0
for i, line in enumerate(lines):
    if '"t":' not in line:
        continue
    roof = Polygon(np.reshape(json.loads(line.strip().rstrip(","))["r"][0], (-1, 2)) / 10)
    if not (WEST < roof.centroid.x < EAST and SOUTH < roof.centroid.y < NORTH):
        continue
    seen = tone(roof, 2025, *(FURTHER if roof.centroid.y > FAR_NORTH else LEAN), 50, 92)  # not the slope in the shade, nor the white hoods
    if seen.sum() < SHADED:
        seen = tone(roof, 2021, *LEAN_2021, 0, 100)
    lines[i] = re.sub(r'"k":"#\w{6}"', '"k":"#%02x%02x%02x"' % tuple(seen), line)
    changed += lines[i] != line
far_layers.AREAS.write_text("\n".join(lines), encoding="utf-8")
print(changed, "roofs changed")
