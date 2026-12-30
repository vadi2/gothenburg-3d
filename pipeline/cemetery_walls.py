"""The walls of the cemeteries, and the fences on their edges, from the City of Gothenburg's survey (T46). src/features/cemetery-walls.js draws them.

Usage: python3 -I pipeline/cemetery_walls.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP (lines "Mur" with the height of the top, and "Staket", with that of the foot only) and Höjdmodell (the ground), Göteborgs Stad, CC0, no account needed.
What a wall is made of is not in it: MADE_OF, after the City Museum's inventories of the cemeteries (docs/reference/cemetery-walls.md).
Writes cemetery-walls.json, all in decimetres:
  walls:  [{s: what it is made of, t: thickness, p: [x, y, top, high, low, ...], f: the kind of fence that stands on it, e: 1 on the edge of the cemetery}]
  fences: [{s: kind, p: [x, y, ...]}]
top is above the quays, the game's y = 0; high and low say how far that is above the ground on the higher and on the lower side.
"""
import json, pathlib, sys

import numpy as np
import shapefile, shapely, tifffile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from cemetery_hedges import CEMETERY, surveyed
from measure_heights import CELL, M_LAT, M_LON, NORTH, ORIGIN, TO_CITY, TO_MAP, WEST, download

QUAY = 2.0    # m above the sea that is y = 0 in the game: as in build_terrain.py, which needs more packages
EDGE = 5      # m outside the outline on the map that still belongs to the cemetery
SHORTEST = 2  # m
TWIN = 1.3    # m: the survey draws both faces of a wall; two lines closer than this are one wall
LOWEST = 0.25 # m above the lower side: less than that is a kerb
HIGHEST = 4.2 # m
PLINTH = 0.5  # m
BUILT = shapely.box(-3017, -3109, -3004, -3068)  # the white wall by the two chapels is part of their model (src/features/landmarks/lukas-markus-chapels.js)
RAILING = shapely.LineString([(1217, 198), (1190, 151), (1164, 111), (1172, 104)]).buffer(4)  # iron, on a kerb of granite, along the younger part of Stampen's
ASIDE = 2.5   # m from the wall to where the ground is measured
# (a place in the cemetery, what its walls are made of). Where nothing is known: rough blocks, as everywhere else around here.
MADE_OF = [((-3128, 685), "rubble"), ((-3185, 55), "blocks"), ((-2551, -1616), "rubble"), ((1823, -966), "rubble"), ((2689, 861), "blocks")]
# Stampen's cemetery has a different wall on each side: (two ends of the side, what it is made of, the fence on it).
# The top of the plinth reads up to 3.5 m above the ground, which neither the inventory nor the old wall beside it bears out: PLINTH instead.
STAMPEN = [((1217, 198), (1325, 384), "brick", None), ((1325, 384), (1452, 308), "plinth", "railing"), ((1170, 105), (1322, 83), "ashlar", None)]


flat = lambda p: shapely.LineString(p[:, :2])
outline = lambda r: shapely.make_valid(shapely.Polygon(np.reshape(r[0], (-1, 2)) / 10))
dm = lambda rows: [int(v) for v in np.round(rows * 10).ravel()]


def lines3(raw, kind):
    """The survey's lines of a kind as arrays of [x, y on the map in metres, height above the sea]."""
    next(surveyed(raw, kind))  # fetches the files
    r = shapefile.Reader(str(raw / "city" / "markdetaljer.shp"), encoding="utf-8")
    for i, rec in enumerate(r.iterRecords(fields=["typ"])):
        if rec["typ"] == kind:
            s = r.shape(i)
            lon, lat = TO_MAP.transform(*np.array(s.points)[:, :2].T)
            at = np.c_[(lon - ORIGIN[0]) * M_LON, (lat - ORIGIN[1]) * M_LAT, s.z]
            yield from (p for p in np.split(at, list(s.parts)[1:]) if len(p) > 1)


