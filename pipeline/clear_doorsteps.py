"""Move street corners that the map puts on somebody's doorstep, so that cars don't drive through a portico (T23).

Usage: python3 -I pipeline/clear_doorsteps.py public/data/roads.json           move them in place
       python3 -I pipeline/clear_doorsteps.py public/data/roads.json --check   exit 1 if any still has to move

The street round Gustaf Adolfs torg is mapped 1.5 to 4 m from the walls of the exchange (Börsen) and the town hall (Rådhuset), where
their steps are. Side streets and paths keep their own line and are extended to the new corner, so all stay joined. build_city.py calls
fix(); after running this by hand, run pack.py too.
"""
import json, pathlib, sys

STREET = "Gustaf Adolfs Torg"
# From the map -> to, in dm. The new line runs about 7 m from both fronts; the street is 5 m wide and the steps reach some 4 m.
MOVE = {
    (-526, 93): (-478, 52),     # corner between the two buildings
    (343, 343): (356, 296),     # east end of the exchange
    (-336, -533): (-312, -526),  # canal end of the town hall
}


def fix(segs):
    """Returns the number of points moved or added."""
    changes = 0
    for s in segs:
        if s["t"] != "road":
            continue
        p = s["p"]
        if s.get("n") == STREET:
            for i in range(0, len(p), 2):
                if (p[i], p[i + 1]) in MOVE:
                    p[i : i + 2] = MOVE[p[i], p[i + 1]]
                    changes += 1
            continue
        if (p[0], p[1]) in MOVE:
            p[:0] = MOVE[p[0], p[1]]
            changes += 1
        if (p[-2], p[-1]) in MOVE:
            p += MOVE[p[-2], p[-1]]
            changes += 1
    return changes


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1])
    data = json.loads(path.read_text(encoding="utf-8"))
    changes = fix(data["segments"])
    print(f"{changes} points moved or added")
    if "--check" in sys.argv:
        sys.exit(1 if changes else 0)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
