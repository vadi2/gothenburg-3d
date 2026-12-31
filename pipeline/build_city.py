"""Turn the raw Overture extract into compact JSON layers the web client loads.

Usage: python3 -I pipeline/build_city.py RAW_DIR OUT_DIR   (OUT_DIR is normally public/data)
Then: node pipeline/clear_streets.mjs OUT_DIR   (moves or drops buildings that stand on streets)
And:  python3 -I pipeline/ghosts.py OUT_DIR   (takes away houses that are not there, from the small file ghosts.json)
And:  python3 -I pipeline/set_heights.py OUT_DIR   (measured heights, from the small file heights.json; after the steps that move or cut houses)
And:  python3 -I pipeline/cut_levels.py OUT_DIR   (after set_roofs.py; inner city: cuts outlines where the measured roof jumps)
And:  python3 -I pipeline/extend_water.py OUT_DIR   (draws the river on past the edge of the map; build_terrain.py and build_outskirts.py come next)

Coordinates: local metres around ORIGIN, x = east, y = north, rounded to 0.1 m and
stored as integers (decimetres) to keep files small. The client converts to three.js
(x, 0, -y).
"""
import json, math, sys, pathlib, hashlib
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import Polygon, MultiPolygon, LineString, MultiLineString, Point, box
from shapely.ops import substring, unary_union
import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import around_houses, bridge_ramps, bridges_over_streets, busways, calm_paths, car_parks, clear_doorsteps, cycle_paths, flex_stops, future_roads, kerbs_by_paths, lay_bys, new_cycle_paths, no_pavements, one_way_paths, pack, path_edges, path_room, path_surfaces, pavement_widths, planned_tracks, ride_side, road_ends, road_widths, round_bends, seen_streets, separate_tracks, smooth_tracks, street_access, street_middles, street_parts, street_room, street_setts, street_widths, streets_off_paths, tram_stop_decks, walk_sides, whole_paths, yard_ways

ORIGIN = (11.9668, 57.7072)  # Gustaf Adolfs torg
BBOX = (11.90, 57.67, 12.03, 57.73)
M_PER_DEG_LAT = 111_320.0
M_PER_DEG_LON = 111_320.0 * math.cos(math.radians(ORIGIN[1]))

_O = np.array(ORIGIN)
_S = np.array([M_PER_DEG_LON, M_PER_DEG_LAT])

def proj_geom(g):
    return shapely.transform(g, lambda c: (c - _O) * _S)

CLIP = proj_geom(box(*BBOX))
SLIVER, GATEWAY = 5, 60  # m

def dm(coords):
    """Flatten [(x,y),...] -> [x_dm, y_dm, ...] dropping consecutive duplicates."""
    out, last = [], None
    for x, y in coords:
        p = (round(x * 10), round(y * 10))
        if p != last:
            out += p
            last = p
    return out

def rings(poly):
    poly = poly.simplify(0.3, preserve_topology=True)
    if poly.is_empty or poly.geom_type != "Polygon":
        return None
    ext = list(poly.exterior.coords)[:-1]
    if len(ext) < 3:
        return None
    return [dm(ext)] + [dm(list(r.coords)[:-1]) for r in poly.interiors if len(r.coords) > 3]


# The low wooden pier at Röda Sten where people fish, which the map lacks; length and place are guessed from a photo. dm, x and y.
FISHING_PIER = [{"t": "road", "c": "path", "p": p} for p in ([-39317, -20022, -39474, -19732], [-39536, -19765, -39474, -19732, -39412, -19699])]


def rough_shore(area):
    """At Röda Sten only the ground round the art hall is paved: west of it lies gravel down to a shore of rough stones."""
    if area["c"] != "plaza":
        return area
    shell, *holes = [list(zip(r[::2], r[1::2])) for r in area["r"]]
    if min(x for x, _ in shell) > -39600 or not -20800 < min(y for _, y in shell) < -19000:
        return area
    left = max(polys(Polygon(shell, holes).intersection(box(-39050, -30000, 0, 0))), key=lambda p: p.area)
    return {**area, "r": [[round(c) for p in list(r.coords)[:-1] for c in p] for r in [left.exterior, *left.interiors]]}


