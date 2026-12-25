"""Walls, fences and hedges round the plots, from the City of Gothenburg's survey (T51, T52, T55, T57). src/yards/surveyed-edges.js sets them out.

To add a district: set its line in DISTRICTS to VILLAS, ALL or RAILED, then python3 -I pipeline/plot_edges.py data-raw public/data "Its Name".
Two pull requests that each add one merge by themselves: every district has its own part of the file, worked out from nothing but its own ground.

Usage: python3 -I pipeline/plot_edges.py [RAW_DIR] [DATA_DIR] [DISTRICT ...]    (defaults: data-raw public/data and every district below: a minute, and six more the first time for the ground; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP by Göteborgs Stad, CC0, no account needed: lines of the types "Mur", "Staket" and "Häck"; for the height of walls the laser-scanned ground, Höjdmodell 2022, CC0 as well.
In these districts of src/ui/map/districts.js the edges of villa plots are not invented any more (src/yards/plots.js).

Writes plot-edges.json: {district: {area: [x, y, x, y, ...], wall, blocks, fence, steel, railing, hedge: [[x, y, x, y, ...], ...]}}, all in decimetres. blocks: walls of smooth
blocks; steel: fences of steel mesh, a guess for those far from any villa; railing: of iron. Before the points of a wall, and of one of blocks, comes how high it stands over the
ground, as the mean of both sides, because the game's hill runs smoothly from the one to the other.
"""
import json, pathlib, re, sys, urllib.request

import numpy as np
import shapely, tifffile

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from cemetery_hedges import surveyed
from measure_heights import M_LAT, M_LON, ORIGIN, SITE, TO_CITY

VILLAS, ALL, RAILED = "villas", "all", "railed"  # which fences: only those near villas (the long ones stand along motorways and railways); all, also those on a wall, and of steel far from villas; or there iron railings
DISTRICTS = {  # None: not from the survey yet. The names of different sessions have a line between them, so that two pull requests never change lines that touch
    # T51
    "Johanneberg": RAILED,
    "Landala": RAILED,
    "Landala Egnahem": RAILED,
    # T52
    "Norra Guldheden": ALL,
    "Guldheden": ALL,
    "Änggården": ALL,
    # T53
    "Krokslätt": None,
    # T54
    "Skår": VILLAS,
    "Kallebäck": VILLAS,
    # T55
    "Överås": ALL,
    "Kärralund": ALL,
    # T56
    "Kålltorp": ALL,
    "Torpa": VILLAS,
    "Björkekärr": None,
    # T57
    "Högsbotorp": ALL,
    "Högsbohöjd": ALL,
    "Grimmered": ALL,
    # T28
    "Kyrkbyn": VILLAS,
    "Jättesten": VILLAS,
    "Kärrdalen": VILLAS,
    "Slätta Damm": VILLAS,
    "Brunnsbo": VILLAS,
    "Sanna": VILLAS,
    "Kungsladugård": VILLAS,
    "Härlanda": VILLAS,
    "Lunden": VILLAS,
    "Bagaregården": VILLAS,
}
SMOOTH = [(-259, 1440, 300, 1840), (420, 1500, 760, 2360)]  # m east and south: Landala of the 1970s and the campus have walls of smooth blocks, but not Landala Egnahem
OFF_RAILS = 7  # m: in the districts with railings, fences between tracks belong to the tram
# No garden walls, though the survey calls them walls, in m east and north: the pit of the turntable at Torpa's roundhouse, under the tracks, and an underpass at Gamlestadsvägen.
NOT_HERE = shapely.union_all([shapely.Point(3086, 2022).buffer(14), shapely.Point(2496, 1867).buffer(11)])
# Outlines in metres east and north, corner by corner, of what draws its own fences: the atrium houses of Högsbohöjd (src/features/landmarks/hogsbohojd-atrium.js)
OWN_FENCES = [[-3271, -4013, -3020, -4057, -3034, -4135, -3285, -4091]]
IRON = shapely.box(-1700, -3440, -1555, -3178)  # m east and north: Slottsskogsvallen, whose fences are railings of iron
CAGED = {"Norra Guldheden", "Guldheden", "Änggården"}  # here the high fences round pitches stay with park_fences.py: these are too low for them
TRACK = shapely.box(-1700, -3400, -1555, -3222)  # but not round its track
WHITE = shapely.box(-1636, -3378, -1618, -3366)  # the way in through its rows, whose walls src/features/landmarks/slottsskogsvallen.js draws
BESIDE = 0.8  # m from the middle of a wall to where the ground is read
LOW, HIGH = 0.3, 1.6  # m, of a wall
CELL = 0.5  # m, of the scanned ground
KINDS = {"wall": "Mur", "fence": "Staket", "hedge": "Häck"}
SHORTEST = 1.0  # m
VILLA_KINDS = {"detached", "house", "semidetached_house", "terrace", "bungalow"}
COTTAGE = 14  # m2, as in src/yards/allotments.js: smaller ones are sheds
PRESCHOOL = 2.5  # m from the outline of its yard: there the game puts a fence of its own
LEFT_OUT = shapely.union_all([
    shapely.box(2080, -2030, 2270, -1740),  # by Kallebäcksmotet, where the city blurs its aerial photo, and the works yard beside it: nothing is added there (docs/reference/skar.md)
    shapely.box(2594, -2534, 2633, -2490),  # a parking deck whose wall stands in src/features/kalleback-decks.js
])
SMALL = 250  # m2: a house without a kind on the map that is smaller is taken for a villa
PLOT = 25  # m from a villa: further off a fence is one of steel along a track or a sports ground, not one of a garden


