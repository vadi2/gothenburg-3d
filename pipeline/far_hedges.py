"""The real hedges round the homes beyond the height grid of the city, from Hagen to the sea, in Önnered and in every place of pipeline/far/, off its survey: public/data/far-hedges.json, for src/features/outskirts.js (T69).

Usage: python3 -I pipeline/far_hedges.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP by Göteborgs Stad, CC0, the lines of the type "Häck". plot_edges.py does the same as far as the grid reaches; beyond it the walls, fences and hedges of plot-edges.json would stand on other ground than the one that is drawn.

Another place: the boxes of pipeline/far/<place>.json count by themselves. Add HEDGED = BUILT to src/yards/far/<place>.js, or the hedges that outskirts.bin makes up stand there as well.
A place without a survey: its hedges by hand, as seen on an aerial photo, in pipeline/far/hedges/<place>.json, a line each: [x, z, x, z, ...] in m, x east and z south.
Output: {"unit": 0.5, "hedges": [[x, z, dx, dz, ...], ...]} in half metres, x east and z south, each point as its difference from the one before. Half a metre is what outskirts.js knows of any line.
"""
import json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from cemetery_hedges import surveyed
from plot_edges import cut, once, outskirts

BOXES = [(-6050, -6750, -5008, -2400), (-5008, -6750, -4450, -5168)]  # m east and north: west, south, east, north; the ground is drawn as far as z 6752
UNIT = 0.5  # m
SHORTEST = 2  # m


def main(raw="data-raw", out="public/data"):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    places = [json.loads(p.read_text()) for p in sorted((pathlib.Path(__file__).resolve().parent / "far").glob("*.json")) if not p.stem.endswith("-houses")]
    land = shapely.union_all([shapely.box(*b) for b in BOXES] + [shapely.box(x0, -z1, x1, -z0) for p in places for x0, z0, x1, z1 in p["boxes"]])
    lines = [g.simplify(0.2) for g in surveyed(raw) if g.intersects(land)]
    traced = [shapely.LineString(np.reshape(h, (-1, 2)) * [1, -1]) for p in sorted((pathlib.Path(__file__).resolve().parent / "far" / "hedges").glob("*.json")) for h in json.loads(p.read_text())]
    if traced:
        land = land | shapely.union_all(traced).buffer(1)  # so that the houses and streets by them count
    houses = [shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10)) for name in ("buildings", "far-houses") for b in json.loads((out / f"{name}.json").read_text())["buildings"]]
    in_the_way = shapely.union_all([g for g in houses if g.intersects(land)]).buffer(0.4) | outskirts(out, land)
    rows = []
    for g in sorted(once(cut(cut(lines, land, True) + traced, in_the_way, False), 0.8), key=lambda g: g.coords[0]):
        at = np.round(np.array(g.coords)[:, :2] * [1, -1] / UNIT).astype(int)
        at = at[np.r_[True, np.any(np.diff(at, axis=0), axis=1)]]
        if g.length >= SHORTEST and len(at) > 1:
            rows.append(np.r_[at[:1], np.diff(at, axis=0)].ravel().tolist())
    row = lambda v: json.dumps(v, separators=(",", ":"))
    (out / "far-hedges.json").write_text(f'{{"unit":{UNIT},"hedges":[\n' + ",\n".join(map(row, rows)) + "\n]}\n")
    print(len(rows), "hedges,", sum(len(r) // 2 for r in rows), "points")


if __name__ == "__main__":
    main(*sys.argv[1:])
