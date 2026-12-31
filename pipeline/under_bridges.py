"""Streets, paths and tracks that pass below a short bridge lie as low there as they were measured, in terrain-fine.bin.

The height grid has a value every 16 m: between the two banks that a short bridge joins it knows no cutting, and level_streets.py moves nothing near the ends of a bridge, on which the
height of its deck hangs. So the street below heaved up by 1 to 3 m, right under the bridge. At PLACES this cuts its bed down to the city's laser scan, with a bank up to the old ground on
either side. It only cuts, and leaves the ground at the ends of the bridges as it is, but for ends that were measured far lower (LOOSE). A second run changes nothing. level_streets.py runs it last.

Usage: python3 pipeline/under_bridges.py public/data data-raw
"""
import json, pathlib, sys
import numpy as np
import shapely
from shapely.geometry import LineString, Point
from shapely.ops import substring

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from fine_change import finer, read, write  # noqa: E402
from level_streets import N, WIDTH, for_bikes, half_width, heights  # noqa: E402
from real_ground import Ground  # noqa: E402
from underpasses import QUAY, ground_now  # noqa: E402

# x, z in the middle, and how far from there the ways are cut, m
# Not where the map has the end of the bridge on the very edge of the path below, as at 249, 1650: a ridge would stay there
PLACES = [(-2124, 3710, 40), (-1888, 3656, 36), (-845, 2284, 36), (-808, 2309, 30), (2532, 830, 30), (-1305, -1489, 30)]
# The same where the scan still has the bank of the railway on the street: there it runs evenly from end to end
EVEN = [(2497, -1850, 46)]
FOOTWAY = 24      # dm, as in src/core/road-width.js
FADE, OUT = 10.0, 3.0  # m at the far end of that, along which the cut runs out; and how much higher the ground may lie there at the very end
ALONG = 6.0       # m of a way whose heights are averaged
BESIDE = 2.5      # m beside a way that are cut as low: the ground has a height every 3.2 m, and one just beyond the edge would lift it
BANK = 1.0        # m that the ground may rise beside the bed for each metre
END, DOWN = 1.5, 1.5  # m round the end of a bridge that stay as high as it lies; and m that the ground may fall away from there, and beside a way, for each metre
LOOSE = 1.0       # m that such an end was measured lower than the ground there: then it may sink as far as that
TOO_NEAR = 2.5    # m from the middle of a way to an end that holds: there the way stays as it is, or it would go over a ridge
ENOUGH = 0.05     # m too high that are no fault


def passes_below(line, bridges):
    """Whether the line crosses one of the bridges, and not at an end of its own, where it goes on to the bridge."""
    return any(line.crosses(b) and min(line.intersection(b).distance(Point(line.coords[k])) for k in (0, -1)) > 1 for b in bridges)


def decks(segments, lines):
    """The lines of all bridges, also of those that are a part of a longer line."""
    return [line for s, line in zip(segments, lines) if s.get("br")] + [substring(line, a, b) for s, line in zip(segments, lines) for a, b in np.reshape(s.get("bs", []), (-1, 2)) / 10]


def beds(place, even, segments, lines, tree, scan, bridges, ends):
    """Of every way below the bridges: its line inside the place, half its width, and its heights each metre, None if it stays as it is."""
    x, z, reach = place
    circle = Point(x, z).buffer(reach)
    near = [(segments[i], lines[i]) for i in tree.query(circle, predicate="intersects")]
    bridges = [b for b in bridges if b.intersects(circle)]
    points = shapely.points(ends)
    for s, line in near:
        if s.get("br") or s.get("bs") or s.get("tu") or s["c"] == "steps" or not passes_below(line, bridges):
            continue
        width = half_width(s)[0] * 2 if s["t"] == "rail" or for_bikes(s) or s["c"] in WIDTH else s.get("w", FOOTWAY) / 10
        inside = shapely.intersection(line, circle)
        for part in getattr(inside, "geoms", [inside]):
            if part.length < 2 * ALONG:
                continue
            own = shapely.distance(line.boundary, points) < TOO_NEAR  # where the way itself goes on to a bridge
            if (shapely.distance(part, points)[~own] < TOO_NEAR).any():
                yield part, width / 2, None
                continue
            at = np.arange(0, part.length, 1.0)
            y = scan(shapely.get_coordinates(shapely.line_interpolate_point(part, at)))
            y = np.array([y[np.abs(at - m) <= ALONG / 2].mean() for m in at])
            yield part, width / 2, np.minimum(y, np.interp(at, [0, at[-1]], [y[0], y[-1]])) if even else y


