"""Where a wall holds the ground back, the step in the ground lies behind the wall: adds patches with steps of 1 m to terrain-fine.bin.

Usage: python3 -I pipeline/sharp_steps.py [DATA_DIR [RAW_DIR]]   (default: public/data data-raw). level_streets.py runs it as its last step.
Steps of 3.2 m make a slope of an upright wall, and half of that slope lay on the pavement in front of it: slabs climbed up the houses, walls stood in the middle of a bank.
Looks for such places beside streets, along the walls of the city's survey and along the houses (in the centre all, outside it the worst), and gives the cells round them the scanned ground, one value a metre.
On the higher side the scan is taken SHIFT further back, so that the foot of the wall is as low as the pavement. The lanes and tracks keep the bed that they have.

These patches come in terrain-fine.bin after the others, in the same way: uint32 patches, uint32 N, cells, low bytes, high bytes. They hold everything that is added to the big
grid, and stand in place of the patch that the cell has among the others. Along the cells without one they have the same heights as those, so there is no crack.
"""
import json, pathlib, sys
import numpy as np
import shapely
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import cemetery_walls as walls  # noqa: E402
import plot_edges  # noqa: E402
from fine_change import read, write  # noqa: E402
from level_streets import QUAY, WIDTH, half_width, heights, smooth  # noqa: E402
from real_ground import PITS  # noqa: E402

N = 15          # steps per cell of 16 m, a multiple of those in level_streets.py
ASIDE = 1.2     # m from a wall or house to where the ground at its foot is measured
STEP = 1.3      # m that the ground has to differ between the two sides of a wall
WRONG = 0.6     # m that the foot has to be too high in the game, in the centre
WRONG_FAR = 2.0 # m, the same outside it: with 0.6 the whole city takes 13300 patches, six million triangles
MOUTH = 40.0    # m from tunnels and tracks below ground, outside the centre: the cutting before its mouth is closed in the game, or made elsewhere
MOST = 8.0      # m: more is a pit that was being dug in 2022, not a wall
PIT = (-1.0, 25.0)  # below that height the scan shows a pit too: no wall within so many m of one counts
DEEP = (-3.0, 10.0, 16.0)  # one that goes below the first: up to so many m from it the ground stays as it is, or its slope would come into the street, and beyond the last it is free
MOST_OFF = 2.5  # m that lanes may be off the scan for that: more, and they pass over or under something
FEWEST = 3      # places, 2 m apart, with that fault within TOGETHER of each other: fewer are not worth a patch
TOGETHER = 7.0  # m
STREET = 8.0    # m from the foot to the nearest street or path, at most
DRY = 10.0      # m from water: quays are made elsewhere
SHIFT = 0.8     # m
BACK = 1.0      # m: a step of the grid
EDGE = (0.3, 0.8)  # m that the scan differs within SHIFT, from which it counts as an edge, and in full
REACH = (7.0, 13.0) # m round the feet that get the scan in full, and at all
KERB = (3.0, 10.0)  # m from the lanes: up to the first the ground lies as much higher or lower than the scan as they do in the game, beyond the second not at all
ROUND = 6.0     # m from a foot: the cells there get a patch
LANE = (0.0, 1.5)  # m beside the lanes, the same
BED = (0.4, 1.0)   # m that they may differ from it all the same, where they are not level from side to side
TILT = 0.1         # of its width that a lane may lean to one side and still count as level
ALLEY = 4.1        # m from the middle of a lane without a pavement, up to which its sides stay as they are: narrower, and it would run in a trench or on a dam
STAIRS = 1.5       # m from the middle to the edge of stairs: their stones lie on the ground as it was
KERBED = {"primary", "secondary", "tertiary", "residential", "unclassified"}  # streets that have a pavement in the game (src/core/road-width.js)
ALLEYS = {"service", "living_street"}
PAVEMENT = 2.1    # m wide, where none is measured (USUAL in src/core/near-kerb.js)
BEHIND = (0.3, 0.8)  # m past its back: the wall stands there (src/yards/surveyed-edges.js), so the step begins there too
LEVEL = 0.3       # m that a pavement may lie higher or lower than its lanes
BRIDGE = (2.0, 6.0)  # beside a bridge, a tunnel or an underpass
SHORE = (2.0, 6.0)
WORTH = 0.3     # m that a patch has to move the ground
SEAM = 3.0      # m from the cells without such a patch, along which it fades
INSIDE = 3.0    # m from the walls of a house: farther in the ground stays as it is
CENTRE = (-1900, -1500, 1500, 900)  # x, y
AREA = (-3970, -4140, 3750, 2530)  # x, y: the city that one rides through
BY_HAND = [((-2115, -765), (-2043, -765)),    # x, y, from and to: the loading platform in front of Amerikaskjulet
           ((-3602, -2694), (-3578, -2671)),    # the rock behind the parking bays in Sanna
           ((-3625, -1932), (-3618, -1952))]    # the rock behind a shed in Klippan
