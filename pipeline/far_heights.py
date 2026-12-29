"""The height of the ground beyond the city's own height grid, off the city's laser scan: the heights in public/data/outskirts.bin (T01).

Usage: python3 -I pipeline/far_heights.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
build_outskirts.py had them from a radar satellite: there roofs, cranes and treetops are hills, and a third of the land was more than 3 m wrong. Every run starts from those heights,
as they are in the commit SATELLITE, or the ground beyond the scan would be shifted once more each time. The lakes of far-parks.json end up level. All else in that file stays as it is.
Does outskirts.bin conflict in a merge? Take the one from main and run this again.

Source: Göteborgs Stad, Höjdmodell 2022, CC0, as in real_ground.py, one value every 4 m, 59 MB. Mölndal and Partille have none: there the old heights stay, shifted near the border to meet it.
A height every 48 m can't hold every terrace. So the corners are not the heights found there, but those with which the triangles that the game draws between them lie closest to the
scan, most of all under the houses.
"""
import gzip, json, pathlib, subprocess, sys, urllib.request

import numpy as np
import shapely
from scipy import ndimage as ndi, sparse
from scipy.sparse.linalg import cg

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_outskirts import KINDS, read_heights
from build_terrain import QUAY, pack_heights
from far_parks import head_of, heights, level
from level_streets import pack
from measure_heights import M_LAT, M_LON, ORIGIN, TO_CITY
from real_ground import SITE

SATELLITE = "10485fdd8c422bfb0f2ab7ca5f01d05206f8fece8633de4b95f8a9b644768802"  # the last commit whose outskirts.bin has them; another one if build_outskirts.py is run anew
HOUSES = pathlib.Path(__file__).resolve().parent / "far"
STEP, HIGH = 4, 3200   # m between two values of the scan; m from south to north that one answer of the server holds
SAMPLE = 8.0           # m between two places at which the ground is compared with the scan
HOUSE = 4.0            # how much more a place under a house counts than one in the open
STIFF = 0.3            # how much a kink between the triangles counts, against one place that is as many m wrong
SEAM = 200.0           # m over which the old heights are shifted, where the scan ends


class Scan:
    """The scan round a box in m, x east and z south."""
    def __init__(self, raw, x0, z0, x1, z1):
        import tifffile
        e, n = self.to_city(np.array([x0, x1, x0, x1]), np.array([z0, z0, z1, z1]))
        out = lambda v, k: int(np.floor(v / 8) * 8 + 16 * k)
        self.west, east, south, self.north = out(e.min(), -1), out(e.max(), 2), out(n.min(), -1), out(n.max(), 2)
        folder, rows = raw / "hojd", []
        folder.mkdir(parents=True, exist_ok=True)
        for a in range(south, self.north, HIGH):
            b = min(a + HIGH, self.north)
            path = folder / f"far-{self.west}-{east}-{a}-{b}.tif"
            if not path.exists():
                part = path.with_suffix(".part")
                part.write_bytes(urllib.request.urlopen(f"{SITE}?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=hojdmodell-v2__hojdgrid&FORMAT=image/tiff"
                                                        f"&SCALEFACTOR={0.5 / STEP}&SUBSET=E({self.west},{east})&SUBSET=N({a},{b})", timeout=300).read())
                with tifffile.TiffFile(part) as t:  # one that is cut short can be read all the same, with "no value" for what is missing
                    page = t.pages[0]
                    assert page.shape == ((b - a) // STEP, (east - self.west) // STEP) and max(np.add(page.dataoffsets, page.databytecounts)) <= part.stat().st_size, f"{part}: cut short"
                part.rename(path)
            rows.insert(0, tifffile.imread(path))
        z = np.vstack(rows).astype(float)
        self.known = ndi.binary_erosion(z > -100, iterations=4, border_value=1)  # at the border the server averages with "no value"
        self.z = np.where(self.known, z, 0)

    @staticmethod
    def to_city(x, z):
        return map(np.asarray, TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] - z / M_LAT))

    def at(self, x, z):
        """The height of the ground in the game, m, and whether it is known."""
        e, n = self.to_city(x, z)
        spot = [(self.north - n) / STEP - 0.5, (e - self.west) / STEP - 0.5]
        return np.maximum(ndi.map_coordinates(self.z, spot, order=1) - QUAY, 0), ndi.map_coordinates(self.known * 1.0, spot, order=1) > 0.999


