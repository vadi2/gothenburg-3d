"""Where the city of Gothenburg's survey (Baskarta, CC0) has roofs with a height: written to tests/lib/survey-area.js, for the two limits of tests/heights.mjs on heights that are a guess.

The survey ends at the city's border, but not everywhere at the same distance from it, so the outline is drawn round the roofs themselves: GAP metres round each, joined, and drawn in again to
MARGIN metres from the outermost ones. Lakes and woods inside count as inside, so that no hole in the middle of the city can take up guesses.

Usage: python3 -I pipeline/survey_edge.py data-raw/city    (from the top folder; fetches what is missing, as measure_heights.py does; needed again only for a new edition of the survey)
"""
import pathlib, sys

import numpy as np
import shapefile
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import measure_heights

REACH = (-7000, -7000), (7000, 5000)  # m east and north: all the game's houses, those of far-houses.json too
CELL = 25  # m: a square of the map counts when a roof has its first corner in it
GAP, MARGIN, ROUGH = 150, 20, 15  # m; ROUGH: how far a line may lie from the squares
ALONE = 1e5  # m²: a smaller patch than that is a few huts by themselves


def corners(raw):
    """The first corner of every roof outline, in metres of the game."""
    m = measure_heights
    edge = [m.TO_CITY.transform(m.ORIGIN[0] + x / m.M_LON, m.ORIGIN[1] + y / m.M_LAT) for x, y in REACH]
    found = [s.shape.points[0][:2] for s in shapefile.Reader(str(raw / "byggnad_l.shp"), encoding="utf-8").iterShapeRecords(bbox=(*edge[0], *edge[1])) if s.record["typ"] == "Takkonturer"]
    lon, lat = m.TO_MAP.transform(*np.array(found).T)
    return np.c_[(lon - m.ORIGIN[0]) * m.M_LON, (lat - m.ORIGIN[1]) * m.M_LAT]


def main(raw):
    raw = pathlib.Path(raw)
    measure_heights.download(raw)
    roofs = corners(raw)
    cells = np.unique(np.floor(roofs / CELL), axis=0) * CELL
    land = shapely.union_all(shapely.box(*cells.T, *(cells + CELL).T)).buffer(GAP, quad_segs=2).buffer(MARGIN - GAP, quad_segs=2)
    parts = [shapely.Polygon(p.exterior).simplify(ROUGH) for p in shapely.get_parts(land)]
    parts = sorted((p for p in parts if p.area > ALONE), key=lambda p: -p.area)
    parts = [p for i, p in enumerate(parts) if not any(q.contains(p) for q in parts[:i])]
    rings = [", ".join(f"{round(x)}, {round(-y)}" for x, y in p.exterior.coords[:-1]) for p in parts]
    pathlib.Path("tests/lib/survey-area.js").write_text(
        "// Written by pipeline/survey_edge.py: where the city of Gothenburg's survey has roofs with a height. Outlines, x east and z south in m; the first is by far the largest.\n"
        "export const AREA = [\n" + "".join(f"  [{r}],\n" for r in rings) + "];\n\n"
        "/** Does the survey reach x, z? */\n"
        "export const surveyed = (x, z) => AREA.some((r) => {\n"
        "  let inside = false;\n"
        "  for (let i = 0, k = r.length - 2; i < r.length; k = i, i += 2) if (r[i + 1] > z !== r[k + 1] > z && x < r[i] + ((z - r[i + 1]) * (r[k] - r[i])) / (r[k + 1] - r[i + 1])) inside = !inside;\n"
        "  return inside;\n"
        "});\n")
    print(f"{len(roofs)} roofs, {len(parts)} outlines, {sum(map(len, (p.exterior.coords for p in parts)))} corners: " + ", ".join(f"{p.area / 1e6:.2f} km²" for p in parts))


if __name__ == "__main__":
    main(*sys.argv[1:])
