"""Build the terrain height grid from Copernicus DEM GLO-30.

Usage: python3 -I pipeline/build_terrain.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Needs: pip install numpy scipy shapely rasterio. Run after build_city.py (reads its JSON layers).

GLO-30 is a *surface* model: roofs and tree tops are in it. We want the ground, so:
  1. resample the DSM to a CELL-metre grid around the origin,
  2. fit a smooth surface that hugs the low side of the data and mostly ignores cells
     covered by buildings (iterated asymmetric weighted Gaussian smoothing),
  3. shift by QUAY so the quays and the river are y = 0 in the game, and clamp there,
  4. make every pond flat, and ramp the land down to 0 along the river and canals.

Output: terrain.bin  int16 little-endian, row-major, first row = northernmost
        terrain.json header {cols, rows, cell, x0, z0, scale}: height = value * scale metres at
                     world x = x0 + col * cell, z = z0 + row * cell  (three.js axes, z = -north).
"""
import json, pathlib, shutil, sys, urllib.request
import numpy as np
import rasterio
from rasterio.features import rasterize
from rasterio.merge import merge
from rasterio.transform import Affine
from scipy import ndimage as ndi
from shapely.geometry import LineString, Polygon

BUCKET = "https://copernicus-dem-30m.s3.amazonaws.com"
TILES = [f"Copernicus_DSM_COG_10_N57_00_E{lon:03d}_00_DEM" for lon in (11, 12)]
CELL = 16.0      # m; the source is 30 m, so finer adds bytes but no detail
MARGIN = 1024.0  # hills beyond the play area, for the horizon
SIGMA = 32.0     # m, smoothing radius
QUAY = 2.0       # m above the sea that becomes y = 0
SCALE = 0.02     # m per int16 step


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


def ring(flat):
    return np.asarray(flat, float).reshape(-1, 2) / 10


def poly(rings):
    p = Polygon(ring(rings[0]), [ring(r) for r in rings[1:]])
    return p if p.is_valid else p.buffer(0)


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

    # ---- 2. ground under the roofs
    blds = json.loads((data / "buildings.json").read_text())["buildings"]
    cover = raster([poly(b["r"]) for b in blds], sub=4)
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
    for p, level in ponds:
        # Every grid point whose cells touch the pond must be level; then blend out over 3 cells.
        flat = raster([p.buffer(CELL * 0.75)], touched=True) > 0
        d = ndi.distance_transform_edt(~flat)
        t = np.clip(d / 3, 0, 1)
        t = t * t * (3 - 2 * t)
        h = level * (1 - t) + h * t

    q = np.round(h / SCALE).astype("<i2")
    (data / "terrain.bin").write_bytes(q.tobytes())
    (data / "terrain.json").write_text(json.dumps({
        "cols": cols, "rows": rows, "cell": CELL, "x0": float(x0), "z0": float(-ytop), "scale": SCALE,
        "source": "Copernicus DEM GLO-30, filtered to ground level"}, separators=(",", ":")))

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
    drivable = {"primary", "secondary", "tertiary", "residential", "unclassified", "living_street", "cycleway"}
    grades = []
    for s in json.loads((data / "roads.json").read_text())["segments"]:
        if s["c"] not in drivable or s.get("tu") or s.get("br"):
            continue
        ln = LineString(ring(s["p"]))
        if ln.length < 20:
            continue
        pts = np.array([ln.interpolate(d).coords[0] for d in np.arange(0, ln.length, 10)])
        grades.append(np.abs(np.diff(at(pts[:, 0], pts[:, 1]))) / 10)
    grades = np.concatenate(grades)
    print("street grade % p50/p90/p99/max:", (np.percentile(grades, [50, 90, 99, 100]) * 100).round(1))


if __name__ == "__main__":
    a = sys.argv[1:]
    main(pathlib.Path(a[0] if a else "data-raw"), pathlib.Path(a[1] if len(a) > 1 else "public/data"))
