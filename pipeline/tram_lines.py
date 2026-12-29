"""The tram lines: where each of them runs, both ways, for src/features/trams/lines.js, which puts them on the game's tracks.

    python3 -I pipeline/tram_lines.py          asks OpenStreetMap (Overpass) once and keeps the answer in data-raw/tram-lines.json

Writes public/data/tram-lines.json: {"date", "lines": [{"n": number, "box", "ink": colours of the number, "ways": [{"to": what the sign says, "p": [x, y, ...]},
and the same the other way]}], "tunnels": [[x, y, ...], ...]: where a line goes on out of sight between two tracks of beyond-rails.json, below the ground or outside the land, "platforms": [[x, y, "B2"], ...]: where trams stop,
with the letter of the platform}, in decimetres, x to the east and y to the north, in the direction of travel. A line ends where it leaves the land that the game has for good. `node tests/tram-lines.mjs` says where the game's tracks do not let a line through.

A line is the shortest way over the tracks of its relation from its first stop to its last: some relations go on into the turning loop behind the last stop, and
one (52774) has both tracks of the line to Angered. A line that runs through a place twice would need more than that; none does.
Lines, ends, colours and what is closed: docs/reference/trams-and-tracks.md.
"""
import heapq, json, math, pathlib, urllib.parse, urllib.request

import shapely
import shapely.ops

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / "data-raw/tram-lines.json", ROOT / "public/data/tram-lines.json"
ORIGIN = (11.9668, 57.7072)
M_LAT = 111_320.0
M_LON = M_LAT * math.cos(math.radians(ORIGIN[1]))
LAND = (-6580, -6730, 6350, 5140)  # m: west, south, east, north; the edge of the land (public/data/outskirts.bin)
JOINS = 3  # m that a line may be off the end of a track
# Turning loops that no line's own way shows, [(x, z in m), ...] in the direction of travel, from a point of a track or tunnel to one of another: through the house in Mölndal, and out of sight below Frölunda torg, where line 8 ends (a guess).
LOOPS = [
    [(3003.7, 5848.1), (2995.4, 5857), (2986.3, 5866.4), (2981, 5873.2), (2977.6, 5881.5), (2976.2, 5891.1), (2977.8, 5897.7), (2983.2, 5907), (2987, 5910.6), (2992.2, 5914.2), (2997.3, 5916.2)],
    [(-3357.7, 6125.8), (-3372, 6139), (-3388, 6146), (-3401, 6158), (-3402, 6172), (-3390, 6179), (-3378, 6172), (-3371, 6156), (-3365, 6142), (-3354.4, 6130.4)],
]
FINE = 0.5  # m that the line may be off after points are left out
SERVER = "https://overpass.kumi.systems/api/interpreter"

# Number: colours of the number's box and of the number, then the two relations and what the sign says on each.
LINES = {
    1: ("#f4f4f0", "#15181b", (5455642, "Östra Sjukhuset"), (5455643, "Tynnered")),
    2: ("#fddd04", "#15181b", (2413519, "Högsbotorp"), (53646, "Biskopsgården")),
    3: ("#0079c2", "#ffffff", (2413521, "Kålltorp"), (52612, "Marklandsgatan")),
    4: ("#00a261", "#ffffff", (2413520, "Angered"), (52774, "Mölndal")),
    5: ("#eb1923", "#ffffff", (2184933, "Östra Sjukhuset"), (2181885, "Länsmansgården")),
    6: ("#fa8719", "#15181b", (2213139, "Kortedala"), (2213138, "Länsmansgården")),
    7: ("#7d4313", "#ffffff", (2247615, "Bergsjön"), (2243292, "Tynnered")),
    8: ("#872387", "#ffffff", (2413330, "Angered"), (54313, "Frölunda")),
    9: ("#b9e2f8", "#15181b", (2418222, "Angered"), (54041, "Kungssten")),
    10: ("#b4e16e", "#15181b", (2413329, "Lindholmen"), (55371, "Guldheden")),
    11: ("#231f20", "#ffffff", (2418221, "Bergsjön"), (52448, "Saltholmen")),
    12: ("#57b9a8", "#15181b", (19977485, "Lindholmen"), (19977486, "Mölndal")),
}


def fetch():
    if not RAW.exists():
        ids = ",".join(str(way[0]) for line in LINES.values() for way in line[2:])
        ask = urllib.parse.urlencode({"data": f"[out:json][timeout:100];relation(id:{ids})->.r;.r out body;way(r.r);out body geom;node(r.r);out body;"}).encode()
        answer = urllib.request.urlopen(urllib.request.Request(SERVER, ask, {"User-Agent": "map-script"}), timeout=120).read()
        RAW.parent.mkdir(exist_ok=True)
        RAW.write_bytes(answer)
    return json.loads(RAW.read_text(encoding="utf-8"))


def place(o):
    return round((o["lon"] - ORIGIN[0]) * M_LON, 2), round((o["lat"] - ORIGIN[1]) * M_LAT, 2)


def through(ways, start, end):
    """The shortest way from one place to the other over these tracks."""
    on = {}
    for p, both in ways:
        for q in (p, p[::-1]) if both else (p,):
            for a, b in zip(q, q[1:]):
                on.setdefault(a, []).append(b)
    best, todo = {start: (0, None)}, [(0, start)]
    while todo:
        d, a = heapq.heappop(todo)
        if a == end:
            break
        for b in on.get(a, ()):
            if d + math.dist(a, b) < best.get(b, (math.inf,))[0]:
                best[b] = d + math.dist(a, b), a
                heapq.heappush(todo, (best[b][0], b))
    if end not in best:
        return None
    out = [end]
    while best[out[-1]][1]:
        out.append(best[out[-1]][1])
    return out[::-1]


