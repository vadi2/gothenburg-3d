"""Walls, fences and hedges round the plots, from the City of Gothenburg's survey (T51, T55, T57). src/yards/surveyed-edges.js sets them out.

Usage: python3 -I pipeline/plot_edges.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP by Göteborgs Stad, CC0, no account needed: lines of the types "Mur", "Staket" and "Häck"; for the height of walls the laser-scanned ground, Höjdmodell 2022, CC0 as well.
Writes plot-edges.json: {areas: [[x, y, x, y, ...]], wall: [...], fence: [...], hedge: [...]} in decimetres, all lists of points, and high: [how high each
wall stands over the ground, as the mean of both sides, because the game's hill runs smoothly from the one to the other; 0 = not measured],
smooth: [1 for a wall of smooth blocks], iron: [1 for a fence that is an iron railing]. In the areas,
districts of src/ui/map/districts.js, the edges of villa plots are not invented any more (src/yards/plots.js). To add one, put its name in DISTRICTS and run this again.
Put it in MEASURED too for the real height of its walls, and in ALL_FENCES (which are measured as well) for all its fences: also those far from villas and those that stand on a wall.
"""
import json, pathlib, re, sys, urllib.request

import numpy as np
import shapely, tifffile

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from cemetery_hedges import surveyed
from measure_heights import M_LAT, M_LON, ORIGIN, SITE, TO_CITY

RAILED = ["Johanneberg", "Landala", "Landala Egnahem"]  # here the fences further from villas are iron railings
ALL_FENCES = ["Grimmered", "Högsbohöjd", "Högsbotorp", *RAILED]  # elsewhere only those near villas: the long ones stand along motorways and railways
MEASURED = [*ALL_FENCES, "Skår", "Kallebäck"]
SMOOTH = [(-259, 1440, 300, 1840), (420, 1500, 760, 2360)]  # m east and south: Landala of the 1970s and the campus have walls of smooth blocks, but not Landala Egnahem
OFF_RAILS = 7  # m: there, fences between tracks belong to the tram
DISTRICTS = ["Överås", "Kärralund", *MEASURED]
# Outlines in metres east and north, corner by corner, of what draws its own fences: the atrium houses of Högsbohöjd (src/features/landmarks/hogsbohojd-atrium.js)
OWN_FENCES = [[-3271, -4013, -3020, -4057, -3034, -4135, -3285, -4091]]
BESIDE = 0.8  # m from the middle of a wall to where the ground is read
LOW, HIGH = 0.3, 1.6  # m, of a wall
CELL = 0.5  # m, of the scanned ground
KINDS = {"wall": "Mur", "fence": "Staket", "hedge": "Häck"}
SHORTEST = 1.0  # m
VILLAS = {"detached", "house", "semidetached_house", "terrace", "bungalow"}
LEFT_OUT = shapely.union_all([
    shapely.box(2080, -2030, 2270, -1740),  # by Kallebäcksmotet, where the city blurs its aerial photo, and the works yard beside it: nothing is added there (docs/reference/skar.md)
    shapely.box(2594, -2534, 2633, -2490),  # a parking deck whose wall stands in src/features/kalleback-decks.js
])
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


def ground(raw, box):
    """height(x, y) of the laser-scanned ground, in metres of the game."""
    file = raw / ("ground-%d-%d-%d-%d.tif" % tuple(box))
    (w, s), (e, n) = (TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] + y / M_LAT) for x, y in (box[:2], box[2:]))
    w, s, e, n = int(w) - 20, int(s) - 20, int(e) + 20, int(n) + 20
    if not file.exists():
        url = (f"{SITE}/services/hojdmodell/wcs/v2?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=hojdmodell-v2__hojdgrid"
               f"&FORMAT=image/tiff&SUBSET=E({w},{e})&SUBSET=N({s},{n})")
        file.write_bytes(urllib.request.urlopen(url, timeout=300).read())
    grid = tifffile.imread(file)
    if grid.shape != (round((n - s) / CELL), round((e - w) / CELL)):
        raise SystemExit(f"{file}: {grid.shape} values for {n - s} x {e - w} m")

    def height(xy):
        a, b = TO_CITY.transform(ORIGIN[0] + xy[:, 0] / M_LON, ORIGIN[1] + xy[:, 1] / M_LAT)
        return grid[np.clip(((n - b) / CELL).astype(int), 0, grid.shape[0] - 1), np.clip(((a - w) / CELL).astype(int), 0, grid.shape[1] - 1)]
    return height