def polys(g):
    if g.geom_type == "Polygon":
        return [g]
    if g.geom_type in ("MultiPolygon", "GeometryCollection"):
        return [p for p in g.geoms if p.geom_type == "Polygon"]
    return []

def lines(g):
    if g.geom_type == "LineString":
        return [g]
    if g.geom_type in ("MultiLineString", "GeometryCollection"):
        return [l for l in g.geoms if l.geom_type == "LineString"]
    return []

def h01(s):
    return int(hashlib.md5(s.encode()).hexdigest()[:8], 16) / 0xFFFFFFFF

CLASS_FLOORS = {
    "apartments": 5, "residential": 4, "commercial": 5, "office": 6, "retail": 3, "hotel": 6,
    "house": 2, "detached": 2, "semidetached_house": 2, "terrace": 2, "allotment_house": 1,
    "garage": 1, "garages": 1, "shed": 1, "shelter": 1, "carport": 1, "hut": 1, "kiosk": 1,
    "industrial": 2, "warehouse": 2, "church": 4, "school": 3, "university": 5, "hospital": 6,
    "train_station": 3, "transportation": 2, "parking": 4, "roof": 1, "greenhouse": 1,
}

def guess_height(r, area, centre_dist):
    """Return (height_m, min_height_m, guessed: bool)."""
    mh = r.get("min_height") or 0.0
    if r.get("height"):
        return r["height"], mh, False
    if r.get("num_floors"):
        return r["num_floors"] * 3.1 + 1.0, mh, False
    j = h01(r["id"])
    cls = r.get("class")
    if cls in CLASS_FLOORS:
        floors = CLASS_FLOORS[cls]
    elif area < 25:
        floors = 1
    elif area < 120:
        floors = 2
    elif centre_dist < 1500:
        # Inner city: 4-6 storey stone blocks; landshövdingehus areas are ~3 storeys.
        floors = 4 + int(j * 3)
    elif area > 1500:
        floors = 3 + int(j * 4)
    else:
        floors = 3 + int(j * 2)
    return floors * 3.1 + 0.5 + j * 1.5, mh, True

def bridge_spans(r, lines, g):
    """Where a railway runs on a bridge: for each of its lines [(from, to), ...] in dm along the line."""
    out = [[] for _ in lines]
    for f in r.get("rail_flags") or []:
        if "is_bridge" not in (f.get("values") or []):
            continue
        a, b = f.get("between") or (0, 1)
        part = substring(g, a or 0, 1 if b is None else b, normalized=True).intersection(CLIP)
        for piece in part.geoms if hasattr(part, "geoms") else [part]:
            if piece.length < 0.5:
                continue
            i = min(range(len(lines)), key=lambda k: lines[k].distance(piece.interpolate(0.5, normalized=True)))
            ends = sorted(lines[i].project(Point(piece.coords[k])) for k in (0, -1))
            out[i].append(tuple(ends))
    return [sorted(o) for o in out]

class Houses:
    """Tells a gateway through a building, which the map calls a tunnel too, from a real one."""

    def __init__(self, blds):
        self.shapes = [Polygon(list(zip(ring[::2], ring[1::2]))).buffer(0) for ring in (b["r"][0] for b in blds)]
        self.tree = shapely.STRtree(self.shapes)

    def gateway(self, line):
        if line.length > GATEWAY:
            return False
        line = LineString([(x * 10, y * 10) for x, y in line.coords])
        near = [self.shapes[i] for i in self.tree.query(line)]
        return bool(near) and unary_union(near).intersection(line).length > line.length / 2