def route(relation, ways, nodes):
    parts = [([place(o) for o in ways[m["ref"]]["geometry"]], ways[m["ref"]]["tags"].get("oneway") != "yes") for m in relation["members"] if m["type"] == "way" and m["role"] != "platform"]
    every = {q for p, _ in parts for q in p}
    stops = [min(every, key=lambda q: math.dist(q, place(nodes[m["ref"]]))) for m in relation["members"] if m["type"] == "node"]
    found = [r for a, b in ((stops[0], stops[-1]), (stops[-1], stops[0])) if (r := through(parts, a, b))]
    if not found:
        raise SystemExit(f"{relation['id']} {relation['tags'].get('name')}: no way through from {stops[0]} to {stops[-1]}")
    return min(found, key=lambda r: sum(math.dist(*ab) for ab in zip(r, r[1:])))


def below(line, tracks, city):
    """{(end of one track, beginning of the next): the way between them} for every tunnel of this line: where it comes to the end of a track and another one goes on further along.
    city: the box whose tracks are in roads.json; whatever runs into it goes on there."""
    at = lambda x, y: (line.distance(q := shapely.Point(x / 10, y / 10)) < JOINS, line.project(q))
    begins = {tuple(p[:2]) for p in tracks}
    ends = [(d, p) for p in tracks if tuple(p[-2:]) not in begins and (d := at(*p[-2:]))[0] and at(*p[-4:-2])[1] < d[1]]
    starts = sorted((at(*p[:2])[1], p) for p in tracks if at(*p[:2])[0] and at(*p[2:4])[1] > at(*p[:2])[1])
    out = {}
    for (_, d), p in ends:
        after = next(((e, q) for e, q in starts if e > d + 1), None)
        if not after:
            continue
        e, q = after
        half = line.interpolate((d + e) / 2)
        if city.contains(half) or min(shapely.LineString(zip(*[(v / 10 for v in t[k::2]) for k in (0, 1)])).distance(half) for t in tracks) < JOINS:
            continue
        middle = [round(v * 10) for c in shapely.ops.substring(line, d + 2, e - 2).simplify(FINE).coords for v in c]
        out[(*p[-2:], *q[:2])] = [*p[-2:], *middle, *q[:2]]
        print(f"      tunnel of {e - d:.0f} m from {p[-2] / 10:.0f}, {-p[-1] / 10:.0f} to {q[0] / 10:.0f}, {-q[1] / 10:.0f}")
    return out


def main():
    raw = fetch()
    by = lambda kind: {e["id"]: e for e in raw["elements"] if e["type"] == kind}
    relations, ways, nodes = by("relation"), by("way"), by("node")
    inside = shapely.box(*LAND)
    lines, tunnels = [], {}
    west, south, east, north = json.loads((ROOT / "public/data/meta.json").read_text())["extent_m"]
    city = shapely.box(west - 1, south - 1, east + 1, north + 1)
    tracks = [t["p"] for t in json.loads((ROOT / "public/data/beyond-rails.json").read_text())["tracks"] if t["c"] == "tram"]
    for n, (box, ink, *both) in LINES.items():
        out = []
        for ref, to in both:
            whole = shapely.LineString(route(relations[ref], ways, nodes))
            on = sorted(whole.project(shapely.Point(q)) for part in shapely.get_parts(whole.intersection(inside)) for q in part.coords)
            cut = shapely.ops.substring(whole, on[0], on[-1])  # the line to Bergsjön leaves the land and comes back
            p = [round(v * 10) for q in cut.simplify(FINE).coords for v in q]
            tunnels.update(below(cut, tracks, city))
            out.append({"to": to, "p": p})
            print(f"{n:3} to {to:16} {cut.length / 1000:5.1f} of {whole.length / 1000:5.1f} km, {len(p) // 2} points")
        lines.append({"n": n, "box": box, "ink": ink, "ways": out})
    points = {tuple(p[i:i + 2]) for p in (*tracks, *tunnels.values()) for i in range(0, len(p), 2)}
    for loop in LOOPS:
        first, *middle, last = [(round(x * 10), round(-z * 10)) for x, z in loop]
        first, last = (min(points, key=lambda q: math.dist(p, q)) for p in (first, last))
        tunnels[*first, *last] = [v for q in (first, *middle, last) for v in q]
    text = ",\n".join(json.dumps(line, ensure_ascii=False, separators=(",", ":")) for line in lines)
    platforms = sorted({(*(round(v * 10) for v in place(o)), o["tags"]["ref"]) for o in nodes.values() if "ref" in o.get("tags", ()) and inside.contains(shapely.Point(place(o)))})
    date = raw["osm3s"]["timestamp_osm_base"][:10]
    OUT.write_text(f'{{"source":"OpenStreetMap, ODbL","date":"{date}","lines":[\n{text}\n],\n"tunnels":{json.dumps([tunnels[k] for k in sorted(tunnels)], separators=(",", ":"))},\n"platforms":{json.dumps(platforms, separators=(",", ":"))}}}\n', encoding="utf-8")
    print(OUT.stat().st_size, "bytes")


main()
