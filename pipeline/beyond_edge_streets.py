"""Real streets and paths just beyond the eastern edge of the map, between the houses of beyond_edge.py (T16).

Usage: python3 -I pipeline/beyond_edge_streets.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after build_city.py and beyond_edge.py. Running it again changes nothing: it replaces what it added before. Needs what extract_layout.py needs, and
fetches the ways of OpenStreetMap and the city's survey of kerbs for this strip into RAW_DIR/beyond-east.

build_city.py cuts the streets off along a straight line, and beyond it outskirts.js draws bare ribbons, without pavements. The strip that has
real houses gets the same streets as the city, from Overture Maps. Left out: the motorway with its ramps, the railway and the tram line, which
the game brings to an end at the line. outskirts.js draws no ribbon where these streets are: see STREETS_TO there.
"""
import collections, json, math, pathlib, sys, zipfile

import pyarrow.dataset as ds
import pyarrow.fs as pafs
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import box

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import around_houses, cycle_paths, extract_layout, future_roads, pack, path_room, path_surfaces, road_ends, street_access, street_middles, street_room, street_setts, street_widths
from build_city import CLIP, M_PER_DEG_LAT, M_PER_DEG_LON, ORIGIN, Houses, dm, lines, proj_geom, stretches
from extract_overture import RELEASE, THEMES
from measure_heights import SITE, Remote

SOUTH, EAST, NORTH = -200, 4640, 1910  # m east and north, as in beyond_edge.py
EDGE = CLIP.bounds[2]
STRIP = box(EDGE, SOUTH, EAST, NORTH)
AROUND = 100                           # m
NOT = {"motorway", "trunk"}
JOIN = 60                              # dm: so far apart may two halves of a street end on the line, after both were moved


def fetch(raw):
    """What Overture Maps, OpenStreetMap and the city's survey have of this strip, in files of its own beside those of the city."""
    folder = raw / "beyond-east"
    folder.mkdir(parents=True, exist_ok=True)
    lon, lat = lambda x: ORIGIN[0] + x / M_PER_DEG_LON, lambda y: ORIGIN[1] + y / M_PER_DEG_LAT
    west, south, east, north = lon(EDGE - AROUND), lat(SOUTH - AROUND), lon(EAST + AROUND), lat(NORTH + AROUND)
    if not (folder / "segments.parquet").exists():
        f = lambda k: ds.field("bbox", k)
        where = (f("xmax") >= west) & (f("xmin") <= east) & (f("ymax") >= south) & (f("ymin") <= north)
        s3 = pafs.S3FileSystem(anonymous=True, region="us-west-2")
        rows = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme={THEMES['segments']}", filesystem=s3, format="parquet").to_table(filter=where)
        pq.write_table(rows, folder / "segments.parquet", compression="zstd")
    if cycle_paths.read(folder) is None:
        small = folder / "survey.zip"  # of the city's 700 MB only the layer with the kerbs
        with zipfile.ZipFile(Remote(f"{SITE}/downloads/baskarta/baskarta_shp_v2.zip")) as z, zipfile.ZipFile(small, "w") as out:
            for part in ("shp", "shx", "dbf"):
                out.writestr(f"kommunikation.{part}", z.read(f"kommunikation.{part}"))
        extract_layout.BBOX = (west, south, east, north)
        made = {"osm_ways": extract_layout.ways(extract_layout.fetch(extract_layout.OSM, raw / "goteborg.osm.pbf")), "kerbs": extract_layout.kerbs(small)}
        for name, rows in made.items():
            (folder / f"{name}.json").write_text(json.dumps(rows, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    return folder


def streets(raws, houses):
    """The streets of the strip as items of roads.json, in the order of the map. As roads() in build_city.py, for streets only."""
    out, future = [], future_roads.ids(raws)
    for r, g0 in raws:
        if r["id"] in future or r["subtype"] != "road" or r.get("class") in NOT or not g0.intersects(STRIP):
            continue
        for g, tunnel, flags, level, (no, ow) in stretches(r, g0, houses):
            for ln in lines(g.intersection(STRIP)):
                if ln.length < 0.5:
                    continue
                s = {"t": "road", "c": r.get("class") or "unknown", "p": dm(ln.coords)}
                if r.get("subclass"): s["sc"] = r["subclass"]
                if "is_bridge" in flags and not tunnel: s["br"] = 1
                if tunnel: s["tu"] = 1
                if level: s["lv"] = level
                name = (r.get("names") or {}).get("primary")
                if name: s["n"] = name
                if no: s["no"] = no
                if ow: s["ow"] = ow
                out.append(s)
    return out


def mark_ends(new, city):
    """As fix() of road_ends.py, for the new streets only: what is cut off at the rim of the strip is no end."""
    cars = [s for s in new + city if s["t"] == "road" and s["c"] in road_ends.CARS]
    met = collections.Counter(q for s in cars for q in zip(s["p"][::2], s["p"][1::2]))
    inside = STRIP.buffer(-2)
    x0, y0, x1, y1 = (v * 10 for v in inside.bounds)
    for s in new:
        if s["c"] not in road_ends.CARS or s.get("tu") or s.get("br"):
            continue
        p = s["p"]
        a, b = (met[x, y] == 1 and x0 < x < x1 and y0 < y < y1 for x, y in (p[:2], p[-2:]))
        if a or b:
            s["e"] = a + 2 * b


def join(new, city, line):
    """Brings the new streets to where those of the city end on the line. Returns the ends that have none there."""
    ends = lambda segs: [(s, i) for s in segs if s["t"] == "road" for i in (0, len(s["p"]) - 2) if abs(s["p"][i] - line) <= 2]
    there, alone = ends(city), []
    for s, i in ends(new):
        near = [(math.dist(o["p"][j:j + 2], s["p"][i:i + 2]) + 20 * (o["c"] != s["c"]), k) for k, (o, j) in enumerate(there)]
        d, k = min(near, default=(math.inf, 0))
        if d <= JOIN:
            o, j = there[k]
            s["p"][i:i + 2] = o["p"][j:j + 2]
        else:
            alone.append((s["c"], s["p"][i] // 10, -s["p"][i + 1] // 10))
    return alone


def main(raw, data):
    folder = fetch(raw)
    path, blds = data / "roads.json", json.loads((data / "buildings.json").read_text())["buildings"]
    raws = [(r, proj_geom(wkb.loads(r["geometry"]))) for r in pq.read_table(folder / "segments.parquet").to_pylist()]
    near, layout = [b for b in blds if max(b["r"][0][::2]) > (EDGE - AROUND) * 10], cycle_paths.read(folder)
    line = round(EDGE * 10)
    city = [s for s in json.loads(path.read_text())["segments"] if min(s["p"][::2]) < line - 2]
    # The same steps as in roads() and main() of build_city.py
    new = streets(raws, Houses(near))
    path_surfaces.fix(new, raws)
    mark_ends(new, city)
    street_room.fix(new, near)
    street_access.from_osm(new, layout[0])
    cycle_paths.fix(new, *layout)
    street_setts.fix(new, layout[0])
    path_room.fix(new, near)
    around_houses.fix(new, near)
    solid = street_widths.rings(near, [])
    street_widths.lanes(new, layout[0])
    street_middles.fix(new, layout[1], solid)
    street_widths.fix(new, *layout, solid)
    alone = join(new, city, line)
    pack.write_layer(path, {"segments": city + new})
    print(f"{len(new)} streets and paths, {sum(s['c'] in road_ends.CARS for s in new)} of them for cars, {sum('w' in s for s in new)} with a width of their own. Without a street to join on the line: {alone or 'none'}")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "data-raw"), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data"))
