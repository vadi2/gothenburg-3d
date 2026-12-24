"""The real ground of Gothenburg, from the city's laser-scanned height model, for build_terrain.py.

Source: Göteborgs Stad, Höjdmodell 2022, CC0, no account needed (docs/reference/open-geodata.md): the ground without houses, trees and bridges, in metres
above the sea. Fetched at one value every 4 m, 31 MB. Needs pyproj and tifffile. It ends at the city's border: Mölndal, in the south, has none.
"""
import json, math, urllib.request
import numpy as np
import shapely
from scipy import ndimage as ndi, sparse
from scipy.spatial import cKDTree

SITE = "https://opengeodata.goteborg.se/services/hojdmodell/wcs/v2"
WEST, EAST, SOUTH, MIDDLE, NORTH, STEP = 142960, 152848, 6393472, 6397872, 6402280, 4  # EPSG:3007: the game's height grid and a little more
M_LAT = 111_320.0
BLUR = 6.0        # m: what a grid of 16 m can hold
SEAM = 250.0      # m over which the other source is shifted to meet this one
# The pits of the railway tunnel that was being dug in 2022 (Västlänken), and tunnel ramps in low land: below PIT they are no ground to stand on, and get the
# height of the land round them. At Korsvägen the bottom was above that. [west, south, east, north, what is below this
# counts as pit, the land is no higher than this], m.
PIT, LOWLAND = -0.4, 6.0
PITS = [(1150, -1275, 1315, -1175, 6.2, 7.2), (130, 505, 256, 578, PIT, 2.7),  # Korsvägen; where Hisingsbron lands on Södra Sjöfarten
        (-302, -1148, -248, -1092, 10.5, 13.5)]  # the station in Haga
# Hamnbanan was being dug down between Eriksberg and Pölsebo; now it runs in a tunnel there. Its middle, but for the 25 m at either mouth; how far to each
# side, and below which height, the ground is trench; and how high the land beside it is at most, m.
TRENCH = ([(-2935, -129), (-3006, -183), (-3064, -236), (-3127, -286), (-3198, -323), (-3275, -346), (-3352, -364), (-3425, -396), (-3487, -446), (-3600, -634), (-3656, -691), (-3720, -729)], 16.0, 9.5, 16.0)
STREET = 9.0      # m: how far a street's own height counts on the grid (the spread of a Gaussian)
ALONG = 8.0       # m along a street that are averaged
MOST = 3.0        # m that a street may move the grid: between two streets, one above a cliff and one below it, there is no right answer


def fetch(raw):
    folder = raw / "hojd"
    folder.mkdir(parents=True, exist_ok=True)
    for name, a, b in (("g-n.tif", MIDDLE, NORTH), ("g-s.tif", SOUTH, MIDDLE)):  # in one piece the answer is cut short
        if not (folder / name).exists():
            url = (f"{SITE}?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=hojdmodell-v2__hojdgrid"
                   f"&FORMAT=image/tiff&SCALEFACTOR={0.5 / STEP}&SUBSET=E({WEST},{EAST})&SUBSET=N({a},{b})")
            (folder / name).write_bytes(urllib.request.urlopen(url, timeout=180).read())
    return [folder / "g-n.tif", folder / "g-s.tif"]


