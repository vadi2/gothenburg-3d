"""Measure how high the eaves of every house are, from the city's own three-dimensional base map (T44).

Usage: python3 -I pipeline/measure_heights.py data-raw/city public/data   writes pipeline/heights.json
Then:  python3 -I pipeline/set_heights.py public/data                     (needs only that file, not the download)

Sources, both by Göteborgs Stad, CC0, no account needed (docs/reference/heights.md):
  Baskarta SHP   roof outlines drawn from aerial photographs, each corner with its height above the sea
  Höjdmodell     the ground without houses, laser-scanned in 2022, asked for at one value every 2 m
Only what is needed is fetched: 38 MB out of the 700 MB zip file, and 67 MB of ground. Needs pyproj, pyshp, tifffile.

A roof outline runs along the eaves, round all parts of a house, and each corner has the height of its own part; the ridge is not on
the map. So every spot of a house gets the height of the nearest piece of edge, and the house that of its middle square metre: a stair
tower or a porch does not count. Heights are given above the foot of the wall as extrude.js places it.
"""
import collections, json, math, pathlib, sys, urllib.request, zipfile, io
import numpy as np
import pyproj, shapefile, shapely, tifffile

ORIGIN = (11.9668, 57.7072)  # as in build_city.py
M_LAT = 111_320.0
M_LON = M_LAT * math.cos(math.radians(ORIGIN[1]))
SITE = "https://opengeodata.goteborg.se"
WEST, EAST, SOUTH, MIDDLE, NORTH, CELL = 143900, 151900, 6394400, 6397900, 6401400, 2  # EPSG:3007
REACH = (-4100, -4300), (3900, 2700)  # m of the game: the roofs that are read
TO_MAP = pyproj.Transformer.from_crs(3007, 4326, always_xy=True)
TO_CITY = pyproj.Transformer.from_crs(4326, 3007, always_xy=True)
LEAST, HUT = 1.8, 60  # m: lower "roofs" are decks and cellars; m2: smaller ones are drawn as sheds, see extrude.js


class Remote(io.RawIOBase):
    """A file on a server, read in pieces."""
    PIECE = 1 << 22

    def __init__(self, url):
        self.url, self.at, self.held = url, 0, (None, b"")
        self.size = int(self.fetch(0, 0)[1].split("/")[1])

    def fetch(self, a, b):
        with urllib.request.urlopen(urllib.request.Request(self.url, headers={"Range": f"bytes={a}-{b}"}), timeout=60) as r:
            return r.read(), r.headers["Content-Range"]

    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.at

    def seek(self, to, whence=0):
        self.at = to + (0, self.at, self.size)[whence]
        return self.at

    def read(self, n=-1):
        n, out = self.size - self.at if n < 0 else n, b""
        while n > 0 and self.at < self.size:
            i = self.at // self.PIECE
            if self.held[0] != i:
                self.held = i, self.fetch(i * self.PIECE, min(self.size, (i + 1) * self.PIECE) - 1)[0]
            part = self.held[1][self.at - i * self.PIECE:][:n]
            out, n, self.at = out + part, n - len(part), self.at + len(part)
        return out


def layer(raw, name):
    """A layer of the city's base map, taken out of the archive on its server."""
    raw.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(Remote(f"{SITE}/downloads/baskarta/baskarta_shp_v2.zip")) as z:
        for part in ("shx", "dbf", "shp"):
            (raw / f"{name}.{part}").write_bytes(z.read(f"{name}.{part}"))


def outlines(raw):
    if not (raw / "byggnad_l.shp").exists():
        layer(raw, "byggnad_l")


def download(raw):
    outlines(raw)
    for name, a, b in (("ground-n.tif", MIDDLE, NORTH), ("ground-s.tif", SOUTH, MIDDLE)):  # in one piece the answer is cut short
        if not (raw / name).exists():
            url = (f"{SITE}/services/hojdmodell/wcs/v2?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=hojdmodell-v2__hojdgrid"
                   f"&FORMAT=image/tiff&SCALEFACTOR={0.5 / CELL}&SUBSET=E({WEST},{EAST})&SUBSET=N({a},{b})")
            (raw / name).write_bytes(urllib.request.urlopen(url, timeout=120).read())


def outline(b):
    rings = [np.array(r).reshape(-1, 2) / 10 for r in b["r"]]
    return shapely.make_valid(shapely.Polygon(rings[0], rings[1:]))


def contours(raw):
    """The lines of every roof in metres of the game: corners [x, y, height above the sea]. They end where the roof meets a higher house."""
    edge = [TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] + y / M_LAT) for x, y in REACH]
    for s in shapefile.Reader(str(raw / "byggnad_l.shp"), encoding="utf-8").iterShapeRecords(bbox=(*edge[0], *edge[1])):
        if s.record["typ"] == "Takkonturer":
            lon, lat = TO_MAP.transform(*np.array(s.shape.points)[:, :2].T)
            yield np.c_[(lon - ORIGIN[0]) * M_LON, (lat - ORIGIN[1]) * M_LAT, s.shape.z]