def tunnels(r, g0, houses):
    """Stretches of a road or railway that are in a tunnel, as [[from, to], ...] fractions of its length.

    Overture keeps a street as one long segment and says which part of it is a tunnel. Trams are left whole: trams.js
    has its own tunnels. What is left open for less than SLIVER metres counts as tunnel too. Gateways through houses
    stay open: passages.js cuts the opening.
    """
    if r["subtype"] not in ("road", "rail") or r.get("class") == "tram":
        return []
    out, gap = [], SLIVER / g0.length
    flags = (r.get("road_flags") or []) + (r.get("rail_flags") or [])
    for a, b in sorted(span(f) for f in flags if "is_tunnel" in (f.get("values") or [])):
        a, b = 0 if a < gap else a, 1 if b > 1 - gap else b
        if out and a - out[-1][1] < gap:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    below = [span(lr) for lr in r.get("level_rules") or [] if (lr.get("value") or 0) < 0]
    return [[a, b] for a, b in out if any(min(b, d) > max(a, c) for c, d in below)
            or not houses.gateway(substring(g0, a, b, normalized=True))]


def span(rule):
    a, b = rule.get("between") or (0, 1)
    return a or 0, 1 if b is None else b


HISINGSBRON = Point(53, 871)  # the middle of it

def no_stubs(g):
    """A cut just beside a corner of the road leaves a few centimetres in the old direction, and the end would be drawn square to that."""
    c = list(g.coords)
    near = lambda p, q: math.hypot(p[0] - q[0], p[1] - q[1]) < 0.5
    while len(c) > 2 and near(c[0], c[1]): del c[1]
    while len(c) > 2 and near(c[-1], c[-2]): del c[-2]
    return LineString(c)


def stretches(r, g0, houses):
    """Cuts a road or railway where its tunnels begin and end, a road also where its bridges do and where cars may no longer drive:
    (geometry, in a tunnel?, flags, level, ["no", "ow"] of street_access.py) of each stretch."""
    under = tunnels(r, g0, houses)
    access = street_access.spans(r, g0.length) if r["subtype"] == "road" else [[0, 1, None, None]]
    bridges = [span(f) for f in r.get("road_flags") or [] if "is_bridge" in (f.get("values") or [])]
    # Its ramps are not marked, but they are high above the ground as well: there the whole road is the bridge.
    if any(substring(g0, a, b, normalized=True).distance(HISINGSBRON) < 60 for a, b in bridges):
        bridges = []
    # A millimetre of road between two cuts would only be a gap: those are left out.
    cuts, near = [0], 0.5 / g0.length
    for v in sorted(v for v in (*(v for t in under for v in t), *(a[0] for a in access), *(v for b in bridges for v in b))):
        if cuts[-1] + near < v < 1 - near:
            cuts.append(v)
    cuts.append(1)
    cut = len(cuts) > 2 or under
    for a, b in zip(cuts, cuts[1:]):
        mid = (a + b) / 2
        tunnel = any(t[0] <= mid <= t[1] for t in under)
        here = lambda rule: min(b, span(rule)[1]) - max(a, span(rule)[0]) > 0.5 / g0.length
        flags, level = set(), 0
        for f in filter(here, r.get("road_flags") or []) if cut else r.get("road_flags") or []:
            flags.update(f.get("values") or [])
        for lr in filter(here, r.get("level_rules") or []) if cut else r.get("level_rules") or []:
            level = lr.get("value") or level
        if under and r["subtype"] == "rail":
            level = min(level, -1) if tunnel else max(level, 0)
        yield no_stubs(substring(g0, a, b, normalized=True)) if cut else g0, tunnel, flags, level, next(e[2:] for e in access if mid <= e[1])


