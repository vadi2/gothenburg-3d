"""Build the terrain height grid from Copernicus DEM GLO-30.

Usage: python3 -I pipeline/build_terrain.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Needs: pip install numpy scipy shapely rasterio. Run after build_city.py (reads its JSON layers).

GLO-30 is a *surface* model: roofs and tree tops are in it. We want the ground, so:
  1. resample the DSM to a CELL-metre grid around the origin,
  2. fit a smooth surface that hugs the low side of the data and mostly ignores cells
     covered by buildings (iterated asymmetric weighted Gaussian smoothing),
  3. shift by QUAY so the quays and the river are y = 0 in the game, and clamp there,
  4. make every pond flat, and ramp the land down to 0 along the river and canals,
  5. ease the ground under streets that would be steeper than MAX_GRADE: 30 m data cannot tell a
     street from the cliff beside it,
  6. lift the HILLS that all this has worn down too far,
  7. level roads and railways from side to side (level_roads.py, which can also be run alone).
  8. finer beds for the streets that still tilt (level_streets.py, which writes terrain-fine.bin; run it again after any change to the heights or the streets).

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
from scipy import ndimage as ndi, sparse
from shapely.geometry import LineString, Point, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import highway_verges
import level_roads
import level_streets

BUCKET = "https://copernicus-dem-30m.s3.amazonaws.com"
TILES = [f"Copernicus_DSM_COG_10_N57_00_E{lon:03d}_00_DEM" for lon in (11, 12)]
CELL = 16.0      # m; the source is 30 m, so finer adds bytes but no detail
MARGIN = 1024.0  # hills beyond the play area, for the horizon
SIGMA = 32.0     # m, smoothing radius
FINE = 14.0      # m, the same on open ground
FINE_TOL = 8.0   # m above the fitted surface that is still likely to be ground there
NOISE = 1.5      # m of difference from the wide filter that is ignored
OPEN = 0.1       # building cover within ~100 m below which ground starts to count as open; one lone fort is fine
QUAY = 2.0       # m above the sea that becomes y = 0
MAX_GRADE = 0.14 # steepest street in the game: clearly a hill, still rideable
SCALE = 0.02     # m per int16 step
PAVED_STEP = 2   # the paved layer is this much coarser than the heights
PAVED_FROM, PAVED_TO = 0.17, 0.28  # building cover within ~100 m: villas and lawns below, city blocks above
OPEN_FROM, OPEN_TO = 14.0, 40.0  # m from the nearest building bigger than a shed: a yard below, open land (car parks, gravel, waste ground) above
TOWN_FROM, TOWN_TO = 0.18, 0.28  # ... unless this much of the land within ~300 m is built on: the inner city has 0.3-0.55, car parks and docks 0.1
QUAY_WIDE, QUAY_HIGH = 130.0, 3.0  # m: land this close to the river and this low is quay, unless it is planted
GREEN_LAND = {"park", "grass", "garden", "allotments", "village_green", "recreation_ground", "nature_reserve", "golf_course", "cemetery", "green", "meadow", "beach", "camp_site"}
PAVED_LAND = {"industrial", "commercial", "retail", "railway", "construction", "brownfield"}
# Level quay land where the radar still saw things that are gone: [outline in metres east/north, highest ground above
# the quays]. Lilla Bommen: the old Göta älv bridge landed here until it was taken down in 2021-22, among buildings
# tall enough to fill the pixels between them, which left a 10 m hill on the riverbank.
# Nordstaden south and east of Kvarnberget: blocks so dense that the radar sees roofs only, which made an 11 m hill of it.
# Nearly all entrances of Nordstan lie less than 2.8 m above the sea (the city's plan for Nordstan and Hotel Eggers), and in
# the few pixels that show Östra Hamngatan between the roofs it is 1.0 to 1.5 m up. Kvarnberget itself is a real hill.
# Gullbergsvass: the block between Kämpegatan and Torsgatan stands on filled reed land by the river, flat in every photo of its streets
# and courts, but the roofs of Pagoden and its neighbours made a hump of 2.5 m in the middle of it.
LEVEL = [
    ([(-60, 610), (-20, 500), (110, 540), (330, 690), (480, 800), (420, 900), (150, 800), (40, 730)], 1.0),
    ([(-330, -125), (80, -14), (290, 50), (300, 250), (200, 345), (-60, 330), (-105, 262), (-146, 250), (-146, 115), (-203, 85), (-330, 45)], 1.0),
    ([(365, 925), (450, 985), (560, 905), (575, 780), (480, 725), (400, 790)], 0.2),
]


# Hills that the 30 m height map and the filter for roofs wear down: they come out too low, with sides that are too flat.
# crest: the outline of the top (x east, y north, m); top: m above the quays; falls: how much lower it is per metre east
# of the first corner; side: how steep the ground may drop outside. Estimated from the unfiltered height map, which
# has 13 to 19 m here with the tower and the trees on it, and from photos of the crag under the tower.
# level: ground that stands higher than the top is lowered to it, too.
HILLS = [
    {"name": "Skansen Lejonet", "top": 15.0, "falls": 0.03, "side": 0.52,
     "crest": [(1328, 800), (1333, 783), (1348, 771), (1385, 778), (1408, 788), (1410, 803), (1385, 816), (1345, 812)]},
    # Liseberg's harbour: a level quay all round the basin (spot heights 2.1 to 2.7 m over the sea in the city's base map, the street by the
    # moat is 2.5). The height map has it rise 3 m from north to south. 1.1 m keeps the water in the basin level with the river outside.
    {"name": "Liseberg's harbour", "top": 1.1, "falls": 0, "side": 0.2, "level": True,
     "crest": [(1690, -1344), (1741, -1344), (1746, -1392), (1716, -1402), (1690, -1402)]},
    # The maritime museum stands on a level terrace: behind it a granite wall drops to the road (features/landmarks/maritime-museum.js).
    # The crest ends well before that wall, so that the ground at its foot stays low.
    {"name": "Stigbergsterrassen", "top": 11.6, "falls": 0, "side": 2,
     "crest": [(-2095, -904), (-2037, -871), (-2034, -864), (-2017, -863), (-2007, -888), (-2080, -929)]},
    # The tower and the walk round it stand on level ground, in the photos about 18 m of wall show at every corner. The height
    # map has the hill fall 7 m from one side of the tower to the other.
    {"name": "Skansen Kronan", "top": 45.0, "falls": 0, "side": 0.48, "level": True,
     "crest": [(-698, -1229), (-664, -1229), (-664, -1254), (-674, -1264), (-698, -1264)]},
    # The old hospital by Grönsakstorget stands on what is left of the bastion Carolus Dux: a level yard, 3 m above the street in the east
    # (spot heights in the city's base map). The height map has the ground fall 4 m from one end
    # of the house to the other, and a hole down to 0 in the lawn below it.
    {"name": "Carolus Dux", "top": 5.9, "falls": 0, "side": 0.2, "level": True,
     "crest": [(-113, -574), (-110, -586), (-111, -598), (-116, -609), (-124, -618), (-134, -624), (-146, -627), (-157, -626), (-168, -621),
               (-177, -613), (-183, -603), (-195, -571), (-190, -550), (-179, -537), (-161, -527), (-143, -527), (-127, -543)]},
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


def ease_streets(h, pairs, x0, ytop, fixed):
    """Move the grid as little as needed so no street pair exceeds MAX_GRADE. `fixed` cells stay."""
    shape, n = h.shape, h.size
    def weights(p):
        u, v = (p[:, 0] - x0) / CELL, (ytop - p[:, 1]) / CELL
        c, r = u.astype(int), v.astype(int)
        fu, fv, i = u - c, v - r, r * shape[1] + c
        rows_ = np.arange(len(p))
        return sparse.csr_matrix((np.concatenate([(1 - fu) * (1 - fv), fu * (1 - fv), (1 - fu) * fv, fu * fv]),
                                  (np.tile(rows_, 4), np.concatenate([i, i + 1, i + shape[1], i + shape[1] + 1]))), (len(p), n))
    D = weights(pairs[:, 1]) - weights(pairs[:, 0])
    limit = MAX_GRADE * np.hypot(*(pairs[:, 1] - pairs[:, 0]).T)
    free = (~fixed).astype(float)
    out = h.copy()
    for i in range(400):
        d = D @ out.ravel()
        over = np.sign(d) * np.maximum(np.abs(d) - limit, 0)
        if np.abs(over).max() < 0.05:
            break
        hit = np.abs(over) > 0
        A = D[hit]
        norm = np.asarray(A.multiply(A).sum(axis=1)).ravel() + 1e-6
        # Average what the pairs ask of each cell, then spread it so the hillside bends with the street.
        ask = (A.T @ (over[hit] / norm)) / np.maximum(np.asarray(abs(A).sum(axis=0)).ravel(), 1)
        step = -ask.reshape(shape)
        out = np.maximum(out + (0.5 * step + ndi.gaussian_filter(step, 1)) * free, 0)
    return out


def ring(flat):
    return np.asarray(flat, float).reshape(-1, 2) / 10


def poly(rings):
    p = Polygon(ring(rings[0]), [ring(r) for r in rings[1:]])
    return p if p.is_valid else p.buffer(0)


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


def main(raw, data):
    meta = json.loads((data / "meta.json").read_text())
    lon0, lat0 = meta["origin"]
    minx, miny, maxx, maxy = meta["extent_m"]
    k_lat = 111_320.0
    k_lon = k_lat * np.cos(np.radians(lat0))

    x0 = np.floor((minx - MARGIN) / CELL) * CELL
    ytop = np.ceil((maxy + MARGIN) / CELL) * CELL
    cols = int(np.ceil((maxx + MARGIN - x0) / CELL)) + 1
    rows = int(np.ceil((ytop - (miny - MARGIN)) / CELL)) + 1
    xs, ys = x0 + np.arange(cols) * CELL, ytop - np.arange(rows) * CELL
    X, Y = np.meshgrid(xs, ys)

    def raster(shapes, sub=1, touched=False):
        """Coverage 0..1 of shapes in the CELL square around every grid point."""
        shapes = [s for s in shapes if not s.is_empty]
        if not shapes:
            return np.zeros((rows, cols))
        c = CELL / sub
        tr = Affine(c, 0, x0 - CELL / 2, 0, -c, ytop + CELL / 2)
        m = rasterize(shapes, (rows * sub, cols * sub), transform=tr, all_touched=touched, dtype="uint8")
        return m.reshape(rows, sub, cols, sub).mean(axis=(1, 3))

    # ---- 1. DSM on our grid
    srcs = [rasterio.open(p) for p in fetch(raw)]
    pad = 0.01
    dsm, tr = merge(srcs, bounds=(lon0 + xs[0] / k_lon - pad, lat0 + ys[-1] / k_lat - pad,
                                  lon0 + xs[-1] / k_lon + pad, lat0 + ys[0] / k_lat + pad))
    c, r = ~tr * (lon0 + X / k_lon, lat0 + Y / k_lat)
    z = ndi.map_coordinates(dsm[0].astype(float), [r - 0.5, c - 0.5], order=1, mode="nearest")
    for outline, top in LEVEL:
        z = np.where(raster([Polygon(outline)], touched=True) > 0, np.minimum(z, QUAY + top), z)

    # ---- 2. ground under the roofs
    blds = json.loads((data / "buildings.json").read_text())["buildings"]
    cover = raster([poly(b["r"]) for b in blds], sub=4)
    g = bare_ground(z, cover)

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
    # Flat for one cell beyond the bank, then at most a 1:2 slope.
    h = np.minimum(h, np.maximum(dist - 1.5 * CELL, 0) * 0.5)
    fixed = dist <= 1.5 * CELL
    for p, level in ponds:
        # Every grid point whose cells touch the pond must be level; then blend out over 3 cells.
        flat = raster([p.buffer(CELL * 0.75)], touched=True) > 0
        d = ndi.distance_transform_edt(~flat)
        t = np.clip(d / 3, 0, 1)
        t = t * t * (3 - 2 * t)
        h = level * (1 - t) + h * t
        fixed |= flat

    # ---- 5. streets
    pairs = street_points(data)
    before = h
    h = ease_streets(h, pairs, x0, ytop, fixed)
    print(f"streets: moved {(np.abs(h - before) > 0.5).sum()} cells by more than 0.5 m, at most {np.abs(h - before).max():.1f} m")

    h = raise_hills(h, x0, ytop)

    # ---- 6. yards between city blocks, docks and rail yards are paved, not grass
    land = json.loads((data / "landuse.json").read_text())["landuse"]
    paved = np.clip((ndi.gaussian_filter(cover, 50 / CELL) - PAVED_FROM) / (PAVED_TO - PAVED_FROM), 0, 1)
    paved = np.maximum(paved, raster([poly(l["r"]) for l in land if l["c"] in PAVED_LAND]))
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
    coarse = lambda a: np.round(ndi.gaussian_filter(a, 0.7)[::PAVED_STEP, ::PAVED_STEP] * 15).astype(np.uint8)
    paved = coarse(paved) * 16 + coarse(away)

    q = np.round(h / SCALE).astype("<i2")
    (data / "terrain.bin").write_bytes(gzip.compress(pack_heights(q) + paved.tobytes(), 9, mtime=0))
    (data / "terrain.json").write_text(json.dumps({
        "cols": cols, "rows": rows, "cell": CELL, "x0": float(x0), "z0": float(-ytop), "scale": SCALE,
        "paved": {"step": PAVED_STEP, "cols": paved.shape[1], "rows": paved.shape[0]},
        "source": "Copernicus DEM GLO-30, filtered to ground level"}, separators=(",", ":")))

    level_roads.add(data)
    level_streets.main(data)
    highway_verges.add(data)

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


if __name__ == "__main__":
    a = sys.argv[1:]
    main(pathlib.Path(a[0] if a else "data-raw"), pathlib.Path(a[1] if len(a) > 1 else "public/data"))
