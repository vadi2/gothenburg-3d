"""Who may drive on a street (T14): reads Overture's access_restrictions, which come from OpenStreetMap's access tags.

build_city.py cuts a street where its rules change and writes the field "no" on the stretches that cars may not use:
  1  no motor traffic, by a sign: people and bikes have the street to themselves
  2  only buses
  3  closed to everybody, mostly for building works
Without "no" cars may drive there. Walking-speed streets (living_street) are such streets too, unless
a sign closes them. The field "ow" is for one-way streets:
  1  the way the street is drawn
  2  against it
Only the classes in STREETS have these fields: there is no traffic on the others, "pedestrian" among them.
"""
STREETS = {"motorway", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential", "living_street"}
CAR = {"motor_vehicle", "vehicle", "car"}
NO_CARS, ONLY_BUSES, CLOSED = 1, 2, 3
HOUR = 14        # some signs hold for part of the day: the game shows the city as it is in the afternoon
SHORT = 5        # m: shorter stretches than this go with what is beside them

# Where Overture 2026-12-16 differs from OpenStreetMap as read on 2026-12-23: {(name, field): corrected field}.
CORRECTED = {
    ("Kanaltorgsgatan", CLOSED): None,         # open again: way 1539522250 has no access tag any more
    ("Åkareplatsen", NO_CARS): ONLY_BUSES,     # the bus station: ways 176886061 and 1362622291 say psv=yes, which Overture drops
}


def applies(when, modes):
    """Does a rule hold for ordinary vehicles of these modes, both ways, in the afternoon?"""
    if when.get("heading") or when.get("vehicle"):  # one-way streets, limits of weight and height
        return False
    if when.get("mode") and not modes & set(when["mode"]):
        return False
    if when.get("during"):
        try:
            a, b = (int(t[:2]) for t in when["during"].split("-"))
        except ValueError:
            return False
        return a <= HOUR < b
    return True


def rule_at(rules, t):
    """The field "no" at a fraction t of the way along a segment, or None. The last rule that applies counts."""
    car, bus, everybody = True, False, False
    for r in rules:
        a, b = r.get("between") or (0, 1)
        if not (a or 0) <= t <= (1 if b is None else b):
            continue
        when, may = r.get("when") or {}, r["access_type"] != "denied"
        if applies(when, CAR):
            car, everybody = may, not may and not when.get("mode")
        if when.get("mode") and applies(when, {"bus"}):
            bus = may
    return None if car else ONLY_BUSES if bus else CLOSED if everybody else NO_CARS


def way_at(rules, t):
    """The field "ow" at a fraction t of the way along a segment, or None."""
    shut = {"forward": False, "backward": False}
    for r in rules:
        a, b = r.get("between") or (0, 1)
        when = r.get("when") or {}
        if (a or 0) <= t <= (1 if b is None else b) and when.get("heading") and applies({**when, "heading": None}, CAR):
            shut[when["heading"]] = r["access_type"] == "denied"
    return None if shut["forward"] == shut["backward"] else 1 if shut["backward"] else 2


def spans(r, length):
    """[[from, to, no, ow], ...] in fractions of a segment's length: all of it, cut where the rules change."""
    if r.get("class") not in STREETS:
        return [[0, 1, None, None]]
    rules = [x for x in r.get("access_restrictions") or [] if x["access_type"] in ("allowed", "denied", "designated")]
    name = (r.get("names") or {}).get("primary")
    cuts = sorted({0, 1, *(v for x in rules for v in x.get("between") or () if v is not None)})
    out = []
    for a, b in zip(cuts, cuts[1:]):
        no = rule_at(rules, (a + b) / 2)
        no, ow = CORRECTED.get((name, no), no), way_at(rules, (a + b) / 2)
        if out and (out[-1][2:] == [no, ow] or (b - a) * length < SHORT):
            out[-1][1] = b
        elif out and (out[-1][1] - out[-1][0]) * length < SHORT:
            out[-1][1:] = [b, no, ow]
        else:
            out.append([a, b, no, ow])
    return out
