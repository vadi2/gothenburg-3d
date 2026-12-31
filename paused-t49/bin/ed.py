import re,pathlib
def sub(f,*prs):
    p=pathlib.Path(f);t=p.read_text()
    for a,b in prs:
        assert t.count(a)==1,(f,a,t.count(a)); t=t.replace(a,b)
    p.write_text(t)
sub('pipeline/path_edges.py',
("Usage: python3 -I pipeline/path_edges.py data-raw public/data     moves them in place\n","Usage: python3 -I pipeline/path_edges.py data-raw public/data     moves them in place, once: from the roads.json and furniture.json of before, a second run moves some 300 of them again, by up to 2 m\n"),
("the path goes behind it. Everywhere else it stays.","the path goes behind it. Everywhere else it stays, and it never goes nearer to a house than to touch it."),
("from cycle_paths import CARS, Lines, line_of\n","from cycle_paths import CARS, Lines, line_of\nfrom street_room import outlines\n"),
("def fix(segs, kerbs, slid=None):","def fix(segs, kerbs, buildings, slid=None):"),
("    plans = {}\n","    walls = Lines([ring for q in outlines(buildings) if q.area > path_room.SMALL for ring in q.boundary.geoms] if False else walls_of(buildings))\n    plans = {}\n"),
("            plans[k] = line, at, rows, path_room.steps(want, [None] * len(want))\n","            plans[k] = line, at, rows, path_room.steps(want, [room(walls, (p.x, p.y, *left), half) for p, left in rows])\n"),
("def median(near):",'''def room(walls, mark, half):
    """How far the path can move to its right (below 0) and to its left before it touches a house. No way towards one that it touches now."""
    l, r = (walls.beside(mark, side, half + path_room.FAR) or half + path_room.FAR for side in (1, -1))
    return min(0, half - r), max(0, l - half)


def median(near):'''),
("roads, furniture = (json.loads((folder / f\"{name}.json\").read_text(encoding=\"utf-8\")) for name in (\"roads\", \"furniture\"))","roads, furniture, houses = (json.loads((folder / f\"{name}.json\").read_text(encoding=\"utf-8\")) for name in (\"roads\", \"furniture\", \"buildings\"))"),
("encoding=\"utf-8\")), slid)\n    take","encoding=\"utf-8\")), houses[\"buildings\"], slid)\n    take"))
t=pathlib.Path('pipeline/path_edges.py');x=t.read_text()
x=x.replace("[ring for q in outlines(buildings) if q.area > path_room.SMALL for ring in q.boundary.geoms] if False else walls_of(buildings)","[q.boundary for q in outlines(buildings) if q.area > path_room.SMALL]")
t.write_text(x)
sub('pipeline/build_city.py',("path_edges.fix(segs, layout[1], slid)","path_edges.fix(segs, layout[1], blds, slid)"))
sub('src/features/roads.js',
("        const top = isPath ? PATH_Y : (s.c === 'cycleway' ? CYCLE_Y : ROAD_Y) + y;","        const climbs = !s.br && (s.c === 'cycleway' || (s.c === 'path' && !!s.w)); // a path for bikes, also one of slabs or gravel: by a kerb it lies ctx.pathRise higher\n        const top = climbs ? CYCLE_Y : isPath ? PATH_Y : (s.c === 'cycleway' ? CYCLE_Y : ROAD_Y) + y;"),
("        // climbs: a path for bikes, also one of slabs: by a kerb it lies ctx.pathRise higher.\n",""),
("climbs: !s.br && (s.c === 'cycleway' || (s.c === 'path' && !!s.w)) };","climbs };"),
("seg.climbs && rise","climbs && rise"))
sub('docs/reference/bike-paths.md',
("- A cycle path paved with slabs (13 km, among them Linnégatan's) is a \"path\" with a width in `roads.json`. It rises to the height of the pavement like one of asphalt.","- A cycle path of slabs (5 km, among them Linnégatan's) or gravel (8 km) is a \"path\" with a width in `roads.json`. By a kerb it rises like one of asphalt (`src/core/path-rise.js`)."))