HOLES = [(-1160, -665, -1122, -640)]  # x0, y0, x1, y1, where the ground stays as it is: the way down into the parking house by Första Långgatan, which the game's house does not have
TILE = 400      # m: the scan is fetched in squares of that size
PART = 100_000  # places at a time: the whole city at once does not fit in memory


def shape(r):
    return shapely.make_valid(shapely.Polygon(np.reshape(r[0], (-1, 2)) / 10))


class Scan:
    """The laser-scanned ground, a value every half metre, in heights of the game; nan where there is none."""
    def __init__(self, raw):
        self.raw, self.tiles = raw / "sharp", {}
        self.raw.mkdir(exist_ok=True)

    def __call__(self, p):
        out, key = np.empty(len(p)), np.floor(p / TILE).astype(int)
        for c, r in np.unique(key, axis=0).tolist():
            if (c, r) not in self.tiles:
                self.tiles[c, r] = plot_edges.ground(self.raw, (c * TILE, r * TILE, (c + 1) * TILE, (r + 1) * TILE))
            on = (key == (c, r)).all(axis=1)
            out[on] = self.tiles[c, r](p[on])
        out[~(np.abs(out) < 400)] = np.nan  # Gothenburg's highest hill is lower than that: the scan ends at the city's border
        return out - QUAY


def ground(data):
    """The game's ground without the patches of this file, as a function of places x, y; the same without corrections; the head of terrain.json."""
    head, big = heights(data)
    fine, n = read(data / "terrain-fine.bin")
    size = head["cell"]
    keys = np.array(sorted(fine))
    values = np.concatenate([[np.zeros((n + 1, n + 1))], [fine[k] for k in keys]]) / 100

    def at(p):
        u, v = (p[:, 0] - head["x0"]) / size, (-p[:, 1] - head["z0"]) / size
        c, r = np.floor(u + 1e-9).astype(int), np.floor(v + 1e-9).astype(int)
        return big(p) + inside(r * head["cols"] + c, u - c, v - r)

    def inside(cells, fu, fv):
        """What the patch of a cell adds at fu, fv, 0 to 1."""
        i = np.searchsorted(keys, cells)
        k = np.where(keys[np.minimum(i, len(keys) - 1)] == cells, i + 1, 0)
        a, b = np.minimum((fu * n + 1e-9).astype(int), n - 1), np.minimum((fv * n + 1e-9).astype(int), n - 1)
        s, t = fu * n - a, fv * n - b
        return (values[k, b, a] * (1 - s) + values[k, b, a + 1] * s) * (1 - t) + (values[k, b + 1, a] * (1 - s) + values[k, b + 1, a + 1] * s) * t
    return at, big, head


def held_walls(raw, box, scan):
    """Places on the walls of the city's survey that hold the ground back, every half metre or so: x, y; ASIDE from it on the lower side, and on the higher; how high the ground is on the lower."""
    on, off = [], []
    for p in walls.lines3(raw, "Mur"):
        if len(p) > 1 and box.intersects(walls.flat(p)):
            q = walls.dense(p, 0.5)
            on.append(q[:, :2])
            off.append(walls.across(q) * ASIDE)
    on, off = np.vstack(on), np.vstack(off)
    here = shapely.contains_xy(box, *(on + off).T) & shapely.contains_xy(box, *(on - off).T)
    on, off = on[here], off[here]
    left, right = scan(on + off), scan(on - off)
    off = np.where((left < right)[:, None], off, -off)
    held = np.abs(left - right) > STEP
    return on[held], (on + off)[held], (on - off)[held], np.minimum(left, right)[held]


