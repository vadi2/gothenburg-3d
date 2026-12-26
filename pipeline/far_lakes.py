"""The lakes and ponds beyond the play area, as water of their own on level ground: public/data/far-lakes.json.

Usage: python3 -I pipeline/far_lakes.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Needs: pip install numpy scipy rasterio shapely pyarrow. Run after build_terrain.py and build_outskirts.py, or when terrain.bin or outskirts.bin
conflicts in a merge: take the ones from main and run this again. A second run changes nothing.
The height maps out there see tree tops on the shores, so that the ground under a lake climbed by up to 14 m. Here the ground under each
becomes level in both height grids, as build_terrain.py does it inside the play area. Of a lake across the edge of that, the part in there stays in water.json.

Output: {"lakes": [{"y": height of the ground under it, m, "r": outline and islands, [x, y, ...] in dm, y north}, ...]}
"""
import gzip, json, pathlib, sys
import numpy as np
import scipy.ndimage as ndi
import shapely
from affine import Affine
from rasterio.features import rasterize

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import build_outskirts, pack
from build_city import CLIP, polys
from build_terrain import pack_heights

STILL = {"lake", "pond", "reservoir", "water"}
LEAST = 300  # m2
SMOOTH = 1.5  # m a shore may be simplified by
LOW = 20     # percentile of the ground under a lake that counts as its level: the rest are trees and banks
ALIKE = 8    # m by which two lakes side by side may differ and still be taken for one level
TERRAIN_FADE, RING_FADE = 3, 2  # cells over which the ground goes back to what it was


def unpack(buf, head):
    rows, cols = head["rows"], head["cols"]
    n = rows * cols
    z = np.frombuffer(buf, np.uint8, n).astype(np.int64) | np.frombuffer(buf, np.uint8, n, n).astype(np.int64) << 8
    return ((z >> 1) ^ -(z & 1)).reshape(rows, cols).cumsum(0).cumsum(1) * head["scale"]


class Grid:
    """Heights h at points `cell` m apart, the first at (x0, top)."""

    def __init__(self, h, x0, top, cell, fade, keep):
        self.h, self.x0, self.top, self.cell, self.fade, self.keep = h, x0, top, cell, fade, keep
        self.set = np.zeros(h.shape, bool)  # already level under another lake
        self.lakes = np.zeros(h.shape, int)  # how many share a point

    def under(self, p):
        """The corners of all cells that p touches."""
        rows, cols = self.h.shape
        cells = rasterize([p], (rows - 1, cols - 1), transform=Affine(self.cell, 0, self.x0, 0, -self.cell, self.top), all_touched=True, dtype="uint8")
        at = np.zeros((rows, cols), bool)
        for r in (0, 1):
            for c in (0, 1):
                at[r:rows - 1 + r, c:cols - 1 + c] |= cells > 0
        return at

    def inside(self, p):
        """Heights at points in p, 4 m apart, or fewer."""
        a, b, c, d = p.bounds
        step = max(4, np.sqrt((c - a) * (d - b)) / 100)
        x, y = (v.ravel() for v in np.meshgrid(np.arange(a, c, step), np.arange(b, d, step)))
        u, v = (x - self.x0) / self.cell, (self.top - y) / self.cell
        ok = shapely.contains_xy(p, x, y) & (u >= 0) & (v >= 0) & (u <= self.h.shape[1] - 1) & (v <= self.h.shape[0] - 1)
        return ndi.map_coordinates(self.h, [v[ok], u[ok]], order=1)

    def level(self, at, y):
        mine = at & ~self.keep
        alone = mine & (self.lakes == 1)
        if np.any(np.abs(self.h - y)[alone if alone.any() else mine & ~self.set] > 0.06):  # else it is level from an earlier run: fading the ground out twice would change it
            away = ndi.distance_transform_edt(~at)
            t = np.clip(1 - away / self.fade, 0, 1)
            t = np.where(self.keep | self.set, 0, t * t * (3 - 2 * t))
            self.h = self.h * (1 - t) + y * t
        self.h[mine] = np.maximum(self.h[mine], y)  # between two at different heights: the ground may hide a shore, but no water hangs in the air
        self.set |= at