class Ground:
    def __init__(self, raw, origin):
        import pyproj, tifffile
        self.lon, self.lat = origin
        self.m_lon = M_LAT * math.cos(math.radians(self.lat))
        self.to = pyproj.Transformer.from_crs(4326, 3007, always_xy=True)
        z = np.vstack([tifffile.imread(p) for p in fetch(raw)]).astype(float)
        self.known = ndi.binary_erosion(z > -100, iterations=4, border_value=1)  # at the border the server averages with "no value"
        z[~self.known] = 0
        self.fine = z
        self.fill_pits()
        blur = lambda a: ndi.gaussian_filter(a, BLUR / STEP)
        self.soft = blur(self.fine * self.known) / np.maximum(blur(self.known * 1.0), 1e-6)

    def spots(self, x, y):
        e, n = self.to.transform(self.lon + np.ravel(x) / self.m_lon, self.lat + np.ravel(y) / M_LAT)
        return [(NORTH - np.asarray(n)) / STEP - 0.5, (np.asarray(e) - WEST) / STEP - 0.5]

    def fill_pits(self):
        pit = self.fine < PIT
        cap = np.full(self.fine.shape, np.nan)
        for w, s, e, n, low, high in PITS:
            r, c = self.spots([w, e, e, w], [s, s, n, n])
            box = np.s_[int(min(r)):int(max(r)) + 1, int(min(c)):int(max(c)) + 1]
            pit[box] |= self.fine[box] < low
            cap[box] = high
        line, side, low, high = TRENCH
        p = shapely.get_coordinates(shapely.segmentize(shapely.LineString(line), STEP))
        away = np.ones_like(pit)
        r, c = self.spots(p[:, 0], p[:, 1])
        away[np.round(r).astype(int), np.round(c).astype(int)] = False
        trench = ndi.distance_transform_edt(away) * STEP < side
        pit |= trench & (self.fine < low)
        cap[trench] = high
        listed = ndi.binary_dilation(~np.isnan(cap), iterations=3)
        pit = ndi.binary_dilation(pit & self.known, iterations=3) & self.known  # their slopes too
        weight = (~pit & self.known) * 1.0
        near = np.zeros_like(self.fine)
        done = np.zeros_like(pit)
        for s in (3, 8, 20, 50):  # from the land closest by
            w = ndi.gaussian_filter(weight, s)
            ok = pit & ~done & (w > 0.03)
            near[ok] = (ndi.gaussian_filter(self.fine * weight, s)[ok] / w[ok])
            done |= ok
        near = np.fmin(near, cap)  # not as high as the hill beside a pit
        before = self.fine
        self.fine = np.where(done & (near <= np.fmax(cap, LOWLAND + 3)), np.maximum(near, self.fine), self.fine)
        self.filled = listed & (self.fine > before)  # for build_terrain.py --pits

    def at(self, x, y, soft=True):
        """Heights above the sea, and whether they are known."""
        spots = self.spots(x, y)
        z = ndi.map_coordinates(self.soft if soft else self.fine, spots, order=1, mode="nearest")
        return z.reshape(np.shape(x)), (ndi.map_coordinates(self.known * 1.0, spots, order=1, cval=0) > 0.99).reshape(np.shape(x))

    def over(self, other, X, Y, cell):
        """This ground on a grid, and where it ends the other one, shifted so that the two meet."""
        z, known = self.at(X, Y)
        blur = lambda a: ndi.gaussian_filter(a, SEAM / 2 / cell)
        near = blur(known * 1.0)
        # Only the land close to the border tells how far apart they are there.
        shift = blur(np.where(known, z - other, 0)) / np.maximum(near, 1e-6)
        edge = np.clip(ndi.distance_transform_edt(~known) * cell / SEAM, 0, 1)
        i = ndi.distance_transform_edt(~known, return_distances=False, return_indices=True)
        step = (z - other)[tuple(i)]  # at the border itself they are equal
        t = np.clip(edge * 4, 0, 1)
        return np.where(known, z, other + (step * (1 - t) + shift * t) * (1 - edge ** 2 * (3 - 2 * edge)))

    def streets(self, h, x0, top, cell, segments, zero, keep):
        """Moves the grid so that streets lie as high as they are: beside a cliff a grid of 16 m is off by metres. h: above `zero`; keep: where nothing moves."""
        P = []
        for s in segments:
            if s["t"] != "road" or s.get("tu") or s.get("br") or s["c"] in ("steps", "path", "footway"):
                continue
            line = shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10)
            n = max(2, round(line.length / 4))
            P.append(shapely.get_coordinates(shapely.line_interpolate_point(line, np.linspace(0, line.length, n + 1))))
        # The banks that bridges stand on: their ends, and a few metres further out.
        for s in segments:
            if s.get("br") and not s.get("tu") and len(s["p"]) > 2:
                p = np.reshape(s["p"], (-1, 2)) / 10
                for a, b in ((p[0], p[1]), (p[-1], p[-2])):
                    out = (a - b) / max(np.hypot(*(a - b)), 0.1)
                    P += [np.tile(a + out * np.array([[2.0], [5.0], [8.0]]), (3, 1))]
        size = [len(p) for p in P]
        P = np.concatenate(P)
        want, known = self.at(P[:, 0], P[:, 1], soft=False)
        want = np.concatenate([ndi.gaussian_filter1d(a, ALONG / 4, mode="nearest") for a in np.split(want, np.cumsum(size)[:-1])])
        P, want = P[known], np.maximum(want[known] - zero, 0)
        rows, cols = h.shape
        u, v = np.clip((P[:, 0] - x0) / cell, 0, cols - 1.001), np.clip((top - P[:, 1]) / cell, 0, rows - 1.001)
        c, r = u.astype(int), v.astype(int)
        fu, fv, i = u - c, v - r, r * cols + c
        read = sparse.csr_matrix((np.concatenate([(1 - fu) * (1 - fv), fu * (1 - fv), (1 - fu) * fv, fu * fv]),
                                  (np.tile(np.arange(len(P)), 4), np.concatenate([i, i + 1, i + cols, i + cols + 1]))), (len(P), h.size))
        y, x = np.divmod(np.arange(h.size), cols)
        m = cKDTree(np.stack([x0 + x * cell, top - y * cell], axis=1)).sparse_distance_matrix(cKDTree(P), STREET * 2.6, output_type="coo_matrix")
        w = sparse.csr_matrix((np.exp(-(m.data / STREET) ** 2 / 2), (m.row, m.col)), (h.size, len(P)))
        w = sparse.diags(~keep.ravel() / np.maximum(np.asarray(w.sum(axis=1)).ravel(), 1.0)) @ w
        out = h.ravel().copy()
        low, high = out - MOST, out + MOST
        before = np.abs(want - read @ out)
        for _ in range(12):
            out = np.maximum(np.clip(out + w @ (want - read @ out), low, high), 0)
        after = np.abs(want - read @ out)
        for name, a in (("before", before), ("after", after)):
            print(f"streets off by more than 0.5/1/2 m, {name}: " + " ".join(f"{(a > t).mean() * 100:.1f}" for t in (0.5, 1, 2)) + "%")
        return out.reshape(h.shape)
