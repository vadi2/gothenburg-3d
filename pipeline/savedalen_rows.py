"""Roof colours of the row houses in southern Sävedalen, x 5460 to 5790, z -1090 to -570, home by home, read off the city's aerial photo of 2021. far_houses.py read them half a metre beside their place and gave some mossy roofs the orange of the next.

Usage: python3 -I pipeline/savedalen_rows.py RAW_DIR   (changes "k" in pipeline/far-houses-areas.json, a house a line; twice changes nothing; again after far_houses.py. The photos are kept in RAW_DIR/west)
Then: python3 -I pipeline/far_layers.py. The game keeps more of the tan tones than of others: `clay` in src/buildings/districts/savedalen.js. Source: orto_2021 by Göteborgs Stad, CC0.
"""
import json, pathlib, re, sys

import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_layers
from western_villas import PER_M, Photo

WEST, EAST, SOUTH, NORTH = 5460, 5790, 570, 1090  # m
LEAN = 0.5  # m the roofs lie further east in the photo: there the colours within a roof differ least
RIM = 1.2  # m along the edges that is left out

pixels = Photo(pathlib.Path(sys.argv[1]) / "west", 2021).crop(WEST, SOUTH, EAST, NORTH)
lines, changed = far_layers.AREAS.read_text(encoding="utf-8").split("\n"), 0
for i, line in enumerate(lines):
    if '"t":' not in line:
        continue
    ring = json.loads(line.strip().rstrip(","))["r"][0]
    roof = Polygon(np.reshape(ring, (-1, 2)) / 10)
    if not (WEST < roof.centroid.x < EAST and SOUTH < roof.centroid.y < NORTH):
        continue
    mask = Image.new("1", pixels.shape[1::-1])
    ImageDraw.Draw(mask).polygon([((x + LEAN - WEST) * PER_M, (NORTH - y) * PER_M) for x, y in roof.buffer(-RIM, join_style=2).exterior.coords], fill=1)
    tone = "#%02x%02x%02x" % tuple(int(v) for v in np.median(pixels[np.asarray(mask)], 0))
    lines[i] = re.sub(r'"k":"#\w{6}"', f'"k":"{tone}"', line)
    changed += lines[i] != line
far_layers.AREAS.write_text("\n".join(lines), encoding="utf-8")
print(changed, "roofs changed")
