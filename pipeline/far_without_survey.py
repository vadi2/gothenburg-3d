"""Houses beyond the old edge where the city has no survey, as in all of Mölndal: outlines from OpenStreetMap by way of Overture Maps, roofs and their colours off the city's aerial photo of 2021, which reaches further than its survey (T62).

A NEW PLACE: as in western_villas.py, with two differences. Its settings stand in pipeline/mapped/<place>.json, {"boxes": [...], "seen": [...], "source": "overture", "year": 2021}, and step 2 is this script:
  python3 -I pipeline/far_without_survey.py RAW_DIR public/data <place>        writes pipeline/far/<place>-houses.json
Then garage_fronts.py as there, far_yards.py for the ground between the houses, and far_houses.py last. far_yards.py writes src/yards/far/<place>.js anew each time. "seen" may have a fifth entry, metres from the ground to the eaves, and a line [x, z] alone leaves that house out.
Which look each house gets is for a file of your own in src/buildings/districts/, before onnered in index.js, which takes every row: eklanda-west.js does it by streets.

What is known and what is not: outlines are drawn off photos by people, about 0.5 m right. Homes in a row, which the map cuts one by one, are one house here, so that one ridge runs over all of them.
Heights are guesses by the kind of house (EAVES), unless "seen" says better: they have `g`. With "shadows": 100 every house over 100 m2 whose shadow falls on open ground gets its eaves from that shadow, see shadow().
With "works": "commercial" what the map gives no kind is that, or a shed if it is small, and no home or garage.
Parts of one house with heights of their own go into "drawn": [[class, eaves, [[x, z], ...]], ...], outlines by hand, x east and z south in metres, after it that of its yard if it has one; what the map has there gives way. A house on a slope gets as much more as its middle lies over its lowest corner.
"""
import gzip, json, math, pathlib, sys

import numpy as np
import shapely

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import beyond_edge
import roof_colours
from far_layers import lists
from far_parks import head_of, heights
from western_villas import AROUND, LEAST, PER_M, Photo, colour, ring_of, words

KEYS = {"about", "boxes", "seen", "source", "year", "shadows", "drawn", "works", "bare", "sand", "rows"}  # of the settings; the last three: far_yards.py
HOMES = {"detached", "semidetached_house", "house", "terrace", "apartments", "residential", "bungalow"}
ROWS = {"terrace", "house", "semidetached_house"}  # what the map cuts home by home
EAVES = {"garage": 2.5, "garages": 2.5, "carport": 2.6, "roof": 3, "annexe": 2.3, "shed": 2.3, "retail": 4.5, "commercial": 6.5, "office": 9.5, "industrial": 7, "warehouse": 7, "kindergarten": 3.6, "school": 5}  # m
TWO_FLOORS, ONE_FLOOR = 5.7, 3.1  # m: eaves of a home over and under COTTAGE
COTTAGE = 58  # m2: what the map gives no kind is a home from here, else a garage
HALL = 400  # m2: no home is as large
WALL = 3  # m: two homes that share so much wall are one row
REACH = np.arange(-2, 2.01, 0.25)  # m: how far the outline may lie north or south of its roof in the photo; east or west half as far


AZIMUTH, LENGTH = math.radians(-27), 1.17  # which way a shadow falls in the photo of 2021, from north to east, and how long for each metre of height: read off Eklanda's houses of two and four storeys
FAR, DARK, RISE = 36, 75, 25  # m along a shadow that are looked at; brightness of 255 of a shadow at the most, and by how much the ground after it is brighter
RAYS = 12  # m of wall that must agree at least


class Drawn:
    """The ground as outskirts.js draws it south of the city's grid: flat triangles over a height every 48 m. Nearer than two of them to the grid it is a little off."""
    def __init__(self, path):
        whole = gzip.decompress(path.read_bytes())
        self.head, first = head_of(whole)
        self.h = heights(whole, first, self.head) * self.head["scale"]

    def at(self, x, z):
        u, v = (x - self.head["x0"]) / self.head["cell"], (z - self.head["z0"]) / self.head["cell"]
        c, r = int(u), int(v)
        u, v = u - c, v - r
        a, b, d, e = self.h[r, c], self.h[r, c + 1], self.h[r + 1, c], self.h[r + 1, c + 1]
        return a + (b - a) * u + (d - a) * v if u + v < 1 else e + (d - e) * (1 - u) + (b - e) * (1 - v)


