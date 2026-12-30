"""The trams' tracks, the bus lanes and the ground at Lindholmen's stop, where they are (T10).

Usage: python3 -I pipeline/lindholmen_stop.py [DATA_DIR]   (default: public/data)
Run it after planned_tracks.py, separate_tracks.py and smooth_tracks.py, and tram_lines.py after it; running it again changes nothing.

The map drew the line of December 2025 from plans: on the city's aerial photo of 2025 its tracks and bus lanes lie 2.8 m further north-west from the end of Lindholmsallén's
trees to the turning loop. There a bus lane of the map runs over a platform, so the platforms had no room. In the loop only the northward part of that is true.
Between the streets lie, from north to south: a platform, a bus lane of pale concrete, a platform, both tracks, a platform, a bus lane, a platform. That is paved ground here;
src/features/trams/wide-stops.js puts the platforms on it.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

MOVE = (-2.0, 1.9)                      # m east and north
FROM, TO = (-1555, 268), (-1603, 217)   # where the tracks begin to leave the map's line, and where they are all that way off
LOOP = (-1775, -1860)                   # m east: from here to there the part to the west ends
AREA = (-1965, -15, -1540, 275)         # west, south, east, north, m: the tracks of this stop
STEP = 8.0                              # m between points where a track moves more and more
AXIS, MIDDLE = (0.6821, 0.7312), (-1709, 93.7)  # along the platforms to the north-east; the middle of the southern track as the map had it
CONCRETE, LANE = 4, 38                  # "s" and "w" in roads.json: pale pavers, dm wide
OLD_LANES = {                           # the bus lanes by their first point, dm; along the platforms, m: where they begin and end to move, and as far west, m east
    (-16878, 1404): (47, 36, None), (-17766, 601): (None, None, (-1850, -1880)), (-16693, 1242): (41, 30, (-1729, -1752)),
}
MARK = (-17219, 799)                    # dm: a point of the southern track that is moved: without it all of this is done
CROSSINGS = [(-17383, 821), (-17225, 659), (-16776, 1145)]  # dm: the marks where people cross the bus lanes
TREE = (-17068, 840)                    # dm: it would stand on the southern platform; none does in the photo
ACROSS, STOP = (-33, 36.5), (-25, 34)   # m along
GROUND = [("plaza", ACROSS, (18, 23.8)), ("plaza", ACROSS, (8.4, 15.15)), ("asphalt", STOP, (1.4, 8.4)), ("plaza", ACROSS, (-4.8, 1.4)), ("plaza", ACROSS, (-13.8, -8))]  # m along and to the north-west of MIDDLE: paved but for the bus lanes, and no grass between the tracks


def ease(v):
    v = min(1, max(0, v))
    return v * v * (3 - 2 * v)


def fade(v, a, b):
    return ease((v - a) / (b - a))


def along(x, y):
    return (x - MIDDLE[0]) * AXIS[0] + (y - MIDDLE[1]) * AXIS[1]


def moved(points, share):
    """points in dm with one more every STEP where the share changes from one end of a piece to the other."""
    out, p = [], [(points[i] / 10, points[i + 1] / 10) for i in range(0, len(points), 2)]
    def put(x, y):
        a, b = share(x, y)
        out.extend((round((x + MOVE[0] * a) * 10), round((y + MOVE[1] * b) * 10)))
    for i, (x, y) in enumerate(p):
        if i:
            u, v = p[i - 1]
            n = math.ceil(math.dist((u, v), (x, y)) / STEP)
            cuts = [(u + (x - u) * k / n, v + (y - v) * k / n) for k in range(1, n)]
            if len({share(*q) for q in [(u, v), *cuts, (x, y)]}) > 1:
                for q in cuts:
                    put(*q)
        put(x, y)
    return out


def of_track(x, y):
    if not (AREA[0] < x < AREA[2] and AREA[1] < y < AREA[3]):
        return 0, 0
    d = [(TO[i] - FROM[i]) for i in (0, 1)]
    begun = ease(((x - FROM[0]) * d[0] + (y - FROM[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))
    return begun * (1 - fade(x, *LOOP)), begun


def of_lane(rule):
    a, b, west = rule
    def share(x, y):
        v = (1 if a is None else fade(along(x, y), a, b)) * (1 if west is None else 1 - fade(x, *west))
        return v * (1 - fade(x, *LOOP)), v
    return share


def main(data):
    read = lambda name: json.loads((data / f"{name}.json").read_text(encoding="utf-8"))
    roads = read("roads")
    pairs = lambda p: zip(p[::2], p[1::2])
    if not any(s["c"] == "tram" and MARK in pairs(s["p"]) for s in roads["segments"]):
        return print("Lindholmen's stop: nothing to do")
    tracks = lanes = 0
    for s in roads["segments"]:
        rule = OLD_LANES.get(tuple(s["p"][:2])) if s.get("n") == "Ceresgatan" else None
        if s["c"] == "tram":
            new = moved(s["p"], of_track)
            tracks += new != s["p"]
            s["p"] = new
        elif rule:
            s["p"], s["w"] = moved(s["p"], of_lane(rule)), LANE
            if rule[0] is not None:
                s["s"] = CONCRETE
            lanes += 1
    if lanes != len(OLD_LANES):
        raise SystemExit(f"{lanes} bus lanes found, not {len(OLD_LANES)}")
    things = read("furniture")
    for p in things["points"].values():
        for i in range(0, len(p), 2):
            if tuple(p[i:i + 2]) in CROSSINGS:
                p[i], p[i + 1] = p[i] + round(MOVE[0] * 10), p[i + 1] + round(MOVE[1] * 10)
    trees = read("trees")
    for p in trees["trees"].values():
        for i in range(0, len(p), 2):
            if tuple(p[i:i + 2]) == TREE:
                del p[i:i + 2]
                break
    land = read("landuse")
    at = lambda s, t: [round((MIDDLE[i] + AXIS[i] * s + (-AXIS[1], AXIS[0])[i] * t) * 10) for i in (0, 1)]
    for kind, (a, b), (c, d) in GROUND:
        land["landuse"].append({"r": [[v for q in ((a, c), (b, c), (b, d), (a, d)) for v in at(*q)]], "c": kind})
    for name, layer in (("roads", roads), ("furniture", things), ("trees", trees), ("landuse", land)):
        pack.write_layer(data / f"{name}.json", layer)
    print(f"Lindholmen's stop: {tracks} tracks and {lanes} bus lanes moved")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
