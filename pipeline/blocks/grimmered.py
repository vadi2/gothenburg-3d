"""Two villas in Grimmered with a lower part under the same outline: a garage and two small wings, and a low back. docs/reference/grimmered.md.
Outlines are the map's, cut where the city's aerial photos of 2015 to 2025 show the seams; the heights are guessed from the shadows.
And three houses in steps on the western edge, their eaves measured on the city's survey (Baskarta). The form is that of BLOCKS in split_blocks.py."""
FLAT = {"rs": "flat"}
WING = {**FLAT, "fc": "#e3c98f"}  # as the house: `yellow` in src/buildings/districts/grimmered.js
BLOCKS = [
    ((-37925, -33154), 14, [
        (4.0, [-37927,-33120,-38016,-33125,-38022,-33232,-37921,-33225]),  # -3797,3318 the house
        (2.8, [-37948,-33227,-37942,-33308,-38017,-33312,-38022,-33232], FLAT),  # -3798,3327 its garage
        (2.8, [-37923,-33154,-37901,-33153,-37896,-33223,-37921,-33225], WING),  # -3791,3319 the wings
        (2.8, [-38017,-33169,-38030,-33170,-38028,-33214,-38020,-33213], WING),  # -3802,3319
    ]),
    ((-39299, -35588), 8, [
        (4.4, [-39270,-35592,-39276,-35642,-39369,-35637,-39360,-35562,-39296,-35570,-39299,-35588]),  # -3932,3560
        (3.0, [-39276,-35642,-39288,-35725,-39400,-35711,-39390,-35634], FLAT),  # -3934,3568
    ]),
    # Three houses in steps, each with a ridge of its own
    ((-39742, -33822), 4, [
        (5.2, [-39852,-33799,-39871,-33890,-39761,-33913,-39742,-33822], {"e": 1, "rs": "gabled", "rc": "#C4825F"}),  # -3981,3386
        (4.6, [-39871,-33890,-39889,-33975,-39780,-33999,-39761,-33913], {"e": 1, "rs": "gabled", "rc": "#C4825F"}),  # -3982,3394
        (5.4, [-39889,-33975,-39909,-34070,-39800,-34094,-39780,-33999], {"e": 1, "rs": "gabled", "rc": "#C4825F"}),  # -3984,3403
    ]),
    # Lengthened to the north-east since the city's survey, seen in the aerial photo of 2025; the eaves as before
    ((-36346, -33665), 4, [
        (4.4, [-36474,-33643,-36416,-33714,-36312,-33623,-36372,-33553], {"rs": "gabled", "rc": "#C4825F"}),  # -3639,3363
    ]),
]