def in_rows(houses):
    """(outline, class) with the homes of each row joined."""
    row = [k for k, (p, c) in enumerate(houses) if c in ROWS]
    tree, group = shapely.STRtree([houses[k][0].buffer(0.15, join_style=2) for k in row]), {k: k for k in row}

    def first(k):
        while group[k] != k:
            k = group[k]
        return k
    for i, j in tree.query(tree.geometries, "intersects").T.tolist():
        if i < j and tree.geometries[i].intersection(tree.geometries[j]).length > 2 * WALL:
            group[first(row[j])] = first(row[i])
    out = [h for k, h in enumerate(houses) if k not in group]
    for k in row:
        if first(k) == k:
            all_of_it = [houses[j] for j in row if first(j) == k]
            whole = shapely.union_all([p.buffer(0.15, join_style=2) for p, _ in all_of_it]).buffer(-0.15, join_style=2)
            out.append((whole, "terrace" if len(all_of_it) > 1 else all_of_it[0][1]))
    return out


def as_seen(p, h, photo):
    """As in western_villas.py, but the photo of 2021 has other lines of flight than the one that is known: the outline is moved to where it lies on edges best, a little less gladly the further."""
    x0, y0, x1, y1 = p.bounds
    m = 4 + h * 0.6
    box = math.floor(x0 - m), math.floor(y0 - m), math.ceil(x1 + m), math.ceil(y1 + m)
    px = photo.crop(*box)
    ring = lambda dx, dy: [((x + dx - box[0]) * PER_M, (box[3] - y - dy) * PER_M) for x, y in p.exterior.coords[:-1]]
    dx, dy = max(((dx, dy) for dx in REACH / 2 for dy in REACH), key=lambda d: roof_colours.edges(px, ring(*d)) - 2 * math.hypot(*d))
    return px, ring(dx, dy), lambda x, y: (((x + dx - box[0]) * PER_M).astype(int), ((box[3] - y - dy) * PER_M).astype(int))


def shadow(p, others, photo):
    """Metres from the ground to the edge of the roof by the length of the shadow, or None. others: all houses nearby in one shape: a shadow that reaches one says nothing."""
    x0, y0, x1, y1 = p.buffer(FAR + 3).bounds
    x0, y1 = math.floor(x0), math.ceil(y1)
    px, to = photo.crop(x0, math.floor(y0), math.ceil(x1), y1).mean(2), np.array([math.sin(AZIMUTH), math.cos(AZIMUTH)])
    ring, along, ends = np.array(shapely.geometry.polygon.orient(p, 1).exterior.coords), np.arange(0.5, FAR, 0.5), []
    shapely.prepare(others)
    for a, d in zip(ring, np.diff(ring, axis=0)):
        size = np.hypot(*d)
        if size < 4 or (d[1] * to[0] - d[0] * to[1]) / size < 0.35:
            continue
        for t in np.arange(1, size - 1):
            at = a + d * t / size + to * along[:, None]
            free = ~shapely.contains_xy(others, at)
            light = px[((y1 - at[:, 1]) * PER_M).astype(int), ((at[:, 0] - x0) * PER_M).astype(int)]
            first = next((k for k in range(8) if light[k] < DARK), None)
            for k in range(first + 1, len(along) - 3) if first is not None else ():
                if not free[k:k + 3].all():
                    break
                if light[k:k + 3].min() > DARK + 5 and light[k:k + 3].mean() > light[first:k].mean() + RISE:
                    ends.append(along[k])
                    break
    return float(np.percentile(ends, 60)) / LENGTH if len(ends) >= RAYS else None  # more than half: cars and lamps in it end some too soon


def places():
    """{name: settings} of the places without a survey. Those of mapped_places.py stand in the same folder and have no "source"."""
    return {path.stem: plan for path in sorted((HERE / "mapped").glob("*.json")) if "source" in (plan := json.loads(path.read_text(encoding="utf-8")))}


def place_of(name):
    """The settings of a place, the file of its houses, and its ground."""
    if name not in (every := places()):
        raise SystemExit(f"No place {name}: write pipeline/mapped/{name}.json first, with a \"source\"")
    if unknown := every[name].keys() - KEYS:
        raise SystemExit(f"{name}.json: nobody reads {', '.join(sorted(unknown))}")
    return every[name], HERE / f"far/{name}-houses.json", shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in every[name]["boxes"]])