def roads(raw, blds):
    """Every road, path and track as a list of segments for roads.json."""
    segs, houses = [], Houses(blds)
    raws = [(r, proj_geom(wkb.loads(r["geometry"]))) for r in pq.read_table(raw / "segments.parquet").to_pylist()]
    future = future_roads.ids(raws)
    for r, g0 in raws:
        if r["id"] in future:
            continue
        parts = [(ln, *rest) for g, *rest in stretches(r, g0, houses) for ln in lines(g.intersection(CLIP))]
        spans = iter(bridge_spans(r, [p[0] for p in parts], g0)) if r["subtype"] == "rail" else None
        for ln, tunnel, flags, level, (no, ow) in parts:
            on_bridge = next(spans) if spans else None
            if ln.length < 0.5:
                continue
            s = {"t": r["subtype"], "c": r.get("class") or "unknown", "p": dm(ln.coords)}
            if r.get("subclass"): s["sc"] = r["subclass"]
            if "is_bridge" in flags and not tunnel: s["br"] = 1
            if tunnel: s["tu"] = 1
            if level: s["lv"] = level
            name = (r.get("names") or {}).get("primary")
            if name: s["n"] = name
            if no: s["no"] = no
            if ow: s["ow"] = ow
            if on_bridge: s["bs"] = (on_bridge, ln.length)
            segs.append(s)
    segs = planned_tracks.without(segs)  # before anything makes way for them
    clear_doorsteps.fix(segs)  # no cars on the steps of the exchange and the town hall
    separate_tracks.fix(segs)  # room for trams to pass each other
    round_bends.fix(segs)  # highways and ramps bend smoothly
    round_bends.flow(segs, round_bends.solid(blds))  # and run into each other without a corner
    for s in segs:             # bridges of railways: [from, to, ...] in dm along "p", which fix() may have moved a little
        if "bs" in s:
            on_bridge, length = s["bs"]
            k = LineString(list(zip(s["p"][::2], s["p"][1::2]))).length / length
            s["bs"] = [round(v * k) for span in on_bridge for v in span]
    smooth_tracks.fix(segs)  # switches and curves without corners
    road_widths.fix(segs)
    path_surfaces.fix(segs, raws)
    yard_ways.fix(segs)
    car_parks.uncar(segs)
    car_parks.fix(segs, [(r, proj_geom(wkb.loads(r["geometry"])))
                         for r in pq.read_table(raw / "infrastructure.parquet", columns=["class", "geometry"]).to_pylist()])
    road_ends.fix(segs)
    street_room.fix(segs, blds)  # after the widths: a street is measured against the houses beside it
    return segs

MODELLED = Point(2080.9, 2536)  # across the edge, and built by hand: Slakthuset's northern gatehouse (landmarks/slakthuset.js)

def in_city(p):
    """Does this house belong to the city? Then it is kept whole, even across the edge of the map: more than a quarter of it is inside, or it is
    MODELLED. The others are left to build_outskirts.py."""
    return p.intersection(CLIP).area > p.area / 4 or p.intersects(MODELLED)

