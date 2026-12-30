"""The two cuttings in the rock in which Västerleden comes out of Gnistängstunneln, and the one below the footbridge south of it, with their real shape: patches in terrain-fine.bin.

level_streets.py does this for the city, and ends 100 m beyond the edge of the map. These lie farther out, where the grid of 16 m makes a gentle slope of walls 15 m high.
In AREAS the ground gets its measured height (real_ground.py), behind the front of a mouth that of the road before it: there is the first piece of the tunnel. level_streets.py runs this at its end, for it writes the whole file; src/features/gnistang.js builds the tunnel's mouths.

Usage: python3 -I pipeline/far_cuttings.py public/data data-raw
"""
import json, pathlib, sys
import numpy as np
import shapely
from shapely.geometry import LineString

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from fine_change import read  # noqa: E402
from level_streets import N, QUAY, heights, pack_patches, smooth  # noqa: E402
from real_ground import Ground  # noqa: E402

AREAS = [(-4320, 3472, -4196, 3624), (-4660, 4190, -4492, 4352), (-4650, 4750, -4470, 4880)]  # x0, z0, x1, z1, m: north and south of the hill; the footbridge
MOUTHS = [((-4270.4, 3579.3), (-4238, 3584.3)), ((-4525.9, 4234.7), (-4557.3, 4216.9))]  # the fronts, as in gnistang.js: from left to right as seen from inside the hill
# The road before each, from the front outwards, off the city's photo of 2025. The scan, at one height every 4 m, rounds off the foot of the rock beside it.
ROADS = [(((-4251.8, 3579.1), (-4245.5, 3519.4), (-4242.8, 3497.6)), 13.5), (((-4544.7, 4227.5), (-4565.2, 4277.4), (-4576.9, 4312.7)), 14)]  # the middle of all lanes; m from there to the foot of the rock
DEEP, BEFORE = 10.0, 5.0  # m that the road goes on behind a front, and that the measured slope reaches out before it
EVEN = 12.0  # m before that along which the road comes to the height of the mouth
SOFT = 14.0  # m along which that ends


def mouth(real, a, b):
    """How much a place has the height of the road at a mouth, from 0 to 1, as a function of x, z and whether it is on that road; and that height."""
    a, b = np.array(a), np.array(b)
    along = (b - a) / np.hypot(*(b - a))
    back = np.array([-along[1], along[0]])  # into the hill
    t = np.linspace(8, np.hypot(*(b - a)) - 8, 9)
    x, z = (a[i] + along[i] * t - back[i] * 12 for i in (0, 1))
    road = np.median(real.at(x, -z, soft=False)[0])

    def share(x, z, on_road):
        s, d = (x - a[0]) * along[0] + (z - a[1]) * along[1], (x - a[0]) * back[0] + (z - a[1]) * back[1]
        there = (s > 3) & (s < np.hypot(*(b - a)) + 1.2) & (d > -BEFORE) & (d < DEEP)
        near = (np.abs(s) < 60) & (d <= -BEFORE) & on_road
        return np.where(there, 1, np.where(near, np.clip(1 + (d + BEFORE) / EVEN, 0, 1), 0))
    return share, road


def road_level(real, line, half):
    """Whether a place is on the road along `line`, as a function of x and z, and how high its middle lies there."""
    way = LineString(line)

    def at(x, z):
        p = shapely.points(x, z)
        mid = shapely.get_coordinates(shapely.line_interpolate_point(way, shapely.line_locate_point(way, p))).reshape(*x.shape, 2)
        return shapely.distance(way, p) < half, real.at(mid[..., 0], -mid[..., 1], soft=False)[0]
    return at


def main(data, raw):
    head, ground = heights(data)
    size, cols, fine = head["cell"], head["cols"], head["cell"] / N
    real = Ground(raw, json.loads((data / "meta.json").read_text())["origin"])
    patches, _ = read(data / "terrain-fine.bin")
    done, ways = 0, [mouth(real, *m) for m in MOUTHS]
    roads = [road_level(real, *way) for way in ROADS]
    for x0, z0, x1, z1 in AREAS:
        c0, c1, r0, r1 = (int((v - o) // size) for v, o in ((x0, head["x0"]), (x1, head["x0"]), (z0, head["z0"]), (z1, head["z0"])))
        for r in range(r0, r1 + 1):
            for c in range(c0, c1 + 1):
                x, z = np.meshgrid(head["x0"] + c * size + np.arange(N + 1) * fine, head["z0"] + r * size + np.arange(N + 1) * fine)
                much = smooth(np.minimum.reduce([x - x0, x1 - x, z - z0, z1 - z]) / SOFT)
                y, known = real.at(x, -z, soft=False)
                on_road = np.zeros(x.shape, bool)
                for at in roads:
                    on, road = at(x, z)
                    on_road |= on
                    y = np.where(on, np.minimum(y, road + 0.3), y)
                for share, road in ways:
                    y = y + (road - y) * share(x, z, on_road)
                old = ground(np.stack([x.ravel(), -z.ravel()], axis=1)).reshape(x.shape)
                around = patches.get(r * cols + c, np.zeros(x.shape, int))  # what level_streets.py made there: the cutting ends in that
                patches[r * cols + c] = np.round(np.where(known, around + ((y - QUAY - old) * 100 - around) * much, around)).astype(int)
                done += 1
    cells = np.array(sorted(c for c, v in patches.items() if v.any()))
    (data / "terrain-fine.bin").write_bytes(pack_patches(cells, np.array([patches[c] for c in cells]), N))
    print(f"{done} patches with the cuttings of Gnistängstunneln")


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]))