def thin(p, flat=0.1, high=0.12):
    """Leaves out the corners that change neither the line nor its height."""
    if len(p) < 3:
        return p
    d = p[-1, :2] - p[0, :2]
    t = np.clip((p[:, :2] - p[0, :2]) @ d / max(d @ d, 1e-9), 0, 1)
    off = p[:, :3] - (p[0, :3] + t[:, None] * (p[-1, :3] - p[0, :3]))
    far = np.maximum(np.hypot(off[:, 0], off[:, 1]) / flat, np.abs(off[:, 2]) / high)
    k = int(far.argmax())
    return p[[0, -1]] if far[k] < 1 else np.vstack([thin(p[:k + 1], flat, high)[:-1], thin(p[k:], flat, high)])


def dense(p, step=2.0):
    out = [p[:1]]
    for a, b in zip(p[:-1], p[1:]):
        n = max(1, round(np.hypot(*(b - a)[:2]) / step))
        out.append(a + (b - a) * (np.arange(1, n + 1) / n)[:, None])
    return np.vstack(out)


def across(p):
    d = np.gradient(p[:, :2], axis=0)
    return np.c_[-d[:, 1], d[:, 0]] / np.maximum(np.hypot(*d.T), 1e-6)[:, None]


def cut(p, area):
    """The parts of a line inside an area. The height goes along."""
    for g in shapely.get_parts(shapely.intersection(shapely.LineString(p), area)):
        if g.geom_type == "LineString" and g.length > 0.3:
            yield shapely.get_coordinates(g, include_z=True)


def opened(lines):
    """Both faces of a wall are often one outline, back to where it began: that is cut in two at its ends."""
    for p in lines:
        g = shapely.LineString(p[:, :2])
        if g.length < 2 * SHORTEST or np.hypot(*(p[0] - p[-1])[:2]) > TWIN or 2 * shapely.Polygon(p[:, :2]).buffer(0).area / g.length > TWIN:
            yield p
            continue
        q = dense(p)
        i = np.hypot(*(q[:, :2] - q[:, :2].mean(0)).T).argmax()
        q = np.roll(q[:-1], -i, axis=0)
        k = np.hypot(*(q[:, :2] - q[0, :2]).T).argmax()
        yield q[:k + 1]
        yield np.vstack([q[k:], q[:1]])


def single(lines):
    """One line for each wall: the longest first; the second face gives the thickness and is dropped."""
    kept, twins = [], []
    for p in sorted(lines, key=lambda p: -flat(p).length):
        g = flat(p)
        near = [i for i, (k, _) in enumerate(kept) if k.dwithin(g, TWIN)]
        rest = list(cut(p, shapely.difference(g.envelope.buffer(9), shapely.union_all([kept[i][0] for i in near]).buffer(TWIN)))) if near else [p]
        for i in near:
            twins[i].append(g)
        for q in rest:
            if flat(q).length >= SHORTEST:
                kept.append((flat(q), q))
                twins.append([])
    for (g, p), faces in zip(kept, twins):
        p, thick = dense(p), 0.5
        if faces:
            to = shapely.get_coordinates(shapely.shortest_line(shapely.points(p[:, :2]), shapely.union_all(faces)))[1::2]
            off = ((to - p[:, :2]) * across(p)).sum(1)
            real = (np.abs(off) > 0.2) & (np.abs(off) < TWIN)
            if real.mean() > 0.4:
                thick = float(np.median(np.abs(off[real])))
                p[:, :2] += across(p) * np.median(off[real]) / 2  # to the middle of the wall
        yield p, float(np.clip(thick, 0.3, 1))


def beside(tiles, west, north):
    """A function that says how high the ground is on the lower and on the higher side of a wall, m above the sea. tiles: the height model, its first corner at west, north."""
    def ground(x, y):
        e, n = TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] + y / M_LAT)
        return tiles[np.clip(((north - n) / CELL).astype(int), 0, tiles.shape[0] - 1), np.clip(((e - west) / CELL).astype(int), 0, tiles.shape[1] - 1)]

    def sides(p):
        n = across(p) * ASIDE
        a, b = ground(*(p[:, :2] + n).T), ground(*(p[:, :2] - n).T)
        return np.minimum(a, b), np.maximum(a, b)
    return sides


def ground_beside(raw):
    """beside() in the city's height model."""
    download(raw / "city")
    return beside(np.vstack([tifffile.imread(raw / "city" / f"ground-{k}.tif") for k in "ns"]).astype(float), WEST, NORTH)


