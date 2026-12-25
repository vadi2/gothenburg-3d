"""Walls, fences and hedges round the plots, from the City of Gothenburg's survey (T42, T55, T57). src/yards/surveyed-edges.js sets them out.

Usage: python3 -I pipeline/plot_edges.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP by Göteborgs Stad, CC0, no account needed: lines of the types "Mur", "Staket" and "Häck"; for the height of walls the laser-scanned ground, Höjdmodell 2022, CC0 as well.
Writes plot-edges.json: {areas: [[x, y, x, y, ...]], wall: [...], fence: [...], hedge: [...]} in decimetres, all lists of points, and high: [how high each
wall stands over the ground, as the mean of both sides, because the game's hill runs smoothly from the one to the other; 0 = not measured],
smooth: [1 for a wall of smooth blocks], iron: [1 for a fence that is an iron railing]. In the areas,
districts of src/ui/map/districts.js, the edges of villa plots are not invented any more (src/yards/plots.js). To add one, put its name in DISTRICTS and run this again.
Put it in MEASURED instead for the real height of its walls, in OURS to leave out walls beside motorways, railways, bridges and the river as well, and in ALL_FENCES (which are measured as well) for all its fences: also those far from villas and those that stand on a wall.
In the districts of INNER only what stands near homes is kept, and nothing that the game draws from another source: see drawn_inner().
"""
import json, pathlib, re, sys, urllib.request

import numpy as np
import shapely, tifffile

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from cemetery_hedges import surveyed
from measure_heights import M_LAT, M_LON, ORIGIN, SITE, TO_CITY

INNER = ["Haga", "Linnéstaden", "Annedal", "Vasastaden", "Masthugget", "Stigberget", "Majorna", "Olskroken", "Redbergslid"]  # the yards between blocks of flats: T42
RAILED = ["Johanneberg", "Landala", "Landala Egnahem"]  # here the fences further from villas are iron railings
ALL_FENCES = ["Grimmered", "Högsbohöjd", "Högsbotorp", "Kålltorp", *INNER, *RAILED]  # elsewhere only those near villas: the long ones stand along motorways and railways
# T28's. In these the walls beside motorways, railways, bridges and the river are left out: there the survey calls the edges of ramps, bridges, platforms and quays walls too
OURS = ["Kyrkbyn", "Jättesten", "Kärrdalen", "Slätta Damm", "Brunnsbo", "Sanna", "Kungsladugård", "Härlanda", "Lunden", "Bagaregården",
        "Kvillebäcken", "Rambergsstaden", "Gamlestaden", "Eriksberg", "Lindholmen", "Svartedalen", "Hagen"]
CLEAR = {"motorway": 14, "trunk": 14, "standard_gauge": 9}  # m from the middle of the lanes or the track
BRIDGE, FOOTBRIDGE = 8, 3  # m, the same for every other street or track on a bridge, and for a path
QUAY = 6  # m from the water of the river and the docks: quays have walls of their own
ON_FOOT = {"footway", "cycleway", "path", "steps", "pedestrian"}
MEASURED = [*ALL_FENCES, "Skår", "Kallebäck", *OURS]
# Only this far west and east of a district, in m: the rest is industry, docks and motorway junctions
PART = {"Kvillebäcken": (-9999, -1260), "Gamlestaden": (2290, 9999)}
SMOOTH = [(-259, 1440, 300, 1840), (420, 1500, 760, 2360)]  # m east and south: Landala of the 1970s and the campus have walls of smooth blocks, but not Landala Egnahem
OFF_RAILS = 7  # m: there, fences between tracks belong to the tram
DISTRICTS = ["Överås", "Kärralund", "Torpa", *MEASURED]
# No garden walls, though the survey calls them walls, in m east and north: the pit of the turntable at Torpa's roundhouse, under the tracks, and an underpass at Gamlestadsvägen.
NOT_HERE = shapely.union_all([shapely.Point(3086, 2022).buffer(14), shapely.Point(2496, 1867).buffer(11)])
# Outlines in metres east and north, corner by corner, of what draws its own fences: the atrium houses of Högsbohöjd (src/features/landmarks/hogsbohojd-atrium.js)
OWN_FENCES = [[-3271, -4013, -3020, -4057, -3034, -4135, -3285, -4091]]
BESIDE = 0.8  # m from the middle of a wall to where the ground is read
LOW, HIGH = 0.3, 1.6  # m, of a wall
CELL = 0.5  # m, of the scanned ground
KINDS = {"wall": "Mur", "fence": "Staket", "hedge": "Häck"}
SHORTEST = 1.0  # m
VILLAS = {"detached", "house", "semidetached_house", "terrace", "bungalow"}
HOMES = VILLAS | {"apartments", "residential", "dormitory"}
OWN = [(-655, -954, 25), (-814, -833, 20), (-130, -876, 20)]  # x, y, m: Dickson's house, the fountain on Järntorget and a café draw their own
COTTAGE = 14  # m2, as in src/yards/allotments.js: smaller ones are sheds
PRESCHOOL = 2.5  # m from the outline of its yard: there the game puts a fence of its own
LEFT_OUT = shapely.union_all([
    shapely.box(2080, -2030, 2270, -1740),  # by Kallebäcksmotet, where the city blurs its aerial photo, and the works yard beside it: nothing is added there (docs/reference/skar.md)
    shapely.box(2594, -2534, 2633, -2490),  # a parking deck whose wall stands in src/features/kalleback-decks.js
    shapely.box(-3330, -1010, -3312, -957),  # the solid beams of the old slipway at Eriksberg
])
# Works, tracks and Gullbergsmotet between the homes of Olskroken and Gamlestaden, with the edges of Brunnsbo and Torpa: no walls there, hedges only
WORKS = shapely.Polygon([(1500, 1700), (1500, 2520), (2262, 2520), (2262, 2225), (2420, 2232), (2800, 2225), (2800, 1885), (2680, 1860), (2480, 1820), (2300, 1800)])
PLOT = 25  # m from a villa: further off a fence is the high one of a sports ground, not one of a garden


