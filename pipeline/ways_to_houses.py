"""Doors, paths, drives, walks, car parks and hedges for a place whose houses are known already: the list that western_villas.py read off the photo, laid out with the rules of mapped_places.py (T67).

Usage: python3 -I pipeline/ways_to_houses.py RAW_DIR public/data <place>   after western_villas.py and garage_fronts.py, before far_houses.py ... lists; again whenever one of the two has run.
Reads pipeline/far/<place>.json and <place>-houses.json; writes `doors` (x, z, ... m) into the houses, and src/yards/far/<place>.js. What is added by hand goes into a file beside it, src/yards/far/<place>-....js.
"about" in <place>.json names the place in the head of that file. "streets": 1 lays the small streets too, where the game has none (outskirts.bin ends with them at x 5830: LIVED in build_outskirts.py). "nodrive": [[x, z], ...] there: houses that get no drive of their own.
"fronts": [[x, z, way], ...]: flats whose doors are in the wall that looks that way, degrees from east over north; without it the longest one toward the street.
"nopath": [[x, z], ...]: flats that get no path from their doors, where it would lead across a roundabout.
"yards": [[[x, z], ...], ...]: more ground of asphalt, traced off the photo; it need not keep clear of the houses.
"courts": [[x0, z0, x1, z1], ...]: the pitches and playgrounds there are drawn by hand, not from the map.
"leave": [[x0, z0, x1, z1], ...]: grounds that are drawn by hand, where nothing is laid and no door is given.

Streets, walks and car parks are OpenStreetMap's; which wall of a garage has the gate is read off the photo (`way`). The rest is made up from where the street is: a house has its door to the street and one at the back, a path from it, and a drive to its garage or beside the house.
"""
import json, math, pathlib, random, sys

import numpy as np
import shapely

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import far_layers
import mapped_places as mapped
from unsurveyed import END

VILLA = {"detached", "semidetached_house"}
FULL, LEAN = 5.6, 2.4  # m: the widest and the narrowest drive before a gate
OWN_GARAGE = 14  # m: a garage as near as that is the house's
BEFORE = 5  # m: as much is free before a gate
ROW_HOME = 6.5  # m: how wide a home in a row is, with a door each
SPOT = 6  # m: "nodrive" and "nopath" mean the house within that
VOID = [END, -10000, 10000, 10000]  # x0, z0, x1, z1, m: beyond the last ground there is nothing to pave


class Known(mapped.Place):
    """A place of mapped_places.py with houses from elsewhere."""
    def __init__(self, raw, data, name):
        self.own = json.loads((HERE / f"far/{name}.json").read_text())
        super().__init__(raw, data, name, {"boxes": self.own["boxes"], "about": self.own.get("about", name), "streets": self.own.get("streets")})
        self.rows = json.loads(self.path.read_text())
        self.shapes = [shapely.make_valid(shapely.Polygon(np.array(b["r"]).reshape(-1, 2) / 10)) for b in self.rows]
        around, own = self.area.buffer(mapped.REACH), {str(b["r"]) for b in self.rows}
        others = [b["r"][0] for f in ("buildings.json", "far-houses.json") for b in json.loads((data / f).read_text())["buildings"]]
        self.beside = [shapely.make_valid(p) for r in others if str(r) not in own and around.intersects(p := shapely.Polygon(np.array(r).reshape(-1, 2) / 10)) and not any(q.intersects(p) for q in self.shapes)]
        self.beyond = self.beside
        real = HERE / f"far-hedges/{name}.json"  # the city's survey reaches a little way into Sävedalen: no made-up hedge beside a real one, and no drive through it
        self.real = [shapely.LineString(np.cumsum(np.reshape(row, (-1, 2)), axis=0) * (0.5, -0.5)).buffer(0.4) for row in json.loads(real.read_text())["hedges"]] if real.exists() else []
        self.pitched += [hedge.buffer(1.1) for hedge in self.real]
        by_hand = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in self.own.get("courts", [])])
        self.play = [p for p in self.play if not by_hand.contains(p.centroid)]
        self.pitches = [(tags, p) for tags, p in self.pitches if not by_hand.contains(p.centroid)]
        self.left = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in [*self.own.get("leave", []), VOID]] + [far_layers.pools(data)])


def gate_of(shape, way):
    """The wall that looks where `way` says, degrees from east over north."""
    a = math.radians(way)
    return max(mapped.walls(shape), key=lambda w: w[1] @ (math.cos(a), math.sin(a)) + min(w[2], 3) * 0.1)


def said(place, key, middle):
    """Whether the house there is in the list `key` of <place>.json."""
    return any(math.dist(q, (middle.x, -middle.y)) < SPOT for q in place.own.get(key, []))