def pieces(geoms):
    return [p for g in geoms for p in shapely.get_parts(shapely.line_merge(g)) if p.geom_type == "LineString" and p.length >= SHORTEST]


def cut(lines, area, keep):
    """The lines within `area` (keep) or outside it, in pieces. Each is cut only against the parts of the area that it touches: against all at once, ten districts took half an hour."""
    parts = shapely.get_parts(area)
    tree, near = shapely.STRtree(parts), {}
    for line, part in tree.query(lines, "intersects").T if len(lines) else ():
        near.setdefault(line, []).append(parts[part])
    act = shapely.intersection if keep else shapely.difference
    return pieces([act(g, shapely.union_all(near[i])) if i in near else g for i, g in enumerate(lines) if i in near or not keep])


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


def drawn_elsewhere(out, land, houses):
    """{kind of line: ground where the game already has it from another source}."""
    read = lambda name: json.loads((out / f"{name}.json").read_text())
    here = lambda geoms: shapely.union_all([g for g in geoms if g.intersects(land)])
    line = lambda p, step=2: shapely.LineString(np.reshape(p, (-1, step))[:, :2] / 10)
    use = read("landuse")["landuse"]
    yards = lambda kind: [shapely.make_valid(shapely.Polygon(np.reshape(a["r"][0], (-1, 2)) / 10)) for a in use if a["c"] == kind]
    cottages = shapely.STRtree([g.centroid for _, g in houses if g.area >= COTTAGE])
    allotments = here([g for g in yards("allotments") if len(cottages.query(g, "contains")) > 2]).buffer(1)  # src/yards/allotments.js lays out hedges and gates between cottages
    preschools = here([g.boundary for g in yards("kindergarten")]).buffer(PRESCHOOL)  # src/yards/preschool.js
    cemetery = read("cemetery-walls")  # cemetery_walls.py; five numbers for each point of a wall
    walls = here([line(w["p"], 5) for w in cemetery["walls"]]).buffer(1)
    fences = here([line(f["p"]) for f in cemetery["fences"]]).buffer(1)
    hedges = here([line(p) for f in ("park-hedges", "cemetery-hedges") for p in read(f)["hedges"]]).buffer(1)  # cemetery_hedges.py
    return {"wall": walls, "fence": allotments | walls | fences | preschools, "hedge": allotments | hedges}


