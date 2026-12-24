"""Fences, hedges and walls between the houses of Grimmered, Högsbohöjd and Högsbotorp, from the city's survey (T57).
src/yards/surveyed.js sets them up in place of the invented ones of plots.js.

Usage: python3 -I pipeline/surveyed_yards.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely, tifffile)
Source, both by Göteborgs Stad, CC0, no account needed: Baskarta SHP (lines of the types "Staket", "Häck", "Mur") and Höjdmodell 2022.
Writes surveyed-yards.json: {edges: [{k, p, h?, up?}]}, all in decimetres, x east, y north.
  k     fence, hedge or wall
  h     of a wall: how far its top stands over the ground, the mean of both sides, because the game's hill runs smoothly from the one to the other
  up    of a fence on a wall: the height of that wall
"""
import json, pathlib, re, sys, urllib.request, zipfile

import numpy as np
import shapefile, shapely, tifffile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from measure_heights import M_LAT, M_LON, ORIGIN, Remote, SITE, TO_CITY, TO_MAP
import pack

PLACES = ("Grimmered", "Högsbohöjd", "Högsbotorp")
KINDS = {"Staket": "fence", "Häck": "hedge", "Mur": "wall"}
SHORTEST = 1.0               # m
BESIDE = 0.8                 # m from the middle of a wall to where the ground is read
LOW, HIGH = 0.3, 1.6         # m, of a wall
ON_WALL = 0.45               # m: a fence this near to a wall stands on it
TWICE = 0.6                  # m: a second line of the same kind this near is the other side of the same thing
CELL = 0.5                   # m


def outlines():
    """The districts as the game draws them; a smaller one that lies in a larger one is cut out of it."""
    text = (pathlib.Path(__file__).resolve().parent.parent / "src/ui/map/districts.js").read_text()
    found = {n: shapely.make_valid(shapely.Polygon(np.array(json.loads(f"[{p}]")).reshape(-1, 2) * [1, -1]))
             for n, p in re.findall(r"\['([^']+)', \[([-\d,. ]+)\]", text)}
    out = []
    for n in PLACES:
        less = [g for o, g in found.items() if g.area < found[n].area and o not in PLACES]
        out.append(found[n] - shapely.union_all(less))
    return shapely.union_all(out)


def ground(raw, box):
    """height(x, y) of the laser-scanned ground, in metres of the game."""
    file = raw / "ground-yards.tif"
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


def lines(raw, area):
    """(kind, points x, y, height above the sea) of every line of the survey in the area."""
    folder, names = raw / "city", [f"markdetaljer.{e}" for e in ("shx", "dbf", "shp")]
    folder.mkdir(parents=True, exist_ok=True)
    if not all((folder / n).exists() for n in names):
        with zipfile.ZipFile(Remote(f"{SITE}/downloads/baskarta/baskarta_shp_v2.zip")) as z:
            for n in names:
                (folder / n).write_bytes(z.read(n))
    x0, y0, x1, y1 = area.bounds
    edge = [TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] + y / M_LAT) for x, y in ((x0, y0), (x1, y1))]
    for r in shapefile.Reader(str(folder / "markdetaljer.shp"), encoding="utf-8").iterShapeRecords(bbox=(*edge[0], *edge[1])):
        lon, lat = TO_MAP.transform(*np.array(r.shape.points)[:, :2].T)
        at = np.c_[(lon - ORIGIN[0]) * M_LON, (lat - ORIGIN[1]) * M_LAT, r.shape.z]
        for part in np.split(at, list(r.shape.parts)[1:]):
            if len(part) > 1 and area.contains(shapely.Point(part[:, :2].mean(0))):
                yield r.record["typ"], part


def once(found):
    """Without what is drawn twice, once for each side."""
    kept = []
    for g in sorted(found, key=lambda g: -g.length):
        near = [k for k in kept if k.dwithin(g, TWICE)]
        rest = g.difference(shapely.union_all(near).buffer(TWICE)) if near else g
        kept += [p for p in shapely.get_parts(rest) if p.geom_type == "LineString" and p.length >= SHORTEST]
    return kept


def wall_height(g, height):
    """Top of the wall over the ground, as the mean of both sides; the middle one of the values along it. The points of g have the top as their z."""
    many = max(2, int(g.length / 0.5))
    at = np.array([g.interpolate((i + 0.5) / many, normalized=True).coords[0] for i in range(many)])
    on = np.array([g.interpolate(min(1, (i + 0.6) / many), normalized=True).coords[0][:2] for i in range(many)]) - at[:, :2]
    side = np.c_[-on[:, 1], on[:, 0]] / np.maximum(np.hypot(*on.T), 1e-6)[:, None] * BESIDE
    return float(np.median(at[:, 2] - (height(at[:, :2] + side) + height(at[:, :2] - side)) / 2))


def main(raw="data-raw", out="public/data"):
    raw, area, found = pathlib.Path(raw), outlines(), {}
    for kind, p in lines(raw, area):
        found.setdefault(kind, []).append(shapely.LineString(p))
    height, dm = ground(raw, area.bounds), lambda g: [int(v) for v in np.round(np.array(g.coords)[:, :2] * 10).ravel()]
    walls = [(g, wall_height(g, height)) for g in once(found["Mur"])]
    top = shapely.STRtree([g for g, _ in walls])
    edges = []
    for name, kind in KINDS.items():
        for g in (g for g, _ in walls) if kind == "wall" else once(found[name]):
            e = {"k": kind, "p": dm(g.simplify(0.15))}
            if kind == "wall":
                e["h"] = round(10 * min(HIGH, max(LOW, walls[top.nearest(g)][1])))
            elif kind == "fence":
                i, half = top.nearest(g), g.interpolate(0.5, normalized=True)
                if walls[i][0].distance(half) < ON_WALL:
                    e["up"] = round(10 * min(HIGH, max(LOW, walls[i][1])))
            edges.append(e)
    edges.sort(key=lambda e: (e["p"][0], e["p"][1], e["k"]))
    (pathlib.Path(out) / "surveyed-yards.json").write_text(pack.in_lines({"edges": edges}), encoding="utf-8")
    h = np.array([v for _, v in walls])
    print("walls over the ground, m:", np.round(np.percentile(h, [5, 25, 50, 75, 95]), 2))
    for k in KINDS.values():
        print(k, sum(e["k"] == k for e in edges), f"{sum(shapely.LineString(np.reshape(e['p'], (-1, 2)) / 10).length for e in edges if e['k'] == k) / 1000:.1f} km")
    print("fences on walls", sum("up" in e for e in edges))


if __name__ == "__main__":
    main(*sys.argv[1:])