def feet(held, houses, box, scan, at, beside, wrong):
    """Places x, y at a wall that holds the ground back where the game's ground is wrong, and at the foot of houses where it is too high."""
    both = np.vstack([side[::4] for side in held[1:3]])
    rings = [np.asarray(shapely.segmentize(g.exterior, 2).coords) for h in houses for g in shapely.get_parts(h) if g.geom_type == "Polygon" and box.intersects(g)]
    out = []
    for ring in rings:
        mid, d = (ring[1:] + ring[:-1]) / 2, np.diff(ring, axis=0)
        n = np.c_[d[:, 1], -d[:, 0]] / np.maximum(np.hypot(*d.T), 1e-6)[:, None] * ASIDE
        out.append(np.vstack([mid + n, mid - n]))
    out = np.vstack(out)
    out = out[shapely.contains_xy(box, *out.T)]
    tree = shapely.STRtree(houses)
    inside = np.zeros(len(out), bool)
    inside[tree.query(shapely.points(out), predicate="intersects")[0]] = True
    foot = np.vstack([both, out[~inside]])
    y = scan(foot)
    over = at(foot) - np.maximum(y, 0) - beside(foot)
    over[:len(both)] = np.abs(over[:len(both)])  # above a wall the ground may be too low as well
    if (y < PIT[0]).any():
        over[cKDTree(foot[y < PIT[0]]).query(foot)[0] < PIT[1]] = 0
    return foot[(over > wrong) & (over < MOST)]


def by_lanes(segments, scan, at):
    """Two functions of places x, y. How much higher than the scan the ground beside a street should lie, as its lanes do in the game. And, for wanted heights there,
    the same with the pavements as high as their lanes: the real one is often narrower than the game's, and a wall behind it would stand on a step in the pavement."""
    rows = []
    for s, line in segments:
        if s["t"] == "rail" or s["c"] not in WIDTH or s.get("tu") or s.get("br") or s.get("lv"):  # lv: on a deck
            continue
        m = np.arange(0, line.length, 2)
        p, ahead, behind = (shapely.get_coordinates(shapely.line_interpolate_point(line, np.clip(m + d, 0, line.length))) for d in (0, 0.5, -0.5))
        y = at(p)
        rows.append(np.c_[p, ahead - behind, ndi.gaussian_filter1d(np.nan_to_num(y - np.maximum(scan(p), 0)), 2, mode="nearest"), y, np.full(len(p), half_width(s)[1]), pavements(s, m)])
    x, y, dx, dy, off, level, half, left, right = np.vstack(rows).T
    tree = cKDTree(np.c_[x, y])

    def beside(p):
        d, k = tree.query(p)
        return np.where(np.abs(off[k]) < MOST_OFF, off[k], 0) * (1 - fade(d - half[k], KERB))

    def paved(p, want):
        d, k = tree.query(p)
        wide = np.where(dx[k] * (p[:, 1] - y[k]) > dy[k] * (p[:, 0] - x[k]), left[k], right[k])
        flat = np.where(wide > 0, 1 - fade(d - half[k] - wide, BEHIND), 0)
        return want + (np.clip(want, level[k] - LEVEL, level[k] + LEVEL) - want) * flat
    return beside, paved


def level_lanes(line, half, at, points):
    """For each of these points how far the lanes beside it are level from side to side in the game, 0 to 1."""
    m = np.arange(0, line.length + 1, 2)
    p, ahead, behind = (shapely.get_coordinates(shapely.line_interpolate_point(line, np.clip(m + d, 0, line.length))) for d in (0, 0.5, -0.5))
    along = ahead - behind
    across = np.c_[along[:, 1], -along[:, 0]] / np.maximum(np.hypot(*along.T), 1e-6)[:, None] * half
    level = np.abs(at(p + across) - at(p - across)) < TILT * 2 * half
    level = ndi.gaussian_filter1d(level.astype(float), 2, mode="nearest")  # no step along the lane where one part follows another
    return level[cKDTree(p).query(shapely.get_coordinates(points))[1]]


def pavements(s, m):
    """How wide the pavements left and right of street s are in the game, m metres from its start: as pavementWidth() in src/core/near-kerb.js."""
    out = np.zeros((len(m), 2))
    if s["c"] not in KERBED:
        return out
    none, wide = np.zeros(len(m), int), s.get("pv") or [0, 0]
    for start, sides in np.reshape(s.get("np") or [], (-1, 2)):
        none[m * 10 >= start] = sides
    for side in (0, 1):
        out[:, side] = np.where(none & (side + 1), 0, wide[side] / 10 or PAVEMENT)
    return out


def fade(d, span):
    """0 up to the first of these distances, 1 from the second on."""
    return smooth((np.minimum(d, 1e3) - span[0]) / (span[1] - span[0]))


