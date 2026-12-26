"""Real streets and paths just beyond the edge of the map, between the houses of beyond_edge.py (T16).

Usage: python3 -I pipeline/beyond_edge_streets.py [RAW_DIR] [DATA_DIR] [STRIP ...]   (defaults: data-raw public/data, and every strip)
Run after build_city.py and beyond_edge.py; again after new rows in bays.json there, for those are no lay-bys. Running it again for the same strips changes nothing: it replaces what it added before (where two strips meet, the later one joins the earlier). beyond_edge_parking.py must follow, which marks the aisles of car parks there. With names of STRIPS in beyond_edge.py
it does only those, marks their streets "new" (see pack.py), and leaves those of the others as they are. Name all that share a line with streets on it: what lies on the line itself could be of either. Needs what extract_layout.py needs, and
fetches the ways of OpenStreetMap and the city's survey of kerbs, walls, fences and hedges for each strip into RAW_DIR/streets-<strip>
(for the last three it reads the whole city once: two minutes and 2 GB of memory).

build_city.py cuts the streets off along a straight line, and beyond it outskirts.js draws bare ribbons, without pavements. The strips that have
real houses get the same streets as the city, from Overture Maps. Left out: the motorway with its ramps, which
outskirts.js draws, but not in WITH_HIGHWAY; and the railway and the tram line (beyond_rails.py). outskirts.js draws no ribbon where these
streets are: a new strip also goes into STREETS in src/core/beyond-edge.js.
"""
import collections, functools, json, math, pathlib, sys, zipfile

import pyarrow.dataset as ds
import pyarrow.fs as pafs
import pyarrow.parquet as pq
import shapely
from shapely import STRtree, wkb
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import substring, unary_union

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import around_houses, beyond_edge, busways, car_parks, cycle_paths, extract_layout, future_roads, lay_bys, no_pavements, pack, path_room, path_surfaces, pavement_widths, plot_edges, road_ends, road_widths, round_bends, seen_streets, street_access, street_middles, street_room, street_setts, street_widths
from build_city import CLIP, Houses, dm, lines, proj_geom, stretches
from cemetery_hedges import surveyed
from extract_overture import RELEASE, THEMES
from measure_heights import SITE, Remote

MORE = [("lackareback", (3380, -4782, 4640, -4141)), ("allotments", (4640, 1500, 4800, 1808)),
        ("gruvgatan", (-1480, -5110, -950, -4480)), ("molndal", (500, -5110, 3380, -4141)),
        ("grimmeredsby", (-5000, -5150, -4330, -4350)), ("kavas", (-4330, -5150, -4000, -4700))]  # houses from other scripts: lackareback.json, far-houses.json
STRIPS = {}
for name, area in [*((n, a) for n, (a, _) in beyond_edge.STRIPS.items()), *MORE]:
    STRIPS[name] = box(*area).difference(unary_union([CLIP, *STRIPS.values()]))  # slattadamm and tuveworks overlap by 5 m
GONE = Polygon([(4118, -4612), (4170, -4612), (4205, -4665), (4205, -4705), (4180, -4705), (4118, -4660)])  # Larssons Berg: lanes of six demolished houses, a field on the photo of 2021
INDOORS = unary_union([Point(p).buffer(3) for p in ((-4109, -5141), (-4054, -4748), (-4233, -4963))])  # the middles of two lanes and a footway of the map that run through halls and a garage by Kavåsvägen
LEFT_OUT = GONE.union(INDOORS)
REBUILT = box(-730, 2538, -450, 2713)   # Lillhagsvägen and its paths by the railway: a building site, which future_roads.py sees only with the city's half of it
AROUND = 100                           # m
NOT = {"motorway", "trunk"}
WITH_HIGHWAY = {"molndal"}                # ... but here the E6 is a real street too: a bridge over the railway goes on over it
JOIN = 60                              # dm: so far apart may two halves of a street end on the line, after both were moved
SPLIT = 10                             # dm: so far apart may two streets begin on the line that are one beyond it
MOVED = 2                              # m: so far may street_middles.py have moved a street's end off the line
REACH = 1.5                            # m: a street that goes further beyond the line than this is one of these, not the city's
SHORT = 30                             # m: so short a rest of a street is as wide as the rest of it
STEP = 20                              # dm: as in tests/street-widths.mjs


