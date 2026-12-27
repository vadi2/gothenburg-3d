"""Houses of Landala and Landala Egnahem that the map draws beside their place (T59). Most villas stood 1 to 2.5 m too far south, two long blocks at Kapellgången 4 m.

Usage: python3 -I pipeline/shift_houses.py public/data   (after missing_houses.py; twice changes nothing)

SHIFT, in decimetres, x east and y north: first corner of the outline as the map has it -> how far the house moves. The outline keeps its form. Found by laying each group of
houses that touch over the roof edges of the city's base map (Baskarta, CC0) and taking the place where most of it lies on them. The keys of roofs.json go with the houses; the places of
their looks in src/buildings/districts/ (landala.js, landala-town.js, landala-roofs.js) and the chapel in src/features/landmarks/landala.js were moved with them by hand.
Three villas on Skjutbanegatan, 498 to 535 m east, went less than half their way: the street lies too far south as well, and would run along their walls.
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack

SHIFT = {
    (2824, -22215): (2, 22), (2831, -22338): (0, 18), (3137, -23437): (2, 10), (3701, -23664): (0, 12), (3633, -23523): (0, 12), (3495, -23496): (-2, 12),
    (3392, -23423): (-2, 12), (3809, -23259): (0, 10), (3883, -23298): (0, 10), (3641, -23243): (-2, 15), (3606, -23084): (-2, 15), (3397, -22936): (-2, 12),
    (3439, -23081): (-2, 12), (3113, -22996): (2, 12), (3499, -22644): (0, 12), (3511, -22796): (0, 12), (3607, -22902): (8, 25), (3694, -22953): (8, 25),
    (3956, -23172): (-2, 12), (4048, -23227): (-2, 12), (3866, -23088): (0, 15), (3815, -22938): (0, 15), (4458, -22781): (-2, 12), (4459, -22960): (-2, 12),
    (4327, -22757): (-2, 12), (4305, -22559): (-2, 12), (4568, -22657): (0, 10), (4266, -22902): (0, 12), (4267, -23062): (0, 12), (4524, -23208): (-2, 10),
    (4959, -23504): (-5, 12), (5376, -23487): (-10, 12), (4925, -22955): (0, 10), (4773, -22760): (-2, 12), (4721, -22499): (-5, 12), (4119, -21783): (0, 18),
    (3950, -21951): (-5, 22), (3990, -22107): (-5, 18), (3894, -22136): (-5, 18), (4087, -22085): (0, 18), (4243, -22095): (0, 18), (4328, -22034): (-5, 15),
    (4504, -22301): (-5, 10), (4671, -22418): (-5, 10), (4182, -22532): (-2, 12), (4178, -22365): (-2, 12), (4029, -22689): (-2, 12), (4026, -22530): (-2, 12),
    (3920, -22488): (0, 15), (3775, -22393): (0, 15), (3529, -22217): (0, 10), (3366, -22148): (0, 10), (3683, -22477): (2, 10), (3557, -22389): (2, 10),
    (3457, -22565): (0, 15), (3004, -22474): (0, 12), (2980, -22090): (2, 18), (3123, -21999): (0, 15), (3383, -21990): (0, 18), (3647, -22121): (0, 12),
    (3778, -22211): (0, 12), (3700, -21917): (2, 20), (3489, -21911): (0, 20), (3948, -16914): (-18, 2), (3748, -18060): (-25, 15), (3300, -18985): (-15, -5),
    (7015, -27515): (8, -8), (5365, -23718): (-2, 10), (4994, -23649): (-8, 12), (4781, -23824): (-2, 12), (5293, -24015): (-5, 15), (5083, -24107): (0, 10),
    (4601, -24239): (0, 12), (4894, -24171): (0, 12), (5013, -24574): (-5, 9), (5200, -24478): (-5, 10), (5381, -24378): (-4, 10), (5089, -25610): (-2, 12),
    (5491, -25047): (-2, 12), (5218, -24751): (-8, 8), (4815, -24664): (0, 10), (4241, -24977): (0, 12), (4671, -25480): (-2, 12), (4251, -25347): (2, 10),
    (4604, -23830): (-2, 15), (4339, -23731): (-2, 10), (4173, -23881): (-2, 10), (3936, -23812): (-2, 15), (3846, -23642): (-2, 15), (7191, -27663): (-12, -5),
    (7672, -27899): (-18, -8), (595, -13407): (-40, 2), (1166, -15156): (-10, 22), (1225, -15251): (-10, 22), (1532, -14351): (-32, 20), (1504, -13629): (10, 22),
    (1640, -13583): (10, 22), (2039, -13079): (5, 18),
}


def main(data):
    houses, roofs = (json.loads((data / f"{n}.json").read_text(encoding="utf-8")) for n in ("buildings", "roofs"))
    key = lambda r: [math.floor((min(r[::2]) + max(r[::2])) / 20), math.floor((min(r[1::2]) + max(r[1::2])) / 20)]
    moved, keys = 0, {}
    for b in houses["buildings"]:
        if not (step := SHIFT.get(tuple(b["r"][0][:2]))):
            continue
        before = key(b["r"][0])
        b["r"] = [[v + step[i % 2] for i, v in enumerate(ring)] for ring in b["r"]]
        keys[tuple(before)], moved = key(b["r"][0]), moved + 1
    for roof in roofs["roofs"]:
        roof["p"] = keys.get(tuple(roof["p"]), roof["p"])
    if moved:
        pack.write_layer(data / "buildings.json", houses)
        pack.write_layer(data / "roofs.json", roofs)
    print(moved, "houses moved, of", len(SHIFT))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(pathlib.Path(sys.argv[1]))
