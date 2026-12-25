"""Real houses just beyond the eastern edge of the map, where Björcksgatan's rows, Torpa and Kålltorp's villas run on, and Rosendal (T56).

Usage: python3 -I pipeline/beyond_edge.py houses|roofs [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
"houses" goes after build_city.py, then comes split_blocks.py, which cuts the long rows, and then "roofs", after roof_colours.py:
that one writes roofs.json anew and has no photo of the far end. Needs pyproj, pyshp, tifffile, pillow.
set_heights.py and set_roofs.py treat these houses like all others.

build_city.py cuts the city off along a straight line, and beyond it outskirts.js draws every house as a plain box. One can ride on there for a
kilometre, so the first 900 m east of the line get the same houses as the city: outlines from Overture Maps, eaves measured as in
measure_heights.py, roofs in the colour of the city's aerial photo of 2025. A house across the line is the city's or one of these: see in_city().
Their looks are in src/buildings/districts/kalltorp.js, rosendal.js and eastern-edge.js. outskirts.js leaves out a box where such a house stands.
"""
import json, pathlib, sys, time

import pyarrow.dataset as ds
import pyarrow.fs as pafs
import pyarrow.parquet as pq
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import measure_heights as heights
import pack, roof_colours
from build_city import CLIP, M_PER_DEG_LAT, M_PER_DEG_LON, ORIGIN, guess_height, in_city, polys, proj_geom, rings
from extract_overture import RELEASE, THEMES

WEST, SOUTH, EAST, NORTH = 3700, -200, 4640, 1910  # m east and north; WEST lies inside the city, whose houses are left out below
AROUND = 90       # m: the biggest house reaches so far out of this
LEAST = 12        # m2: smaller ones are left out
# First corners of outlines where the city's photo of 2025 shows no house: a square, a field, a school's football pitch, a lane, gravel courts, car parks, gardens, woods.
GONE = {(40600, 17414), (40232, 12458), (38781, 8513), (37897, 4982), (38780, 4911), (45087, 17813), (45134, 17656), (45122, 16946), (41859, 13706), (45962, 13115), (45556, 12561),
        (43407, 11349), (43047, 8840), (45321, 6802), (43099, 6288), (43110, 6098), (43400, 4597)}
# Heights in dm, judged by the shadows in that photo, for low houses that got too much from their size: a parking deck, a sports hall, two of one storey, a garden on a deck.
LOW = {(45652, 18724): 30, (42983, 8781): 85, (45252, 7852): 28, (45123, 7471): 35, (45046, 6941): 35}
TILED = 1.25      # a roof this much redder than blue has tiles, and so a slope


def lonlat(x, y):
    """Degrees east and north of a point in metres of the game."""
    return ORIGIN[0] + x / M_PER_DEG_LON, ORIGIN[1] + y / M_PER_DEG_LAT


def fetch(path):
    """The rows of Overture Maps for this strip."""
    if path.exists():
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    f = lambda k: ds.field("bbox", k)
    (x0, y0), (x1, y1) = lonlat(WEST, SOUTH), lonlat(EAST, NORTH)
    where = (f("xmax") >= x0) & (f("xmin") <= x1) & (f("ymax") >= y0) & (f("ymin") <= y1)
    s3 = pafs.S3FileSystem(anonymous=True, region="us-west-2")
    t0 = time.time()
    rows = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme={THEMES['buildings']}", filesystem=s3, format="parquet").to_table(filter=where)
    pq.write_table(rows, path, compression="zstd")
    print(f"{rows.num_rows} houses in {time.time() - t0:.0f} s")


def houses(path):
    """The houses of the strip as items of buildings.json, north to south."""
    out = []
    for r in pq.read_table(path).to_pylist():
        g = proj_geom(shapely.from_wkb(r["geometry"]))
        x, y = g.centroid.coords[0]
        if r.get("is_underground") or in_city(g) or not (WEST < x < EAST and SOUTH < y < NORTH):
            continue
        for p in polys(g):
            ring = rings(p) if p.area >= LEAST else None
            if not ring or tuple(ring[0][:2]) in GONE:
                continue
            h, _, guessed = guess_height(r, p.area, x)
            b = {"r": ring, "h": round(h * 10), "c": r.get("class")}
            if guessed: b["g"] = 1
            if r.get("roof_shape"): b["rs"] = r["roof_shape"]
            out.append((-y, b))
    return [b for _, b in sorted(out, key=lambda v: v[0])]


