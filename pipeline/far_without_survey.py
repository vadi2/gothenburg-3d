"""Houses beyond the old edge where the city has no survey, as in all of Mölndal: outlines from OpenStreetMap by way of Overture Maps, roofs and their colours off the city's aerial photo of 2021, which reaches further than its survey (T62).

A NEW PLACE: as in western_villas.py, with two differences. pipeline/far/<place>.json says {"boxes": [...], "seen": [...], "source": "overture", "year": 2021}, and step 2 is this script:
  python3 -I pipeline/far_without_survey.py RAW_DIR public/data <place>        writes pipeline/far/<place>-houses.json
Then garage_fronts.py and far_houses.py as there. "seen" may have a fifth entry, metres from the ground to the eaves, and a line [x, z] alone leaves that house out.
Which look each house gets is for a file of your own in src/buildings/districts/, before onnered in index.js, which takes every row: eklanda.js does it by streets.

What is known and what is not: outlines are drawn off photos by people, about 0.5 m right. Homes in a row, which the map cuts one by one, are one house here, so that one ridge runs over all of them.
Heights are guesses by the kind of house (EAVES), unless "seen" says better: they have `g` and count under the second limit of tests/heights.mjs. A house on a slope gets as much more as its middle lies over its lowest corner.
"""
import gzip, json, math, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge
import roof_colours
from western_villas import AROUND, LEAST, PER_M, Photo, colour, places, ring_of, words

HOMES = {"detached", "semidetached_house", "house", "terrace", "apartments", "residential", "bungalow"}
ROWS = {"terrace", "house", "semidetached_house"}  # what the map cuts home by home
SMALL = {"garage", "garages", "carport", "shed", "roof", "service", "hut"}
EAVES = {"garage": 2.5, "garages": 2.5, "carport": 2.6, "roof": 3, "annexe": 2.3, "shed": 2.3, "retail": 4.5, "commercial": 6.5, "office": 9.5, "industrial": 7, "warehouse": 7, "kindergarten": 3.6, "school": 5}  # m
TWO_FLOORS, ONE_FLOOR = 5.7, 3.1  # m: eaves of a home over and under COTTAGE
COTTAGE = 58  # m2: what the map gives no kind is a home from here, else a garage
WALL = 3  # m: two homes that share so much wall are one row
REACH = np.arange(-2, 2.01, 0.25)  # m: how far the outline may lie beside its roof in the photo


class Drawn:
    """The ground as outskirts.js draws it south of the city's grid: flat triangles over a height every 48 m. Nearer than two of them to the grid it is a little off."""
    def __init__(self, path):
        raw = gzip.decompress(path.read_bytes())
        at = raw.index(b"\n") + 1
        self.head = head = json.loads(raw[:at])
        n = head["cols"] * head["rows"]
        low, high = (np.frombuffer(raw, np.uint8, n, at + i * n).astype(int) for i in (0, 1))
        d = low | high << 8
        step = (d >> 1 ^ -(d & 1)).reshape(head["rows"], head["cols"])
        self.h = np.cumsum(np.cumsum(step, 0), 1) * head["scale"]  # each value is its difference from those above and to the left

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


def main(raw, data, name):
    boxes, seen, _, year, path = places()[name]
    area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in boxes])
    around, source = [v for v in area.buffer(AROUND).bounds], raw / f"far-{name}.parquet"
    beyond_edge.fetch(source, around)
    photo, ground = Photo(raw / "west", year), Drawn(data / "outskirts.bin")
    found = [(shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10)), b["c"]) for b in beyond_edge.houses(source, around)]
    rows, used, left = [], shapely.Polygon(), {(x, z): hand for x, z, *hand in seen}
    for p, c in sorted(in_rows([h for h in found if h[0].geom_type == "Polygon"]), key=lambda h: -h[0].area):
        if p.area < LEAST or not area.contains(p.centroid):
            continue
        middle = (p.bounds[0] + p.bounds[2]) / 2, -(p.bounds[1] + p.bounds[3]) / 2
        hand = next((left.pop(m) for m in list(left) if math.dist(m, middle) < 6), None)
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
            c = "detached" if q.area >= COTTAGE else "garage" if q.area >= 14 else "annexe"
        home = c in HOMES
        at = [ground.at(x, -y) for x, y in r / 10]
        eaves = EAVES.get(c) or (TWO_FLOORS if q.area > COTTAGE else ONE_FLOOR)
        px, there, place = as_seen(q, eaves, photo)
        w = words(q, px, place) if c in HOMES else None
        if hand:
            c, w, *higher = hand
            eaves = higher[0] if higher else EAVES.get(c, eaves)
        b = {"r": r.reshape(-1).tolist(), "h": round((eaves + np.mean(at) - min(at)) * 10), "g": 1, "c": c}
        tone = colour(px, there)
        if tone:
            b["k"] = tone
        if w is not None:
            b["words"] = w
        rows.append(b)
        used = shapely.union(used, q)
    if left:
        print("by hand, but not found:", *left)
    rows.sort(key=lambda b: (min(b["r"][1::2]) // -400, min(b["r"][::2])))
    path.write_text("[\n" + ",\n".join(json.dumps(b, separators=(",", ":")) for b in rows) + "\n]\n")
    print(name, len(rows), {c: sum(b["c"] == c for b in rows) for c in {b["c"] for b in rows}}, {w: sum(b.get("words") == w for b in rows) for w in {b.get("words") for b in rows}})


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3])