def pieces(geoms):
    return [p for g in geoms for p in shapely.get_parts(shapely.line_merge(g)) if p.geom_type == "LineString" and p.length >= SHORTEST]


def tiles(g, box=None):
    """g cut into pieces with few corners, for less()."""
    x0, y0, x1, y1 = box or g.bounds
    if shapely.get_num_coordinates(g) < 200 or x1 - x0 < 20:
        return list(shapely.get_parts(g))
    x, y = (x0 + x1) / 2, (y0 + y1) / 2
    quarters = [(x0, y0, x, y), (x, y0, x1, y), (x0, y, x, y1), (x, y, x1, y1)]
    return [p for q in quarters for part in [shapely.intersection(g, shapely.box(*q))] if not part.is_empty for p in tiles(part, q)]


def less(lines, area, cut=shapely.difference):
    """The lines without what lies in the area, or with shapely.intersection only that. Each looks only at the ground round it: against the whole of a city's houses one line takes 50 ms."""
    ground = np.array([p for p in tiles(area) if p.geom_type == "Polygon"])
    tree = shapely.STRtree(ground)
    return [cut(g, shapely.union_all(ground[tree.query(g, "intersects")])) for g in lines]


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
    fences = here([line(f["p"]) for f in cemetery["fences"] + read("park-fences")["fences"]]).buffer(1)
    hedges = here([line(p) for f in ("park-hedges", "cemetery-hedges") for p in read(f)["hedges"]]).buffer(1)  # cemetery_hedges.py
    return {"wall": walls, "fence": allotments | walls | fences | preschools, "hedge": allotments | hedges}


def drawn_inner(out, land):
    """(for walls, for fences): what else the game draws in the inner city: bridges, what runs along highways and quays, single landmarks, the ground round pitches."""
    read = lambda f: json.loads((out / f"{f}.json").read_text())
    ring = lambda p: shapely.make_valid(shapely.Polygon(np.reshape(p, (-1, 2)) / 10))
    segments = [(s, shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10)) for s in read("roads")["segments"] if len(s["p"]) >= 4 and s["t"] != "water" and not s.get("tu")]
    segments = [(s, g, s.get("w", 100) / 20) for s, g in segments if g.intersects(land)]
    both = [g.buffer(half + 2.5) for s, g, half in segments if s.get("br")]
    fast = [(g, half) for s, g, half in segments if s["c"] in ("motorway", "trunk", "motorway_link", "trunk_link")]
    both += [g.buffer(half + 1.5) for g, half in fast]  # the guard rail stands at 0.6 m; a wall further off is one of its own
    both += [shapely.Point(x, y).buffer(r) for x, y, r in OWN]
    water = [g for w in read("water")["water"] if w.get("r") and w["c"] in ("strait", "river", "canal") and (g := ring(w["r"][0])).intersects(land)]
    pitches = [ring(o["r"][0]).boundary.buffer(3) for o in read("landuse")["landuse"] if o["c"] == "pitch"]
    both = shapely.union_all(both + [g.buffer(2) for g in water])
    return both, shapely.union_all([both, *(g.buffer(8) for g in water), *(g.buffer(half + 5) for g, half in fast), *(g for g in pitches if g.intersects(land))])


