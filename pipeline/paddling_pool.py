"""Plaskis, the paddling pool at Älvsborgsplan: the map has only a playground of its size there.

Usage: python3 -I pipeline/paddling_pool.py [DATA_DIR]   (default: public/data)
Needs: pip install numpy shapely. Run after build_city.py; build_terrain.py, if it follows, levels the ground by itself. The outline is that playground's, 42 by 23 m; the city gives
"just over 1,000 m2". Around it gravel, and level ground, which on the 30 m height map slopes by 1.7 m. No hedge stands between the pool
and the limes on photos of 2026. What it looks like: src/features/paddling-pool.js. Running it twice changes nothing.
"""
import gzip, json, pathlib, sys
import numpy as np
import shapely
from shapely.geometry import Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

POOL = [(-2780.5, -2431.8), (-2813.3, -2405.6), (-2797.0, -2386.7), (-2766.5, -2416.4)]
HEDGE = [-27744, -23983, -27924, -23809]
GRAVEL = 2.2  # m of it round the rim
NAME = "Plaskis"


def change(data, layer, edit):
    path = data / f"{layer}.json"
    all_ = json.loads(path.read_text())
    if edit(all_):
        path.write_text(json.dumps(all_, separators=(",", ":"), ensure_ascii=False))
        pack.write_bin(path, all_)


def ground(data, pool, level=None):
    """Level under the pool and in every cell of the height map that touches it: at `level`, m in the game, or at the mean of what is there."""
    head, buf = json.loads((data / "terrain.json").read_text()), gzip.decompress((data / "terrain.bin").read_bytes())
    n, shape = head["cols"] * head["rows"], (head["rows"], head["cols"])
    z = np.frombuffer(buf, np.uint8, n).astype(np.int32) | np.frombuffer(buf, np.uint8, n, n).astype(np.int32) << 8
    q = np.cumsum(np.cumsum(((z >> 1) ^ -(z & 1)).reshape(shape), axis=0), axis=1)
    x, y = np.meshgrid(head["x0"] + np.arange(shape[1]) * head["cell"], -head["z0"] - np.arange(shape[0]) * head["cell"])
    c = head["cell"]
    near = np.argwhere(shapely.distance(pool, shapely.points(x, y)) < 1.5 * c)
    flat = [(i, j) for i, j in near if pool.intersects(shapely.box(x[i, j] - c, y[i, j] - c, x[i, j] + c, y[i, j] + c))]
    at = tuple(np.transpose(flat))
    print(f"ground: {len(flat)} points between {q[at].min() * head['scale']:.1f} and {q[at].max() * head['scale']:.1f} m")
    q[at] = np.round(q[at].mean() if level is None else level / head["scale"])
    d = np.diff(np.diff(q, axis=1, prepend=0), axis=0, prepend=0)
    z = (d << 1) ^ (d >> 31)
    (data / "terrain.bin").write_bytes(gzip.compress((z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes() + buf[2 * n:], 9, mtime=0))


def main(data):
    pool, ring = Polygon(POOL), dm(POOL)

    def water(layer):
        if any(w.get("n") == NAME for w in layer["water"]):
            return False
        layer["water"].append({"r": [ring], "c": "swimming_pool", "n": NAME})
        return True

    def land(layer):
        rest = [a for a in layer["landuse"] if not (a["c"] == "playground" and Polygon(np.reshape(a["r"][0], (-1, 2)) / 10).intersection(pool).area > 0.8 * pool.area)]
        if len(rest) == len(layer["landuse"]):
            return False
        around = pool.buffer(GRAVEL, join_style="mitre").difference(pool.buffer(-0.5, join_style="mitre"))
        layer["landuse"] = rest + [{"r": [dm(r.coords[:-1]) for r in (around.exterior, *around.interiors)], "c": "gravel"}]
        return True

    def hedge(layer):
        rest = [f for f in layer["lines"] if not (f["c"] == "hedge" and f["p"] == HEDGE)]
        gone, layer["lines"] = len(layer["lines"]) - len(rest), rest
        return gone > 0

    change(data, "water", water)
    change(data, "landuse", land)
    change(data, "furniture", hedge)
    ground(data, pool)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
