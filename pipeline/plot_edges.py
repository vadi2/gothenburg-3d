"""Walls, fences and hedges round the plots, from the City of Gothenburg's survey (T55, T57). src/yards/surveyed-edges.js sets them out.

Usage: python3 -I pipeline/plot_edges.py [RAW_DIR] [DATA_DIR] [DISTRICT ...]    (defaults: data-raw public/data and every district below; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP by Göteborgs Stad, CC0, no account needed: lines of the types "Mur", "Staket" and "Häck"; for the height of walls the laser-scanned ground, Höjdmodell 2022, CC0 as well.
In the districts set to VILLAS or ALL the edges of villa plots are not invented any more (src/yards/plots.js). To add one, change its line in DISTRICTS and run this with its name (without a name it does them all: 8 minutes, much memory).

Writes plot-edges.json: {district: {area: [x, y, x, y, ...], wall: [[high, x, y, x, y, ...], ...], fence: [[steel, x, y, ...], ...], hedge: [[x, y, ...], ...]}}, all in decimetres.
high: how high the wall stands over the ground, as the mean of both sides, because the game's hill runs smoothly from the one to the other; 0 = not measured.
steel: 1 for a fence far from any villa, a guess at what it is made of.
Every district is worked out by itself, and what changes in one never touches a line of another: so pull requests for two districts merge by themselves. That is also why
those not surveyed yet have their place in the file, and why the names of different sessions have a line between them here.
"""
import json, pathlib, re, sys, urllib.request

import numpy as np
import shapely, tifffile

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from cemetery_hedges import surveyed
from measure_heights import M_LAT, M_LON, ORIGIN, SITE, TO_CITY

VILLAS, ALL = "villas", "all"  # which fences: those near villas only (the long ones stand along motorways and railways), or also those far from them and those that stand on a wall
DISTRICTS = {  # of src/ui/map/districts.js. None: not from the survey yet
    # T51
    "Johanneberg": None,
    "Landala": None,
    "Landala Egnahem": None,
    # T52
    "Norra Guldheden": None,
    "Guldheden": None,
    "Änggården": None,
    # T53
    "Krokslätt": None,
    # T54
    "Skår": VILLAS,
    "Kallebäck": VILLAS,
    # T55
    "Överås": ALL,
    "Kärralund": ALL,
    # T56
    "Kålltorp": None,
    "Torpa": None,
    "Björkekärr": None,
    # T57
    "Högsbotorp": ALL,
    "Högsbohöjd": ALL,
    "Grimmered": ALL,
}
BESIDE = 0.8  # m from the middle of a wall to where the ground is read
LOW, HIGH = 0.3, 1.6  # m, of a wall
CELL = 0.5  # m, of the scanned ground
# Outlines in metres east and north, corner by corner, of what draws its own fences: the atrium houses of Högsbohöjd (src/features/landmarks/hogsbohojd-atrium.js)
OWN_FENCES = [[-3271, -4013, -3020, -4057, -3034, -4135, -3285, -4091]]
KINDS = {"wall": "Mur", "fence": "Staket", "hedge": "Häck"}
SHORTEST = 1.0  # m
VILLA_KINDS = {"detached", "house", "semidetached_house", "terrace", "bungalow"}
LEFT_OUT = shapely.union_all([
    shapely.box(2080, -2030, 2270, -1740),  # by Kallebäcksmotet, where the city blurs its aerial photo, and the works yard beside it: nothing is added there (docs/reference/skar.md)
    shapely.box(2594, -2534, 2633, -2490),  # a parking deck whose wall stands in src/features/kalleback-decks.js
])
SMALL = 250  # m2: a house without a kind on the map that is smaller is taken for a villa
PLOT = 25  # m from a villa: further off a fence is one of steel along a track or a sports ground, not one of a garden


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


