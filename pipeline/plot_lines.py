"""Walls, fences and hedges round the plots of Landala, Landala Egnahem and Johanneberg, from the City of Gothenburg's survey. src/yards/surveyed.js puts them there.

Usage: python3 -I pipeline/plot_lines.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely)
Source: Baskarta SHP by Göteborgs Stad, CC0, no account needed: lines of the types "Mur", "Staket" and "Häck".
Writes plot-lines.json: {wall, fence, hedge, topped: [[x, y, x, y, ...]]} in decimetres. A `topped` line is a wall with a fence on it.
"""
import json, pathlib, re, sys

import numpy as np
import shapely

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
from cemetery_hedges import surveyed

DISTRICTS = ("Landala", "Landala Egnahem", "Johanneberg")
KINDS = {"wall": "Mur", "fence": "Staket", "hedge": "Häck"}
SHORTEST = 1.0   # m
TWICE = 0.8      # m: the survey draws both sides of a wall, the second within this of the first is the same one
HEDGE = 0.6      # m: a hedge this close to a wall is left out, a fence this close to a hedge is hidden in it
OFF_RAILS = 7    # m: fences between tracks belong to the tram
OFF_WALL = 0.35  # m: the edge of a roof or a terrace of the house itself is no garden wall


def shapes(data, layer, ok=lambda e: True):
    """The outlines of a layer in metres, x east and y north."""
    return shapely.make_valid([shapely.Polygon(np.reshape(e["r"][0], (-1, 2)) / 10) for e in json.loads((data / f"{layer}.json").read_text())[layer] if ok(e)])


def once(lines, done=()):
    """Every line without the parts that run beside a longer one, or beside one of `done`."""
    kept = []
    for g in sorted(lines, key=lambda g: -g.length):
        near = [k for k in (*done, *kept) if k.dwithin(g, TWICE)]
        rest = g.difference(shapely.union_all(near).buffer(TWICE)) if near else g
        kept += [p for p in shapely.get_parts(rest) if p.geom_type == "LineString" and p.length >= SHORTEST]
    return kept


def main(raw="data-raw", out="public/data"):
    out = pathlib.Path(out)
    outlines = (HERE.parent / "src/ui/map/districts.js").read_text()
    rings = [json.loads(re.search(rf"\['{name}', (\[[^\]]*\])", outlines)[1]) for name in DISTRICTS]
    here = shapely.union_all([shapely.Polygon(np.reshape(r, (-1, 2)) * [1, -1]) for r in rings]).buffer(2)
    houses = shapely.union_all([g for g in shapes(out, "buildings") if g.intersects(here)]).buffer(OFF_WALL)
    rails = [shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in json.loads((out / "roads.json").read_text())["segments"] if s["t"] == "rail"]
    rails = shapely.union_all([r for r in rails if r.intersects(here)]).buffer(OFF_RAILS)
    elsewhere = [shapely.LineString(np.reshape(l, (-1, 2)) / 10) for n in ("park", "cemetery") for l in json.loads((out / f"{n}-hedges.json").read_text())["hedges"]]  # those layers have them already
    found = {}
    for kind, name in KINDS.items():
        lines = np.array(list(surveyed(pathlib.Path(raw), name)))
        lines = shapely.intersection(lines[shapely.intersects(lines, here)], here)
        lines = shapely.difference(lines, rails.union(houses) if kind == "fence" else houses)
        found[kind] = [g.simplify(0.15) for g in shapely.get_parts(lines) if g.geom_type == "LineString"]
    walls = once(found["wall"])
    beside = shapely.union_all(found["fence"]).buffer(TWICE)
    hedges = [p for g in once(found["hedge"], elsewhere) for p in shapely.get_parts(g.difference(shapely.union_all(walls).buffer(HEDGE))) if p.geom_type == "LineString" and p.length >= SHORTEST]
    grown = shapely.union_all(hedges).buffer(HEDGE)
    kept = {"wall": [], "topped": []}
    for g in walls:
        for kind, part in (("topped", g.intersection(beside)), ("wall", g.difference(beside))):
            kept[kind] += [p for p in shapely.get_parts(part) if p.geom_type == "LineString" and p.length >= SHORTEST]
    kept["fence"] = [p for g in once(found["fence"], walls) for p in shapely.get_parts(g.difference(grown)) if p.geom_type == "LineString" and p.length >= SHORTEST]
    kept["hedge"] = hedges
    data = {k: sorted([int(v) for v in np.round(np.array(g.coords)[:, :2] * 10).ravel()] for g in v) for k, v in kept.items()}
    path = out / "plot-lines.json"
    path.write_text("{" + ",\n".join(f'"{k}":[\n' + ",\n".join(json.dumps(l, separators=(",", ":")) for l in v) + "]" for k, v in data.items()) + "}\n")
    print(", ".join(f"{k} {len(v)} ({sum(g.length for g in v):.0f} m)" for k, v in kept.items()), f"{path.stat().st_size / 1e3:.0f} kB")


if __name__ == "__main__":
    main(*sys.argv[1:])