def chosen(foot, segments, water):
    """Those beside a street, on dry land, in no pit, and not alone."""
    near = shapely.STRtree([line for s, line in segments if not s.get("tu") and not s.get("br")]).query(shapely.points(foot), predicate="dwithin", distance=STREET)[0]
    on = np.zeros(len(foot), bool)
    on[near] = True
    on &= shapely.distance(water, shapely.points(foot)) > DRY
    for w, s, e, n, *_ in PITS:
        on &= ~((foot[:, 0] > w) & (foot[:, 0] < e) & (foot[:, 1] > s) & (foot[:, 1] < n))
    foot = foot[on]
    tree = cKDTree(foot)
    return foot[tree.query_ball_point(foot, TOGETHER, return_length=True) >= FEWEST]


def main(data, raw, area=AREA):
    at, big, head = ground(data)
    size, cols, step = head["cell"], head["cols"], head["cell"] / N
    layer = lambda name: json.loads((data / f"{name}.json").read_text())
    box, scan = shapely.box(*area), Scan(raw)
    houses = [shape(b["r"]) for b in layer("buildings")["buildings"]]
    houses = [h for h in houses if box.intersects(h)]
    water = shapely.union_all([shape(w["r"]) for w in layer("water")["water"] if w.get("r")])
    segments = [(s, shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10)) for s in layer("roads")["segments"] if len(s["p"]) >= 4]
    segments = [(s, line) for s, line in segments if box.intersects(line)]
    beside, paved = by_lanes(segments, scan, at)
    held = held_walls(raw, box, scan)
    centre = shapely.box(*CENTRE)
    foot = chosen(feet(held_walls(raw, centre, scan), houses, centre, scan, at, beside, WRONG), segments, water)
    far = chosen(feet(held, houses, box, scan, at, beside, WRONG_FAR), segments, water)
    tunnels = shapely.union_all([line for s, line in segments if s.get("tu") or (s.get("lv") or 0) < 0])
    far = far[~shapely.contains_xy(centre, *far.T) & (shapely.distance(tunnels, shapely.points(far)) > MOUTH)]
    by_hand = [np.linspace(a, b, 2 + int(np.hypot(b[0] - a[0], b[1] - a[1]) / 4)) for a, b in BY_HAND]
    foot = np.vstack([foot, far, *by_hand])
    spread = np.array([[dx, dy] for dx in (-ROUND, 0, ROUND) for dy in (-ROUND, 0, ROUND)])
    cells = {tuple(c) for c in np.floor(((foot[:, None] + spread) * [1, -1] - [head["x0"], head["z0"]]) / size).astype(int).reshape(-1, 2)}
    cells = np.array(sorted((r, c) for c, r in cells))
    print(f"{len(foot)} places at the foot of walls and houses, {len(cells)} cells")

    j, i = np.mgrid[0:N + 1, 0:N + 1]
    nodes = np.stack([(cells[:, 1, None, None] * N + i), (cells[:, 0, None, None] * N + j)], axis=-1)
    unique, back = np.unique(nodes.reshape(-1, 2), axis=0, return_inverse=True)
    p = unique * [step, -step] + [head["x0"], -head["z0"]]
    old = at(p)
    points = shapely.points(p)

    # The scan, as low as it is within SHIFT where it has an edge. Houses are left out: below them it is only a guess.
    turn = np.arange(8) * np.pi / 4
    ring = np.vstack([[[0, 0]], np.c_[np.cos(turn), np.sin(turn)] * SHIFT, np.c_[np.cos(turn), np.sin(turn)] * SHIFT / 2])
    tree, low, high, middle, pit = shapely.STRtree(houses), *np.full((3, len(p)), np.nan), []
    for k in range(0, len(p), PART):
        spots = (p[k:k + PART, None] + ring).reshape(-1, 2)
        y = scan(spots)
        pit.append(spots[y < DEEP[0]])
        y = np.maximum(y, 0)  # as low as the city's ground goes
        y[tree.query(shapely.points(spots), predicate="intersects")[0]] = np.nan
        y = y.reshape(-1, len(ring))
        low[k:k + PART], high[k:k + PART] = np.fmin.reduce(y, axis=1), np.fmax.reduce(y, axis=1)
        middle[k:k + PART] = np.where(np.isnan(y[:, 0]), low[k:k + PART], y[:, 0])
    pit, open_ = np.vstack(pit), ~np.isnan(low)
    low, high, middle = low[open_], high[open_], middle[open_]
    want = middle + (low - middle) * smooth((high - low - EDGE[0]) / (EDGE[1] - EDGE[0]))
    away, k = cKDTree(p[open_]).query(p)
    want = want[k]
    # Up to BACK behind a wall of the survey, which is where the game builds it, the ground is as low as at its foot, though the edge in the scan may lie a little in front of it.
    wall, lower, _, level = held
    d, k = cKDTree(wall).query(p)
    ahead = ((p - wall[k]) * (lower[k] - wall[k])).sum(axis=1) / ASIDE
    near = (d < ASIDE) & (ahead > -BACK)
    want[near] = np.minimum(want, np.maximum(level[k], 0))[near]
    want = paved(p, want + beside(p))  # inside a house as outside its nearest wall

    much = 1 - fade(cKDTree(foot).query(p)[0], REACH)
    much *= 1 - fade(away, (INSIDE, INSIDE + 2))
    much *= fade(shapely.distance(water, points), SHORE)
    much[shapely.intersects(shapely.union_all([shapely.box(*h) for h in HOLES]), points)] = 0
    if len(pit):
        much *= fade(cKDTree(pit).query(p)[0], DEEP[1:])
    bed = 1 - fade(np.abs(want - old), BED)  # a lane that leans with the slope it lies on does not count
    inner, places = shapely.contains_xy(centre, *p.T), shapely.STRtree(points)
    for s, line in segments:
        under = s.get("br") or s.get("tu")
        laned = s["t"] == "rail" or s["c"] in WIDTH
        half, span = half_width(s)[1] if laned else STAIRS if s["c"] == "steps" else 0, BRIDGE if under else LANE
        room = max(half, ALLEY) if s["t"] != "rail" and s["c"] in ALLEYS else half
        beyond = max(room, ALLEY if s["c"] in KERBED else s.get("w", 30) / 20)  # outside the centre streets and paths all keep the ground they have
        near = np.sort(places.query(line, predicate="dwithin", distance=beyond + span[1]))
        away = shapely.distance(line, points[near])
        keep = np.zeros(len(near))
        if half or under:  # no path
            keep = (1 - fade(away - room, span)) * (1 if under or not laned else np.maximum(bed[near], level_lanes(line, half, at, points[near])))
        much[near] *= 1 - np.where(inner[near], keep, 1 - fade(away - beyond, span))
    # Cells where next to nothing would move get no patch, and along those that have none it is 0.
    each = lambda v: v[back.ravel()].reshape(len(cells), N + 1, N + 1)
    worth = np.abs(each((want - old) * much)).max(axis=(1, 2)) > WORTH
    much *= smooth(to_others(unique / N, cells[worth]) * size / SEAM)
    move = (want - old) * much
    patch, move = each(np.round((old - big(p) + move) * 100).astype(int))[worth], each(move)[worth]
    write(data / "terrain-fine.bin", *read(data / "terrain-fine.bin"), dict(zip((cells[worth, 0] * cols + cells[worth, 1]).tolist(), patch)), N)
    print(f"{worth.sum()} sharp patches; the ground moves {move.min():.1f} to {move.max():.1f} m")


