"""Leaves out roads and railways that are still being built, where they lie on top of a highway in use (T24).

The map (OpenStreetMap through Overture) already holds junctions of the future next to the ones of today: at
Brunnsbomotet two versions of Lundbyleden crossed each other on the ground. A building site whose lines cross a
motorway or trunk road in use is left out whole. Everything else marked as under construction stays: some of it has
opened since, some is the only street to houses that already stand, and tunnels are not seen.
"""
import shapely
from shapely.ops import substring

HIGHWAYS = {"motorway", "trunk"}
END = 3.0    # m from its end within which a line that touches a highway joins it, instead of crossing it
JOINED = 1.0 # m between lines of the same building site


def flags(r):
    return [(f.get("values") or [], f.get("between")) for f in (r.get("road_flags") or []) + (r.get("rail_flags") or [])]


def ids(records):
    """records: [(row of the map, its line in metres), ...]. Returns the ids of those to leave out."""
    use, site = [], []
    for r, g in records:
        if r["subtype"] not in ("road", "rail"):
            continue
        has = lambda flag: any(flag in values for values, _ in flags(r))
        if has("is_under_construction"):
            if not has("is_tunnel"):
                site.append((r["id"], g))
        elif r.get("class") in HIGHWAYS and r["subtype"] == "road":
            whole = g
            for values, between in flags(r):
                if "is_tunnel" in values or "is_bridge" in values:
                    a, b = between or (0, 1)
                    g = shapely.difference(g, shapely.buffer(substring(whole, a or 0, 1 if b is None else b, normalized=True), 0.1))
            if not g.is_empty:
                use.append(g)
    tree, out, seen = shapely.STRtree([g for _, g in site]), set(), set()
    highways = shapely.STRtree(use)

    def crosses(g):
        if g.length <= 2 * END:
            return False
        inner = substring(g, END, g.length - END)
        return any(use[i].boundary.distance(p) > END for i in highways.query(inner, "intersects")
                   for p in shapely.get_parts(inner.intersection(use[i])))

    for first in range(len(site)):
        if first in seen:
            continue
        seen.add(first)
        group, todo = [], [first]
        while todo:
            i = todo.pop()
            group.append(i)
            for j in tree.query(site[i][1], "dwithin", JOINED):
                if j not in seen:
                    seen.add(j)
                    todo.append(j)
        if any(crosses(site[i][1]) for i in group):
            out.update(site[i][0] for i in group)
    return out
