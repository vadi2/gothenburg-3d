"""Streets that lie over the cycle path beside them on a part of their length, between their own kerbs there (T49).

Usage: python3 -I pipeline/streets_off_paths.py data-raw public/data [--list]     moves them in place, once; then level_streets.py. --list: only say which
After ride_side.py and kerbs_by_paths.py. data-raw holds kerbs.json of extract_layout.py.

street_middles.py moves a street by one distance, or leaves it, where it is off by less than 0.7 m, and kerbs_by_paths.py goes by the usual place of the kerb along the whole street. Where the middle
wanders on the way, the street then still covers up to 3 m of a path that lies where the city measured it. Here every part of such a street goes to the middle between the kerbs there, or away
from the path as far as it covers it, and keeps its width. build_city.py calls fix().
"""
import json, pathlib, statistics, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import kerbs_by_paths, pack, path_edges
from cycle_paths import Lines, line_of
from shapely.geometry import Point
from street_middles import ON_STREETS, move, room_for_trams
from street_widths import KNOWN, REACH, USUAL, beyond, rings

COVERED = 0.3     # m of a path under the street: less is left alone
SHORT = 8.0       # m along a street over which it has to be that much
MEETS = 0.6       # m between the measured kerb and where the path beside it begins
ALIKE = 0.8       # m by which the kerbs may be further apart, or less far, than the street is wide
BLIND = 1.0       # m: without a kerb the street goes no further away from the path than this
MOST = 4.0        # m
WALL = 0.3        # m between the street and a house
STEADY = 5        # places along a street of which the middle one counts


def wishes(segs, kerbs, solid):
    """{index of a street: [(m along it, m to the left)]} for those that cover a path."""
    kerbs = Lines([line_of(g) for code, _, g in kerbs if str(code) in kerbs_by_paths.EDGES])
    streets = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "road" and s["c"] in USUAL and not s.get("tu")])
    rails = Lines([line_of(s["p"], 0.1) for s in segs if s["t"] == "rail" and not s.get("tu")])
    walls = Lines([line_of(list(r) + list(r[:2]), 0.1) for r in solid if len(r) >= 6])
    path, out = kerbs_by_paths.path_edges(segs), {}

    def kerb(mark, side):
        d, o = kerbs.beside(mark, side, REACH), beyond(streets, mark, side)
        return d if d and d > kerbs_by_paths.NEAREST and (o is None or o > d) else None

    for k, s in enumerate(segs):
        if s["t"] != "road" or s["c"] not in USUAL or kerbs_by_paths.above(s) or s.get("n") in KNOWN:
            continue
        line = line_of(s["p"], 0.1)
        if line.length < kerbs_by_paths.SHORT or kerbs_by_paths.ring(s, line):
            continue
        half, at = s.get("w", USUAL[s["c"]] * 10) / 20, kerbs_by_paths.marks(line)
        paths = [(path(m, 1), path(m, -1)) for m in at]
        covered = [[d is not None and half - d > COVERED for d in p] for p in paths]
        if sum(map(any, covered)) * line.length / len(at) < SHORT:
            continue
        want = []
        for m, p, over in zip(at, paths, covered):
            d = kerb(m, 1), kerb(m, -1)
            off = None
            if all(d) and abs(sum(d) - 2 * half) <= ALIKE:
                off = (d[0] - d[1]) / 2
            elif sum(over) == 1:
                i = over.index(True)
                far = half - (d[i] if d[i] and abs(d[i] - p[i]) <= MEETS else p[i])
                if d[i] and abs(d[i] - p[i]) <= MEETS or not d[i] and far <= BLIND:
                    off = far if i else -far
            if off is not None:
                off = room_for_trams(max(-MOST, min(MOST, off)), half, [m], rails)
                for i, way in enumerate((1, -1)):  # not onto what stands or lies on the other side
                    wall = walls.beside(m, way, half + MOST + WALL)
                    free = min(wall - half - WALL if wall else MOST, p[i] - half if p[i] is not None else MOST)
                    if off * way > max(0, free):
                        off = way * max(0, free)
            want.append(off)
        want = path_edges.bridged([path_edges.median(want[max(0, i - STEADY // 2):i + STEADY // 2 + 1]) for i in range(len(want))])
        if any(abs(v) >= COVERED for v in want):
            out[k] = [(line.project(Point(m[:2])), v) for m, v in zip(at, want)]
    return out


def fix(segs, kerbs, solid=()):
    """Returns what wishes() found and the function of street_middles.move()."""
    off = wishes(segs, kerbs, solid)
    mine = {p for k in off for p in kerbs_by_paths.points(segs[k])}
    held = {}  # what move() would leave where it is: these streets themselves, and those that meet them
    for k, s in enumerate(segs):
        if k in off or s["c"] in USUAL and not kerbs_by_paths.above(s) and any(p in mine for p in kerbs_by_paths.points(s)):
            held[k] = {key: s.pop(key) for key in ("w", "sc") if key in s and (key == "w" or k in off and s[key] == "link")}
    _, along = move(segs, off, {}, solid)
    for k, was in held.items():
        segs[k].update(was)
    return off, along


def main(raw, folder, only_list=False):
    roads, furniture, houses, water = (json.loads((folder / f"{name}.json").read_text(encoding="utf-8")) for name in ("roads", "furniture", "buildings", "water"))
    segs, kerbs = roads["segments"], json.loads((raw / "kerbs.json").read_text(encoding="utf-8"))
    solid = rings(houses["buildings"], water["water"])
    lines = {k: line_of(s["p"], 0.1) for k, s in enumerate(segs) if s["t"] == "road" and s["c"] in USUAL}
    off, along = fix(segs, kerbs, solid)
    for k, v in sorted(off.items(), key=lambda i: -max(abs(q) for _, q in i[1])):
        x, y = lines[k].interpolate(0.5, normalized=True).coords[0]
        print(f"{k} {segs[k].get('n')} ({x:.0f}, {-y:.0f}): up to {max((q for _, q in v), key=abs):+.1f} m to the left, {statistics.median(q for _, q in v):+.1f} as a rule")
    print(f"{len(off)} streets, {sum(lines[k].length for k in off) / 1000:.1f} km")
    if only_list:
        return
    for name in ON_STREETS:
        along(furniture["points"].get(name, []))
    pack.write_layer(folder / "roads.json", roads)
    pack.write_layer(folder / "furniture.json", furniture)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--list"]
    main(*map(pathlib.Path, args), only_list="--list" in sys.argv)
