"""The fences round sports pitches and in parks, from the City of Gothenburg's survey (T46). src/features/cemetery-walls.js draws them.

Usage: python3 -I pipeline/park_fences.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP (lines "Staket"), Göteborgs Stad, CC0, no account needed. It says where a fence stands, not how high it is, what it is
made of or where its gates are. All are drawn as mesh; how high goes by what they stand beside (CAGE, FIELD, LOW: usual heights), and a pitch
or dog park that is fenced all the way round gets a gate on the side of the nearest street or path. Not in it: what other scripts fence already (NOT_HERE),
and the fences that plot_edges.py has. Run it after cemetery_walls.py, plot_edges.py, pitches.py and painted_court.py, and park_walls.py after it. Writes park-fences.json: fences [{h: height, p: [x, y, ...]}], all in decimetres.
"""
import json, pathlib, sys

import numpy as np
import shapely
from shapely import affinity

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from animal_park import LOW as CHILDRENS_ZOO, TALL as ANIMAL_PARK
from cemetery_walls import SHORTEST, cut, dense, dm, flat, lines3, outline, thin

SPORTS, PARKS = {"pitch", "track", "stadium", "recreation_ground"}, {"park", "garden", "dog_park", "golf_course"}
NOT_HERE = {"cemetery": 5, "grave_yard": 5, "kindergarten": 2, "allotments": 2, "playground": 2, "zoo": 1}  # m around
TARGETS = shapely.box(-1394, -3957, -1379, -3925)  # the target stands across Högsbo's shooting range: the survey has them as fences
RANGE_WALLS = shapely.MultiPolygon([([(-1403, -3982), (-1378.8, -3974.5), (-1378.2, -3976.2), (-1402, -3984)], []), ([(-1399, -3993), (-1368.6, -3983.8), (-1368.2, -3985.6), (-1398.5, -3994.8)], [])])  # beside its grass: src/features/landmarks/shooting-range.js
ROUND = 5                           # m from the edge of a pitch to its fence
CAGE, FIELD, LOW = 3.0, 2.0, 1.2    # m high: round a small court, round a large pitch, elsewhere
LARGE = 2500                        # m2
SHORT = 10                          # m: no fence changes its height for less
TWICE = 0.8                         # m: the survey has some fences twice
TRAM = 2.2                          # m from the middle of a track
INSIDE = 1.0                        # m inside the lines of a pitch: the game has one court where there may be two with a fence between
GATE, NEAR = 2.0, 60                # m: how wide, and how far round a pitch is looked at
BIKE = 0.5                          # m from a net to the middle of a bike that gets past with ease; the game needs 0.33


def level(g):
    """The points of a line as cemetery_walls.py wants them, with a height of 0."""
    xy = shapely.get_coordinates(g)
    return np.c_[xy, np.zeros(len(xy))]


def court(p):
    """The ground of a pitch in pitches.json."""
    if len(p) > 7 and p[7]:
        return shapely.make_valid(shapely.Polygon(np.reshape(p[7], (-1, 2)) / 10))
    x, y, a, b = (v / 10 for v in p[:4])
    return affinity.translate(affinity.rotate(shapely.box(-a, -b, a, b), p[4], origin=(0, 0)), x, y)


def heights(p, small, large):
    """Cuts a line where its height changes. Both parts keep the point between them."""
    p = dense(p)
    mid = shapely.points((p[:-1, :2] + p[1:, :2]) / 2)
    high = np.where(shapely.contains(large, mid), FIELD, np.where(shapely.contains(small, mid), CAGE, LOW))
    step = np.hypot(*np.diff(p[:, :2], axis=0).T)
    while True:
        ends = np.r_[0, np.flatnonzero(np.diff(high)) + 1, len(high)]
        long = [step[a:b].sum() for a, b in zip(ends[:-1], ends[1:])]
        k = int(np.argmin(long))
        if len(long) == 1 or long[k] >= SHORT:
            break
        beside = max((i for i in (k - 1, k + 1) if 0 <= i < len(long)), key=lambda i: long[i])
        high[ends[k]:ends[k + 1]] = high[ends[beside]]
    for a, b in zip(ends[:-1], ends[1:]):
        yield float(high[a]), p[a:b + 1]


