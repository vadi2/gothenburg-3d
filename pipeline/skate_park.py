"""The skate park by Svingeln with its real bowls and banks, and the terraces of grass beside it (T46).

Usage: python3 -I pipeline/skate_park.py public/data data-raw    (needs numpy, scipy, shapely, tifffile, pyproj)
Source: Göteborgs Stad, Höjdmodell 2022, CC0, no account needed: one height every 0.5 m. The outline of the terraces: read off the city's aerial photo of 2025 (CC0).
1. skate-park.json: the concrete as triangles, "p" x, z, height in cm for each corner, "t" three corners a triangle; src/features/skate-park.js draws it and lets the bike ride on it.
2. terrain-fine.bin: the ground round it gets its measured height, in steps of 3.2 m. level_streets.py writes that whole file and runs this at its end.
3. park-walls.json: the four edges of the terraces. park_walls.py writes that whole file: run this after it.
Running it again changes nothing.
"""
import json, pathlib, sys, urllib.request

import numpy as np
import shapely
from scipy.interpolate import LinearNDInterpolator, RegularGridInterpolator
from scipy.ndimage import gaussian_filter1d, map_coordinates
from scipy.spatial import Delaunay

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from fine_change import read  # noqa: E402
from level_streets import N, QUAY, heights, pack_patches, smooth  # noqa: E402
from measure_heights import M_LAT, M_LON, ORIGIN, SITE, TO_CITY  # noqa: E402

# x, z in m
EDGE = pathlib.Path(__file__).resolve().parent.parent / "src/yards/skate-park-edge.js"
CONCRETE = json.loads(EDGE.read_text().split("CONCRETE = ")[1].rstrip().rstrip(";"))
TERRACES = [(1265.4, 566.5), (1266.6, 560.6), (1271, 556.3), (1278, 551.8), (1285, 547.6), (1291, 545.6), (1300, 543.8), (1300, 548), (1292, 550), (1285, 553.5), (1278, 558.5), (1272.5, 563), (1270.5, 566.5)]
RISERS = [10.65, 11.1, 11.52, 11.87]  # m above the quay: half-way up each step
STEP, OFF = 0.5, 0.04    # m between the measured heights; how far the triangles may miss one
SPAN, RIM = 0.8, 1.0     # m between two corners on the edge; m along which the concrete comes to the height of the ground beside it
AROUND, SOFT = 10.0, 8.0 # m round the concrete with measured ground; m along which that ends


def measured(box):
    """The measured height above the quay as a function of x, z, good inside the box x0, z0, x1, z1."""
    (e0, n0), (e1, n1) = (TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] - z / M_LAT) for x, z in ((box[0], box[3]), (box[2], box[1])))
    e0, n0, e1, n1 = round(e0) - 3, round(n0) - 3, round(e1) + 3, round(n1) + 3
    import tifffile, io
    url = f"{SITE}/services/hojdmodell/wcs/v2?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=hojdmodell-v2__hojdgrid&FORMAT=image/tiff&SUBSET=E({e0},{e1})&SUBSET=N({n0},{n1})"
    grid = tifffile.imread(io.BytesIO(urllib.request.urlopen(url, timeout=120).read())).astype(float)
    assert grid.shape == ((n1 - n0) / STEP, (e1 - e0) / STEP) and grid.min() > -100, grid.shape

    def at(x, z):
        e, n = TO_CITY.transform(ORIGIN[0] + np.ravel(x) / M_LON, ORIGIN[1] - np.ravel(z) / M_LAT)
        return map_coordinates(grid, [(n1 - np.asarray(n)) / STEP - 0.5, (np.asarray(e) - e0) / STEP - 0.5], order=1, mode="nearest").reshape(np.shape(x)) - QUAY
    return at


