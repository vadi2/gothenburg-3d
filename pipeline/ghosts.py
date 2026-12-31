"""Take away the houses that are not there: seen by a machine in old aerial pictures, unknown to everybody who has looked since (T40).

Usage: python3 -I pipeline/ghosts.py public/data                       (after build_city.py, before set_heights.py; needs only ghosts.json)
       python3 -I pipeline/ghosts.py public/data --find data-raw       writes pipeline/ghosts.json first: needs data-raw/buildings.parquet
                                                                       and data-raw/city/byggnad_l.* (see measure_heights.py), pyarrow, pyshp, pyproj

Overture fills the gaps in OpenStreetMap with outlines that Microsoft's program found in aerial pictures. The city's own base map (Baskarta, CC0)
has the edge of every roof, drawn from its own pictures. It knows nine out of ten houses of OpenStreetMap, in every size from the bicycle
shed up, but only one in three of the machine's. A house that only the machine knows, with no roof of the city's on the spot, is taken away:
houses torn down since, site huts, containers, tents, lorries. By the same count, some fifty of the eight hundred may be there all the same.
The base map ends at the city's border: houses in Mölndal, beyond it, stay as they are.

ghosts.json: [x, y] in decimetres, the first corner of each such outline. Running it twice changes nothing. --find needs the houses as
build_city.py wrote them: it stops if those of the list are gone already.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack

LIST = pathlib.Path(__file__).with_name("ghosts.json")
EDGE, ROOF = .4, .3  # share of the outline with an edge of the city's within 2 m, and of the ground under a roof: below both nobody knows it
SOUTH, GAP = -2800, 250  # m: the border runs south of this north; what lies there within the city's outermost houses, GAP wide woods and all, is inside its map
# First corners of outlines that a landmark in src/ is built on, whose look somebody read off a photo, or that stand in the city's photo of 2025.
KEEP = {(-5380, -7846), (-31617, -36634), (-29711, -36370), (-12126, 3175), (-10849, -9796), (-9840, 1558), (-9700, 1472),
        (-9677, 1568), (-9239, 1891), (-8262, 1533), (-8237, 1313), (-8232, 1678), (-8134, 1603), (-7667, 7226),
        (-4855, 8899), (-2658, 8014), 
        (1578, 7864), (4929, -19969), (7692, -11392), (958, 10728), (13502, -7040),
        (10285, 21879), (12213, 23044), (12229, 23178), (12711, 23305), (12788, 21809)}

# Not on that list, because the city's base map still has them, but gone in its photo of 2025.
GONE = {(-3866, -15276),  # between Folkskolegatan and Brunnsgatan: a playground
        (2770, -10961), (-1844, -6237), (1043, -7874),  # Vasaparken along Engelbrektsgatan and beside the round library: lawn; Storgatan 1's yard: hedges and seats
        (2222, -4925),  # between Stora Teatern and the moat: an open-air stage in 2021, a floor of boards in 2025
        (7059, -21529),  # Chalmers' "Linsen": an older outline of the glass house, over the paving of the court
        (7197, -20354),  # a shed by the lecture halls: only the lane in 2025
        (3878, -24445),  # a part of Guldhedskyrkan drawn a second time
        (2731, -18520), (2851, -18706), (3196, -19043),  # the car park of the old hospital in Landala, with trees between the rows
        (2313, -12124),  # on the street before Aschebergsgatan 23
        (8793, -21857),  # east of Kopparbunken: gravel with parked trailers
        (-30510, 7597), (-37416, 14197),  # a kindergarten on Fyrväpplingsgatan, a house near Sunnerviksgatan (both still there in 2023)
        (-37967, -9540), (-36927, -9766), (-36326, -9943), (-36394, -9745), (-36349, -9706),  # pairs of garden sheds read as one house: districts/eriksberg-rows.js has the sheds
        (-26610, -25254), (-27008, -25216),  # two small houses in the school yard at Älvsborgsplan, gone on the air photo of 2025
        (10341, -18512),  # a shed in the yard of Johannebergsskolan: a small ball court lies there
        (-35927, -29875), (-36404, -29600),  # two long houses in Sanna: a building site
        (-28205, 8579), (-29052, 9262), (-27114, 8704),  # three small ones at Gropegårdsgatan, inside or between the works of today
        (-27282, 7900),  # and a box mostly inside one of them, where a bridge crosses the street
        (-7170, -18875),  # by Slottsskogsledet: bare earth and two bushes
        (-11599, -26236),  # a small round house by the big pond in Slottsskogen: a path in 2021, tables in 2025
        (-19279, -27521), (-19133, -27484), (-19254, -27396), (-19199, -27508),  # four sheds in the park's work yard, gone in 2025: src/features/landmarks/park-yard.js has what stands there
        (5212, 22704), (8014, 24262),  # in Brunnsbo: a paved bay for a car, a lawn
        }
GONE |= {  # T65
        (19302, -22555), (12091, -22980),  # Krokslätt: the shadow of a mast on the paving in front of a hall, and that of a house in its yard
        (13593, -22624),  # a garden with a tree there
        (17318, -17562), (17459, -17420), (17504, -17408), (17410, -17455),  # huts where the hotel's tower stands now: src/features/landmarks/the-book.js
}
GONE |= {(-16658, 23204)}  # T73, Slätta Damm: a parked car on the drive before the long terrace
GONE |= {  # T64, Krokslätt south of z 2300, once T53's: heights by guess, and no roof in the photo of 2025
        (12990, -23246),  # the lawn behind a villa, with the villa's shadow on it
        (10041, -26456),  # bare wood beside a car park
        (12464, -29532), (18557, -25018),  # paving under a tree; a vegetable bed
}
GONE |= {  # T43: no roof in the base map, and none in the photo of 2025
        (-8444, 7282), (-8361, 7424), (-7760, 7655),  # Kvillepiren: gravel, rows of piles, a car park
        (-3819, 8570), (-3315, 6292), (-2046, 10442), (-1713, 10418), (-1757, 9758),  # Frihamnen: a slab of concrete on the quay, gravel, open asphalt
        (-1602, 9299),  # and a fan of white paint
        (13420, 16222),  # by the silo on Ringön: gravel, containers and pipes
        (-9745, 18824),  # Kvillebäcken's dance floor has no walls and no roof: DANCE_FLOOR in src/yards/kvillebacken-dance.js
}
GONE |= {(-32916, -1312)}  # T28, between two slabs at Eriksberg: the residents' raised beds, src/yards/kyrkbyn-yards.js
# Outlines of something open that people walk through: a white frame of timber in front of Chalmers.
OPEN = {(4929, -19969)}

def find(data, raw):
    houses = json.loads((data / "buildings.json").read_text())["buildings"]
    listed = {tuple(p) for p in json.loads(LIST.read_text())} if LIST.exists() else set()
    if listed and len(listed & {tuple(b["r"][0][:2]) for b in houses}) < len(listed) / 2:
        sys.exit("--find: the houses of ghosts.json are gone from this data already, run build_city.py first")
    import numpy as np, pyproj, shapefile, shapely
    import pyarrow.parquet as pq
    kx, ky = 111_320 * math.cos(math.radians(57.7072)), 111_320
    local = lambda a: np.c_[(a[:, 0] - 11.9668) * kx, (a[:, 1] - 57.7072) * ky]
    rows = pq.read_table(raw / "buildings.parquet", columns=["geometry", "sources"]).to_pylist()
    maps = [shapely.make_valid(shapely.transform(shapely.from_wkb(r["geometry"]), local)) for r in rows]
    to_map = pyproj.Transformer.from_crs(3007, 4326, always_xy=True)
    lines = []
    for s in shapefile.Reader(str(raw / "city" / "byggnad_l.shp")).iterShapes():
        if len(s.points) < 2:
            continue
        a = local(np.c_[to_map.transform(*np.array(s.points).T[:2])])
        if abs(a[0]).max() < 6000:
            lines += [shapely.LineString(a[u:v]) for u, v in zip(s.parts, [*s.parts[1:], len(a)]) if v - u > 1]
    known, edges = shapely.STRtree(maps), shapely.STRtree(lines)
    covered = shapely.simplify(shapely.union_all(shapely.buffer(lines, GAP, quad_segs=2)), 5).buffer(-GAP + 10)
    out = []
    for b in houses:
        r = b["r"][0]
        p = shapely.make_valid(shapely.Polygon([(x / 10, y / 10) for x, y in zip(r[::2], r[1::2])]))
        over = [(maps[k].intersection(p).area, k) for k in known.query(p)]
        if not over or rows[max(over)[1]]["sources"][0]["dataset"] == "OpenStreetMap" or b.get("n") or tuple(r[:2]) in KEEP or p.centroid.y < SOUTH and not covered.intersects(p):
            continue
        if any(rows[k]["sources"][0]["dataset"] == "OpenStreetMap" and a > .1 * p.area for a, k in over):
            continue
        near = [lines[k] for k in edges.query(p.buffer(40))]
        ring = p.boundary
        close = shapely.union_all(near) if near else shapely.Point(1e6, 1e6)
        seen = np.mean(shapely.distance(close, shapely.line_interpolate_point(ring, np.arange(0, ring.length, 1.5))) < 2)
        roofs = shapely.union_all(list(shapely.polygonize([shapely.union_all(near)]).geoms)) if near else shapely.Polygon()
        if seen < EDGE and roofs.intersection(p).area < ROOF * p.area:
            out.append(r[:2])
    LIST.write_text("[" + ",\n".join(json.dumps(p) for p in sorted(out)) + "]\n")


def main(data, raw=None):
    if raw:
        find(data, raw)
    path, ghosts = data / "buildings.json", {tuple(p) for p in json.loads(LIST.read_text())} | GONE
    layer = json.loads(path.read_text())
    left = [b for b in layer["buildings"] if (at := tuple(b["r"][0][:2])) not in ghosts or b.get("n") and at not in GONE]
    print(f"{len(layer['buildings']) - len(left)} of {len(layer['buildings'])} buildings taken away")
    for b in left:
        if tuple(b["r"][0][:2]) in OPEN:
            b["c"] = "roof"
    layer["buildings"] = left
    pack.write_layer(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[3]) if sys.argv[2:3] == ["--find"] else None)