def district(raw, out, land, every_fence, houses):
    """Its walls, fences and hedges as rows of the file."""
    near = [(c, g) for c, g in houses if g.dwithin(land, PLOT)]
    walls_of_houses = shapely.union_all([g for _, g in near]).buffer(0.4)
    gardens = shapely.union_all([g.buffer(PLOT) for c, g in near if c in VILLA_KINDS])
    homes = shapely.union_all([gardens, *(g.buffer(PLOT) for c, g in near if c in (None, "residential") and g.area < SMALL)])
    height = ground(raw, land.bounds)
    layer = lambda name, key: json.loads((out / f"{name}.json").read_text())[key]
    clear_of = lambda lines, others, by: pieces(shapely.difference(lines, shapely.union_all([g for g in others if g.intersects(land)]).buffer(by)))
    shapely.prepare(land)
    data = {}
    for name, kind in KINDS.items():
        lines = pieces(shapely.intersection([g for g in surveyed(raw, kind, True) if land.intersects(g)], land & gardens if name == "fence" and not every_fence else land))
        lines = once(pieces(shapely.difference([g.simplify(0.2) for g in lines], walls_of_houses | LEFT_OUT)), 0.8)
        if name == "wall":  # those round cemeteries come from cemetery-walls.json, five numbers a point
            lines = clear_of(lines, [shapely.LineString(np.reshape(w["p"], (-1, 5))[:, :2] / 10) for w in layer("cemetery-walls", "walls")], 1)
        if name == "fence" and not every_fence:  # on top of a wall it would stand in the middle of the stones
            lines = clear_of(lines, data["wall"], 0.5)
        if name == "fence":
            lines = clear_of(lines, [shapely.Polygon(np.reshape(o, (-1, 2))) for o in OWN_FENCES], 0)
        if name == "hedge":  # those of parks and cemeteries are set out from layers of their own (cemetery_hedges.py)
            lines = clear_of(lines, [shapely.LineString(np.reshape(p, (-1, 2)) / 10) for f in ("park-hedges", "cemetery-hedges") for p in layer(f, "hedges")], 1)
        data[name] = sorted(lines, key=lambda g: g.coords[0])
    first = {"wall": lambda g: [round(10 * min(HIGH, max(LOW, wall_height(g, height))))], "fence": lambda g: [int(g.disjoint(homes))], "hedge": lambda g: []}
    return {name: [first[name](g) + flat(g) for g in lines] for name, lines in data.items()}


def flat(line):
    return [int(v) for v in np.round(np.array(line.coords)[:, :2] * 10).ravel()]


def text(block):
    """One item a line."""
    row = lambda v: json.dumps(v, separators=(",", ":"))
    return "{" + ",\n".join(f'"{key}":' + (row(v) if key == "area" else "[\n" + ",\n".join(map(row, v)) + "\n]") for key, v in block.items()) + "}"


def main(raw="data-raw", out="public/data", *names):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    if wrong := [n for n in names if not DISTRICTS.get(n)]:
        raise SystemExit(f"Not set to VILLAS or ALL in DISTRICTS: {', '.join(wrong)}")
    file = out / "plot-edges.json"
    blocks = json.loads(file.read_text()) if names else {}
    if names and (gone := [n for n, fences in DISTRICTS.items() if fences and n not in names and not blocks.get(n)]):
        raise SystemExit(f"{file} has nothing for {', '.join(gone)}: take the file of main first, or name them too")
    outlines = dict(re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (ROOT.parent / "src/ui/map/districts.js").read_text()))
    houses = [(b.get("c"), shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10))) for b in json.loads((out / "buildings.json").read_text())["buildings"]]
    for n in names or [n for n, fences in DISTRICTS.items() if fences]:
        land = shapely.Polygon(np.reshape([int(v) for v in outlines[n].split(",")], (-1, 2)) * [1, -1])
        blocks[n] = {"area": flat(land.exterior), **district(raw, out, land, DISTRICTS[n] == ALL, houses)}
        print(n + ": " + ", ".join(f"{len(blocks[n][kind])} {kind}s" for kind in KINDS))
    file.write_text("{\n" + "\n,\n".join(f'"{n}":\n' + text(blocks.get(n, {})) for n in DISTRICTS) + "\n}\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