def elsewhere(data, path, area):
    """The houses at a place that the city or another list has already."""
    drawn = [b["r"][0] for b in json.loads((data / "buildings.json").read_text(encoding="utf-8"))["buildings"]]
    drawn += [b["r"][0] if isinstance(b["r"][0], list) else b["r"] for f in lists() if f != path and f.exists() for b in json.loads(f.read_text(encoding="utf-8"))]
    outlines = [np.reshape(r, (-1, 2)) / 10 for r in drawn]
    near = shapely.dwithin(area, shapely.points([o[0] for o in outlines]), 100)
    return shapely.union_all([shapely.make_valid(shapely.Polygon(o)) for o, n in zip(outlines, near) if n])


def main(raw, data, name):
    plan, path, area = place_of(name)
    around, source = area.buffer(AROUND).bounds, raw / f"far-{name}.parquet"
    beyond_edge.fetch(source, around)
    photo, ground = Photo(raw / "west", plan["year"]), Drawn(data / "outskirts.bin")
    found = [(shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10)), b["c"]) for b in beyond_edge.houses(source, around)]
    by_hand = [(shapely.Polygon([(x, -z) for x, z in line]), c, eaves, *yard) for c, eaves, line, *yard in plan.get("drawn", [])]
    every = shapely.STRtree([p for p, *_ in found + by_hand])
    theirs = elsewhere(data, path, area)
    rows, used, left = [], shapely.Polygon(), {(x, z): hand for x, z, *hand in plan["seen"]}
    for p, c, *drawn in by_hand + sorted(in_rows([h for h in found if h[0].geom_type == "Polygon"]), key=lambda h: -h[0].area):
        if p.area < LEAST or not area.contains(p.centroid) or p.intersection(theirs).area > 0.2 * p.area:
            continue
        middle = (p.bounds[0] + p.bounds[2]) / 2, -(p.bounds[1] + p.bounds[3]) / 2
        hand = drawn and [c, None, *drawn] or next((left.pop(m) for m in list(left) if math.dist(m, middle) < 6), None)
        if hand == []:
            continue
        free = p.difference(used.buffer(0.02, join_style=2))
        if free.area < 0.6 * p.area:
            print("in another house, left out:", [round(v, 1) for v in middle], c, round(p.area))
            continue
        r = ring_of(free)
        q = shapely.Polygon(r / 10)
        if not q.is_valid or q.area < LEAST * 0.8:
            continue
        if c is None:
            c = plan["works"] if "works" in plan and q.area >= COTTAGE else "shed" if "works" in plan else "commercial" if q.area > HALL else "detached" if q.area >= COTTAGE else "garage" if q.area >= 14 else "annexe"
        at = [ground.at(x, -y) for x, y in r / 10]
        near = every.geometries[every.query(q, "dwithin", FAR)]
        cast = shadow(q, shapely.union_all([o for o in near if o.intersection(q).area < o.area / 2]), photo) if q.area > plan.get("shadows", math.inf) else None
        eaves = cast or EAVES.get(c) or (TWO_FLOORS if q.area > COTTAGE else ONE_FLOOR)
        px, there, place = as_seen(q, eaves, photo)
        w = words(q, px, place) if c in HOMES else None
        if hand:
            c, w, *higher = hand
            eaves = higher[0] if higher else cast or EAVES.get(c, eaves)
        b = {"r": r.reshape(-1).tolist(), "h": round((eaves + np.mean(at) - min(at)) * 10), "g": 1, "c": c}
        tone = colour(px, there)
        if tone:
            b["k"] = tone
        if w is not None:
            b["words"] = w
        if yard := drawn[1:]:
            b["holes"] = [[round(v * 10) for x, z in line for v in (x, -z)] for line in yard]
        rows.append(b)
        used = shapely.union(used, q)
    if left:
        print("by hand, but not found:", *left)
    rows.sort(key=lambda b: (min(b["r"][1::2]) // -400, min(b["r"][::2])))
    path.write_text("[\n" + ",\n".join(json.dumps(b, separators=(",", ":")) for b in rows) + "\n]\n")
    print(name, len(rows), {c: sum(b["c"] == c for b in rows) for c in {b["c"] for b in rows}}, {w: sum(b.get("words") == w for b in rows) for w in {b.get("words") for b in rows}})


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3])