def packed(p, thick, made, sides, edge, fence=None):
    """A wall as it stands in the layer, or None if it is a kerb or no wall."""
    low, high = sides(p)
    drop, rise = p[:, 2] - low, p[:, 2] - high
    if made != "ashlar" and not LOWEST < np.median(drop) < HIGHEST:
        return None
    if made == "plinth":
        p[:, 2], rise, drop = high + PLINTH, np.full(len(p), PLINTH), high + PLINTH - low
    rows = thin(np.c_[p, rise, drop])
    rows[:, 2] -= QUAY
    g = flat(p)
    return {"s": made, "t": round(thick * 10), "p": dm(rows)} | ({"f": fence} if fence else {}) | ({"e": 1} if g.intersection(edge).length > g.length / 2 else {})


def main(raw="data-raw", out="public/data"):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    sides = ground_beside(raw)
    yards = [outline(l["r"]) for l in json.loads((out / "landuse.json").read_text())["landuse"] if l["c"] in CEMETERY]
    houses = np.array([outline(b["r"]) for b in json.loads((out / "buildings.json").read_text())["buildings"]])
    land = shapely.union_all(yards).buffer(EDGE)
    houses = shapely.union_all(houses[shapely.intersects(houses, land)]).buffer(0.6)
    area, edge = land.difference(houses).difference(BUILT), shapely.union_all([y.boundary for y in yards]).buffer(EDGE)
    got = {k: [q for p in lines3(raw, k) if shapely.LineString(p).intersects(area) for q in cut(p, area)] for k in ("Mur", "Staket")}
    fence_lines = shapely.union_all([flat(p) for p in got["Staket"]])

    walls, along = [], []
    for p, thick in single(opened(got["Mur"])):
        g = flat(p)
        q = g.interpolate(0.5, normalized=True)
        yard = min(yards, key=lambda y: y.distance(q))
        made, fence = next((m for at, m in MADE_OF if yard.buffer(60).contains(shapely.Point(at))), "blocks"), None
        for a, b, m, f in STAMPEN:
            if shapely.LineString([a, b]).buffer(4).contains(q):
                made, fence = m, f
        if made != "brick" and fence is None and g.intersection(fence_lines.buffer(0.8)).length > 0.6 * g.length:
            fence = "mesh"
        wall = packed(p, thick, made, sides, edge, fence)
        if wall:
            along.append(g)
            walls.append(wall)

    fences, free = [], edge.difference(shapely.union_all(along).buffer(1.2))
    for p in (q for p in got["Staket"] for q in cut(p, free)):
        g = flat(p)
        if g.length < SHORTEST:
            continue
        if g.within(RAILING):
            low, high = sides(p)
            rows = thin(np.c_[p[:, :2], high + PLINTH - QUAY, np.full(len(p), PLINTH), high + PLINTH - low])
            walls.append({"s": "curb", "t": 4, "p": dm(rows), "f": "railing", "e": 1})
        else:
            fences.append({"s": "mesh", "p": dm(thin(p, high=99)[:, :2])})
    path = out / "cemetery-walls.json"
    path.write_text(json.dumps({"walls": sorted(walls, key=lambda w: w["p"]), "fences": sorted(fences, key=lambda f: f["p"])}, separators=(",", ":")))
    km = lambda rows, n: sum(np.hypot(*np.diff(np.reshape(r["p"], (-1, n))[:, :2], axis=0).T).sum() for r in rows) / 1e4
    print(f"{len(walls)} walls, {km(walls, 5):.1f} km; {len(fences)} fences, {km(fences, 2):.1f} km; {path.stat().st_size / 1e3:.0f} kB")
    for made in sorted({w["s"] for w in walls}):
        rows = [w for w in walls if w["s"] == made]
        h = np.concatenate([np.reshape(w["p"], (-1, 5))[:, 3:] for w in rows]) / 10
        print(f"  {made}: {km(rows, 5):.2f} km, thickness {np.median([w['t'] for w in rows]) / 10}, above the higher side {np.percentile(h[:, 0], [10, 50, 90]).round(2)}, the lower {np.percentile(h[:, 1], [10, 50, 90]).round(2)}; {km([w for w in rows if 'f' in w], 5):.2f} km with a fence on it")


if __name__ == "__main__":
    main(*sys.argv[1:])