def to_others(at, cells):
    """How far places at column, row lie from the nearest cell that is not one of `cells`, (row, column) each; in cells, 9 where none of the nine round them is."""
    first = cells.min(axis=0) - 2
    ours = np.zeros(cells.max(axis=0) - first + 3, bool)
    ours[tuple((cells - first).T)] = True
    u, v = at[:, 0] - first[1], at[:, 1] - first[0]
    c, r = np.floor(u + 1e-9).astype(int), np.floor(v + 1e-9).astype(int)
    out = np.full(len(at), 9.0)
    for rr, cc in ((r + i, c + k) for i in (-1, 0, 1) for k in (-1, 0, 1)):
        beyond = (rr < 0) | (cc < 0) | (rr >= ours.shape[0]) | (cc >= ours.shape[1])
        other = beyond | ~ours[np.clip(rr, 0, ours.shape[0] - 1), np.clip(cc, 0, ours.shape[1] - 1)]
        away = np.hypot(np.maximum(np.maximum(cc - u, u - cc - 1), 0), np.maximum(np.maximum(rr - v, v - rr - 1), 0))
        out = np.where(other, np.minimum(out, away), out)
    return out


if __name__ == "__main__":
    main(*[pathlib.Path(a) for a in (sys.argv[1:] + ["public/data", "data-raw"][len(sys.argv) - 1:])[:2]])
