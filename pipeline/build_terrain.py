"""Build the terrain height grid from the city's laser-scanned height model, and Copernicus DEM GLO-30 where that ends (Mölndal).

Usage: python3 -I pipeline/build_terrain.py [RAW_DIR] [DATA_DIR] [--heights | --pits | --widen BUILT]   (defaults: data-raw public/data)
--heights: only the heights; the map of paved ground stays as it is. --pits: only the pits listed in real_ground.py filled up, everything else stays; then run level_streets.py.
--widen: only the columns that BUILT has further west, a copy of DATA_DIR in which this script has run; everything else stays; then run level_streets.py, build_rocks.py and build_outskirts.py.
Needs: pip install numpy scipy shapely rasterio pyproj tifffile (and zopfli, for smaller files). Run after build_city.py (reads its JSON layers).

GLO-30 is a *surface* model: roofs and tree tops are in it. We want the ground, so:
  1. resample the DSM to a CELL-metre grid around the origin,
  2. fit a smooth surface that hugs the low side of the data and mostly ignores cells
     covered by buildings (iterated asymmetric weighted Gaussian smoothing),
     Inside the city the real ground takes its place (real_ground.py), also at the height of each street,
  3. shift by QUAY so the quays and the river are y = 0 in the game, and clamp there,
  4. make every pond flat, and ramp the land down to 0 along the river and canals,
  5. lift the HILLS that all this has worn down too far,
  6. level roads and railways from side to side (level_roads.py, which can also be run alone).
  7. finer beds for the streets that still tilt (level_streets.py, which writes terrain-fine.bin; run it again after any change to the heights or the streets).

Output: terrain.bin  gzip of the heights, int16, row-major, first row = northernmost, packed by pack_heights(); then
                     one uint8 for every PAVED_STEP-th row and column: high 4 bits how paved the ground is,
                     low 4 bits how far from any building it is (OPEN_FROM..OPEN_TO)
        terrain.json header {cols, rows, cell, x0, z0, scale, paved: {step, cols, rows}}: height = value * scale metres at
                     world x = x0 + col * cell, z = z0 + row * cell  (three.js axes, z = -north).
"""
import gzip, json, pathlib, shutil, sys, urllib.request
import numpy as np
import rasterio
import shapely
from rasterio.features import rasterize
from rasterio.merge import merge
from rasterio.transform import Affine
from scipy import ndimage as ndi
from shapely.geometry import LineString, Point, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import highway_verges
import level_roads
import level_streets
import real_ground
import tram_banks

BUCKET = "https://copernicus-dem-30m.s3.amazonaws.com"
TILES = [f"Copernicus_DSM_COG_10_N57_00_E{lon:03d}_00_DEM" for lon in (11, 12)]
CELL = 16.0      # m; the source is 30 m, so finer adds bytes but no detail
MARGIN = 1024.0  # hills beyond the play area, for the horizon
WEST = 288.0     # m more than that in the west, where real houses stand up to x -5250; a multiple of the cells of build_outskirts.py
SIGMA = 32.0     # m, smoothing radius
FINE = 14.0      # m, the same on open ground
FINE_TOL = 8.0   # m above the fitted surface that is still likely to be ground there
NOISE = 1.5      # m of difference from the wide filter that is ignored
OPEN = 0.1       # building cover within ~100 m below which ground starts to count as open; one lone fort is fine
QUAY = 2.0       # m above the sea that becomes y = 0
SCALE = 0.02     # m per int16 step
OUT = 48.0        # m, the cells of the land around: CELL in build_outskirts.py
PAVED_STEP = 2   # the paved layer is this much coarser than the heights
PAVED_FROM, PAVED_TO = 0.17, 0.28  # building cover within ~100 m: villas and lawns below, city blocks above
OPEN_FROM, OPEN_TO = 14.0, 40.0  # m from the nearest building bigger than a shed: a yard below, open land (car parks, gravel, waste ground) above
TOWN_FROM, TOWN_TO = 0.18, 0.28  # ... unless this much of the land within ~300 m is built on: the inner city has 0.3-0.55, car parks and docks 0.1
QUAY_WIDE, QUAY_HIGH = 130.0, 3.0  # m: land this close to the river and this low is quay, unless it is planted
GREEN_LAND = {"park", "grass", "garden", "allotments", "village_green", "recreation_ground", "nature_reserve", "golf_course", "cemetery", "green", "meadow", "beach", "camp_site"}
PAVED_LAND = {"industrial", "commercial", "retail", "railway", "construction", "brownfield"}

