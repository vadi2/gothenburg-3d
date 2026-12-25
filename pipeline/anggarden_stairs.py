"""Where Änggården's row houses have the stair of a door, from the City of Gothenburg's survey (T61). src/features/anggarden-doors.js puts the doors there.

Usage: python3 -I pipeline/anggarden_stairs.py [RAW_DIR]    (default: data-raw; needs numpy, pyproj, pyshp, shapely, tifffile). Run it again when the outlines of the rows have changed.
Source: Baskarta SHP by Göteborgs Stad, CC0: the lines "Trappa" among those of the buildings, a stair's outline and its steps. Those in gardens are not among them, see garden_steps.py.

Writes src/buildings/districts/anggarden-stairs.js: the middle of each stair that lies against a long wall of one of the homes in anggarden-rows.js, x east and z south, in metres.
"""
import json, pathlib, re, sys

import numpy as np
import shapely

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
from garden_steps import stairs
from measure_heights import M_LAT, M_LON, ORIGIN, TO_CITY, TO_MAP, download, shapefile

AREA = (-1320, 2890, -960, 3270)  # m, the rows
AT_WALL = 0.9       # m from a stair to the wall at most
OUT = -1.2, 3.5     # m from the wall to the middle of a stair: a landing may lie in a recess that the map leaves out


def surveyed(raw):
    download(raw)
    x0, z0, x1, z1 = AREA
    (e0, n0), (e1, n1) = (TO_CITY.transform(ORIGIN[0] + x / M_LON, ORIGIN[1] - z / M_LAT) for x, z in ((x0, z1), (x1, z0)))
    for s in shapefile.Reader(str(raw / "byggnad_l.shp"), encoding="utf-8").iterShapeRecords(bbox=(e0, n0, e1, n1)):
        if s.record["typ"] == "Trappa":
            lon, lat = TO_MAP.transform(*np.array(s.shape.points)[:, :2].T)
            yield shapely.LineString(np.c_[(lon - ORIGIN[0]) * M_LON, (ORIGIN[1] - lat) * M_LAT])


def main(raw="data-raw"):
    rows = (ROOT.parent / "src/buildings/districts/anggarden-rows.js").read_text().split("ROWS = [", 1)[1].split("\n];", 1)[0]
    houses = [np.reshape(b["r"][0], (-1, 2)) * [0.1, -0.1] for b in json.loads((ROOT.parent / "public/data/buildings.json").read_text())["buildings"]]
    middle = np.array([(r.min(0) + r.max(0)) / 2 for r in houses])
    groups = [shapely.oriented_envelope(shapely.union_all(g)) for g in stairs(list(surveyed(pathlib.Path(raw) / "city")))]
    out = set()
    for line in rows.splitlines():
        faces = re.search(r"'\w+', (\d+), '", line)
        if not faces:
            continue
        a = np.radians(int(faces[1]))
        n, t = np.array([np.sin(a), -np.cos(a)]), np.array([np.cos(a), np.sin(a)])  # out of the street side, along it
        for x, z in re.findall(r"\[(-?[\d.]+), ([\d.]+), '", line):
            i = np.abs(middle - [float(x), float(z)]).max(1).argmin()
            wall = houses[i] - middle[i]
            deep, (left, right) = (wall @ n).max(), ((wall @ t).min(), (wall @ t).max())
            for g in groups:
                at, u = np.array(g.centroid.coords[0]) - middle[i], (np.array(g.exterior.coords) - middle[i]) @ n
                if left < at @ t < right and OUT[0] < abs(at @ n) - deep < OUT[1] and (np.sign(at @ n) * u).min() - deep < AT_WALL:
                    out.add(tuple(float(v) for v in np.round(at + middle[i], 1)))
    text = "\n".join("  " + " ".join(f"[{x:g}, {z:g}]," for x, z in part) for part in np.array_split(sorted(out), max(1, len(out) // 12)))
    (ROOT.parent / "src/buildings/districts/anggarden-stairs.js").write_text(
        "// Written by pipeline/anggarden_stairs.py: the middle of each stair at a long wall of Änggården's row houses, x east, z south, in metres. City of Gothenburg's survey (Baskarta), CC0.\n"
        f"export const STAIRS = [\n{text}\n];\n")
    print(f"{len(out)} stairs")


if __name__ == "__main__":
    main(*sys.argv[1:])