def main(raw, data):
    build_outskirts.COLUMNS = {"water": build_outskirts.COLUMNS["water"]}  # nothing else is needed from there
    build_outskirts.fetch(raw / "outer")
    table = build_outskirts.table(raw, "water")

    head, terrain = json.loads((data / "terrain.json").read_text()), gzip.decompress((data / "terrain.bin").read_bytes())
    n, (rows, cols, cell) = 2 * head["rows"] * head["cols"], (head[k] for k in ("rows", "cols", "cell"))
    x, y = np.meshgrid(head["x0"] + np.arange(cols) * cell, -head["z0"] - np.arange(rows) * cell)
    west, south, east, north = CLIP.bounds
    city = (x > west - cell) & (x < east + cell) & (y > south - cell) & (y < north + cell)
    inner = Grid(unpack(terrain, head), head["x0"], -head["z0"], cell, TERRAIN_FADE, city)
    far = gzip.decompress((data / "outskirts.bin").read_bytes())
    first = far.index(b"\n") + 1
    ring = json.loads(far[:first])
    m, around = 2 * ring["rows"] * ring["cols"], shapely.box(ring["x0"], -ring["z0"] - (ring["rows"] - 1) * ring["cell"], ring["x0"] + (ring["cols"] - 1) * ring["cell"], -ring["z0"])
    grid = shapely.box(x.min(), y.min(), x.max(), y.max())
    u, v = np.meshgrid(ring["x0"] + np.arange(ring["cols"]) * ring["cell"], -ring["z0"] - np.arange(ring["rows"]) * ring["cell"])
    outer = Grid(unpack(far[first:], ring), ring["x0"], -ring["z0"], ring["cell"], RING_FADE, shapely.contains_xy(grid.buffer(1), u, v))

    shape = lambda w: shapely.Polygon(np.reshape(w["r"][0], (-1, 2)) / 10, [np.reshape(r, (-1, 2)) / 10 for r in w["r"][1:]])
    here = [shape(w) for w in json.loads((data / "water.json").read_text())["water"] if w.get("r")]
    flat = lambda p: [[int(v) for v in np.round(np.asarray(r.coords)[:-1] * 10).ravel()] for r in (p.exterior, *p.interiors)]
    lakes, path = [], data / "far-lakes.json"
    before = {str(l["r"]): l["y"] for l in json.loads(path.read_text())["lakes"]} if path.exists() else {}
    found = [p for g, c in zip(table["geometry"], table["class"]) if c in STILL for p in polys(shapely.simplify(g.intersection(around), SMOOTH)) for p in polys(p.difference(CLIP)) if p.area > LEAST]
    found = [p for p in found if not any(s.intersects(p) and s.intersection(p).area > p.area / 2 for s in here)]  # the basins by Skatås: basins.py
    corners = [(inner.under(p), outer.under(p)) for p in found]
    for at, at_far in corners:
        inner.lakes += at
        outer.lakes += at_far
    for p, (at, at_far) in sorted(zip(found, corners), key=lambda f: -f[0].area):
        joined = p.distance(CLIP) < 0.1 and any(s.distance(p) < 0.1 for s in here)
        near = inner.inside(p)
        z = near if len(near) > 40 or p.within(grid) else outer.inside(p)
        # Two that share a corner of the ground get one height if they can. The larger one comes first; in the city all is level already.
        taken = np.concatenate([inner.h[at & (city if joined else inner.set)], outer.h[at_far & outer.set & ~outer.keep]])
        own, other = np.percentile(z, LOW), np.median(taken) if len(taken) else np.inf
        beside = abs(own - other) < ALIKE
        known = before.get(str(flat(p)), np.inf)
        level = known if abs(own - known) < 0.5 else round(float(other if beside else own), 1)
        inner.level(at, level)
        outer.level(at_far, level)
        lakes.append({"y": level, "r": flat(p)})
        c = p.representative_point()
        print(f"({c.x:.0f}, {-c.y:.0f}) {p.area / 1e4:.1f} ha at {level:.1f} m, the ground was {z.min():.1f} to {z.max():.1f}" + (" goes on in the city" if joined else "") + (" as its neighbour" if beside else ""))

    # The coarse grid goes on under the city's; there it repeats that.
    k = int(ring["cell"] / cell)
    r0, c0 = (round((head[a] - ring[a]) / ring["cell"]) for a in ("z0", "x0"))
    part = inner.h[::k, ::k]
    outer.h[r0:r0 + part.shape[0], c0:c0 + part.shape[1]] = part

    q = lambda grid, head: pack_heights(np.round(grid.h / head["scale"]).astype("<i2"))
    for name, new, old in (("terrain.bin", q(inner, head) + terrain[n:], terrain), ("outskirts.bin", far[:first] + q(outer, ring) + far[first + m:], far)):
        if new != old:
            (data / name).write_bytes(pack.compress(new))
    path.write_text(pack.in_lines({"lakes": lakes}), encoding="utf-8")
    print(f"{len(lakes)} lakes, {sum(len(r) for l in lakes for r in l['r']) // 2} corners")


if __name__ == "__main__":
    a = sys.argv[1:]
    main(pathlib.Path(a[0] if a else "data-raw"), pathlib.Path(a[1] if len(a) > 1 else "public/data"))