def main(raw, out):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    meta = {"origin": ORIGIN, "bbox": BBOX, "units": "decimetres, x=east y=north", "source": "Overture Maps 2026-12-16.0 (OSM, Microsoft, Esri, etc. — see README)"}

    # ---------------- buildings
    blds = []
    for r in pq.read_table(raw / "buildings.parquet").to_pylist():
        if r.get("is_underground"):
            continue
        for p in polys(proj_geom(wkb.loads(r["geometry"]))):
            if p.area < 6 or not in_city(p):
                continue
            rg = rings(p)
            if not rg:
                continue
            c = p.centroid
            h, mh, guessed = guess_height(r, p.area, math.hypot(c.x, c.y))
            name = (r.get("names") or {}).get("primary")
            b = {"r": rg, "h": round(h * 10), "c": r.get("class")}
            if mh: b["mh"] = round(mh * 10)
            if guessed: b["g"] = 1
            if name: b["n"] = name
            if r.get("roof_shape"): b["rs"] = r["roof_shape"]
            if r.get("facade_color"): b["fc"] = r["facade_color"]
            if r.get("roof_color"): b["rc"] = r["roof_color"]
            blds.append(b)

    # ---------------- roads, paths, rail
    segs = roads(raw, blds)
    write(out / "buildings.json", {"buildings": tram_stop_decks.roofed(blds, segs)})
    layout = cycle_paths.read(raw)
    if layout:
        street_access.from_osm(segs, layout[0])
        cycle_paths.fix(segs, *layout)
        street_setts.fix(segs, layout[0])
    else:
        print("no osm_ways.json and kerbs.json: cycle paths stay footpaths and streets have one width per class. Run extract_layout.py first")
    new_cycle_paths.add(segs)
    path_room.fix(segs, blds)
    around_houses.fix(segs, blds)

    # ---------------- water + land use (parks, grass, plazas...)
    water = []
    for r in pq.read_table(raw / "water.parquet").to_pylist():
        g = proj_geom(wkb.loads(r["geometry"])).intersection(CLIP)
        for p in polys(g):
            rg = rings(p)
            if rg:
                water.append({"r": rg, "c": r.get("class"), "n": (r.get("names") or {}).get("primary")})
        for ln in lines(g):
            water.append({"l": dm(ln.coords), "c": r.get("class")})
    COVERED = [[24081, -34221, 22931, -32841],  # under Grafiska vägen in Mölndal the river runs in a culvert (aerial photo of 2021)
               # Gullbergsån under the motorway at Gårda, under Olskroksmotet and under Partihandelsgatan (aerial photo of 2025)
               [16704, 12374, 16996, 13100],
               [17051, 11041, 16727, 11355, 16583, 11646, 16570, 11968, 16704, 12374],
               [16278, 6173, 17328, 10074, 17282, 10861, 17051, 11041]]
    water = [w for w in water if w.get("l") not in COVERED]
    for w in water:  # the basin at the north end of Lindholmen's dock holds the dock's water (aerial photo of 2025), it is no pond
        if w["c"] == "water" and w.get("r") and any(abs(x + 14600) < 150 and abs(y - 730) < 150 for x, y in zip(w["r"][0][::2], w["r"][0][1::2])):
            w["c"] = "canal"
    write(out / "water.json", {"water": water})
    if layout:  # needs the water, and the parking bays if bays.py has run before
        rows = json.loads((out / "bays.json").read_text(encoding="utf-8"))["rows"] if (out / "bays.json").exists() else []
        solid = street_widths.rings(blds, water)
        street_widths.lanes(segs, layout[0])
        road_widths.ramp_lanes(segs, layout[0])
        road_widths.fix(segs)  # again: now it knows the lanes of the ramps
        _, along = street_middles.fix(segs, layout[1], solid, rows)
        street_widths.fix(segs, *layout, solid, rows)
        busways.fix(segs, *layout)
        bridge_ramps.fix(segs)
        slid, slid_again = {}, {}
        path_edges.fix(segs, layout[1], blds, slid)  # once the streets lie where they are
        ride_side.fix(segs, layout[1], blds, slid_again)
        slid_whole = {}
        whole_paths.fix(segs, layout[1], blds, slid_whole)
        road_widths.beside_ramps(segs)  # needs the measured widths
        path_room.fix(segs, blds)
        seen_streets.fix(segs)  # what only the eye finds
        no_pavements.fix(segs, *layout, no_pavements.plots(out))  # needs the widths, and counts along the streets as they are drawn
        pavement_widths.fix(segs, layout[1], no_pavements.plots(out))
        _, along_kerbs = kerbs_by_paths.fix(segs, layout[1], solid)  # once streets and paths are as wide as they are
        _, along_parts = street_parts.fix(segs, layout[1], solid)
        _, along_paths = streets_off_paths.fix(segs, layout[1], solid, rows)
        slid_out = {}
        streets_off_paths.paths_out(segs, layout[1], blds, slid_out)
        calm_paths.fix(segs)  # once no other script moves the points of a path
        walk_sides.fix(segs, layout[0])
        one_way_paths.fix(segs, layout[0])
        lay_bys.fix(segs, layout[1], solid, rows)  # last: takes the setts and the missing pavements of its street along
    bridges_over_streets.fix(segs)  # once all that is counted along a street is there
    tram_stop_decks.laid(segs)  # last: it knows the ways up to the platforms by their final lines
    write(out / "roads.json", {"segments": segs + FISHING_PIER})

    landuse = []
    for r in pq.read_table(raw / "land_use.parquet").to_pylist():
        g = proj_geom(wkb.loads(r["geometry"])).intersection(CLIP)
        for p in polys(g):
            if p.area < 20:
                continue
            rg = rings(p)
            if rg:
                landuse.append({"r": rg, "c": r.get("class")})
    landuse = [rough_shore(l) for l in landuse]
    write(out / "landuse.json", {"landuse": landuse})

    # ---------------- point furniture: street lamps, benches, bike rental, stops...
    KEEP = {"street_lamp", "bench", "bicycle_rental", "bicycle_parking", "bus_stop", "waste_basket",
            "traffic_signals", "catenary_mast", "post_box", "artwork", "bollard", "toilets",
            "information", "charging_station", "recycling", "viewpoint", "utility_pole", "crossing"}
    pts = {}
    lin = []
    for r in pq.read_table(raw / "infrastructure.parquet").to_pylist():
        g = proj_geom(wkb.loads(r["geometry"])).intersection(CLIP)
        cls = r.get("class")
        if cls == "bus_stop" and flex_stops.is_one(r):
            continue
        if g.geom_type == "Point" and not g.is_empty and cls in KEEP:
            pts.setdefault(cls, []).extend([round(g.x * 10), round(g.y * 10)])
        elif r.get("subtype") in ("barrier", "bridge", "pier") and cls in ("fence", "wall", "hedge", "retaining_wall", "guard_rail", "bridge", "pier"):
            for ln in lines(g) + [p.exterior for p in polys(g)]:
                lin.append({"c": cls, "p": dm(ln.coords)})
    street_room.take_along(pts.get("crossing", []))
    if layout:
        for name in street_middles.ON_STREETS:
            along(pts.get(name, []))
            seen_streets.take_along(pts.get(name, []))
        path_edges.take_along(pts, slid)
        path_edges.take_along(pts, slid_again)
        path_edges.take_along(pts, slid_whole)
        for name in street_middles.ON_STREETS:
            along_kerbs(pts.get(name, []))
            along_parts(pts.get(name, []))
            along_paths(pts.get(name, []))
        path_edges.take_along(pts, slid_out)
    write(out / "furniture.json", {"points": pts, "lines": lin})

    # ---------------- places (for shop signs, labels). Names kept for reference; the
    # client may invent names (see TASKS.md) as the Manhattan demo did.
    places = []
    for r in pq.read_table(raw / "places.parquet", columns=["geometry", "basic_category", "names", "confidence"]).to_pylist():
        if (r.get("confidence") or 0) < 0.6:
            continue
        g = proj_geom(wkb.loads(r["geometry"]))
        if not CLIP.contains(g):
            continue
        places.append([round(g.x * 10), round(g.y * 10), r.get("basic_category") or "", (r.get("names") or {}).get("primary") or ""])
    write(out / "places.json", {"places": places})

    counts = {"buildings": len(blds), "segments": len(segs), "water": len(water),
              "landuse": len(landuse), "places": len(places),
              "points": {k: len(v) // 2 for k, v in pts.items()}}
    meta["extent_m"] = [round(v) for v in CLIP.bounds]
    write(out / "meta.json", meta)
    print(json.dumps(counts, indent=1))

def write(path, obj):
    path.write_text(json.dumps(obj, separators=(",", ":"), ensure_ascii=False))
    print(f"{path.name}: {path.stat().st_size/1e6:.1f} MB")
    if path.stem in pack.SPEC:
        pack.write_layer(path, obj)  # one item a line

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
