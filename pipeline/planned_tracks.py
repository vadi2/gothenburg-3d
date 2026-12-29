"""Leaves out the tramways that the map already has, but the city does not, and three disused railway tracks, and puts right ten others: two in a tunnel, seven at Olskroken (T24), one on Ringön;
and adds the tramway that the map has only as a street (T10).

Usage: python3 -I pipeline/planned_tracks.py [DATA_DIR]   (default: public/data)
The map draws the tramways as railways without a gauge, right over the streets of today. None can be seen on the city's aerial photo of 2025, and none was in
use in December 2026: Engelbrektsgatan was being built, to open in 2027 or 2028; Brunnsbo is planned for 2029, the tunnel from Lindholmen to
Linnéplatsen for 2039. Other railways of the same class are real: sidings, tracks in quays, Västlänken. When one of these opens, take its line out here.
build_city.py calls without(); running it twice changes nothing.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out

NEAR = 10  # dm between the end of a track here and in the map
# Both ends of every track, in decimetres.
ABSENT = [
    # Lindholmen to Eriksberg, and round the turning loop at Lindholmen
    (-18562, 616, -37417, -7787), (-18615, 577, -20387, 685), (-19105, 145, -19324, 622), (-19070, 141, -19286, 654), (-17840, 564, -19070, 141), (-17766, 601, -19105, 145),
    # Lindholmen to Linnéplatsen: the way down, the tunnel under the river, and the way up
    (-19105, 145, -19280, -627), (-19070, 141, -19245, -635), (-19280, -627, -8653, -18946), (-19245, -635, -8638, -18910), (-8653, -18946, -8745, -21987), (-8638, -18910, -8708, -21947),
    (-8575, -20999, -8802, -21427), (-8532, -21018, -8762, -21440), (-8496, -20814, -8625, -20277), (-8544, -20830, -8666, -20254),
    # Engelbrektsgatan
    (7784, -8559, 7781, -8179), (7774, -8139, 7757, -8583), (11051, -5412, 7421, -8520), (7407, -8571, 11085, -5408), (10764, -5833, 11125, -5978), (11160, -5974, 10736, -5812),
    # Hjalmar Brantingsplatsen to Brunnsbo, along Backavägen
    (-7074, 12902, -5777, 14707), (-7052, 12858, -5812, 14752), (-7019, 14819, 4743, 25381), (4687, 25381, -7089, 14789),
    # Abandoned, at Slakthusgatan: bare gravel on the photo; the game laid it on the ground below the railway bridge
    (22608, 25191, 22630, 25381),
    # Disused, at Olskroken: a loading yard and a drive on the photo
    (20314, 15497, 20349, 15519), (21159, 17482, 20588, 15824),
]
# Both ends as above, and what is true of that track.
CORRECT = [
    # Olskroken, opened since the map had them as being built: without a gauge the game laid those of the viaduct on the ground below it, and hung no wires over any
    *((at, {"c": "standard_gauge"}) for at in ((17042, 12381, 19962, 15028),
        (19595, 14268, 18008, 13077),
        (19403, 14575, 19934, 15062),
        (19373, 14610, 19962, 15028),
        (21357, 16968, 17053, 12329),
        (21385, 17064, 21357, 16968),
        (19962, 15028, 21357, 16968))),
    ((4870, 4813, 5280, 5000), {"tu": 1, "lv": -1}),                # crossovers between the two tunnels of Västlänken at the Central Station
    ((5292, 4955, 4858, 4867), {"tu": 1, "lv": -1}),
    # Ringön: the siding along Järnmalmsgatan is gone west of the corner of Manufakturgatan; growing beds stand there on the photo of 2025
    ((5068, 16078, 2948, 14702), {"p": [5068, 16078, 4618, 15803, 4047, 15454, 3785, 15293]}),
]

# Overture knows a way that is both a tramway and a lane for buses only as a road. These are all of them (OpenStreetMap's ways with railway=tram and highway, 26 December).
# Their lines are the lanes', with about 3 m to the other track and bent gently where they join. The first is the track along Järntorget towards Stenpiren.
MISSING = [
    [-7772, -7718, -7753, -7630, -7742, -7575, -7727, -7514, -7717, -7473, -7698, -7398, -7684, -7351, -7651, -7253, -7610, -7141, -7533, -6925,
     -7487, -6795, -7462, -6727, -7429, -6632, -7366, -6456, -7273, -6204, -7249, -6141, -7203, -6014],
    # Stampgatan to Ullevigatan, the track to the west
    [5881, 443, 5850, 440, 5800, 440, 5749, 441, 5554, 440, 5359, 437, 5212, 434, 5050, 428, 4932, 424],
    # its switch by the canal's bend
    [4932, 424, 4880, 427, 4823, 433, 4778, 439, 4741, 444, 4673, 456],
    # past the station to Drottningtorget
    [4673, 456, 4479, 489, 4404, 499, 4286, 514, 4227, 521, 4100, 532, 3791, 565, 3670, 574, 3625, 575, 3589, 575, 3531, 572, 3495, 567, 3459, 560, 3413, 549, 3365,
     537],
    [3365, 537, 3318, 523],
    # Norra Hamngatan, to Brunnsparken
    [3318, 523, 3225, 499, 3126, 471, 3004, 433, 2940, 412, 2869, 392, 2762, 363, 2367, 245, 1818, 80, 1660, 32, 1200, -103, 1031, -147, 951, -170, 911, -181, 891, -188, 871, -196, 851, -206, 831, -218],
    # and back
    [888, -232, 908, -222, 928, -213, 948, -206, 978, -196, 1028, -182, 1350, -94, 1584, -26, 1716, 12, 1763, 25, 2811, 339],
]


def without(segs):
    """The segments that are there today, put right, with the tramways that are missing. A tunnel is cut off from the tracks before and after it, so each of the three is listed."""
    ends = lambda s: (*s["p"][:2], *s["p"][-2:])
    near = lambda a, b: math.dist(a[:2], b[:2]) <= NEAR and math.dist(a[2:], b[2:]) <= NEAR
    kept = [s for s in segs if not (s["t"] == "rail" and s["c"] == "unknown" and any(near(ends(s), p) for p in ABSENT))]
    gone = len(segs) - len(kept)
    if 0 < gone < len(ABSENT):
        print(f"planned_tracks: only {gone} of {len(ABSENT)} tracks are where they were; look for the others")
    for at, right in CORRECT:
        found = [s for s in kept if s["t"] == "rail" and (near(ends(s), at) or s["p"] == right.get("p"))]
        if len(found) != 1:
            print(f"planned_tracks: {len(found)} tracks at {at}, not 1")
        for s in found:
            s.update(right)
    trams = [s for s in kept if s["t"] == "rail" and s["c"] == "tram"]
    for line in MISSING:
        if any(near(ends(s), (*line[:2], *line[-2:])) for s in trams):
            continue
        joined = [min((s["p"][k:k + 2] for s in trams for k in (0, len(s["p"]) - 2)), key=lambda q: math.dist(q, end)) for end in (line[:2], line[-2:])]
        if any(math.dist(a, b) > NEAR for a, b in zip(joined, (line[:2], line[-2:]))):
            print(f"planned_tracks: no track to join at an end of {line[:2]} to {line[-2:]}")
        else:
            kept.append({"t": "rail", "c": "tram", "p": [*joined[0], *line[2:-2], *joined[1]]})
    return kept


if __name__ == "__main__":
    import pack
    path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data") / "roads.json"
    layer = json.loads(path.read_text())
    before = len(layer["segments"])
    layer["segments"] = without(layer["segments"])
    print("tracks:", len(layer["segments"]) - before, "more than before")
    pack.write_layer(path, layer)