def main(raw="data-raw", out="public/data"):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    outlines = dict(re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", (ROOT.parent / "src/ui/map/districts.js").read_text()))
    def outline(n):
        west, east = PART.get(n, (-9999, 9999))
        return shapely.Polygon(np.reshape([int(v) for v in outlines[n].split(",")], (-1, 2)) * [1, -1]) & shapely.box(west, -9999, east, 9999)
    areas, exact = [outline(n) for n in DISTRICTS], [outline(n) for n in MEASURED]
    land = shapely.union_all(areas) - NOT_HERE
    houses = [(b.get("c"), shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10))) for b in json.loads((out / "buildings.json").read_text())["buildings"]]
    houses = [(c, g) for c, g in houses if g.dwithin(land, PLOT)]
    walls_of_houses = shapely.union_all([g for _, g in houses]).buffer(0.4)
    gardens = shapely.union_all([g.buffer(PLOT) for c, g in houses if c in VILLAS])
    everywhere = shapely.union_all([outline(n) for n in ALL_FENCES])
    inner = shapely.union_all([outline(n) for n in INNER]) - shapely.union_all([outline(n) for n in DISTRICTS if n not in INNER])  # a few outlines overlap
    homes = shapely.union_all([g.buffer(PLOT) for c, g in houses if c is None or c in HOMES])
    others = {}
    for name, there in zip(("wall", "fence"), drawn_inner(out, inner)):
        others[name] = (inner - homes) | (inner & there)
    railed, egnahem = shapely.union_all([outline(n) for n in RAILED]), outline("Landala Egnahem")
    tracks = [shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10) for s in json.loads((out / "roads.json").read_text())["segments"] if s["t"] == "rail"]
    tracks = shapely.union_all([g for g in tracks if g.intersects(railed)]).buffer(OFF_RAILS) & railed
    shapely.prepare(land)
    elsewhere = drawn_elsewhere(out, land, houses)
    segments = json.loads((out / "roads.json").read_text())["segments"]
    segments = [s for s in segments if not s.get("tu") and (s.get("c") in CLEAR or s.get("br"))]  # over a tunnel there are gardens
    traffic = [shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10).buffer(CLEAR.get(s.get("c"), FOOTBRIDGE if s.get("c") in ON_FOOT else BRIDGE)) for s in segments]
    water = [shapely.make_valid(shapely.Polygon(np.reshape(w["r"][0], (-1, 2)) / 10)) for w in json.loads((out / "water.json").read_text())["water"] if w.get("r") and w["c"] in ("strait", "river", "canal")]
    elsewhere["wall"] |= shapely.union_all(traffic + [g.buffer(QUAY) for g in water]) & shapely.union_all([outline(n) for n in OURS]) | WORKS
    data = {"areas": [g.exterior for g in areas]}
    for name, kind in KINDS.items():
        lines = [g for g in surveyed(raw, kind, True) if land.intersects(g)]
        lines = pieces(less(lines, gardens | everywhere if name == "fence" else land, shapely.intersection))
        if name == "fence":
            lines = pieces(less(lines, shapely.union_all([shapely.Polygon(np.reshape(o, (-1, 2))) for o in OWN_FENCES])))
        lines = once(pieces(less([g.simplify(0.2) for g in lines], walls_of_houses | LEFT_OUT)), 0.8)
        if name == "fence":  # on top of a wall it would stand in the middle of the stones
            lines = pieces(less(lines, shapely.union_all(data["wall"]).buffer(0.5) - everywhere))
        lines = pieces(less(lines, elsewhere[name]))
        lines = pieces(less(lines, others.get(name, others["wall"])))
        if name == "fence":
            iron = pieces(less(lines, railed - gardens - tracks, shapely.intersection))
            lines = pieces(less(lines, railed - gardens)) + iron
            iron = {id(g) for g in iron}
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