def main(data, raw):
    head, below = heights(data)
    size, cols = head["cell"], head["cols"]
    patches, _ = read(data / "terrain-fine.bin")
    sharp, m = read(data / "terrain-fine.bin", sharp=True)
    segments = json.loads((data / "roads.json").read_text(encoding="utf-8"))["segments"]
    lines = [LineString(np.reshape(s["p"], (-1, 2)) / 10 * (1, -1)) for s in segments]
    real, tree = Ground(raw, json.loads((data / "meta.json").read_text())["origin"]), shapely.STRtree(lines)
    bridges = decks(segments, lines)
    ends = np.array([b.coords[k] for b in bridges for k in (0, -1)])
    scan = lambda p: real.at(p[:, 0], -p[:, 1], soft=False)[0] - QUAY  # noqa: E731
    at_ends = ground_now(data)(ends * (1, -1))
    loose = at_ends - scan(ends) > LOOSE
    at_ends = np.where(loose, scan(ends), at_ends)

    def cut(cell, patch, steps, place, ways):
        """The patch of a cell with the beds in it, and how deep they are cut."""
        X, Z = np.meshgrid(head["x0"] + cell % cols * size + np.arange(steps + 1) * size / steps, head["z0"] + cell // cols * size + np.arange(steps + 1) * size / steps)
        big = below(np.stack([X.ravel(), -Z.ravel()], axis=1)).reshape(X.shape)
        old, p = big + patch / 100, shapely.points(X, Z)
        cap, d = np.full(X.shape, np.inf), np.hypot(X - place[0], Z - place[1])
        stays, floor = np.zeros(X.shape, bool), np.full(X.shape, -np.inf)
        for line, half, y in ways:
            if y is None:
                stays |= shapely.distance(line, p) < half + size / steps
                continue
            level, away = np.interp(shapely.line_locate_point(line, p), np.arange(len(y)), y), shapely.distance(line, p) - half
            cap, floor = np.minimum(cap, level + BANK * np.maximum(away - BESIDE, 0)), np.maximum(floor, level - DOWN * np.maximum(away, 0))
        cap = np.maximum(cap, floor)  # a path on the bank of a street stays up there
        cap += ENOUGH + OUT * np.clip((d - place[2] + FADE) / FADE, 0, 1) ** 2
        cap[stays | (d > place[2])] = np.inf
        for (ex, ez), y, sinks in zip(ends, at_ends, loose):
            if np.hypot(ex - place[0], ez - place[1]) < place[2] + size:
                holds = (np.abs(X - ex) < size / steps) & (np.abs(Z - ez) < size / steps) & (not sinks)  # the corners between which it lies
                cap = np.where(holds, np.inf, np.maximum(cap, y - DOWN * np.maximum(np.hypot(X - ex, Z - ez) - END, 0)))
        deep = np.maximum(old - cap, 0)
        return np.where(deep > 0.02, np.round((old - deep - big) * 100), patch).astype(int), deep.max()

    for place, even in [(p, False) for p in PLACES] + [(p, True) for p in EVEN]:
        x, z, reach = place
        ways, most = list(beds(place, even, segments, lines, tree, scan, bridges, ends[~loose])), 0
        c0, c1, r0, r1 = (int((v - o) // size) for v, o in ((x - reach, head["x0"]), (x + reach, head["x0"]), (z - reach, head["z0"]), (z + reach, head["z0"])))
        for cell in (r * cols + c for r in range(r0, r1 + 1) for c in range(c0, c1 + 1)):
            patches[cell], deep = cut(cell, patches.get(cell, np.zeros((N + 1, N + 1), int)), N, place, ways)
            most = max(most, deep)
            if cell in sharp:
                sharp[cell], _ = cut(cell, sharp[cell], m, place, ways)
                border = np.round(finer(patches[cell], N, m)).astype(int)
                for beyond, at in ((cell - cols, np.s_[0]), (cell + cols, np.s_[-1]), (cell - 1, np.s_[:, 0]), (cell + 1, np.s_[:, -1])):
                    if beyond not in sharp:  # no crack there
                        sharp[cell][at] = border[at]
        print(f"below the bridge at {x}, {z}: {sum(y is not None for *_, y in ways)} of {len(ways)} ways cut, {most:.1f} m at most")
    write(data / "terrain-fine.bin", patches, N, sharp, m)


if __name__ == "__main__":
    main(*map(pathlib.Path, sys.argv[1:3]))
