"""Walls, fences and hedges round the plots, from the City of Gothenburg's survey (T55). src/yards/surveyed-edges.js sets them out.

Usage: python3 -I pipeline/plot_edges.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely)
Source: Baskarta SHP by Göteborgs Stad, CC0, no account needed: lines of the types "Mur", "Staket" and "Häck".
Writes plot-edges.json: {areas: [[x, y, x, y, ...]], wall: [...], fence: [...], railing: [...], topped: [...], hedge: [...], blocks: [...]} in decimetres, all lists of points. In the areas,
districts of src/ui/map/districts.js, the edges of villa plots are not invented any more (src/yards/plots.js). To add one, put its name in DISTRICTS and run this again.
"""
import json, pathlib, re, sys

import numpy as np
import shapely

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from cemetery_hedges import surveyed

DISTRICTS = ["Överås", "Kärralund", "Johanneberg", "Landala", "Landala Egnahem"]
RAILED = ["Johanneberg", "Landala", "Landala Egnahem"]  # here the fences further from villas are iron railings, also on top of walls
SMOOTH = [(-259, 1440, 300, 1840), (420, 1500, 760, 2360)]  # m east and south: Landala of the 1970s and the campus have walls of smooth blocks, but not Landala Egnahem
OFF_RAILS = 7  # m: fences between tracks belong to the tram
KINDS = {"wall": "Mur", "fence": "Staket", "hedge": "Häck"}
SHORTEST = 1.0  # m
VILLAS = {"detached", "house", "semidetached_house", "terrace", "bungalow"}
PLOT = 25  # m from a villa: further off a fence is the high one of a sports ground, not one of a garden


def pieces(geoms):
    return [p for g in geoms for p in shapely.get_parts(shapely.line_merge(g)) if p.geom_type == "LineString" and p.length >= SHORTEST]


def cells(g, more=0):
    """The squares of 20 m that the box round g touches, and `more` squares further on every side."""
    x0, y0, x1, y1 = (int(v // 20) for v in g.bounds)
    return [(i, j) for i in range(x0 - more, x1 + more + 1) for j in range(y0 - more, y1 + more + 1)]


def once(lines, apart):
    """The survey draws walls and many hedges twice, once for each side: what runs within `apart` metres of a longer line is left out."""
    kept, tree = [], {}
    for g in sorted(lines, key=lambda g: (-g.length, g.coords[0])):
        near = {id(k): k for c in cells(g, 1) for k in tree.get(c, ()) if k.dwithin(g, apart)}
        for p in pieces([g.difference(shapely.union_all(list(near.values())).buffer(apart))]) if near else [g]:
            kept.append(p)
            for cell in cells(p):
                tree.setdefault(cell, []).append(p)
    return kept


def railings(fences, walls, gardens, closed, railed):
    """The fences that are not among those of `gardens`: those that stand free, and those on top of a wall."""
    lines = once(pieces(shapely.difference([g.simplify(0.2) for g in fences], closed)), 0.8)
    walls, gardens = (shapely.union_all([g for g in lines if g.intersects(railed)]).buffer(0.8) for lines in (walls, gardens))
    return pieces(shapely.difference(lines, walls.union(gardens))), pieces(shapely.difference(shapely.intersection(lines, walls), gardens))


def main(raw="data-raw", out="public/data"):
    out = pathlib.Path(out)
    outlines = dict(re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (ROOT.parent / "src/ui/map/districts.js").read_text()))
    areas = [shapely.Polygon(np.reshape([int(v) for v in outlines[n].split(",")], (-1, 2)) * [1, -1]) for n in DISTRICTS]
    land = shapely.union_all(areas)
    houses = [(b.get("c"), shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10))) for b in json.loads((out / "buildings.json").read_text())["buildings"]]
    houses = [(c, g) for c, g in houses if g.intersects(land)]
    walls_of_houses = shapely.union_all([g for _, g in houses]).buffer(0.4)
    gardens = shapely.union_all([g.buffer(PLOT) for c, g in houses if c in VILLAS])
    railed = shapely.union_all([areas[DISTRICTS.index(n)] for n in RAILED])
    tracks = [shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in json.loads((out / "roads.json").read_text())["segments"] if s["t"] == "rail"]
    tracks = shapely.union_all([g for g in tracks if g.intersects(railed)]).buffer(OFF_RAILS)
    shapely.prepare(land)
    data = {"areas": [g.exterior for g in areas]}
    for name, kind in KINDS.items():
        lines = [g for g in surveyed(pathlib.Path(raw), kind) if land.intersects(g)]
        found = shapely.intersection(lines, railed)
        lines = pieces(shapely.intersection(lines, gardens if name == "fence" else land))
        lines = once(pieces(shapely.difference([g.simplify(0.2) for g in lines], walls_of_houses)), 0.8)
        if name == "fence":  # on top of a wall it would stand in the middle of the stones
            lines = pieces(shapely.difference(lines, shapely.union_all(data["wall"]).buffer(0.5)))
            data["railing"], data["topped"] = railings(found, data["wall"], lines, walls_of_houses.union(tracks), railed)
        if name == "hedge":  # those of parks and cemeteries are set out from layers of their own (cemetery_hedges.py)
            others = [shapely.LineString(np.reshape(p, (-1, 2)) / 10) for f in ("park-hedges", "cemetery-hedges") for p in json.loads((out / f"{f}.json").read_text())["hedges"]]
            lines = pieces(shapely.difference(lines, shapely.union_all([g for g in others if g.intersects(land)]).buffer(1)))
        data[name] = sorted(lines, key=lambda g: g.coords[0])
        print(f"{name}: {len(lines)}, {sum(g.length for g in lines) / 1000:.1f} km")
    smooth = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in SMOOTH]).difference(areas[DISTRICTS.index("Landala Egnahem")])
    data["blocks"] = [g for g in data["wall"] if smooth.contains(g.centroid)]
    data["wall"] = [g for g in data["wall"] if not smooth.contains(g.centroid)]
    rows = [f'"{name}":[\n' + ",\n".join(json.dumps([int(v) for v in np.round(np.array(g.coords) * 10).ravel()], separators=(",", ":")) for g in lines) + "\n]" for name, lines in data.items()]
    (out / "plot-edges.json").write_text("{" + ",\n".join(rows) + "}\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