def wall_height(g, height):
    """Top of the wall over the ground, as the mean of both sides; the middle one of the values along it. The points of g have the top as their z."""
    many = max(2, int(g.length / 0.5))
    at = np.array([g.interpolate((i + 0.5) / many, normalized=True).coords[0] for i in range(many)])
    on = np.array([g.interpolate(min(1, (i + 0.6) / many), normalized=True).coords[0][:2] for i in range(many)]) - at[:, :2]
    side = np.c_[-on[:, 1], on[:, 0]] / np.maximum(np.hypot(*on.T), 1e-6)[:, None] * BESIDE
    return float(np.median(at[:, 2] - (height(at[:, :2] + side) + height(at[:, :2] - side)) / 2))


def main(raw="data-raw", out="public/data"):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    outlines = dict(re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (ROOT.parent / "src/ui/map/districts.js").read_text()))
    outline = lambda n: shapely.Polygon(np.reshape([int(v) for v in outlines[n].split(",")], (-1, 2)) * [1, -1])
    areas, exact = [outline(n) for n in DISTRICTS], [outline(n) for n in MEASURED]
    land = shapely.union_all(areas)
    houses = [(b.get("c"), shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10))) for b in json.loads((out / "buildings.json").read_text())["buildings"]]
    houses = [(c, g) for c, g in houses if g.intersects(land)]
    walls_of_houses = shapely.union_all([g for _, g in houses]).buffer(0.4)
    gardens = shapely.union_all([g.buffer(PLOT) for c, g in houses if c in VILLAS])
    everywhere = shapely.union_all([outline(n) for n in ALL_FENCES])
    railed, egnahem = shapely.union_all([outline(n) for n in RAILED]), outline("Landala Egnahem")
    tracks = [shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in json.loads((out / "roads.json").read_text())["segments"] if s["t"] == "rail"]
    tracks = shapely.union_all([g for g in tracks if g.intersects(railed)]).buffer(OFF_RAILS) & railed
    shapely.prepare(land)
    data = {"areas": [g.exterior for g in areas]}
    for name, kind in KINDS.items():
        lines = [g for g in surveyed(raw, kind, True) if land.intersects(g)]
        lines = pieces(shapely.intersection(lines, gardens | everywhere if name == "fence" else land))
        if name == "fence":
            lines = pieces(shapely.difference(lines, shapely.union_all([shapely.Polygon(np.reshape(o, (-1, 2))) for o in OWN_FENCES])))
        lines = once(pieces(shapely.difference([g.simplify(0.2) for g in lines], walls_of_houses | LEFT_OUT)), 0.8)
        if name == "wall":  # those round cemeteries come from cemetery-walls.json, five numbers a point
            others = [shapely.LineString(np.reshape(w["p"], (-1, 5))[:, :2] / 10) for w in json.loads((out / "cemetery-walls.json").read_text())["walls"]]
            lines = pieces(shapely.difference(lines, shapely.union_all([g for g in others if g.intersects(land)]).buffer(1)))
        if name == "fence":  # on top of a wall it would stand in the middle of the stones
            lines = pieces(shapely.difference(lines, shapely.union_all(data["wall"]).buffer(0.5) - everywhere))
            iron = pieces(shapely.intersection(lines, railed - gardens - tracks))
            lines = pieces(shapely.difference(lines, railed - gardens)) + iron
            iron = {id(g) for g in iron}
        if name == "hedge":  # those of parks and cemeteries are set out from layers of their own (cemetery_hedges.py)
            others = [shapely.LineString(np.reshape(p, (-1, 2)) / 10) for f in ("park-hedges", "cemetery-hedges") for p in json.loads((out / f"{f}.json").read_text())["hedges"]]
            lines = pieces(shapely.difference(lines, shapely.union_all([g for g in others if g.intersects(land)]).buffer(1)))
        data[name] = sorted(lines, key=lambda g: g.coords[0])
        if name == "fence":
            is_iron = [int(id(g) in iron) for g in data[name]]
        print(f"{name}: {len(lines)}, {sum(g.length for g in lines) / 1000:.1f} km")
    smooth = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in SMOOTH]) - egnahem
    data["high"] = [0] * len(data["wall"])
    for g in exact:
        height = ground(raw, g.bounds)
        for i, w in enumerate(data["wall"]):
            if g.contains(w.interpolate(0.5, normalized=True)):
                data["high"][i] = round(10 * min(HIGH, max(LOW, wall_height(w, height))))
    rows = [f'"{name}":[\n' + ",\n".join(json.dumps([int(v) for v in np.round(np.array(g.coords)[:, :2] * 10).ravel()], separators=(",", ":")) for g in lines) + "\n]" for name, lines in data.items() if name != "high"]
    lists = {"high": data["high"], "smooth": [int(smooth.contains(g.centroid)) for g in data["wall"]], "iron": is_iron}
    rows += [f'"{name}":{json.dumps(values, separators=(",", ":"))}' for name, values in lists.items()]
    (out / "plot-edges.json").write_text("{" + ",\n".join(rows) + "}\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
