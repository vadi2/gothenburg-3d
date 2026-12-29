"""The real hedges round the homes beyond the height grid of the city, from Hagen to the sea, in Önnered and in every place of pipeline/far/, off its survey: pipeline/far-hedges/<place>.json, which far_layers.py puts together as public/data/far-hedges.json, for src/features/outskirts.js (T69).

Usage: python3 -I pipeline/far_hedges.py [RAW_DIR] [DATA_DIR] [PLACE ...]   (defaults: data-raw public/data, all places; "west" is BOXES; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP by Göteborgs Stad, CC0, the lines of the type "Häck". plot_edges.py does the same for its districts as far as the grid reaches, and what lies in one of those is left to it; beyond it the walls, fences and hedges of plot-edges.json would stand on other ground than the one that is drawn.

Another place: its name, once pipeline/far/<place>.json has its boxes, or its "drives" if its houses come from elsewhere ("boxes": []). Add HEDGED = BUILT to src/yards/far/<place>.js, or the hedges that outskirts.bin makes up stand there as well.
A hedge of the survey that has gone since, or that the yards of the game have by hand: "gone" in pipeline/far/<place>.json, [[x, z], ...], m: a point within 1 m of each piece that this script would write.
A place without a survey: its hedges by hand, as seen on an aerial photo, in pipeline/far/hedges/<place>.json, a line each: [x, z, x, z, ...] in m, x east and z south.
Output, both: {"unit": 0.5, "hedges": [[x, z, dx, dz, ...], ...]} in half metres, x east and z south, each point as its difference from the one before. Half a metre is what outskirts.js knows of any line.
"""
import json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_layers
from cemetery_hedges import surveyed
from plot_edges import TYNNERED, cut, once, outskirts

BOXES = [(-6050, -6750, -5008, -2400), (-5008, -6750, -4000, -5168)]  # m east and north: west, south, east, north; the ground is drawn as far as z 6752
OPEN = shapely.box(-5340, -5428, -5333, -5424)  # the hedge of the survey has gone before the gate of a garage since: photo of 2025
UNIT = 0.5  # m
SHORTEST = 2  # m
WALK = 1.2  # m from the middle of a path to its edge, as drawn: many a hedge stands right beside one
WIDER = {"utby-west": [(4400, -3900, 5000, -2670)],
         "bjorkekarr-villas": [(5000, -1870, 5572, -1495), (5000, -1495, 5630, -1330), (5000, -1330, 5728, -1145), (5000, -1145, 5745, -1110), (5000, -1110, 5800, -400)]}  # x0, z0, x1, z1, m: hedges in more than the "boxes" of the place, where others have built the houses already


def main(raw="data-raw", out="public/data", *only):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    asked, gone = {}, {}
    for path in sorted((far_layers.HERE / "far").glob("*.json")):
        if not path.stem.endswith("-houses"):
            place = json.loads(path.read_text())
            gone[path.stem] = [shapely.Point(x, -z) for x, z in place.get("gone", [])]
            asked[path.stem] = [shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in WIDER.get(path.stem) or place["boxes"] or place["drives"]]
    lands = {place: shapely.union_all(boxes) for place, boxes in asked.items()}
    traced = {p.stem: [shapely.LineString(np.reshape(h, (-1, 2)) * [1, -1]) for h in json.loads(p.read_text())] for p in sorted((far_layers.HERE / "far" / "hedges").glob("*.json"))}
    lands |= {place: shapely.union_all(lines).buffer(1) for place, lines in traced.items()}  # so that the houses and streets by them count
    west = shapely.union_all([shapely.box(*b) for b in BOXES])  # what a place takes of it, "west" leaves out
    lands["west"] = west - shapely.union_all([lands[p] for p in asked]) - OPEN
    if unknown := set(only) - set(lands):
        raise SystemExit(f"No place {', '.join(sorted(unknown))}: write pipeline/far/<place>.json first")
    known = shapely.union_all([shapely.Polygon(np.reshape(b["area"], (-1, 2)) / 10) for name, b in json.loads((out / "plot-edges.json").read_text()).items() if b.get("area") and name != TYNNERED])
    lands = {place: land if place == "west" else land - known for place, land in lands.items()}  # plot_edges.py has the hedges there
    far_layers.main(out)  # hedges stop at houses: at those of today
    everything = list(surveyed(raw))
    houses = [shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10)) for name in ("buildings", "far-houses") for b in json.loads((out / f"{name}.json").read_text())["buildings"]]
    for place in dict.fromkeys([*only, *(["west"] if any(lands[p].intersects(west) for p in only) else [])]) or lands:
        land, rows = lands[place], []
        lines = [] if place in traced else [g.simplify(0.2) for g in everything if g.intersects(land)]
        in_the_way = shapely.union_all([g for g in houses if g.intersects(land)]).buffer(0.4) | outskirts(out, land, WALK)
        for g in sorted(once(cut(cut(lines, land, True) + traced.get(place, []), in_the_way, False), 0.8), key=lambda g: g.coords[0]):
            if any(g.distance(spot) < 1 for spot in gone.get(place, [])):
                continue
            at = np.round(np.array(g.coords)[:, :2] * [1, -1] / UNIT).astype(int)
            at = at[np.r_[True, np.any(np.diff(at, axis=0), axis=1)]]
            if g.length >= SHORTEST and len(at) > 1:
                rows.append(np.r_[at[:1], np.diff(at, axis=0)].ravel().tolist())
        far_layers.write_hedges(place, UNIT, rows)
        print(f"{place}: {len(rows)} hedges, {sum(len(r) // 2 for r in rows)} points")
    far_layers.main(out)


if __name__ == "__main__":
    main(*sys.argv[1:])