def fetch(raw, name):
    """What Overture Maps, OpenStreetMap and the city's survey have of this strip, in files of its own beside those of the city."""
    folder = raw / f"streets-{name}"
    folder.mkdir(parents=True, exist_ok=True)
    x0, y0, x1, y1 = STRIPS[name].buffer(AROUND).bounds
    (west, south), (east, north) = beyond_edge.lonlat(x0, y0), beyond_edge.lonlat(x1, y1)
    for part in ("segments", "infrastructure"):
        if (folder / f"{part}.parquet").exists():
            continue
        f = lambda k: ds.field("bbox", k)
        where = (f("xmax") >= west) & (f("xmin") <= east) & (f("ymax") >= south) & (f("ymin") <= north)
        s3 = pafs.S3FileSystem(anonymous=True, region="us-west-2")
        rows = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme={THEMES[part]}", filesystem=s3, format="parquet").to_table(filter=where)
        pq.write_table(rows, folder / f"{part}.parquet", compression="zstd")
    if cycle_paths.read(folder) is None:
        small = raw / "survey-kerbs.zip"  # of the city's 700 MB only the layer with the kerbs
        if not small.exists():
            with zipfile.ZipFile(Remote(f"{SITE}/downloads/baskarta/baskarta_shp_v2.zip")) as z, zipfile.ZipFile(small, "w") as out:
                for part in ("shp", "shx", "dbf"):
                    out.writestr(f"kommunikation.{part}", z.read(f"kommunikation.{part}"))
        extract_layout.BBOX = (west, south, east, north)
        made = {"osm_ways": extract_layout.ways(extract_layout.fetch(extract_layout.OSM, raw / "goteborg.osm.pbf")), "kerbs": extract_layout.kerbs(small)}
        for part, rows in made.items():
            (folder / f"{part}.json").write_text(json.dumps(rows, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    return folder


@functools.cache
def edges(raw):
    """Every wall, fence and hedge of the survey: two minutes."""
    return STRtree([g for kind in plot_edges.KINDS.values() for g in surveyed(raw, kind)])


def gardens(raw, folder, strip):
    """The walls, fences and hedges that the survey has here, as in plot-edges.json, which has them only in the districts of plot_edges.py."""
    file = folder / "gardens.json"
    if not file.exists():
        tree = edges(raw)
        rows = [[round(v * 10) for p in tree.geometries[i].coords for v in p] for i in sorted(tree.query(strip.buffer(AROUND), predicate="intersects"))]
        file.write_text(json.dumps(rows, separators=(",", ":")), encoding="utf-8")
    return {"surveyed": {"fence": json.loads(file.read_text(encoding="utf-8"))}}


def line_of(s):
    return LineString([(x / 10, y / 10) for x, y in zip(s["p"][::2], s["p"][1::2])])


def beyond(s):
    return s["t"] == "road" and not CLIP.buffer(REACH, join_style="mitre").contains(line_of(s))


def apart(segs):
    """The streets of the city, and those of an earlier run, which stand together, from the first to the last that is beyond the line."""
    there = [k for k, s in enumerate(segs) if beyond(s)]
    return (segs[:there[0]] + segs[there[-1] + 1:], segs[there[0]:there[-1] + 1]) if there else (segs, [])


def strip_of(s):
    """The one it reaches out of the least: a street by the line between two may have its middle in the other, since street_middles.py moved it."""
    line, points = line_of(s), shapely.points(line_of(s).coords)
    return min(STRIPS, key=lambda name: (shapely.distance(STRIPS[name], points).max(), STRIPS[name].distance(line.interpolate(0.5, normalized=True))))


def streets(strip, raws, houses, left_out=NOT):
    """The streets of the strip as items of roads.json, in the order of the map, as roads() in build_city.py, for streets only; and the bridges over a highway,
    which stay with it in outskirts.js: the game only builds a bridge over what is in roads.json, and would lay these on the ground. With nothing left out, the highway and its bridges are real streets too."""
    out, over, future = [], [], future_roads.ids(raws)
    highways = unary_union([g for r, g in raws if r.get("class") in left_out and g.intersects(strip)])
    for r, g0 in raws:
        if r["id"] in future or r["subtype"] != "road" or r.get("class") in left_out or not g0.intersects(strip):
            continue
        if g0.intersects(REBUILT) and any("is_under_construction" in values for values, _ in future_roads.flags(r)):
            continue
        for g, tunnel, flags, level, (no, ow) in stretches(r, g0, houses):
            for ln in lines(g.intersection(strip)):
                if ln.length < 0.5 or LEFT_OUT.contains(ln.interpolate(0.5, normalized=True)):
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
                (over if "is_bridge" in flags and not tunnel and g.crosses(highways) else out).append(s)
    return out, over


def as_wide_as_the_rest(new, others):
    """No square step in the kerb where one of the new streets goes on, with as many lanes: a short piece, often what the line has cut off, is as wide as
    the next, also one of the city; and one without a width of its own as wide as a longer one that has it. Between two measured ones a step up to STEP stays."""
    segs = others + new
    ends = street_widths.junctions(segs)
    for k in range(len(others), len(segs)):
        for o in street_widths.follows(segs, ends, k):
            a, b = segs[k], segs[o]
            if a.get("n") != b.get("n") or a.get("ln") != b.get("ln") or not (street_widths.plain(a) and street_widths.plain(b)):
                continue
            if "w" in a and "w" in b:
                narrow, wide = sorted((a, b), key=lambda s: s["w"])
                if wide["w"] - narrow["w"] > STEP:
                    if line_of(wide).length < SHORT:  # measured into the mouth of the next junction
                        wide["w"] = narrow["w"]
                    elif line_of(narrow).length < SHORT:
                        narrow["w"] = wide["w"]
            elif "w" in a or "w" in b:
                usual, known = sorted((a, b), key=lambda s: "w" in s)
                if beyond(usual) and line_of(usual).length < line_of(known).length:
                    usual["w"] = known["w"]


def mark_ends(new, others, strip):
    """As fix() of road_ends.py, for the new streets only: what is cut off at the rim of the strip is no end."""
    cars = [s for s in new + others if s["t"] == "road" and s["c"] in road_ends.CARS]
    met, inside = collections.Counter(q for s in cars for q in zip(s["p"][::2], s["p"][1::2])), strip.buffer(-2)
    for s in new:
        if s["c"] not in road_ends.CARS or s.get("tu") or s.get("br"):
            continue
        p = s["p"]
        a, b = (met[x, y] == 1 and inside.contains(Point(x / 10, y / 10)) for x, y in (p[:2], p[-2:]))
        if a or b:
            s["e"] = a + 2 * b


def stop_short(new, houses):
    """A street, not a drive to a garage, that ends against a wall stops 1 m before it. After mark_ends()."""
    for s in new:
        for back in (bit == 1 for bit in (1, 2) if s.get("e", 0) & bit and s["c"] != "service"):
            line = line_of(s).reverse() if back else line_of(s)
            if line.length > 3 and len(houses.query(Point([v * 10 for v in line.coords[-1]]), "dwithin", 10)):
                line = substring(line, 0, line.length - 1)
                s["p"] = dm((line.reverse() if back else line).coords)


def ends_near(there, s, i):
    return [(o, j) for o, j in there if math.dist(o["p"][j:j + 2], s["p"][i:i + 2]) <= JOIN]


def join(new, city, strip, before):
    """Brings the new streets to where those of the city, and of the strips before, end on the edge. Returns the ends for cars, on both sides, that have none there."""
    edge = CLIP.exterior.union(strip.boundary.intersection(unary_union(before)))  # not the outer rim: nothing joins there
    ends = lambda segs, near: [(s, i) for s in segs if s["t"] == "road" for i in (0, len(s["p"]) - 2) if edge.distance(Point(s["p"][i] / 10, s["p"][i + 1] / 10)) < near]
    there, mine, alone = ends(city, MOVED), ends(new, 0.2), []
    joined = {id(s) for s, _ in mine}  # of these the other end stays where others meet it, however near the line that is
    mine += [(s, i) for s, i in ends(new, MOVED) if id(s) not in joined and "n" in s and any(o.get("n") == s["n"] for o, _ in ends_near(there, s, i))]
    for s, i in mine:
        near = [(math.dist(o["p"][j:j + 2], s["p"][i:i + 2]) + 20 * (o["c"] != s["c"]), k) for k, (o, j) in enumerate(there)]
        d, k = min(near, default=(math.inf, 0))
        if d <= JOIN:
            o, j = there[k]
            s["p"][i:i + 2] = o["p"][j:j + 2]
            if line_of(s).length < SHORT and all(s.get(k) == o.get(k) for k in ("c", "n", "ow")):
                for k in ("w", "ln"):
                    s.pop(k, None)
                s.update({k: o[k] for k in ("w", "ln") if k in o})
        else:
            alone.append((s, i))
    met = {tuple(s["p"][i:i + 2]) for s, i in mine if (s, i) not in alone}
    for o, j in there:  # a street that splits right behind the line goes on in two that begin a little apart
        near = [q for q in met if 0 < math.dist(q, o["p"][j:j + 2]) <= SPLIT]
        if near and tuple(o["p"][j:j + 2]) not in met and "n" in o and len(o["p"]) > 4:
            o["p"][j:j + 2] = min(near, key=lambda q: math.dist(q, o["p"][j:j + 2]))
    met |= {tuple(s["p"][i:i + 2]) for s, i in alone}
    alone += [(s, i) for s, i in there if tuple(s["p"][i:i + 2]) not in met and strip.distance(Point(s["p"][i] / 10, s["p"][i + 1] / 10)) < 1]
    return [(s["c"], s["p"][i] // 10, -s["p"][i + 1] // 10) for s, i in alone if s["c"] in road_ends.CARS and s["c"] not in NOT]


def main(raw, data, only):
    path, blds = data / "roads.json", json.loads((data / "buildings.json").read_text())["buildings"]
    from beyond_edge_parking import SAME, middles  # not at the top: it needs STRIPS from here
    segs, rows = json.loads(path.read_text())["segments"], json.loads((data / "bays.json").read_text())["rows"]
    bays = STRtree([p for r in rows for p in middles(r)])
    city, old = apart([s for s in segs if s["c"] != "layby"])
    added = [s for s in old if only and strip_of(s) not in only]  # streets that are done, and in `before` their strips
    before = [strip for name, strip in STRIPS.items() if only and name not in only]
    again = unary_union([strip for strip in STRIPS.values() if strip not in before])
    lay_by = [s for s in segs if s["c"] == "layby" and not again.contains(line_of(s).centroid)]
    for name in only or STRIPS:
        strip = STRIPS[name]
        folder, (x0, y0, x1, y1) = fetch(raw, name), (v * 10 for v in strip.buffer(AROUND).bounds)
        raws = [(r, proj_geom(wkb.loads(r["geometry"]))) for r in pq.read_table(folder / "segments.parquet").to_pylist()]
        near = [b for b in blds if x0 < b["r"][0][0] < x1 and y0 < b["r"][0][1] < y1]
        layout, solid = cycle_paths.read(folder), street_widths.rings(near, [])
        # As in roads() and main() of build_city.py, without the steps for single places and for rails
        new, over = streets(strip, raws, Houses(near), () if name in WITH_HIGHWAY else NOT)
        marks = [(r, proj_geom(wkb.loads(r["geometry"]))) for r in pq.read_table(folder / "infrastructure.parquet", columns=["class", "geometry"]).to_pylist()]
        car_parks.fix(new, [(r, g) for r, g in marks if not len(bays.query(g.centroid, predicate="dwithin", distance=SAME))])  # the game fills an aisle itself: not where bays.json has the bays
        if any(s.get("sc") == "link" for s in new):
            round_bends.fix(new)
            round_bends.flow(new, round_bends.solid(near))
        road_widths.fix(new)
        path_surfaces.fix(new, raws)
        street_room.fix(new, near)
        street_access.from_osm(new, layout[0])
        cycle_paths.fix(new, *layout)
        street_setts.fix(new, layout[0])
        path_room.fix(new, near)
        around_houses.fix(new, near, ends=False)  # road_ends.py would take the old edge for an end, and cut back what stops there
        street_widths.lanes(new, layout[0])
        street_middles.fix(new, layout[1], solid)
        street_widths.fix(new, *layout, solid)
        busways.fix(new, *layout)
        alone = join(new, city + added, strip, before)
        new = [s for s in new if line_of(s).length > 0]  # join() may bring both ends of a very short piece to the same place
        as_wide_as_the_rest(new, city + added)
        mark_ends(new, city + added + over, strip)
        stop_short(new, STRtree([Polygon(zip(r[::2], r[1::2])) for r in solid]))
        walls = no_pavements.plots(data) | gardens(raw, folder, strip)
        no_pavements.fix(new, *layout, walls)
        pavement_widths.fix(new, layout[1], walls)
        print(f"{name}: {len(new)} streets and paths, {sum(s['c'] in road_ends.CARS for s in new)} of them for cars, "
              f"{sum('w' in s for s in new)} with a width of their own. Without a street to join on the edge: {alone or 'none'}")
        marked = lambda items: [{**s, "new": 1} for s in items] if only else items
        lay_by += marked(lay_bys.fix(list(new), layout[1], solid, rows))
        added += marked(new)
        before.append(strip)
    added.sort(key=beyond)  # the few short pieces first, but for one: apart() finds them between two that are beyond the line
    streets_now = city + added[-1:] + added[:-1] + lay_by
    print(seen_streets.fix(streets_now), "of them put right by eye")  # the city's were already, so only what lies in the strips made again
    pack.write_layer(path, {"segments": streets_now})


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "data-raw"), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data"), sys.argv[3:])
