"""Where a slope in the inner city is earth with grass and scrub, and where bare rock shows, or may (T42). Writes soil.json: {soil, stone, brush}, each [{r: rings}] in decimetres.

Usage: python3 -I pipeline/slope_soil.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs what inner_yards.py needs, and two minutes)
Run after build_terrain.py, level_streets.py and inner_yards.py, whose photo and masks it uses. Running it twice changes nothing.

terrain.js draws rock wherever the ground is steeper than some 22 degrees. On the City of Gothenburg's aerial photo of 2025 (CC0) most of those slopes are gardens and
scrub under leafless trees. So inside "soil" (the inner city without the districts of Team B) a slope holds its earth, except on "stone": what the photo shows as pale, grey
ground on a slope, away from houses and streets. Rock that the map knows (rocks.json) is drawn as before. A slope that faces away from the sun is dark in the photo, whether rock or earth:
where it is not green either, nothing is known, so it stays as terrain.js draws it. In the shade of a house in a yard it counts as earth.
"brush" is where bushes grow on those slopes, for src/yards/thicket.js: without leaves they are brownish and rough in the photo, a lawn is green and smooth. Mapped woods have their own.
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
BANK = 0.25           # m of rise per m: brush is looked for on steeper ground only
ROUGH, TWIGS = 0.12, 0.075  # how much the brightness varies within a metre or two, as a part of it, and the most green: woods have 0.10 to 0.22, mown lawns 0.05 to 0.1
SEEN = 0.22           # brightness: in darker shade twigs do not show
LEAST_BRUSH = 60      # m2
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
    trees = load("trees")
    woods, known_rock = [shape(w) for w in trees["woods"] + trees["groves"]], [shape(o) for o in load("rocks")["rocks"]]
    soil, stone, brush = [], [], []
    for box in (SOUTH, NORTH):
        look_at(box)
        sharp = picture(raw).astype(np.float32) / 255
        a = ndimage.gaussian_filter(sharp, (1.6, 1.6, 0))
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
        grey = sharp.mean(2)
        rough = np.sqrt(ndimage.gaussian_filter((grey - ndimage.gaussian_filter(grey, 3)) ** 2, 5)) / (ndimage.gaussian_filter(grey, 5) + 0.02)
        soft = ndimage.gaussian_filter(sharp, (3, 3, 0))
        shine = soft.mean(2)
        bank = (slope > BANK) & ~rock & ~theirs & ~drawn([g for g in houses + streets + woods + known_rock if g.intersects(shapely.box(*box))])
        twigs = bank & (rough > ROUGH) & (shine > SEEN) & (soft[..., 1] - (soft[..., 0] + soft[..., 2]) / 2 < TWIGS * (shine + 0.02))
        twigs = ndimage.binary_opening(ndimage.binary_closing(twigs, iterations=3), iterations=4) & bank
        brush += outlines(twigs, LEAST_BRUSH, 1)
        soil += outlines(~theirs, 1000, 2)
    dm = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    items = lambda shapes: [{"r": [dm(g.exterior), *(dm(h) for h in g.interiors)]} for g in shapes]
    brush = list(shapely.get_parts(shapely.union_all(brush)))  # the two boxes overlap
    (data / "soil.json").write_text(json.dumps({"soil": items(soil), "stone": items(stone), "brush": items(brush)}, separators=(",", ":")))
    print(f"{len(stone)} places with bare rock, or too dark to tell, {sum(g.area for g in stone) / 1e4:.1f} ha; {len(brush)} with brush, {sum(g.area for g in brush) / 1e4:.1f} ha")


if __name__ == "__main__":
    main(*(pathlib.Path(v) for v in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
