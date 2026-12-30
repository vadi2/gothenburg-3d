"""Moored boats along Gullbergskajen ("Drömmarnas kaj"): in reality about fifty old and small boats lie there one behind the other,
where build_boats.py leaves the wide gaps it has along every quay. Run after build_boats.py; running it again changes nothing.
    python pipeline/gullberg_quay.py
"""
import json, math, random
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import substring, unary_union
from build_boats import MOORED, hull

OUT = "src/features/boats.data.json"
START, LENGTH = Point(252, 903), 600  # m east and north, along the shore to the north-east
OPEN = 26                             # m of river needed beside the quay
FIRST = Point(406, 1032)              # from here on they lie: the hotel ship is at the quay before it, and west of her there is nothing


# Old wooden boats, as in the photos of the quay: a fishing boat and a two-master. Kinds from 4 on are written as 8, 9...
BOATS = [*MOORED, (12.0, 3.9), (15.5, 4.3)]


def load(name, key):
    return json.load(open(f"public/data/{name}.json"))[key]


def poly(flat):
    return Polygon([(flat[i] / 10, flat[i + 1] / 10) for i in range(0, len(flat), 2)]).buffer(0)


def main():
    river = max((w for w in load("water", "water") if w["c"] == "river" and w.get("r")), key=lambda w: poly(w["r"][0]).distance(START) * -1)
    around = START.buffer(900)
    water = poly(river["r"][0]).intersection(around)
    houses = [poly(b["r"][0]) for b in load("buildings", "buildings") if abs(b["r"][0][0] - 5000) < 6000 and abs(b["r"][0][1] - 11000) < 6000]
    ways = [LineString([(p[i] / 10, p[i + 1] / 10) for i in range(0, len(p), 2)]) for p in (s["p"] for s in load("roads", "segments")) if abs(p[0] - 5000) < 6000 and abs(p[1] - 11000) < 6000 and len(p) > 3]
    free = water.buffer(-.1).difference(unary_union([h.buffer(3) for h in houses] + [w.buffer(3) for w in ways]))

    pts = river["r"][0]
    shore = LineString([(pts[i] / 10, pts[i + 1] / 10) for i in range(0, len(pts), 2)])
    s0 = shore.project(START)
    ahead = shore.interpolate(s0 + 100)
    line = substring(shore, s0, s0 + LENGTH) if ahead.x > START.x else LineString(substring(shore, s0 - LENGTH, s0).coords[::-1])

    data = json.load(open(OUT))
    m = data["moored"]
    rows = [m[i:i + 4] for i in range(0, len(m), 4)]
    strip = line.buffer(14)
    rows = [r for r in rows if not strip.contains(Point(r[1] / 10, r[2] / 10))]
    rnd, placed, s = random.Random(5), [], line.project(FIRST)
    while s < line.length - 20:
        k = rnd.choice([1, 2, 2, 3, 4, 4, 4, 5, 5])
        length, beam = BOATS[k]
        a, b = line.interpolate(s), line.interpolate(s + length)
        h = math.atan2(b.x - a.x, b.y - a.y)
        turned = rnd.random() < .4
        for side in (1, -1):
            o = side * (beam / 2 + .6)
            x, y = (a.x + b.x) / 2 + math.cos(h) * o, (a.y + b.y) / 2 - math.sin(h) * o
            far = Point((a.x + b.x) / 2 + math.cos(h) * side * OPEN, (a.y + b.y) / 2 - math.sin(h) * side * OPEN)
            g = hull(x, y, h, (length, beam))
            if a.distance(b) > length * .97 and free.contains(g) and water.contains(far) and all(g.distance(q) > 1.5 for q in placed):
                placed.append(g)
                star = (side < 0) != turned  # the quay is to starboard
                rows.append([(k & 3) + (4 if star else 0) + (8 if k > 3 else 0), round(x * 10), round(y * 10), round(((h + (math.pi if turned else 0)) % (2 * math.pi)) * 100)])
                s += length + rnd.choice([2.5, 3, 4, 5, 14])
                break
        else:
            s += 2
    data["moored"] = [v for r in rows for v in r]
    print("along the quay:", len(placed), "in all:", len(rows))
    json.dump(data, open(OUT, "w"), separators=(",", ":"))


if __name__ == "__main__":
    main()
