"""Where a slope in the inner city is earth with grass and scrub, and where bare rock shows, or may (T42). Writes soil.json: {soil, stone}, both [{r: rings}] in decimetres.

Usage: python3 -I pipeline/slope_soil.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs what inner_yards.py needs, and two minutes)
Run after build_terrain.py, level_streets.py and inner_yards.py, whose photo and masks it uses. Running it twice changes nothing.

terrain.js draws rock wherever the ground is steeper than some 22 degrees. On the City of Gothenburg's aerial photo of 2025 (CC0) most of those slopes are gardens and
scrub under leafless trees. So inside "soil" (the inner city without the districts of Team B) a slope holds its earth, except on "stone": what the photo shows as pale, grey
ground on a slope, away from houses and streets. Rock that the map knows (rocks.json) is drawn as before. A slope that faces away from the sun is dark in the photo, whether rock or earth:
where it is not green either, nothing is known, so it stays as terrain.js draws it. In the shade of a house in a yard it counts as earth.
"""
import json, pathlib, sys

import numpy as np
import shapely
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import inner_yards as yards
from inner_yards import CELL, NORTH, SOUTH, TEAM_B, drawn, look_at, outlines, picture, ring, shape, slopes, within
from level_streets import heights

SLOPE = 0.2           # m of rise per m: on less terrain.js draws no rock
PALE = 0.46           # brightness of bare rock in the sun, 0 to 1: rock cuts along the motorway have 0.5 to 0.6, scrub 0.3 to 0.45
WARM, GREEN = 0.14, 0.03  # rock is less yellow (red less blue, by brightness) and less green than this
FROM_WALL, FROM_STREET = 3, 1.5  # m
DIM = 0.3             # darker than this the photo does not tell rock from earth (mapped rock that faces north: 0.19 to 0.3)
SPREAD = 8            # cells: the cracks and tufts between two pale faces belong to the rock
NORTHWARD = 0.4       # of the slope falls towards the north: it faces between WNW and ENE
STEP = int(4 / CELL)  # cells
LEAST = 30            # m2
AT_WALL = 12          # m: nearer to a house its shade is the likelier reason
STREET = 6            # m wide, where roads.json says nothing

ROCKY = [shapely.Point(-1736, -1130).buffer(85),  # the hill under Masthuggskyrkan: rock with scrub over half of it (docs/reference/stigbergstorget.md)
         shapely.Point(-1812, -862).buffer(70),   # the hill above Stigbergsliden (docs/reference/README.md: dark rock and wood)
         shapely.Point(-241, 200).buffer(60),     # Kvarnberget: the house stands on bare rock (docs/reference/houses-by-address.md)
         shapely.box(-2022, -405, -1996, -285)]    # the cutting west of Kunskapsgatan, read off photos from the street: rock wherever it is not green


def ground(data):
    """Heights in m, one for every 4 m of the box, north up."""
    x0, y0, x1, y1 = yards.BOX
    x, y = np.meshgrid(np.arange(x0, x1, 4) + 2, np.arange(y1, y0, -4) - 2)
    p = np.c_[x.ravel(), y.ravel()]
    return (heights(data)[1](p) + yards.fine_beds(data)(p)).reshape(x.shape)


def main(raw, data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    houses = [shape(b).buffer(FROM_WALL) for b in load("buildings")["buildings"]]
    streets = [shapely.LineString(ring(s["p"])).buffer(s.get("w", STREET * 10) / 20 + FROM_STREET) for s in load("roads")["segments"] if len(s["p"]) >= 4 and not s.get("tu")]
    soil, stone = [], []
    for box in (SOUTH, NORTH):
        look_at(box)
        a = ndimage.gaussian_filter(picture(raw).astype(np.float32) / 255, (1.6, 1.6, 0))
        light = a.mean(2)
        hue = (a[..., 1] - (a[..., 0] + a[..., 2]) / 2) / (light + 0.02)
        pale = (light > PALE) & (a[..., 0] - a[..., 2] < WARM * light) & (hue < GREEN)
        slope, _ = slopes(data)
        north = np.gradient(ndimage.gaussian_filter(ground(data), 1), 4)[0]
        north = np.repeat(np.repeat(north, STEP, 0), STEP, 1)[:light.shape[0], :light.shape[1]] > NORTHWARD * slope
        theirs = within(TEAM_B)
        rock = pale & (slope > SLOPE) & ~theirs & ~drawn([g for g in houses + streets if g.intersects(shapely.box(*box))])
        rock = ndimage.binary_opening(ndimage.binary_closing(rock, iterations=2), iterations=3)
        rock = ndimage.binary_dilation(ndimage.binary_closing(rock, iterations=SPREAD), iterations=3)
        shady = (light < DIM) & (hue < yards.GREEN) & north & (slope > SLOPE) & ~theirs
        shady &= ~drawn([g.buffer(AT_WALL - FROM_WALL) for g in houses if g.intersects(shapely.box(*box))])
        shady |= drawn(ROCKY) & (hue < yards.GREEN) & (slope > SLOPE) & ~drawn([g for g in houses if g.intersects(shapely.box(*box))])
        rock |= ndimage.binary_opening(ndimage.binary_closing(shady, iterations=4), iterations=4)
        stone += outlines(rock, LEAST, 1)
        soil += outlines(~theirs, 1000, 2)
    dm = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    items = lambda shapes: [{"r": [dm(g.exterior), *(dm(h) for h in g.interiors)]} for g in shapes]
    (data / "soil.json").write_text(json.dumps({"soil": items(soil), "stone": items(stone)}, separators=(",", ":")))
    print(f"{len(stone)} places with bare rock, or too dark to tell, {sum(g.area for g in stone) / 1e4:.1f} ha")


if __name__ == "__main__":
    main(*(pathlib.Path(v) for v in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
