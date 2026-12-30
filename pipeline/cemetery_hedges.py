"""The clipped hedges of the cemeteries and the parks, from the City of Gothenburg's survey (T46). src/yards/graves.js sets the rows of graves
along the first, src/features/park-hedges.js plants the second.

Usage: python3 -I pipeline/cemetery_hedges.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely)
Source: Baskarta SHP by Göteborgs Stad, CC0, no account needed: lines of the type "Häck".
Writes cemetery-hedges.json: {hedges: [[x, y, x, y, ...]]} in decimetres, those on the land of a cemetery only, and
park-hedges.json, the same for parks, but not between houses, and those of BY_EYE.
"""
import json, math, pathlib, sys, zipfile

import numpy as np
import shapefile, shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from measure_heights import M_LAT, M_LON, ORIGIN, Remote, SITE, TO_MAP

CEMETERY = {"cemetery", "grave_yard"}
PARK = {"park", "garden", "recreation_ground", "zoo"}
HOMES = {"residential", "allotments"}
SHORTEST = 1.5  # m
arc = lambda x, z, r, start, end: [(x + r * math.cos(math.radians(v)), z + r * math.sin(math.radians(v))) for v in range(start, end + 1, 20)]
# Hedges the survey lacks, x east and z south, m: the garden of Öster om Heden (gardens.py), off the aerial photos of 2021 and 2025, and the one round a paved place in Slätta Damm (2025);
# 0.95 m inside the iron fence of Kronhusparken (docs/reference/kronhusparken-smedjegatan.md)
BY_EYE = [arc(965.4, 562.5, 4.4, -60, 40), arc(965.4, 562.5, 4.4, 70, 170), arc(965.4, 562.5, 4.4, 200, 280), arc(965.4, 562.5, 2.9, 100, 340),
          [(980.8, 550.1), (981.6, 552.3), (983.4, 554), (986.5, 555.3), (989.8, 555.9)],
          arc(-2204.4, -2661.7, 5.4, -130, 10),
          [(-276.1, -48.1), (-277.2, -51.8), (-275.8, -54.3), (-225.9, -69.3)],
          [(-249.1, -17.1), (-263.2, -13.1), (-266.5, -14.9), (-275.9, -47.3)],
          [(-224.7, -23.7), (-227.0, -32.1)],
          [(350.5, -549.6), (356.6, -559.4)], [(340.8, -538.7), (347.2, -547.4)]]  # by Avenyn, between the benches

GROWN = shapely.box(562, -119, 579, -100)  # the small garden by the Palm House: its hedge had gaps when it was surveyed, none in 2025. src/yards/rose-garden.js has it


def surveyed(raw, kind="Häck", high=False):
    """Every line of the survey's details of the ground that is of this kind ("Häck" is a hedge), in metres on the map. high: with the height above the sea as z."""
    folder, names = raw / "city", [f"markdetaljer.{e}" for e in ("shx", "dbf", "shp")]
    folder.mkdir(parents=True, exist_ok=True)
    if not all((folder / n).exists() for n in names):
        with zipfile.ZipFile(Remote(f"{SITE}/downloads/baskarta/baskarta_shp_v2.zip")) as z:
            for n in names:
                (folder / n).write_bytes(z.read(n))
    r = shapefile.Reader(str(folder / "markdetaljer.shp"), encoding="utf-8")
    for i, rec in enumerate(r.iterRecords(fields=["typ"])):
        if rec["typ"] != kind:
            continue
        s = r.shape(i)
        lon, lat = TO_MAP.transform(*np.array(s.points)[:, :2].T)
        at = np.c_[(lon - ORIGIN[0]) * M_LON, (lat - ORIGIN[1]) * M_LAT, *([s.z] if high else [])]
        yield from (shapely.LineString(part) for part in np.split(at, list(s.parts)[1:]) if len(part) > 1)


def main(raw="data-raw", out="public/data"):
    out = pathlib.Path(out)
    use = json.loads((out / "landuse.json").read_text())["landuse"]
    area = lambda kinds: shapely.union_all([shapely.make_valid(shapely.Polygon(np.reshape(l["r"][0], (-1, 2)) / 10)) for l in use if l["c"] in kinds])
    lines, graves = np.array(list(surveyed(pathlib.Path(raw)))), area(CEMETERY)
    save(lines, graves, out / "cemetery-hedges.json")
    save(lines, area(PARK) - graves - area(HOMES) - GROWN, out / "park-hedges.json", BY_EYE)


def save(lines, land, file, more=()):
    shapely.prepare(land)
    lines = shapely.get_parts(shapely.intersection(lines[shapely.intersects(lines, land)], land))
    lines = [g.simplify(0.25) for g in lines if g.geom_type == "LineString" and g.length >= SHORTEST]
    # The survey draws some hedges twice, once for each side: the second within 1 m of the first is the same hedge
    kept = []
    for g in sorted(lines, key=lambda g: -g.length):
        rest = g.difference(shapely.union_all([k for k in kept if k.dwithin(g, 1)]).buffer(1)) if kept else g
        kept += [p for p in shapely.get_parts(rest) if p.geom_type == "LineString" and p.length >= SHORTEST]
    kept += [shapely.LineString([(x, -z) for x, z in p]) for p in more]
    kept.sort(key=lambda g: g.coords[0])
    flat = [[int(v) for v in np.round(np.array(g.coords) * 10).ravel()] for g in kept]
    file.write_text(json.dumps({"hedges": flat}, separators=(",", ":")))
    print(f"{file.name}: {len(kept)} hedges, {sum(g.length for g in kept) / 1000:.1f} km (as drawn: {sum(g.length for g in lines) / 1000:.1f} km), {file.stat().st_size / 1e3:.0f} kB")


if __name__ == "__main__":
    main(*sys.argv[1:])
