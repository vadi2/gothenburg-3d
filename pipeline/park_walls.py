"""The walls in parks and other green places, from the City of Gothenburg's survey (T46). src/features/cemetery-walls.js draws them.

Usage: python3 -I pipeline/park_walls.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP (lines "Mur" with the height of the top) and Höjdmodell (the ground), Göteborgs Stad, CC0, no account needed.
What a wall is made of is not in it: all are drawn as rough blocks of granite, the usual thing here. Not in it: what other scripts have already
(TAKEN), the walls of houses and of the moat, and kerbs. Run it after cemetery_walls.py, small_parks.py, stigberg_square.py, plot_edges.py and park_fences.py,
and skate_park.py after it, which adds the edges of its terraces.
Writes park-walls.json: walls as in cemetery-walls.json, and takes the fences that stand on them out of park-fences.json.
"""
import json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from cemetery_walls import HIGHEST, QUAY, cut, dm, flat, ground_beside, lines3, opened, outline, single, thin
from park_fences import STONE_POSTS
from small_parks import PARK

GREEN = {"park", "village_green", "nature_reserve", "dog_park"}  # not "garden": most of those are courtyards
NOT_HERE = {"cemetery": 5, "grave_yard": 5, "zoo": 1, "kindergarten": 2, "playground": 2}  # m around: they have walls and fences of their own
ENTRANCE = shapely.box(PARK[0], -PARK[3], PARK[2], -PARK[1])  # small_parks.py builds this one by hand
BASIN = shapely.Point(172.5, -877.5).buffer(6)  # the fountain at Vasaplatsen: a wall with grass inside says less than nothing
ERICSSON = shapely.Point(320.5, -569.9).buffer(8)  # the monument at the start of Avenyn: john-ericsson.js builds its wall
PLAY = shapely.Polygon([(21, 577), (21, 587), (62, 594), (62, 583), (35, 541)])  # the playground by Lilla Bommen, no park in landuse.json since seen_ground.py
TOYS = shapely.Point(26.9, 583).buffer(3)  # a round bed in it: on the photo of 2025 a climbing frame stands there
HOUSE, SHORE, TAKEN = 1.5, 3.0, 2.0  # m from a house, from water, from a wall that is drawn already
LOWEST, SHORTEST = 0.35, 5  # m above the lower side: less than that is a kerb; m long
BESIDE, CLEAR, SCRAP = 0.8, 1.2, 1.0  # m: a fence this near a wall stands on it; how far others keep off; the shortest that is left of one
# The wall at the foot of Skansberget. The survey has only its buttresses, one every 5.5 m: their middles and tops.
SKANSBERGET = np.array([(-580.2, -1236.8, 14.1), (-583.7, -1239.9, 14.1), (-584.7, -1245.4, 14.1), (-585.7, -1250.9, 14.2), (-586.5, -1256.4, 14.2), (-587.3, -1262, 14.3), (-588.1, -1267.5, 14.3), (-588.9, -1273, 14.3), (-589.8, -1278.5, 14.4), (-590.7, -1284, 14.4)])
# The wall of the German church's garden along Köpmansgatan, not in the survey: its corners and tops off a photo (docs/reference/kopmansgatan-residenset.md) and the ground there, 0.9 m high, an iron fence on top.
CHURCH = {"s": "blocks", "t": 4, "p": [-1478, -258, 41, 9, 9, -1419, -240, 40, 9, 9, -1359, -221, 39, 9, 9, -1240, -185, 36, 9, 9, -1062, -129, 33, 9, 9, -1002, -111, 31, 9, 9], "f": "railing"}
line = lambda p, n=2: shapely.LineString(np.reshape(p, (-1, n))[:, :2] / 10)


def main(raw="data-raw", out="public/data"):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    load = lambda name: json.loads((out / f"{name}.json").read_text())
    sides, land = ground_beside(raw), load("landuse")["landuse"]
    green = shapely.union_all([outline(l["r"]) for l in land if l["c"] in GREEN] + [PLAY])
    near = lambda shapes, far: shapely.union_all([s.buffer(far) for s in shapes if s.dwithin(green, far)])
    shapely.prepare(green)
    taken = [line(w["p"], 5) for w in load("cemetery-walls")["walls"]] + [line(l["p"]) for l in load("furniture")["lines"] if l["c"] != "fence" and len(l["p"]) >= 4]
    taken += [line(w[1:]) for w in (w for part in load("plot-edges").values() for k in ("wall", "blocks") for w in part.get(k, [])) if len(w) >= 5]
    area = shapely.difference(green, shapely.union_all([ENTRANCE, BASIN, ERICSSON, TOYS,
        near([outline(b["r"]) for b in load("buildings")["buildings"]], HOUSE), near([outline(w["r"]) for w in load("water")["water"] if w.get("r")], SHORE), near(taken, TAKEN),
        *(outline(l["r"]).buffer(NOT_HERE[l["c"]]) for l in land if l["c"] in NOT_HERE)]))
    shapely.prepare(area)
    walls, fenced, nets = [], [], shapely.union_all([flat(p) for p in lines3(raw, "Staket") if area.intersects(flat(p))]).buffer(BESIDE).difference(STONE_POSTS)
    for p, thick in single(opened([q for p in lines3(raw, "Mur") if area.intersects(flat(p)) for q in cut(p, area)] + [SKANSBERGET])):
        low, high = sides(p)
        if flat(p).length < SHORTEST or not LOWEST < np.median(p[:, 2] - low) < HIGHEST:
            continue
        rows = thin(np.c_[p, p[:, 2] - high, p[:, 2] - low])
        rows[:, 2] -= QUAY
        fence = flat(p).intersection(nets).length > 0.6 * flat(p).length
        walls.append({"s": "blocks", "t": round(thick * 10), "p": dm(rows)} | ({"f": "mesh"} if fence else {}))
        fenced += [flat(p)] * fence
    walls.append(CHURCH)
    # That fence stands on the wall now, not at its foot.
    free, fences = shapely.union_all(fenced).buffer(CLEAR), []
    for f in load("park-fences")["fences"]:
        whole = line(f["p"])
        left = [g for g in shapely.get_parts(whole.difference(free)) if g.length >= SCRAP] if whole.intersects(free) else None
        fences += [f] if left is None else [f | {"p": dm(shapely.get_coordinates(g))} for g in left]
    (out / "park-fences.json").write_text(json.dumps({"fences": sorted(fences, key=lambda f: f["p"])}, separators=(",", ":")))
    path = out / "park-walls.json"
    path.write_text('{"walls":[\n' + ",\n".join(json.dumps(w, separators=(",", ":")) for w in sorted(walls, key=lambda w: w["p"])) + "\n]}\n")
    print(f"{len(walls)} walls, {sum(line(w['p'], 5).length for w in walls) / 1e3:.1f} km, {path.stat().st_size / 1e3:.0f} kB")
    print("above the lower side, m:", np.percentile([np.median(w["p"][4::5]) / 10 for w in walls], [5, 25, 50, 75, 95]).round(2), "the higher:", np.percentile([np.median(w["p"][3::5]) / 10 for w in walls], [5, 25, 50, 75, 95]).round(2))


if __name__ == "__main__":
    main(*sys.argv[1:])
