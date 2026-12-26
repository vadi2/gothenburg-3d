"""How high the eaves of a villa lie where nobody has measured them: off its shadow in the city's aerial photos of 2015, 2017 and 2021, which reach past the city's border (T67). Used by unsurveyed.py.

What a length of shadow means it learns from villas of Sävenäs in the same photos, whose eaves the city's survey has (`e` in far-houses.json): how bright the ground is at each distance behind the house, against the height.
Asked for villas that it had not seen, 76 % come out within 1 m, half of them within 0.52 m; dealt out by lot it is 48 % within 1 m. Trees and slopes are what it gets wrong. Its guesses are nearer to the middle than the truth: no villa gets less than 2.6 m.
Only for villas, and only near where it learned: farther off the photo was taken at another hour. `python3 -I pipeline/shadow_heights.py RAW_DIR DATA_DIR` tries it out, as above.
"""
import json, math, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out

SUNS = {2015: (0, 15), 2017: (-30, -15), 2021: (28, 32)}  # year of the photo: which way shadows fall, degrees from north over east; two each, for the strips were flown one after the other
LEARN = 4640, 900, 5400, 2560  # m east and north: villas with measured eaves
STEPS = np.arange(0.5, 16, 0.5)  # m behind a house
CALM = 100  # how far the rule keeps to the middle: of 30, 100 and 300 the best with villas it had not seen
LEAST, MOST = 2.6, 8  # m
SEED = 1  # which villas are left out together when it tries itself


def outline(b):
    return shapely.Polygon(np.array(b["r"][0] if isinstance(b["r"][0], list) else b["r"]).reshape(-1, 2) / 10).buffer(0)


class Shadows:
    def __init__(self, raw, data):
        from western_villas import PER_M, Photo  # which reads this file through unsurveyed.py
        self.per_m, self.photos = PER_M, {year: Photo(raw / "west", year) for year in SUNS}
        x0, y0, x1, y1 = LEARN
        known = [(outline(b), b["h"] / 10) for b in json.loads((data / "far-houses.json").read_text())["buildings"] if b.get("e") and b.get("c") == "detached" and b["h"] >= 20]
        known = [(p, h) for p, h in known if x0 < p.centroid.x < x1 and y0 < p.centroid.y < y1 and p.area > 50]
        self.seen, self.high = np.array([self.look(p) for p, _ in known]), np.array([h for _, h in known])
        self.rule = self.fit(self.seen, self.high)

    def look(self, p):
        """How bright the ground is at every step behind a house, in all photos."""
        x0, y0, x1, y1 = (math.floor(v) for v in p.buffer(20).bounds)
        rim = shapely.get_coordinates(shapely.line_interpolate_point(p.exterior, np.arange(0, p.exterior.length, 0.5)))
        out = []
        for year, ways in SUNS.items():
            light = np.log(self.photos[year].crop(x0, y0, x1, y1).mean(2) + 10)
            for way in np.radians(ways):
                d = np.array([math.sin(way), math.cos(way)])
                lee = rim[~shapely.contains_xy(p, *(rim + d * 0.4).T) & shapely.contains_xy(p, *(rim - d * 0.8).T)]
                for s in STEPS:
                    x, y = (lee + d * s).T
                    out.append(np.median(light[((y1 - y) * self.per_m).astype(int).clip(0, light.shape[0] - 1), ((x - x0) * self.per_m).astype(int).clip(0, light.shape[1] - 1)]))
        return out

    @staticmethod
    def fit(seen, high):
        """The middle and spread of what was seen and the weight of each step: ridge regression."""
        mid, spread = seen.mean(0), np.repeat((seen - seen.mean(0)).reshape(len(seen), -1, len(STEPS)).std((0, 2)), len(STEPS))
        a = (seen - mid) / spread
        return mid, spread, np.linalg.solve(a.T @ a + CALM * np.eye(a.shape[1]), a.T @ (high - high.mean())), high.mean()

    @staticmethod
    def ask(rule, seen):
        mid, spread, weight, base = rule
        return ((seen - mid) / spread) @ weight + base

    def at(self, p):
        """m from the ground to the eaves."""
        return float(np.clip(self.ask(self.rule, np.array(self.look(p))), LEAST, MOST))

    def tried(self):
        """How far it is off for each of the villas it learns from, had it not seen that one."""
        turn = np.random.RandomState(SEED).permutation(len(self.high)) % 10
        out = np.zeros(len(turn))
        for k in range(10):
            out[turn == k] = self.ask(self.fit(self.seen[turn != k], self.high[turn != k]), self.seen[turn == k])
        return out - self.high


if __name__ == "__main__":
    off = np.abs(Shadows(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])).tried())
    print(f"{len(off)} villas: {np.mean(off < 1):.0%} within 1 m, half within {np.median(off):.2f} m")