def triangles(u, v, cols, rows):
    """The three corners between which each place lies, as surfaceHeight() in src/core/edge-seam.js has them, and how much each counts. u, v: in cells."""
    c, r = np.minimum(u.astype(int), cols - 2), np.minimum(v.astype(int), rows - 2)
    fu, fv, i = u - c, v - r, r * cols + c
    low = fu + fv < 1
    return (np.stack([np.where(low, i, i + cols + 1), i + 1, i + cols]),
            np.stack([np.where(low, 1 - fu - fv, fu + fv - 1), np.where(low, fu, 1 - fv), np.where(low, fv, 1 - fu)]))


def main(raw="data-raw", data="public/data"):
    raw, data = pathlib.Path(raw), pathlib.Path(data)
    path = data / "outskirts.bin"
    whole = gzip.decompress(path.read_bytes())
    head, first = head_of(whole)
    cols, rows, cell, x0, z0 = (head[k] for k in ("cols", "rows", "cell", "x0", "z0"))
    before = gzip.decompress(subprocess.run(["git", "show", f"{SATELLITE}:public/data/outskirts.bin"], cwd=HOUSES, capture_output=True, check=True).stdout)
    was, start = head_of(before)
    assert all(was[k] == head[k] for k in ("cols", "rows", "cell", "x0", "z0", "scale")), "outskirts.bin has another grid than in SATELLITE"
    old = heights(before, start, was) * head["scale"]
    scan = Scan(raw, x0, z0, x0 + (cols - 1) * cell, z0 + (rows - 1) * cell)

    # The corners on the city's own grid have its heights.
    T = json.loads((data / "terrain.json").read_text())
    step, left, top = int(cell / T["cell"]), int((T["x0"] - x0) / cell), int((T["z0"] - z0) / cell)
    city = read_heights(T, data)[::step, ::step]
    fixed = np.zeros(old.shape, bool)
    fixed[top:top + city.shape[0], left:left + city.shape[1]] = True
    h = old.copy()
    h[fixed] = city.ravel()

    # Every SAMPLE m, and the corners of the houses.
    inside = lambda x, z: (x > T["x0"]) & (x < T["x0"] + (T["cols"] - 1) * T["cell"]) & (z > T["z0"]) & (z < T["z0"] + (T["rows"] - 1) * T["cell"])
    x, z = (a.ravel() for a in np.meshgrid(np.arange(x0 + SAMPLE / 4, x0 + (cols - 1) * cell, SAMPLE), np.arange(z0 + SAMPLE / 4, z0 + (rows - 1) * cell, SAMPLE)))
    rings = [np.reshape(b["r"][0] if isinstance(b["r"][0], list) else b["r"], (-1, 2)) / 10 for p in sorted(HOUSES.glob("*-houses.json")) for b in json.loads(p.read_text())]
    walls = np.concatenate(rings) * [1, -1]
    walls = walls[(walls[:, 0] > x0) & (walls[:, 0] < x0 + (cols - 1) * cell) & (walls[:, 1] > z0) & (walls[:, 1] < z0 + (rows - 1) * cell)]
    weight = np.ones(len(x))
    weight[np.unique(shapely.STRtree(shapely.points(x, z)).query([shapely.polygons(r * [1, -1]) for r in rings], predicate="contains")[1])] = HOUSE
    x, z, weight = np.append(x, walls[:, 0]), np.append(z, walls[:, 1]), np.append(weight, np.full(len(walls), HOUSE))
    out = ~inside(x, z)
    x, z, weight = x[out], z[out], weight[out]
    true, known = scan.at(x, z)
    corner, share = triangles((x - x0) / cell, (z - z0) / cell, cols, rows)
    drawn = lambda h: (h.ravel()[corner] * share).sum(axis=0)
    tell(f"before, of {known.sum()} places", drawn(old)[known] - true[known])

    # Which corners the scan can tell: those that hold up a place it knows, and none that it does not.
    held = lambda some: np.bincount(corner[:, some].ravel(), share[:, some].ravel(), cols * rows).reshape(rows, cols)
    seen = (held(known) > 0) & (held(~known) < 0.5)
    pixel = lambda a: np.clip((a * cell / head["pixel"]).astype(int), 0, None)
    ground = np.frombuffer(whole, np.uint8, head["width"] * head["height"], first + 2 * cols * rows).reshape(head["height"], head["width"]) & 7
    lake = ground[np.minimum(pixel(np.arange(rows)), head["height"] - 1)][:, np.minimum(pixel(np.arange(cols)), head["width"] - 1)] == KINDS.index("water")

    free = np.flatnonzero((seen & ~fixed).ravel())
    n = known.sum()
    fit = sparse.csr_matrix(((share[:, known] * np.sqrt(weight[known])).ravel(), (np.tile(np.arange(n), 3), corner[:, known].ravel())), (n, cols * rows))
    bend = lambda k: sparse.diags([1.0, -2.0, 1.0], [0, 1, 2], shape=(k - 2, k))
    stiff = sparse.vstack([sparse.kron(sparse.eye(rows), bend(cols)), sparse.kron(bend(rows), sparse.eye(cols))]).tocsr() * np.sqrt(STIFF)
    stiff = stiff[abs(stiff) @ (~(seen | fixed)).ravel() == 0]  # where the scan ends the old heights say nothing about the new ones
    A = sparse.vstack([fit, stiff]).tocsr()
    flat = h.ravel().copy()
    flat[free] = 0
    b = np.append(true[known] * np.sqrt(weight[known]), np.zeros(stiff.shape[0])) - A @ flat
    A = A[:, free]
    found, failed = cg(A.T @ A, A.T @ b, x0=old.ravel()[free], rtol=1e-7, maxiter=5000)
    assert not failed, "no answer"
    h.ravel()[free] = np.maximum(found, 0)

    # Beyond the scan: the old heights, shifted as much as they were wrong at the border. Not the lakes, which lie level.
    away, near = ndi.distance_transform_edt(~(seen | fixed), return_indices=True)
    shift = ndi.gaussian_filter((h - old)[tuple(near)], 1)
    ease = np.clip(1 - (away - 1) * cell / SEAM, 0, 1)
    rest = ~(seen | fixed) & ~lake
    h[rest] = np.maximum(old + shift * ease, 0)[rest]

    thin = np.round(h / head["scale"]).astype("<i2")
    packed = pack_heights(thin)
    assert len(packed) == 2 * cols * rows
    path.write_bytes(pack(whole[:first] + packed + whole[first + len(packed):]))
    tell("after", drawn(thin * head["scale"])[known] - true[known])
    waters = [[kind, *(np.reshape(r, (-1, 2)) / 10 for r in rings)] for kind, *rings in json.loads((data / "far-parks.json").read_text())["water"]]
    lakes = [shapely.Polygon(shore, islands) for kind, shore, *islands in waters if kind == "lake"]
    level(data, lakes)
    path.write_bytes(pack(gzip.decompress(path.read_bytes())))
    print(f"{len(free)} corners off the scan, {rest.sum()} beyond it")


def tell(when, wrong):
    a = np.abs(wrong)
    print(f"{when}: {a.mean():.2f} m wrong, {(a > 1).mean():.1%} by more than 1 m, {(a > 2).mean():.1%} by more than 2, {(a > 3).mean():.1%} by more than 3")


if __name__ == "__main__":
    main(*sys.argv[1:3])
