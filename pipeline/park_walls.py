"""The walls in parks and other green places, from the City of Gothenburg's survey (T46). src/features/cemetery-walls.js draws them.

Usage: python3 -I pipeline/park_walls.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP (lines "Mur" with the height of the top) and Höjdmodell (the ground), Göteborgs Stad, CC0, no account needed.
What a wall is made of is not in it: all are drawn as rough blocks of granite, the usual thing here. Not in it: what other scripts have already
(TAKEN), the walls of houses and of the moat, and kerbs. Run it after cemetery_walls.py, small_parks.py, stigberg_square.py and plot_edges.py.
Writes park-walls.json: walls as in cemetery-walls.json.
"""
import json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from cemetery_walls import HIGHEST, QUAY, cut, dm, flat, ground_beside, lines3, opened, outline, single, thin
from small_parks import PARK

GREEN = {"park", "village_green", "nature_reserve", "dog_park"}  # not "garden": most of those are courtyards
NOT_HERE = {"cemetery": 5, "grave_yard": 5, "zoo": 1, "kindergarten": 2, "playground": 2}  # m around: they have walls and fences of their own
ENTRANCE = shapely.box(PARK[0], -PARK[3], PARK[2], -PARK[1])  # small_parks.py builds this one by hand
BASIN = shapely.Point(172.5, -877.5).buffer(6)  # the fountain at Vasaplatsen: a wall with grass inside says less than nothing
HOUSE, SHORE, TAKEN = 1.5, 3.0, 2.0  # m from a house, from water, from a wall that is drawn already
LOWEST, SHORTEST = 0.35, 5  # m above the lower side: less than that is a kerb; m long
line = lambda p, n=2: shapely.LineString(np.reshape(p, (-1, n))[:, :2] / 10)


def main(raw="data-raw", out="public/data"):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    load = lambda name: json.loads((out / f"{name}.json").read_text())
    sides, land = ground_beside(raw), load("landuse")["landuse"]
    green = shapely.union_all([outline(l["r"]) for l in land if l["c"] in GREEN])
    near = lambda shapes, far: shapely.union_all([s.buffer(far) for s in shapes if s.dwithin(green, far)])
    shapely.prepare(green)
    taken = [line(w["p"], 5) for w in load("cemetery-walls")["walls"]] + [line(l["p"]) for l in load("furniture")["lines"] if l["c"] != "fence" and len(l["p"]) >= 4]
    taken += [line(w[1:]) for w in (w for part in load("plot-edges").values() for k in ("wall", "blocks") for w in part.get(k, [])) if len(w) >= 5]
    area = shapely.difference(green, shapely.union_all([ENTRANCE, BASIN,
        near([outline(b["r"]) for b in load("buildings")["buildings"]], HOUSE), near([outline(w["r"]) for w in load("water")["water"] if w.get("r")], SHORE), near(taken, TAKEN),
        *(outline(l["r"]).buffer(NOT_HERE[l["c"]]) for l in land if l["c"] in NOT_HERE)]))
    shapely.prepare(area)
    walls = []
    for p, thick in single(opened([q for p in lines3(raw, "Mur") if area.intersects(flat(p)) for q in cut(p, area)])):
        low, high = sides(p)
        if flat(p).length < SHORTEST or not LOWEST < np.median(p[:, 2] - low) < HIGHEST:
            continue
        rows = thin(np.c_[p, p[:, 2] - high, p[:, 2] - low])
        rows[:, 2] -= QUAY
        walls.append({"s": "blocks", "t": round(thick * 10), "p": dm(rows)})
    path = out / "park-walls.json"
    path.write_text('{"walls":[\n' + ",\n".join(json.dumps(w, separators=(",", ":")) for w in sorted(walls, key=lambda w: w["p"])) + "\n]}\n")
    print(f"{len(walls)} walls, {sum(line(w['p'], 5).length for w in walls) / 1e3:.1f} km, {path.stat().st_size / 1e3:.0f} kB")
    print("above the lower side, m:", np.percentile([np.median(w["p"][4::5]) / 10 for w in walls], [5, 25, 50, 75, 95]).round(2), "the higher:", np.percentile([np.median(w["p"][3::5]) / 10 for w in walls], [5, 25, 50, 75, 95]).round(2))


if __name__ == "__main__":
    main(*sys.argv[1:])
