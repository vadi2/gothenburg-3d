"""Where a slope in the inner city is earth with grass and scrub, and where bare rock shows (T42). Writes soil.json: {soil, stone}, both [{r: rings}] in decimetres.

Usage: python3 -I pipeline/slope_soil.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs what inner_yards.py needs, and two minutes)
Run after build_terrain.py, level_streets.py and inner_yards.py, whose photo and masks it uses. Running it twice changes nothing.

terrain.js draws rock wherever the ground is steeper than some 22 degrees. On the City of Gothenburg's aerial photo of 2025 (CC0) most of those slopes are gardens and
scrub under leafless trees. So inside "soil" (the inner city without the districts of Team B) a slope holds its earth, except on "stone": what the photo shows as pale, grey
ground on a slope, away from houses and streets. Rock that the map knows (rocks.json) is drawn as before. What lies in the deep shade of a house counts as earth: the photo does not show it.
"""
import json, pathlib, sys

import numpy as np
import shapely
from scipy import ndimage

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from inner_yards import CELL, NORTH, SOUTH, TEAM_B, drawn, look_at, outlines, picture, ring, shape, slopes, within

SLOPE = 0.2           # m of rise per m: on less terrain.js draws no rock
PALE = 0.46           # brightness of bare rock in the sun, 0 to 1: rock cuts along the motorway have 0.5 to 0.6, scrub 0.3 to 0.45
WARM, GREEN = 0.14, 0.03  # rock is less yellow (red less blue, by brightness) and less green than this
FROM_WALL, FROM_STREET = 3, 1.5  # m
SPREAD = 8            # cells: the cracks and tufts between two pale faces belong to the rock
LEAST = 30            # m2
STREET = 6            # m wide, where roads.json says nothing


def main(raw, data):
    load = lambda name: json.loads((data / f"{name}.json").read_text())
    houses = [shape(b).buffer(FROM_WALL) for b in load("buildings")["buildings"]]
    streets = [shapely.LineString(ring(s["p"])).buffer(s.get("w", STREET * 10) / 20 + FROM_STREET) for s in load("roads")["segments"] if len(s["p"]) >= 4 and not s.get("tu")]
    soil, stone = [], []
    for box in (SOUTH, NORTH):
        look_at(box)
        a = ndimage.gaussian_filter(picture(raw).astype(np.float32) / 255, (1.6, 1.6, 0))
        light = a.mean(2)
        pale = (light > PALE) & (a[..., 0] - a[..., 2] < WARM * light) & (a[..., 1] - (a[..., 0] + a[..., 2]) / 2 < GREEN * light)
        slope, _ = slopes(data)
        theirs = within(TEAM_B)
        rock = pale & (slope > SLOPE) & ~theirs & ~drawn([g for g in houses + streets if g.intersects(shapely.box(*box))])
        rock = ndimage.binary_opening(ndimage.binary_closing(rock, iterations=2), iterations=3)
        rock = ndimage.binary_dilation(ndimage.binary_closing(rock, iterations=SPREAD), iterations=3)
        stone += outlines(rock, LEAST, 1)
        soil += outlines(~theirs, 1000, 2)
    dm = lambda c: [int(v) for v in np.round(np.asarray(c.coords)[:-1] * 10).ravel()]
    items = lambda shapes: [{"r": [dm(g.exterior), *(dm(h) for h in g.interiors)]} for g in shapes]
    (data / "soil.json").write_text(json.dumps({"soil": items(soil), "stone": items(stone)}, separators=(",", ":")))
    print(f"{len(stone)} places with bare rock, {sum(g.area for g in stone) / 1e4:.1f} ha")


if __name__ == "__main__":
    main(*(pathlib.Path(v) for v in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