# Hills whose tops a grid of 16 m wears down. crest: the outline of the top (x east, y north, m); top: m above the quays, read off the laser-scanned
# heights; falls: how much lower it is per metre east of the first corner; side: how steep the ground may drop outside.
# level: ground that stands higher than the top is lowered to it, too.
HILLS = [
    {"name": "Skansen Lejonet", "top": 20.3, "falls": 0, "side": 0.6,
     "crest": [(1336, 796), (1336, 779), (1352, 777), (1364, 785), (1362, 803), (1348, 803)]},
    # Liseberg's harbour: a level quay all round the basin (spot heights 2.1 to 2.7 m over the sea in the city's base map, the street by the
    # moat is 2.5). The height map has it rise 3 m from north to south. 1.1 m keeps the water in the basin level with the river outside.
    # It takes in the dance pavilion, but ends 19 m before the pond south-east of that, whose shore has to stay level.
    {"name": "Liseberg's harbour", "top": 1.1, "falls": 0, "side": 0.2, "level": True,
     "crest": [(1690, -1344), (1741, -1344), (1744, -1376), (1728, -1376), (1713, -1393), (1690, -1393)]},
    # The maritime museum stands on a level terrace: behind it a granite wall drops to the road (features/landmarks/maritime-museum.js).
    # The crest ends well before that wall, so that the ground at its foot stays low.
    {"name": "Stigbergsterrassen", "top": 11.3, "falls": 0, "side": 2,
     "crest": [(-2095, -904), (-2037, -871), (-2034, -864), (-2017, -863), (-2007, -888), (-2080, -929)]},
    # The tower and the walk round it stand on level ground, in the photos about 18 m of wall show at every corner.
    {"name": "Skansen Kronan", "top": 51.0, "falls": 0, "side": 0.48, "level": True,
     "crest": [(-698, -1229), (-664, -1229), (-664, -1254), (-674, -1264), (-698, -1264)]},
    # The old hospital by Grönsakstorget stands on what is left of the bastion Carolus Dux: a level yard, 3 m above the street in the east.
    # The scan has it within 30 cm of this height from one end to the other.
    {"name": "Carolus Dux", "top": 4.3, "falls": 0, "side": 0.5, "level": True,
     "crest": [(-113, -574), (-110, -586), (-111, -598), (-116, -609), (-124, -618), (-134, -624), (-146, -627), (-157, -626), (-168, -621),
               (-177, -613), (-183, -603), (-195, -571), (-190, -550), (-179, -537), (-161, -527), (-143, -527), (-127, -543)]},
    # The yard west of it, between the old Latin school and the new house: level too, and 2 m lower. The height map has it fall 6 m.
    {"name": "Pedagogen's yard", "top": 3, "falls": 0, "side": 0.5, "level": True,
     "crest": [(-322, -634), (-221, -603), (-205, -658), (-305, -689)]},
]