def beyond(b):
    """Whether a house of the layer is one of this strip."""
    xs, ys = b["r"][0][::2], b["r"][0][1::2]
    return max(xs) > CLIP.bounds[2] * 10 and not in_city(outline(b)) and SOUTH * 10 < sum(ys) / len(ys) < NORTH * 10


def outline(b):
    """The outline of a house, m."""
    return shapely.Polygon([(x / 10, y / 10) for x, y in zip(b["r"][0][::2], b["r"][0][1::2])])


def place(raw, data):
    fetch(raw / "beyond-east.parquet")
    new = houses(raw / "beyond-east.parquet")
    # The same measuring as in the city, with a piece of ground farther east.
    heights.WEST, heights.EAST, heights.REACH = 151600, 152900, ((WEST, SOUTH - AROUND), (EAST + AROUND, NORTH + AROUND))
    heights.download(raw / "city-east")
    measured = heights.measure(new, raw / "city-east")
    for i, b in enumerate(new):
        if i in measured:
            b.update(h=round(measured[i] * 10), e=1)
        elif outline(b).area < heights.HUT:  # a shed is low, whatever its class says
            b["h"] = min(b["h"], 25)
        low = LOW.get(tuple(b["r"][0][:2]))
        if low:
            b["h"] = low
            b.pop("g", None)  # or set_heights.py would guess it anew
        b["new"] = 1  # so that no house of the city gets another number: see pack.py

    path = data / "buildings.json"
    # split_blocks.py may have cut houses that stand across the edge. Their pieces go with the whole house, on whichever side of the line they lie.
    whole = [proj_geom(shapely.from_wkb(g)) for g in pq.read_table(raw / "beyond-east.parquet", columns=["geometry"])["geometry"].to_pylist()]
    whole = [g for g in whole if g.overlaps(CLIP)]
    across = shapely.STRtree(whole)

    def strip(b):
        house = across.query(outline(b).representative_point(), predicate="within")
        return not in_city(whole[house[0]]) if len(house) else beyond(b)

    city = [b for b in json.loads(path.read_text())["buildings"] if not strip(b)]
    # Behind the last house by the edge, not at the end of the file, where others add theirs.
    at = max(i for i, b in enumerate(city) if max(b["r"][0][::2]) > WEST * 10 and SOUTH < b["r"][0][1] / 10 < NORTH) + 1
    pack.write_layer(path, {"buildings": city[:at] + new + city[at:]})
    print(f"{len(new)} houses, {len(measured)} measured")


def roofs(raw, data):
    """The colour of each roof, and from it whether a roof the map says nothing of is flat."""
    layer, colours = (json.loads((data / f"{name}.json").read_text()) for name in ("buildings", "roofs"))
    tile = roof_colours.TILE
    bbox = (*lonlat(WEST // tile * tile, SOUTH), *lonlat(EAST + AROUND, NORTH))
    photo = roof_colours.Photo(roof_colours.fetch(raw / "orto", {"origin": ORIGIN, "bbox": bbox}))
    known = {tuple(r["p"]) for r in colours["roofs"]}
    # Those of the strip, and the pieces of a block by the edge that have no colour yet.
    mine = [b for b in layer["buildings"] if beyond(b) or b["r"][0][0] > WEST * 10 and SOUTH < b["r"][0][1] / 10 < NORTH and roof_colours.middle_m(b) not in known]
    strip = roof_colours.strips(mine, photo)
    old = {roof_colours.middle_m(b) for b in mine}
    city, new = [r for r in colours["roofs"] if tuple(r["p"]) not in old], []
    for i, b in enumerate(mine):
        col = roof_colours.dominant(roof_colours.roof_pixels(b, photo, strip[i]))
        if col is None:
            continue
        new.append({"p": list(roof_colours.middle_m(b)), "k": "#" + "".join(f"{min(255, int(v / 8 + 0.5) * 8):02x}" for v in col), "new": 1})  # see pack.py
        if "rs" not in b:
            b["ro"] = "pitched" if b["c"] == "detached" or col[0] > col[2] * TILED else "flat"
    pack.write_layer(data / "buildings.json", layer)
    at = max(i for i, r in enumerate(city) if r["p"][0] > WEST) + 1
    pack.write_layer(data / "roofs.json", {"roofs": city[:at] + new + city[at:]})
    print(f"{len(mine)} roofs")


if __name__ == "__main__":
    what, *a = sys.argv[1:]
    {"houses": place, "roofs": roofs}[what](pathlib.Path(a[0] if a else "data-raw"), pathlib.Path(a[1] if len(a) > 1 else "public/data"))