def district(raw, out, name, land, houses, survey):
    """Its walls, fences and hedges as rows of the file."""
    setting = DISTRICTS[name]
    near = [(c, g) for c, g in houses if g.dwithin(land, PLOT)]
    walls_of_houses = shapely.union_all([g for _, g in near]).buffer(0.4)
    gardens = shapely.union_all([g.buffer(PLOT) for c, g in near if c in VILLA_KINDS])
    elsewhere, height = drawn_elsewhere(out, land, near), ground(raw, land.bounds)
    data = {}
    shapely.prepare(land)
    for kind in KINDS:
        lines = [g for g in survey[kind] if land.intersects(g)]
        lines = cut(lines, land & gardens if kind == "fence" and setting == VILLAS else land, True)
        if kind == "fence":
            lines = cut(lines, shapely.union_all([shapely.Polygon(np.reshape(o, (-1, 2))) for o in OWN_FENCES]), False)
            if name in CAGED:
                high = [shapely.LineString(np.reshape(f["p"], (-1, 2)) / 10) for f in json.loads((out / "park-fences.json").read_text())["fences"] if f["h"] > 12]
                lines = cut(lines, shapely.union_all([g for g in high if g.dwithin(land, 1) and not TRACK.contains(g)]).buffer(0.8), False)
        lines = once(cut([g.simplify(0.2) for g in lines], walls_of_houses | LEFT_OUT, False), 0.8)
        if kind == "fence" and setting == VILLAS:  # on top of a wall it would stand in the middle of the stones
            lines = cut(lines, shapely.union_all(data["wall"]).buffer(0.5), False)
        data[kind] = cut(lines, elsewhere[kind], False)
    data["steel"], data["railing"], data["blocks"] = [], [], []
    if setting == ALL:
        homes = shapely.union_all([gardens, *(g.buffer(PLOT) for c, g in near if c in (None, "residential") and g.area < SMALL)])
        data["steel"] = [g for g in data["fence"] if g.disjoint(homes)]
        data["fence"] = [g for g in data["fence"] if not g.disjoint(homes)]
        data["railing"] = [g for kind in ("fence", "steel") for g in data[kind] if IRON.contains(g.centroid)]
        for kind in ("fence", "steel"):
            data[kind] = [g for g in data[kind] if not IRON.contains(g.centroid)]
    if setting == RAILED:
        tracks = [shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in json.loads((out / "roads.json").read_text())["segments"] if s["t"] == "rail"]
        data["railing"] = cut(cut(data["fence"], gardens, False), shapely.union_all([g for g in tracks if g.dwithin(land, OFF_RAILS)]).buffer(OFF_RAILS), False)
        data["fence"] = cut(data["fence"], gardens, True)
    if name != "Landala Egnahem":
        smooth = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in SMOOTH])
        data["wall"] = [g for g in data["wall"] if not WHITE.contains(g.centroid)]
        data["blocks"] = [g for g in data["wall"] if smooth.contains(g.centroid)]
        data["wall"] = [g for g in data["wall"] if not smooth.contains(g.centroid)]
    high = lambda g: [round(10 * min(HIGH, max(LOW, wall_height(g, height))))]
    return {kind: [(high(g) if kind in ("wall", "blocks") else []) + flat(g) for g in sorted(data[kind], key=lambda g: g.coords[0])] for kind in ("wall", "blocks", "fence", "steel", "railing", "hedge")}


def flat(line):
    return [int(v) for v in np.round(np.array(line.coords)[:, :2] * 10).ravel()]


def text(block):
    """One item a line."""
    row = lambda v: json.dumps(v, separators=(",", ":"))
    return "{" + ",\n".join(f'"{key}":' + (row(v) if key == "area" else "[\n" + ",\n".join(map(row, v)) + "\n]") for key, v in block.items()) + "}"


def main(raw="data-raw", out="public/data", *names):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    if wrong := [n for n in names if not DISTRICTS.get(n)]:
        raise SystemExit(f"Not set to VILLAS, ALL or RAILED in DISTRICTS: {', '.join(wrong)}")
    file = out / "plot-edges.json"
    blocks = json.loads(file.read_text()) if names else {}
    if names and (gone := [n for n, setting in DISTRICTS.items() if setting and n not in names and not blocks.get(n)]):
        raise SystemExit(f"{file} has nothing for {', '.join(gone)}: take the file of main first, or name them too")
    outlines = dict(re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (ROOT.parent / "src/ui/map/districts.js").read_text()))
    outlines = {n: shapely.make_valid(shapely.Polygon(np.reshape([int(v) for v in outlines[n].split(",")], (-1, 2)) * [1, -1])) for n, setting in DISTRICTS.items() if setting}
    houses = [(b.get("c"), shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10))) for b in json.loads((out / "buildings.json").read_text())["buildings"]]
    survey = {kind: list(surveyed(raw, word, True)) for kind, word in KINDS.items()}
    for n in names or outlines:
        whole = outlines[n]
        land = whole - NOT_HERE - shapely.union_all([g for g in outlines.values() if g.area < whole.area])  # where two overlap, the smaller one has it: after adding a small one, run the one round it again
        blocks[n] = {"area": flat(whole.exterior), **district(raw, out, n, land, houses, survey)}
        print(n + ": " + ", ".join(f"{len(rows)} {kind}" for kind, rows in blocks[n].items() if kind != "area"), flush=True)
    file.write_text("{\n" + "\n,\n".join(f'"{n}":\n' + text(blocks.get(n, {})) for n in DISTRICTS) + "\n}\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