def roofs(raw):
    """Every roof outline: polygons, and their corners as in contours()."""
    shapes, corners = [], []
    for c in contours(raw):
        if len(c) < 4:
            continue
        p = shapely.make_valid(shapely.Polygon(c[:, :2]))
        if p.area > 3:
            shapes.append(p)
            corners.append(c)
    return np.array(shapes), corners


def nearest_edge(points, c):
    """The height of the roof's edge at the place nearest to each point. Edges that jump from one part of a house to another do not count."""
    a, d = c[:-1], np.diff(c, axis=0)
    length = np.hypot(d[:, 0], d[:, 1])
    keep = (length > 0.05) & (np.abs(d[:, 2]) < np.maximum(0.3, length))
    if not keep.any():
        return np.full(len(points), np.median(c[:, 2]))
    a, d, length = a[keep], d[keep], length[keep]
    rel = points[:, None] - a[None, :, :2]
    t = np.clip((rel * d[None, :, :2]).sum(2) / length ** 2, 0, 1)
    k = np.hypot(rel[..., 0] - t * d[:, 0], rel[..., 1] - t * d[:, 1]).argmin(1)
    i = np.arange(len(points))
    return a[k, 2] + t[i, k] * d[k, 2]


def inner_points(house, area):
    """About a hundred points spread over a house, fewer over a shed."""
    x0, y0, x1, y1 = house.bounds
    step = max(0.8, math.sqrt(area / 100))
    x, y = np.meshgrid(np.arange(x0 + step / 2, x1, step), np.arange(y0 + step / 2, y1, step))
    p = np.c_[x.ravel(), y.ravel()]
    return p[shapely.contains_xy(house, p[:, 0], p[:, 1])]


def lift(lo, hi, h, area):
    """How far above the lowest corner the walls begin, for eaves `h` above it: as `base` in src/buildings/extrude.js."""
    drop = hi - lo
    return drop * 0.6 if h < 6 and area < HUT else 0 if h < 3 else drop if drop < 2 else min(max(2, drop * 0.6), 5)


def measure(buildings, raw, above_sea=False, spread=None):
    """{index: metres from the foot of the wall to the eaves} of the buildings the map shows a roof for. above_sea: metres from the sea instead.
    spread: a dict that gets, for each of them, how far apart the edges over the middle half of the house lie, in metres: over half a metre it has parts of different height."""
    ground = np.vstack([tifffile.imread(raw / f"ground-{k}.tif") for k in "ns"])
    houses = np.array([outline(b) for b in buildings])
    area = shapely.area(houses)
    shapes, corners = roofs(raw)
    size = shapely.area(shapes)
    over = collections.defaultdict(list)
    for i, k in zip(*shapely.STRtree(shapes).query(houses, "intersects")):
        over[i].append(k)
    upon = collections.defaultdict(list)  # smaller houses on a wide one: homes on top of their garage
    for i, k in zip(*shapely.STRtree(houses).query(houses, "intersects")):
        if area[k] < area[i] and not buildings[k].get("mh"):
            upon[i].append(k)
    out = {}
    for i, near in over.items():
        points = inner_points(houses[i], area[i])
        for k in upon[i]:
            points = points[~shapely.contains_xy(houses[k], points[:, 0], points[:, 1])]
        if buildings[i].get("mh") or not len(points):
            continue
        top = np.full(len(points), np.nan)
        for k in sorted(near, key=lambda k: -size[k]):  # an outline inside another one is a part of its own
            on = shapely.contains_xy(shapes[k], points[:, 0], points[:, 1])
            if on.any():
                top[on] = nearest_edge(points[on], corners[k])
        top = top[~np.isnan(top)]
        if len(top) < len(points) / 2:
            continue
        if spread is not None:
            spread[int(i)] = float(np.subtract(*np.percentile(top, [75, 25])))
        z = float(np.percentile(top, 40))  # just below the middle: some outlines climb to the ridge at the gables
        x, y = np.array(buildings[i]["r"][0]).reshape(-1, 2).T / 10
        x, y = TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] + y / M_LAT)
        g = ground[np.clip((NORTH - y) / CELL, 0, len(ground) - 1).astype(int), np.clip((x - WEST) / CELL, 0, ground.shape[1] - 1).astype(int)]
        g = g[g > -100]
        if len(g):
            lo, hi = float(g.min()), float(g.max())
            h = z if above_sea else z - lo - lift(lo, hi, z - lo, area[i])
            if h >= LEAST:
                out[int(i)] = h
    return out


def middle(b):
    """The middle of the box around a house, dm: what a line in heights.json is found by."""
    r = b["r"][0]
    return [(min(v) + max(v)) // 2 for v in (r[::2], r[1::2])]


def main(raw, data):
    raw = pathlib.Path(raw)
    download(raw)
    buildings = json.loads((pathlib.Path(data) / "buildings.json").read_text())["buildings"]
    found = measure(buildings, raw)
    rows = sorted([*middle(buildings[i]), round(h * 10)] for i, h in found.items())
    path = pathlib.Path(__file__).with_name("heights.json")
    path.write_text("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in rows) + "\n]\n")
    print(f"{len(rows)} of {len(buildings)} buildings measured, {path.stat().st_size >> 10} kB")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
