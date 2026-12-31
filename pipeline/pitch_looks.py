"""How the pitches look on the City of Gothenburg's aerial photo of 2025 (CC0): the shade of artificial grass, and a few places the map has wrong -> pitches.json, landuse.json.

Usage: python3 -I pipeline/pitch_looks.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data; squares of the photo that are not in RAW_DIR yet are fetched, as in crowns.py)
Run it after pitches.py, far_pitches.py and inner_yards.py, and before wood_edges.py. Running it twice changes nothing.
"""
import json, math, pathlib, sys

import numpy as np
from PIL import Image

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import crowns, pack

TILE = 1000  # m
SHADED = 35  # the brightness between a fifth and four fifths of the pixels, of 255: more lies half in the shade, and keeps its colour
OLIVE, NIGHT, PALE = -9, 235, 370  # blue less red, and red, green and blue together: older turf is yellowish, new turf nearly black, ball courts often pale

# Off the same photo; x east and z south, m.
OPEN = [(-2868.3, 2181.6),  # a second pitch over the end of the big one in Kungsladugård
        (-3709.3, 434.6),  # a ball court in Sörhallen where there is only an open place of gravel
        (-3843.3, -429.9),  # one between the sand boxes under the poplars at Länsmansgården
        (-3476.1, 758.1),  # a beach court of 43 x 20 m: the beach itself, src/yards/west-play.js
        (-3463.2, 1127.2),  # a red one by the crane quay, where there are now beds with shrubs
        (-630.2, 1097.7),  # one below Skansberget, where big trees stand on gravel (T42)
        (-4582.7, 5664.7)]  # one of gravel south of Guldringen, where there is asphalt to skate on
GONE = OPEN + [(-2352.6, 1412.5), (-2300.5, 1391.7),  # two on one field
               (-3224.6, 2401.5), (-3184.3, 2398.9),  # and two on one of turf
               (713.3, 442.8),  # the northern field on Heden, worn down to gravel in 2025
               (-487.2, 1064.0),  # in a court in Haga: worn grass without lines, below in NEW
               (1260.7, 537.8)]  # the skate park by Svingeln: skate_park.py
NEW = [[-34672, -7580, 80, 40, 5, "beach", "pale"],
       [-32178, -24017, 430, 200, 3.2, "football", "turf"],
       [-23385, -14060, 470, 265, 14.9, "", "worngrass"],  # by Karl Johansskolan: no lines, trodden bare in the middle
       [-37280, 6910, 390, 340, 25, "", "greygravel", [-37770, 7060, -37137, 7357, -36880, 6768, -37450, 6520, -37680, 6740]],
       [-4876, -10630, 96, 50, 75.5, "multi", "worngrass"],  # that court in Haga; over a metre from the one in GONE, or it would go, too
       [-36590, -8790, 180, 110, 10, "", "paleturf", [-36748, -8776, -36456, -8661, -36395, -8848, -36755, -8884]],  # a ball court in a rim of concrete
       [-30906, -24930, 143, 136, 0, "", "brightturf", [round(c + r * f(math.tau * k / 24)) for k in range(24) for c, r, f in ((-30906, 143, math.cos), (-24930, 136, math.sin))]],
       [7345, -4585, 430, 250, 127.1, "", "dustyturf", [7290, -4160, 7370, -4180, 7490, -4340, 7700, -4610, 7690, -4640, 7520, -4780, 7280, -4970, 7220, -5010, 7180, -5000, 7110, -4900, 6990, -4740, 7060, -4690, 6990, -4600, 6970, -4560, 6990, -4370]]]  # what is green of it
NAMED = {(-38481, -20706): "johannebergSetts"}  # the reddish gravel under the wooden ramps by Röda Sten: no concrete, as other skate parks
YARD = (-3766, 705)  # the asphalt that lay where the gravel pitch is: west and north side, x and y


def shade(pitch, raw, tiles={}):
    """The artificial grass of a pitch; nothing if the photo does not show it, or in the shade."""
    x, y, along, across, turn = (*(v / 10 for v in pitch[:4]), math.radians(pitch[4]))
    key = int(x // TILE), int(y // TILE)
    if key not in tiles:
        tiles.clear()
        tiles[key] = np.asarray(Image.open(crowns.photo(raw, [key])[0]).convert("RGB")).astype(int)
    photo = tiles[key]
    s, t = (v.ravel() * 0.85 for v in np.meshgrid(np.linspace(-along, along, 40), np.linspace(-across, across, 25)))
    k = len(photo) / TILE
    col = ((x + math.cos(turn) * s - math.sin(turn) * t - key[0] * TILE) * k).astype(int)
    row = (((key[1] + 1) * TILE - y - math.sin(turn) * s - math.cos(turn) * t) * k).astype(int)
    inside = (col >= 0) & (row >= 0) & (col < photo.shape[1]) & (row < photo.shape[0])
    seen = photo[row[inside], col[inside]]
    if len(seen) < 200:
        return None
    (red, green, blue), light = np.median(seen, axis=0), seen.mean(axis=1)
    if red > 250 or green - red < 12 or np.subtract(*np.percentile(light, (80, 20))) > SHADED:  # beyond the photo, not green, or in the shade
        return None
    total = red + green + blue
    return "nightturf" if total < NIGHT else "turf" if blue - red < OLIVE else "deepturf" if total < PALE else "paleturf"


def main(raw="data-raw", data="public/data"):
    raw, data = pathlib.Path(raw), pathlib.Path(data)
    path = data / "pitches.json"
    layer = json.loads(path.read_text())
    gone = lambda p: any(math.hypot(p[0] / 10 - x, p[1] / 10 + z) < 1 for x, z in GONE)
    known = {tuple(p[:2]) for p in layer["pitches"]}
    pitches = [p for p in layer["pitches"] if not gone(p)] + [p for p in NEW if tuple(p[:2]) not in known]
    for p in pitches:
        p[6] = NAMED.get(tuple(p[:2]), p[6])
    shades = {}
    for p in sorted((p for p in pitches if p[6] == "turf"), key=lambda p: (p[0] // 10000, p[1] // 10000)):
        if (kind := shade(p, raw)) and kind != "turf":
            p[6] = kind
        shades[p[6]] = shades.get(p[6], 0) + 1
    path.write_text(pack.in_lines({"pitches": pitches}))
    print("artificial grass looked at:", shades)

    path = data / "landuse.json"
    layer = json.loads(path.read_text())
    yard = lambda o: o["c"] == "asphalt" and o.get("yard") == 1 and (round(min(o["r"][0][::2]) / 10), round(max(o["r"][0][1::2]) / 10)) == YARD
    middle = lambda ring: np.reshape(ring, (-1, 2)).mean(axis=0) * (0.1, -0.1)
    double = lambda o: o["c"] == "pitch" and any(math.dist(middle(o["r"][0]), at) < 3 for at in OPEN)
    left = [o for o in layer["landuse"] if not yard(o) and not double(o)]
    print(len(layer["landuse"]) - len(left), "areas gone")
    layer["landuse"] = left
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(*sys.argv[1:])
