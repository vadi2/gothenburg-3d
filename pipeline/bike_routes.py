"""The main cycle routes as they are today, for tests/bike-routes.mjs to follow (T49).

Usage: python3 -I pipeline/bike_routes.py osm.json tests/fixtures/bike-routes.json
osm.json is an answer of the Overpass API: QUERY below, for the box of public/data/meta.json. © OpenStreetMap contributors (ODbL).

Each route is the shortest way along real cycle paths between the places in ROUTES. Where the map has a hole between two paths,
over a kerb or a crossing that nobody drew, the route steps over it if it is short (JUMP): the cyclist does too.
"""
import collections, heapq, json, math, sys

QUERY = """[out:json][timeout:60];(way["highway"="cycleway"](BOX);way["bicycle"~"designated|yes"]["highway"~"path|footway|pedestrian|track|service"](BOX);way[~"^cycleway"~"."]["highway"](BOX););out body geom qt;"""
ORIGIN = (11.9668, 57.7072)  # as in build_city.py
M_LAT = 111_320.0
M_LON = M_LAT * math.cos(math.radians(ORIGIN[1]))
JUMP, JUMP_COST, SHARED_COST = 14, 6, 2.5  # m; a jump counts six times its length, a path that is only "yes" for bikes 2.5 times

# World x, z in metres.
ROUTES = {
    "Hisingsbron, west side": [(-415, -1350), (-82, -1046), (72, -819), (160, -680), (103, -545)],
    "Hisingsbron, east side": [(-254, -1447), (-58, -1062), (96, -836), (189, -701), (224, -616)],
    "River, south bank": [(-3250, 1640), (-1960, 700), (-880, 640), (-459, 59), (-270, -306), (137, -538), (455, -764), (915, -974)],
    "River, north bank": [(-2900, 130), (-1700, -80), (-1062, -882), (-394, -1091), (-183, -1189)],
    "Nya Allén": [(-880, 740), (-569, 796), (-153, 781), (314, 534), (655, 165)],
    "Vasagatan": [(-364, 1051), (-73, 1012), (168, 960), (431, 735)],
    "Linnégatan": [(-872, 858), (-923, 1133), (-874, 1428), (-873, 1822)],
    "Övre Husargatan": [(-357, 843), (-399, 1178), (-522, 1330), (-602, 1546), (-797, 1884)],
    "Södra Vägen": [(374, 486), (758, 830), (1023, 1091), (1210, 1195)],
    "Skånegatan": [(1066, 265), (1124, 598), (1152, 916), (1200, 1180)],
    "Hjalmar Brantingsgatan": [(-371, -1501), (-1302, -1518), (-1800, -1470), (-2840, -1216)],
    "Dag Hammarskjöldsleden": [(-797, 1896), (-886, 2431), (-1166, 2881), (-1519, 3334), (-1648, 4050)],
    "E6 through Gårda": [(1499, 24), (1569, 487), (1666, 1018)],
    "Mölndalsvägen": [(1523, 1746), (1653, 2000), (1902, 2399), (2160, 3036), (2356, 3420)],
    "Örgrytevägen": [(1237, 1125), (1502, 1085), (1811, 1057), (1915, 971)],
    "Älvsborgsbron, east side": [(-3960, 1520), (-3696, 2271), (-3590, 2368)],
    "Älvsborgsbron, west side": [(-3965, 1595), (-3746, 2262), (-3816, 2257)],
}


def main(source, target):
    ways = [e for e in json.load(open(source))["elements"] if e["type"] == "way" and "geometry" in e]
    at, name, edges = [], {}, collections.defaultdict(list)

    def node(g):
        key = (g["lon"], g["lat"])
        if key not in name:
            name[key] = len(at)
            at.append(((g["lon"] - ORIGIN[0]) * M_LON, -(g["lat"] - ORIGIN[1]) * M_LAT))
        return name[key]

    for w in ways:
        t, line = w["tags"], [node(g) for g in w["geometry"] if g]
        kind = "path" if t["highway"] == "cycleway" or t.get("bicycle") == "designated" else "shared"
        if any(k.startswith("cycleway") and v in ("lane", "track", "shared_lane", "opposite_lane") for k, v in t.items()):
            kind = "path"  # a lane along a street
        elif t.get("indoor") == "yes" or t.get("access") in ("no", "private") or t["highway"] not in ("cycleway", "path", "footway", "pedestrian", "track"):
            continue
        for a, b in zip(line, line[1:]):
            l = math.dist(at[a], at[b])
            for p, q in ((a, b), (b, a)):
                edges[p].append((q, l * (1 if kind == "path" else SHARED_COST), kind))
    cells = collections.defaultdict(list)
    for i in edges:
        cells[int(at[i][0] // JUMP), int(at[i][1] // JUMP)].append(i)

    def near(i):
        cx, cz = int(at[i][0] // JUMP), int(at[i][1] // JUMP)
        return ((j, math.dist(at[i], at[j]) * JUMP_COST + 4, "jump") for a in (-1, 0, 1) for b in (-1, 0, 1) for j in cells[cx + a, cz + b] if j != i and math.dist(at[i], at[j]) < JUMP)

    def way(a, b):
        best, back, queue = {a: 0}, {}, [(0, a)]
        while queue:
            d, i = heapq.heappop(queue)
            if i == b:
                break
            if d > best[i]:
                continue
            for j, cost, kind in (*edges[i], *near(i)):
                if d + cost < best.get(j, 1e9):
                    best[j], back[j] = d + cost, (i, kind)
                    heapq.heappush(queue, (d + cost, j))
        else:
            sys.exit(f"no way from {at[a]} to {at[b]}")
        out = []
        while b != a:
            i, kind = back[b]
            out.append((b, kind))
            b = i
        return out[::-1]

    nearest = lambda p: min((i for i in edges if any(k == "path" for *_, k in edges[i])), key=lambda i: math.dist(at[i], p))
    routes = []
    for title, places in ROUTES.items():
        stops = [nearest(p) for p in places]
        line, kinds = [stops[0]], []
        for a, b in zip(stops, stops[1:]):
            for i, kind in way(a, b):
                line.append(i)
                kinds.append(kind)
        length = lambda want: sum(math.dist(at[a], at[b]) for a, b, k in zip(line, line[1:], kinds) if k in want)
        # p: the line in decimetres, x east, y north, like every layer; k: per piece, 0 a cycle path, 1 shared with others, 2 stepped over
        routes.append({"n": title, "p": [v for i in line for v in (round(at[i][0] * 10), round(-at[i][1] * 10))], "k": "".join(str(("path", "shared", "jump").index(k)) for k in kinds)})
        print(f"{title:26} {length(('path', 'shared', 'jump')) / 1000:5.2f} km, {length(('shared',)):4.0f} m shared, {length(('jump',)):3.0f} m stepped over; stops off by", *(round(math.dist(at[s], p)) for s, p in zip(stops, places)))
    json.dump({"source": "© OpenStreetMap contributors (ODbL), pipeline/bike_routes.py", "routes": routes}, open(target, "w"), separators=(",", ":"), ensure_ascii=False)


main(*sys.argv[1:3])