def gates(courts, fences, houses, ways):
    """One opening for each pitch or dog park that nobody could get out of, where its fence is nearest to a street or path."""
    lines, tree = np.array([g for _, g in fences]), shapely.STRtree([g for _, g in fences])
    solid, wall = shapely.STRtree(houses), np.array(houses)
    found = []
    for c in courts:
        here = c.buffer(NEAR)
        fence = shapely.union_all(lines[tree.query(here)])
        if found:
            fence = fence.difference(shapely.union_all(found))
        shut = shapely.union_all([fence.buffer(BIKE), *wall[solid.query(here)]])
        middle = c.representative_point() if not shut.contains(c.centroid) else c.centroid
        room = min(shapely.get_parts(here.difference(shut)), key=lambda g: g.distance(middle))
        if room.distance(here.exterior) < 0.5 or room.intersects(ways):
            continue
        own = shapely.intersection(fence, room.buffer(BIKE + 0.2))
        at = shapely.shortest_line(own, ways) if not own.is_empty else None
        if at is None or at.is_empty:
            print("no gate for the ground at", round(c.centroid.x), round(-c.centroid.y))
            continue
        # as near the way as it gets, but not in a corner; on a side too short for that it stays where it is
        q = shapely.Point(at.coords[0])
        pieces = [g for g in shapely.get_parts(shapely.line_merge(own) if own.geom_type == "MultiLineString" else own) if g.geom_type == "LineString"]
        sides = [shapely.LineString(s) for g in pieces for s in zip(g.coords[:-1], g.coords[1:])]
        side = min((s for s in sides if s.length > GATE), key=lambda s: s.distance(q), default=None)
        if side is not None and side.length > GATE + 1:
            q = side.interpolate(float(np.clip(side.project(q), GATE / 2 + 0.5, side.length - GATE / 2 - 0.5)))
        found.append(q.buffer(GATE / 2))
    return found


def main(raw="data-raw", out="public/data"):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    layer = lambda name: json.loads((out / f"{name}.json").read_text())
    land = [(l["c"], outline(l["r"])) for l in layer("landuse")["landuse"]]
    of = lambda kinds, wide=0: shapely.union_all([g for c, g in land if c in kinds]).buffer(wide)
    line = lambda p: shapely.LineString(np.reshape(p, (-1, 2)) / 10)
    drawn = [line(p) for p in [f["p"] for f in layer("cemetery-walls")["fences"]] + [f for d in layer("plot-edges").values() for kind in ("fence", "steel", "railing") for f in d.get(kind, ())] if len(p) > 3]
    houses = np.array([outline(b["r"]) for b in layer("buildings")["buildings"]])
    above = [g for g in layer("roads")["segments"] if not g.get("tu") and len(g["p"]) > 3]
    rails, ways = [shapely.union_all([line(g["p"]) for g in above if (g["t"] == "rail") == rail]) for rail in (True, False)]
    courts = [court(p) for p in layer("pitches")["pitches"]]

    area = of(SPORTS, ROUND).union(of(PARKS, 1))
    area = area.difference(shapely.union_all([of({c}, wide) for c, wide in NOT_HERE.items()] + [ANIMAL_PARK, CHILDRENS_ZOO, TARGETS, RANGE_WALLS] + [g.buffer(1) for g in drawn]))
    near = houses[shapely.intersects(houses, area)]
    area = area.difference(shapely.union_all([shapely.union_all(near).buffer(0.3), rails.intersection(area.buffer(9)).buffer(TRAM)] + [c.buffer(-INSIDE) for c in courts]))
    shapely.prepare(area)
    pitches = [g for c, g in land if c == "pitch"]
    small, large = [shapely.union_all([g for g in pitches if (g.area > LARGE) == big]).buffer(ROUND) for big in (False, True)]
    shapely.prepare([small, large])

    kept = []
    for p in sorted((p for p in lines3(raw, "Staket") if shapely.intersects(area, flat(p))), key=lambda p: -flat(p).length):
        same = shapely.union_all([g.buffer(TWICE) for g in kept if g.dwithin(flat(p), TWICE)])
        twice = flat(p).intersection(same).length > 0.3 * flat(p).length
        parts = [flat(q) for q in cut(p, area.difference(same) if twice else area)]
        kept.extend(g for g in parts if g.length >= SHORTEST)
    fences = [(h, flat(q)) for g in kept for h, q in heights(level(g), small, large)]
    known = shapely.union_all(courts)
    grounds = courts + [g for c, g in land if c in ("pitch", "dog_park") and not g.intersects(known)]  # pitches.json leaves some out
    openings = gates(grounds, fences, list(near), ways)
    if openings:
        gap = shapely.union_all(openings)
        fences = [(h, q) for h, g in fences for q in shapely.get_parts(g.difference(gap)) if q.length > 0.3]
    rows = [{"h": round(h * 10), "p": dm(thin(level(g))[:, :2])} for h, g in fences]
    path = out / "park-fences.json"
    path.write_text(json.dumps({"fences": sorted(rows, key=lambda f: f["p"])}, separators=(",", ":")))
    for h in (CAGE, FIELD, LOW):
        print(f"{h} m high: {sum(g.length for k, g in fences if k == h) / 1e3:.1f} km")
    print(f"{len(rows)} fences, {len(openings)} gates, {path.stat().st_size / 1e3:.0f} kB")
    print("gates at", [(round(o.centroid.x), round(-o.centroid.y)) for o in openings])


if __name__ == "__main__":
    main(*sys.argv[1:])