def level_ground(data, real, area):
    """Gives the ground its measured height in and round the area, and returns it as a function of x, z."""
    head, ground = heights(data)
    size, cols, fine = head["cell"], head["cols"], head["cell"] / N
    patches, _ = read(data / "terrain-fine.bin")
    x0, z0, x1, z1 = area.buffer(AROUND).bounds
    c0, c1, r0, r1 = (int((v - o) // size) for v, o in ((x0, head["x0"]), (x1, head["x0"]), (z0, head["z0"]), (z1, head["z0"])))
    found, whole, under, moved = {}, {}, {}, 0
    for r in range(r0 - 1, r1 + 2):
        for c in range(c0 - 1, c1 + 2):
            x, z = np.meshgrid(head["x0"] + c * size + np.arange(N + 1) * fine, head["z0"] + r * size + np.arange(N + 1) * fine)
            old = ground(np.stack([x.ravel(), -z.ravel()], axis=1)).reshape(x.shape)
            patch = patches.get(r * cols + c, np.zeros(x.shape, int))
            much = smooth(np.clip((AROUND - shapely.distance(area, shapely.points(x, z))) / SOFT, 0, 1))
            new = np.round(patch + ((real(x, z) - old) * 100 - patch) * much).astype(int)
            moved = max(moved, np.abs(new - patch)[much == 1].max(initial=0))
            found[r, c], whole[r, c] = patch, new
            under[r, c] = old
    if moved <= 1:  # cm: done before. Another time the slope round it would come nearer to the measured one again
        whole = found
    patches |= {r * cols + c: v for (r, c), v in whole.items()}
    cells = np.array(sorted(c for c, v in patches.items() if v.any()))
    (data / "terrain-fine.bin").write_bytes(pack_patches(cells, np.array([patches[c] for c in cells]), N))
    rows = np.vstack([np.hstack([(under[r, c] + whole[r, c] / 100)[:N, :N] for c in range(c0 - 1, c1 + 2)]) for r in range(r0 - 1, r1 + 2)])
    xs, zs = head["x0"] + (c0 - 1) * size + np.arange(rows.shape[1]) * fine, head["z0"] + (r0 - 1) * size + np.arange(rows.shape[0]) * fine
    at = RegularGridInterpolator((zs, xs), rows)
    return lambda x, z: at(np.stack([np.ravel(z), np.ravel(x)], axis=1)).reshape(np.shape(x))


def triangles(height, area):
    """Corners [x, z] and triangles that miss the height nowhere by more than OFF: from few corners on, the worst place of each triangle becomes one."""
    edge = area.exterior
    count = round(edge.length / SPAN)
    rim = shapely.get_coordinates(shapely.line_interpolate_point(edge, np.arange(count) * edge.length / count))
    x0, z0, x1, z1 = area.bounds
    x, z = (v.ravel() for v in np.meshgrid(np.arange(np.floor(x0), x1, STEP), np.arange(np.floor(z0), z1, STEP)))
    inside = shapely.contains_xy(area.buffer(-SPAN / 2), x, z)
    spots = np.c_[x, z][inside]
    y = height(*spots.T)
    chosen = np.all(spots % 4 == 0, axis=1)
    while True:
        corners = np.r_[rim, spots[chosen]]
        mesh = Delaunay(corners)
        off = np.abs(LinearNDInterpolator(mesh, height(*corners.T))(spots) - y)
        off[chosen] = 0
        of, order = mesh.find_simplex(spots), np.argsort(-off)
        order = order[off[order] > OFF]
        if not len(order):
            break
        chosen[order[np.unique(of[order], return_index=True)[1]]] = True
    middle = corners[mesh.simplices].mean(axis=1)
    faces = mesh.simplices[shapely.contains_xy(area, *middle.T)]
    a, b, c = (corners[faces[:, i]] for i in range(3))
    turned = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0]) > 0  # x east, z south: seen from above they must run the other way
    faces[turned] = faces[turned][:, ::-1]
    return corners, faces


def risers(real, area):
    """The edges of the terraces: lines [x, z] along each step, and its height."""
    x0, z0, x1, z1 = area.bounds
    cell = 0.25
    x, z = np.meshgrid(np.arange(x0 - 1, x1 + 1, cell), np.arange(z0 - 1, z1 + 1, cell))
    y = real(x + cell / 2, z + cell / 2)
    for level in RISERS:
        high = shapely.union_all(shapely.box(x[y > level], z[y > level], x[y > level] + cell, z[y > level] + cell))
        lines = shapely.get_parts(shapely.line_merge(shapely.intersection(shapely.boundary(high), area)))
        line = max(lines, key=lambda g: g.length)
        line = shapely.get_coordinates(shapely.line_interpolate_point(line, np.linspace(0, line.length, round(line.length))))
        smoothed = gaussian_filter1d(line, 2, axis=0, mode="nearest")  # the photo shows even curves, the model corners half a metre wide
        yield level, shapely.get_coordinates(shapely.LineString(smoothed).simplify(0.05))


def main(data, raw=None):
    area, steps = shapely.Polygon(CONCRETE), shapely.Polygon(TERRACES)
    real = measured(area.buffer(40).bounds)
    ground = level_ground(data, real, area)

    def height(x, z):
        much = np.clip(shapely.distance(area.exterior, shapely.points(x, z)) / RIM, 0, 1)
        return ground(x, z) * (1 - much) + real(x, z) * much
    corners, faces = triangles(height, area)
    p = np.round(np.c_[corners, height(*corners.T)] * 100).astype(int)
    (data / "skate-park.json").write_text(json.dumps({"p": p.ravel().tolist(), "t": faces.ravel().tolist()}, separators=(",", ":")) + "\n")
    print(len(p), "corners,", len(faces), "triangles, from", p[:, 2].min() / 100, "to", p[:, 2].max() / 100, "m")

    path = data / "park-walls.json"
    walls = []
    for level, line in risers(real, steps):
        rows = [[round(x * 10), round(-z * 10), round((level + 0.2) * 10), 0, 4] for x, z in line]
        walls.append({"s": "concrete", "t": 2, "p": [v for row in rows for v in row]})
        print("a step at", level, "m,", round(shapely.LineString(line).length), "m long")
    lines = path.read_text().split("\n")
    old = [w.rstrip(",") for w in lines[1:-2] if not (lambda w: w["s"] == "concrete" and steps.buffer(1).contains(shapely.Point(w["p"][0] / 10, -w["p"][1] / 10)))(json.loads(w.rstrip(",")))]
    path.write_text("\n".join([lines[0], ",\n".join(old + [json.dumps(w, separators=(",", ":")) for w in walls]), *lines[-2:]]))


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]))