def raise_hills(h, x0, ytop):
    """Lift the ground to HILLS where it is lower, and level those tops that are level. Doing it again changes nothing."""
    out = h.copy()
    for hill in HILLS:
        crest, x1 = Polygon(hill["crest"]), hill["crest"][0][0]
        reach = hill["top"] / hill["side"]
        left, bottom, right, up = crest.buffer(reach).bounds
        for r in range(int((ytop - up) // CELL), int((ytop - bottom) // CELL) + 2):
            for c in range(int((left - x0) // CELL), int((right - x0) // CELL) + 2):
                x, y = x0 + c * CELL, ytop - r * CELL
                top = hill["top"] - hill["falls"] * max(x - x1, 0)
                away = crest.distance(Point(x, y))
                out[r, c] = max(out[r, c], top - hill["side"] * away)
                if hill.get("level"):
                    out[r, c] = min(out[r, c], top + 0.2 * away)
    return out


def pack_heights(q):
    """Each height minus (left + up - up left), zigzag, all low bytes before all high bytes: a third of the size gzipped."""
    d = np.diff(np.diff(q.astype(np.int32), axis=0, prepend=0), axis=1, prepend=0)
    z = ((d << 1) ^ (d >> 31)).astype("<u2")
    return (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()


def fetch(raw):
    paths = []
    for t in TILES:
        p = raw / "dem" / f"{t}.tif"
        if not p.exists():
            p.parent.mkdir(parents=True, exist_ok=True)
            part = p.with_suffix(".part")
            with urllib.request.urlopen(f"{BUCKET}/{t}/{t}.tif") as r, open(part, "wb") as f:
                shutil.copyfileobj(r, f)
            part.rename(p)
        paths.append(p)
    return paths


DRIVABLE = {"motorway", "trunk", "primary", "secondary", "tertiary", "residential", "unclassified",
            "living_street", "cycleway"}
STEP = 10.0      # m between the street points whose gradient is checked


def street_points(data):
    """Pairs of points up to STEP apart along drivable streets: (n, 2, 2) array, x east, y north."""
    pairs = []
    for s in json.loads((data / "roads.json").read_text())["segments"]:
        if s["t"] != "road" or s["c"] not in DRIVABLE or s.get("tu") or s.get("br"):
            continue
        ln = LineString(ring(s["p"]))
        n = max(1, round(ln.length / STEP))
        p = shapely.get_coordinates(shapely.line_interpolate_point(ln, np.linspace(0, ln.length, n + 1)))
        pairs.append(np.stack([p[:-1], p[1:]], axis=1))
    pairs = np.concatenate(pairs)
    return pairs[np.hypot(*(pairs[:, 1] - pairs[:, 0]).T) > 3]


def ring(flat):
    return np.asarray(flat, float).reshape(-1, 2) / 10


def poly(rings):
    p = Polygon(ring(rings[0]), [ring(r) for r in rings[1:]])
    return p if p.is_valid else p.buffer(0)


def coverage(shapes, size, x0, ytop, sub=1, touched=False):
    """Coverage 0..1 of shapes in the CELL square around every point of a grid of size (rows, cols)."""
    rows, cols = size
    shapes = [s for s in shapes if not s.is_empty]
    if not shapes:
        return np.zeros(size)
    c = CELL / sub
    tr = Affine(c, 0, x0 - CELL / 2, 0, -c, ytop + CELL / 2)
    m = rasterize(shapes, (rows * sub, cols * sub), transform=tr, all_touched=touched, dtype="uint8")
    return m.reshape(rows, sub, cols, sub).mean(axis=(1, 3))


def paved_by_houses(cover):
    """How paved the ground is (0..1) because houses stand close together. cover: share of each cell that is built on."""
    return np.clip((ndi.gaussian_filter(cover, 50 / CELL) - PAVED_FROM) / (PAVED_TO - PAVED_FROM), 0, 1)


def coarse(share):
    """The paved layer's 4 bits, from shares of 0..1 on the grid of the heights."""
    return np.round(ndi.gaussian_filter(share, 0.7)[::PAVED_STEP, ::PAVED_STEP] * 15).astype(np.uint8)


def bare_ground(z, cover):
    """The ground under the roofs and trees of a surface model z on the CELL grid. cover: share of each cell that is built on."""
    # A 30 m radar pixel also sees the neighbours' roofs.
    w0 = np.exp(-6 * ndi.gaussian_filter(cover, 15 / CELL)) + 1e-3
    blur = lambda a, s: ndi.gaussian_filter(a, s / CELL)
    g = blur(w0 * z, 2 * SIGMA) / blur(w0, 2 * SIGMA)
    tol = 2 + 6 * np.exp(-12 * ndi.gaussian_filter(cover, 25 / CELL))
    for i in range(12):
        # Points well above the surface are roofs or trees. Be strict in built-up areas, but on
        # open ground a high point is probably a real hilltop (Skansen Kronan, Ramberget).
        s = SIGMA * (2 if i < 4 else 1)
        w = w0 / (1 + (np.maximum(z - g, 0) / tol) ** 2)
        g = blur(w * z, s) / blur(w, s)
    # The wide filter shaves small steep hills. Away from buildings, follow the data more closely.
    fine = g
    for i in range(4):
        w = w0 / (1 + (np.maximum(z - fine, 0) / FINE_TOL) ** 2)
        fine = blur(w * z, FINE) / blur(w, FINE)
    is_open = np.clip(1.5 - ndi.gaussian_filter(cover, 50 / CELL) / OPEN, 0, 1)
    # Small differences are trees and noise that would only cost triangles.
    d = (fine - g) * is_open
    return g + np.sign(d) * np.maximum(np.abs(d) - NOISE, 0)


def main(raw, data, heights_only=False):
    meta = json.loads((data / "meta.json").read_text())
    lon0, lat0 = meta["origin"]
    minx, miny, maxx, maxy = meta["extent_m"]
    k_lat = 111_320.0
    k_lon = k_lat * np.cos(np.radians(lat0))

    x0 = np.floor((minx - MARGIN) / CELL) * CELL - WEST
    ytop = np.ceil((maxy + MARGIN) / CELL) * CELL
    cols = int(np.ceil((maxx + MARGIN - x0) / CELL)) + 1
    rows = int(np.ceil((ytop - (miny - MARGIN)) / CELL)) + 1
    xs, ys = x0 + np.arange(cols) * CELL, ytop - np.arange(rows) * CELL
    X, Y = np.meshgrid(xs, ys)

    def raster(shapes, sub=1, touched=False):
        return coverage(shapes, (rows, cols), x0, ytop, sub, touched)

    # ---- 1. DSM on our grid
    srcs = [rasterio.open(p) for p in fetch(raw)]
    pad = 0.01
    dsm, tr = merge(srcs, bounds=(lon0 + xs[0] / k_lon - pad, lat0 + ys[-1] / k_lat - pad,
                                  lon0 + xs[-1] / k_lon + pad, lat0 + ys[0] / k_lat + pad))
    c, r = ~tr * (lon0 + X / k_lon, lat0 + Y / k_lat)
    z = ndi.map_coordinates(dsm[0].astype(float), [r - 0.5, c - 0.5], order=1, mode="nearest")

    # ---- 2. ground under the roofs
    blds = json.loads((data / "buildings.json").read_text())["buildings"]
    cover = raster([poly(b["r"]) for b in blds], sub=4)
    real = real_ground.Ground(raw, meta["origin"])
    g = real.over(bare_ground(z, cover), X, Y, CELL)

    # ---- 3 + 4. sea level, river banks, flat ponds
    h = np.maximum(g - QUAY, 0)
    sea, ponds = [], []
    for wat in json.loads((data / "water.json").read_text())["water"]:
        if "r" not in wat:
            continue
        p = poly(wat["r"])
        m = raster([p], touched=True) > 0
        lo, mid, hi = np.percentile(g[m], [20, 50, 90]) if m.any() else (0, 0, 0)
        if wat["c"] in ("river", "canal") or lo < QUAY + 0.5:
            sea.append(p)
        elif wat["c"] != "stream":
            ponds.append((p, max(lo - QUAY, 0)))
    dist = ndi.distance_transform_edt(raster(sea, touched=True) == 0) * CELL
    # Flat for one cell beyond the bank, then as steep as Slottsberget, which rises from the water.
    h = np.minimum(h, np.maximum(dist - CELL, 0) * 0.7)
    fixed = dist <= CELL
    for p, level in ponds:
        # Every grid point whose cells touch the pond must be level; then blend out over 1.7 cells.
        flat = raster([p.buffer(CELL * 0.75)], touched=True) > 0
        d = ndi.distance_transform_edt(~flat)
        t = np.clip(d / 1.7, 0, 1)
        t = t * t * (3 - 2 * t)
        h = level * (1 - t) + h * t
        fixed |= flat

    # ---- 5. streets
    pairs = street_points(data)
    h = real.streets(h, x0, ytop, CELL, json.loads((data / "roads.json").read_text())["segments"], QUAY, fixed)

    h = by_river(raise_hills(h, x0, ytop), X, Y, data)

    # ---- 6. yards between city blocks, docks and rail yards are paved, not grass
    land = json.loads((data / "landuse.json").read_text())["landuse"]
    trams = tram_banks.banks(land, json.loads((data / "roads.json").read_text())["segments"])
    paved = np.maximum(paved_by_houses(cover), raster([poly(l["r"]) for l in land if l["c"] in PAVED_LAND and l not in trams]))
    # The wide river and its basins only: small rivers have green banks, and so has the big one outside the play area.
    wide_water = ndi.binary_opening(raster(sea) > 0.5, iterations=2)
    left, bottom, right, top = json.loads((data / "meta.json").read_text())["extent_m"]
    near_river = (ndi.distance_transform_edt(~wide_water) * CELL < QUAY_WIDE) & (X > left) & (X < right) & (Y > bottom) & (Y < top)
    planted = [poly(l["r"]) for l in land if l["c"] in GREEN_LAND] + [poly(t["r"]) for t in json.loads((data / "trees.json").read_text())["woods"]]
    quay = near_river & (h < QUAY_HIGH) & (raster(planted) < 0.3)
    before = paved.copy()
    paved = np.maximum(paved, quay)
    print(f"quays: {(paved - before).sum() * CELL ** 2 / 1e4:.0f} ha more paved")
    away = np.clip((ndi.distance_transform_edt(cover < 0.15) * CELL - OPEN_FROM) / (OPEN_TO - OPEN_FROM), 0, 1)
    # In the middle of town the gaps between the blocks are squares and quays, not waste ground.
    wide = lambda a: ndi.gaussian_filter(a * 1.0, 160 / CELL)
    built = wide(cover) / np.maximum(wide(raster(sea) == 0), 0.15)  # share of the land around that is built on
    away *= np.clip((TOWN_TO - built) / (TOWN_TO - TOWN_FROM), 0, 1)
    paved = coarse(paved) * 16 + coarse(away)

    if heights_only:
        was = json.loads((data / "terrain.json").read_text())["paved"]
        if (was["rows"], was["cols"]) != paved.shape:
            sys.exit("the grid has another size than the one in the folder: run without --heights")
        paved = np.frombuffer(gzip.decompress((data / "terrain.bin").read_bytes())[-paved.size:], np.uint8).reshape(paved.shape)
    q = np.round(h / SCALE).astype("<i2")
    (data / "terrain.bin").write_bytes(gzip.compress(pack_heights(q) + paved.tobytes(), 9, mtime=0))
    (data / "terrain.json").write_text(json.dumps({
        "cols": cols, "rows": rows, "cell": CELL, "x0": float(x0), "z0": float(-ytop), "scale": SCALE,
        "paved": {"step": PAVED_STEP, "cols": paved.shape[1], "rows": paved.shape[0]},
        "source": "Göteborgs Stad, Höjdmodell 2022; Copernicus DEM GLO-30 outside the city"}, separators=(",", ":"), ensure_ascii=False))

    level_roads.add(data, land=False)
    level_streets.main(data, raw)
    if not heights_only:
        highway_verges.add(data)
    (data / "terrain.bin").write_bytes(level_streets.pack(gzip.decompress((data / "terrain.bin").read_bytes())))

    # ---- report
    h = q * SCALE
    print(f"{cols}x{rows} cells, {q.nbytes / 1e6:.2f} MB, height {h.min():.1f}..{h.max():.1f} m")
    twist = np.abs(h[:-1, :-1] + h[1:, 1:] - h[:-1, 1:] - h[1:, :-1])
    print("cell twist p50/p95/p99/max:", np.percentile(twist, [50, 95, 99, 100]).round(2))
    at = lambda x, y: ndi.map_coordinates(h, [(ytop - np.atleast_1d(y)) / CELL, (np.atleast_1d(x) - x0) / CELL], order=1)
    for n, lon, lat in [("Gustaf Adolfs torg", 11.9668, 57.7072), ("Skansen Kronan", 11.9556, 57.6959),
                        ("Ramberget", 11.9330, 57.7150), ("Masthuggskyrkan", 11.9425, 57.6966),
                        ("Otterhallan", 11.9592, 57.7050), ("Gotaplatsen", 11.9800, 57.6970)]:
        print(f"  {n}: {at((lon - lon0) * k_lon, (lat - lat0) * k_lat)[0]:.1f} m")
    a, b = pairs[:, 0], pairs[:, 1]
    grades = np.abs(at(b[:, 0], b[:, 1]) - at(a[:, 0], a[:, 1])) / np.hypot(*(b - a).T)
    print("street grade % p50/p90/p99/max:", (np.percentile(grades, [50, 90, 99, 100]) * 100).round(1))


def by_river(h, X, Y, data):
    """The heights h near the edge of the grid, no higher than the bank where the river passes just outside.
    The land around knows a height only every third point (OUT): its first cell would else slope from the edge down across the shore."""
    river = [Polygon(np.reshape(w["r"][0], (-1, 2)) / 10).buffer(0) for w in json.loads((data / "water.json").read_text())["water"] if w.get("n") == "beyond"]
    if not river:
        sys.exit("water.json has no river beyond the map: run extend_water.py first")
    inside = np.minimum.reduce([X - X.min(), X.max() - X, Y - Y.min(), Y.max() - Y])
    i = np.flatnonzero(inside < 2 * OUT)
    away = shapely.distance(shapely.unary_union(river), shapely.points(X.ravel()[i], Y.ravel()[i]))
    out = h.copy()
    out.ravel()[i] = np.minimum(h.ravel()[i], np.maximum(away - np.maximum(OUT - inside.ravel()[i], CELL), 0) * 0.7)
    return out


def fill(raw, data):
    """Only the pits listed in real_ground.py filled up, in the heights as they are: other scripts have changed those since."""
    head, at = level_streets.heights(data)
    buf = gzip.decompress((data / "terrain.bin").read_bytes())
    X, Y = np.meshgrid(head["x0"] + np.arange(head["cols"]) * CELL, -(head["z0"] + np.arange(head["rows"]) * CELL))
    h = at(np.stack([X.ravel(), Y.ravel()], axis=1)).reshape(X.shape)
    ground = real_ground.Ground(raw, json.loads((data / "meta.json").read_text())["origin"])
    pit = ndi.map_coordinates(ndi.binary_dilation(ground.filled, iterations=3) * 1.0, ground.spots(X, Y), order=1).reshape(X.shape) > 0.5
    new = np.where(pit, np.maximum(h, ground.at(X, Y)[0] - QUAY), h)
    print(f"{(new > h + 0.1).sum()} points higher, by {(new - h).max():.1f} m at most")
    (data / "terrain.bin").write_bytes(level_streets.pack(pack_heights(np.round(new / SCALE).astype("<i2")) + buf[2 * h.size:]))


def widen(built, data):
    """The columns that the grid in the folder `built` has further west than the one in `data`, added to that; over JOIN columns they come to its heights.
    Neither paved nor near a building, as all the land out there."""
    JOIN = 8
    (new, wide), (old, at) = level_streets.heights(built), level_streets.heights(data)
    more = int((old["x0"] - new["x0"]) / CELL)
    if more <= 0 or old["x0"] - new["x0"] != more * CELL or more % PAVED_STEP or any(new[k] != old[k] for k in ("rows", "z0", "cell")):
        sys.exit("nothing to add, or the two grids do not line up")
    grid = lambda head, f: f(np.stack([a.ravel() for a in np.meshgrid(head["x0"] + np.arange(head["cols"]) * CELL, -(head["z0"] + np.arange(head["rows"]) * CELL))], axis=1)).reshape(head["rows"], head["cols"])
    a, b = grid(new, wide), grid(old, at)
    fade = np.clip(1 - np.arange(more, 0, -1) / JOIN, 0, 1)
    h = np.hstack([np.maximum(a[:, :more] + (b[:, :1] - a[:, more : more + 1]) * fade * (a[:, :more] > 0), 0), b])
    X, Y = np.meshgrid(new["x0"] + np.arange(h.shape[1]) * CELL, -(new["z0"] + np.arange(h.shape[0]) * CELL))
    h[:, :more] = by_river(h, X, Y, data)[:, :more]
    paved = np.frombuffer(gzip.decompress((data / "terrain.bin").read_bytes())[2 * b.size:], np.uint8).reshape(old["paved"]["rows"], old["paved"]["cols"])
    paved = np.hstack([np.full((len(paved), more // PAVED_STEP), 15, np.uint8), paved])
    (data / "terrain.bin").write_bytes(level_streets.pack(pack_heights(np.round(h / SCALE).astype("<i2")) + paved.tobytes()))
    (data / "terrain.json").write_text(json.dumps({**old, "cols": h.shape[1], "x0": new["x0"], "paved": {**old["paved"], "cols": paved.shape[1]}}, separators=(",", ":"), ensure_ascii=False))
    print(f"{more} columns more, {np.abs(b[:, 0] - a[:, more]).max():.1f} m apart at most where they meet")


if __name__ == "__main__":
    a = [v for i, v in enumerate(sys.argv) if i and not v.startswith("--") and sys.argv[i - 1] != "--widen"]
    raw, data = pathlib.Path(a[0] if a else "data-raw"), pathlib.Path(a[1] if len(a) > 1 else "public/data")
    if "--pits" in sys.argv:
        fill(raw, data)
    elif "--widen" in sys.argv:
        widen(pathlib.Path(sys.argv[sys.argv.index("--widen") + 1]), data)
    else:
        main(raw, data, "--heights" in sys.argv)
