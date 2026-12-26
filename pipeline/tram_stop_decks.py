"""The platforms of the two tram stops that lie high on a viaduct, as footways beside the tracks, the ways up to them and their shelters (T10).

Usage: python3 -I pipeline/tram_stop_decks.py [DATA_DIR]   (default: public/data)
Eketrägatan and Hjalmar Brantingsgatan, the stop by the footbridge at (-1290, -1486), had none: the map knows a stop only as a point, and the viaduct
was as wide as its tracks. Both ends and the width are read off the city's aerial photo of 2025. As bridges on the first level they get the height of the
tracks (src/bridges/raised.js); src/features/tram-platforms.js lays the raised platform, the sign and the shelter on them. The stairs and paths that led to the
stop ran into the tracks: here they end on the platforms. Running it twice changes nothing.
"""
import json, math, pathlib, sys

OFF, WIDE = 28.5, 27  # dm from the middle of the track to that of the platform; its width: the railing stands 4.2 m from the track
# A point on the track, the side of the platform in the direction of rising x (1: left, north), and the platform's own ends: the joints with the ways that lead to it.
PLATFORMS = [
    ((-28338, 12406), 1, (-28572, 12379), (-28261, 12454)),   # Eketrägatan, trams to the west
    ((-28333, 12361), -1, (-28554, 12279), (-28081, 12393)),  # and to the city
    ((-12902, 14886), 1, (-13148, 14917), (-12553, 14928)),   # by the footbridge, trams to the west
    ((-12893, 14845), -1, (-13150, 14822), (-12553, 14830)),  # and to the city
]
MOVED = [  # a line as the map has it -> as it is on the photo
    ([-28516, 12274, -28568, 12254, -28618, 12248, -28631, 12258, -28633, 12274, -28570, 12295, -28554, 12299],
     [-28516, 12274, -28568, 12251, -28618, 12238, -28634, 12242, -28636, 12258, -28570, 12275, -28554, 12279]),
    ([-28564, 12436, -28665, 12396, -28658, 12370, -28590, 12389, -28572, 12380], [-28564, 12436, -28665, 12396, -28659, 12358, -28590, 12375, -28572, 12379]),
    ([-28105, 12506, -28261, 12452, -28311, 12438], [-28105, 12506, -28261, 12454]),
    ([-28254, 12579, -28223, 12566, -28141, 12441, -28093, 12361, -28087, 12347, -28075, 12342, -28057, 12345, -27960, 12383, -27954, 12395, -27957, 12404, -27970, 12410, -28079, 12402],
     [-28254, 12579, -28223, 12566, -28141, 12441, -28093, 12361, -28087, 12347, -28075, 12342, -28057, 12345, -27960, 12383, -27954, 12395, -27957, 12404, -27970, 12408, -28081, 12393]),
]
REPLACED = [[-28554, 12299, -28477, 12319], [-28079, 12402, -28167, 12396]]  # pieces of path between the rails that a platform takes the place of


# The shelters as on the photo: the middle of the long side in x, in the order of PLATFORMS. The map had one of them, half in the way of the trams.
SHELTERS, LONG, DEEP, BACK, HIGH = (-28373, -28349, -12852, -12873), 105, 16, 39, 31  # dm; BACK: from the track to the back wall
OLD_SHELTER = [-28305, 12346, -28400, 12322, -28404, 12337, -28308, 12361]


def track_at(segs, at):
    return next((s["p"] for s in segs if s["t"] == "rail" and s["c"] == "tram" and any(tuple(s["p"][i:i + 2]) == at for i in range(0, len(s["p"]), 2))), None)


def beside(track, side, a, b):
    """The line OFF to that side of the track, from a to b."""
    pts, out = [track[i:i + 2] for i in range(0, len(track), 2)], []
    if pts[0][0] > pts[-1][0]:
        pts.reverse()
    for p, q, r in zip(pts, pts[1:], pts[2:]):
        dx, dy = r[0] - p[0], r[1] - p[1]
        n = math.hypot(dx, dy)
        x, y = q[0] - dy / n * OFF * side, q[1] + dx / n * OFF * side
        if a[0] + 20 < x < b[0] - 20:
            out += [round(x), round(y)]
    return [*a, *out, *b]


def laid(segs):
    """The segments with the four platforms and the ways up as they are."""
    new = {tuple(line) for _, line in MOVED}
    for s in segs:
        for old, line in MOVED:
            if s["p"] == old:
                s["p"] = line
        if tuple(s["p"]) in new and s["c"] == "steps":
            s["lv"] = 1
    slots = [i for i, s in enumerate(segs) if s["p"] in REPLACED]  # used again, so that no segment behind them gets another number
    have = {tuple(s["p"]) for s in segs}
    if missing := [n for n in new if n not in have]:
        print(f"tram_stop_decks: {len(missing)} ways up to a platform are not where they were: {missing}")
    for at, side, a, b in PLATFORMS:
        track = track_at(segs, at)
        if not track:
            print(f"tram_stop_decks: no track at {at}")
            continue
        line = beside(track, side, a, b)
        if tuple(line) in have:
            continue
        platform = {"t": "road", "c": "footway", "p": line, "br": 1, "lv": 1, "w": WIDE, "s": 1}
        if slots:
            segs[slots.pop(0)] = platform
        else:
            segs.append(platform)
    return segs


def roofed(buildings, segs):
    """The buildings with the four shelters, the new ones right behind the old: see pack.py on "new"."""
    rings = []
    for (at, side, *_), x in zip(PLATFORMS, SHELTERS):
        t = track_at(segs, at)
        i = next(i for i in range(0, len(t) - 2, 2) if min(t[i], t[i + 2]) <= x <= max(t[i], t[i + 2]))
        (ax, ay), (bx, by) = sorted((t[i:i + 2], t[i + 2:i + 4]))
        n = math.hypot(bx - ax, by - ay)
        ux, uy, y = (bx - ax) / n, (by - ay) / n, ay + (by - ay) * (x - ax) / (bx - ax)
        corners = [(LONG / 2, BACK - DEEP), (-LONG / 2, BACK - DEEP), (-LONG / 2, BACK), (LONG / 2, BACK)]
        rings.append([round(v) for l, o in corners for v in (x + ux * l - uy * o * side, y + uy * l + ux * o * side)])
    at = next((i for i, b in enumerate(buildings) if b["r"][0] == OLD_SHELTER), None)
    if at is None:
        if not any(b["r"][0] == rings[1] for b in buildings):
            print("tram_stop_decks: the shelter of Eketrägatan is not where it was")
        return buildings
    first, *more = [{"r": [r], "h": HIGH, "c": "shelter"} for r in (rings[1], rings[0], *rings[2:])]
    return [*buildings[:at], first, *({**b, "new": 1} for b in more), *buildings[at + 1:]]


if __name__ == "__main__":
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
    import pack
    data = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data")
    roads, houses = [json.loads((data / f"{name}.json").read_text(encoding="utf-8")) for name in ("roads", "buildings")]
    roads["segments"] = laid(roads["segments"])
    houses["buildings"] = roofed(houses["buildings"], roads["segments"])
    pack.write_layer(data / "roads.json", roads)
    pack.write_layer(data / "buildings.json", houses)