def lay_out(place):
    """Gives the houses their doors. The drives and the paths to them: [(outline, a number by lot from 0 to 1)] each."""
    drives, paths, solid = [], [], shapely.union_all([*place.shapes, *place.beside, *place.real])
    shapely.prepare(solid)
    garages = [p for p, b in zip(place.shapes, place.rows) if b["c"] == "garage"]
    for shape, b in zip(place.shapes, place.rows):
        b.pop("doors", None)
        middle = shape.centroid
        lot = random.Random(f"{middle.x:.0f} {middle.y:.0f}")
        address = next((s for s, p, *_ in place.addresses if p.distance(middle) < 3), None)
        near = place.street(shape, address, b["c"] == "apartments")
        if near is None or place.left.contains(middle):
            continue
        foot = np.array(shapely.ops.nearest_points(middle, near[0])[1].coords[0])
        toward = lambda w: float(w[1] @ (foot - w[0]) / (math.dist(foot, w[0]) + 1e-9))
        sides = sorted((w for w in mapped.walls(shape) if w[2] > 2.4 and not solid.intersects(shapely.Point(w[0] + w[1] * 0.4))), key=lambda w: -toward(w) * 6 + near[0].distance(shapely.Point(w[0])) * 0.25 - min(w[2], 8) * 0.12)
        if not sides:
            continue
        if b["c"] == "garage":
            read = [gate_of(shape, b["way"])] if "way" in b else []  # off the photo; misread at times, so another wall may have it if none leads from there to the street
            clear = [w for w in read + sides if not solid.intersects(mapped.strip([w[0] + w[1] * 0.3, w[0] + w[1] * BEFORE], LEAN))]
            for w in clear:
                wide = max(LEAN, min(FULL, w[2] - 0.4))
                if laid := place.laid(w[0], w[1], *near, wide, solid) or place.laid(w[0], w[1], *near, LEAN, solid):
                    drives.append((laid[1], lot.random()))
                    break
            else:
                w = (clear + read + sides)[0]
            if not read or w is not read[0]:
                b["way"] = round(math.degrees(math.atan2(w[1][1], w[1][0]))) % 360
        elif b["c"] in ("apartments", "terrace"):
            way = next((way for x, z, way in place.own.get("fronts", []) if math.dist((x, z), (middle.x, -middle.y)) < SPOT), None)
            front = max(sides, key=lambda w: w[2] * (0.35 + max(0, toward(w)))) if way is None else gate_of(shape, way)
            many, b["doors"] = max(1, round(front[2] / (mapped.STAIRS if b["c"] == "apartments" else ROW_HOME))), []
            for i in range(many):
                door = front[3] + (front[4] - front[3]) * (i + 0.5) / many
                b["doors"] += spot(door)
                if not said(place, "nopath", middle) and (laid := place.laid(door, front[1], *near, mapped.PATH + 0.4, solid)):
                    paths.append((laid[1], 1))
        elif b["c"] in VILLA:
            tries = [(w, w[3] + (w[4] - w[3]) * lot.uniform(0.3, 0.7)) for w in sides[:3] if w is sides[0] or toward(w) > 0.1]
            laid = [place.laid(door, w[1], *near, mapped.PATH, solid) for w, door in tries]
            k = next((i for i, found in enumerate(laid) if found), 0)
            (front, door), found = tries[k], laid[k]
            if found:
                paths.append((found[1], lot.random()))
            b["doors"] = spot(door)
            back = min(sides, key=lambda w: float(w[1] @ front[1]) - min(w[2], 6) * 0.02)
            if back[1] @ front[1] < -0.7:
                b["doors"] += spot(back[3] + (back[4] - back[3]) * lot.uniform(0.35, 0.65))
            if any(p.distance(shape) < OWN_GARAGE for p in garages) or said(place, "nodrive", middle):
                continue
            along = (front[4] - front[3]) / front[2]
            for end, side in sorted(((front[3], -1), (front[4], 1)), key=lambda _: lot.random()):
                start = end + along * side * (mapped.DRIVE / 2 + 0.5) - front[1] * 4.5
                if not mapped.strip([start, start + front[1] * 5], mapped.DRIVE).intersects(solid) and (laid := place.laid(start, front[1], *near, mapped.DRIVE, solid)):
                    drives.append((laid[1], lot.random()))
                    break
    return drives, paths


def spot(p):
    return [round(float(p[0]), 1), round(float(-p[1]), 1)]


def main(raw, data, name):
    far_layers.main(data)  # drives keep off the houses of today
    place = Known(raw, data, name)
    drives, paths = lay_out(place)
    drives = [(shape, lot) for shape, lot in drives if shape.area > 1.5]  # not where the gate stands in the street
    drives += [(shapely.Polygon([(x, -z) for x, z in ring]), 1) for ring in place.own.get("yards", [])]
    mapped.write(place, place.rows, drives, paths, place.left, "western_villas.py and ways_to_houses.py", f"far/{name}.json")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3])
