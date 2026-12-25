"""Two houses in Kålltorp that are made of several boxes in the city's aerial photo of 2025 (CC0) and one on the map (T68). docs/reference/kalltorp.md.
The form is that of BLOCKS in split_blocks.py. Eaves from the roofs on the city's base map (CC0), less the ground under each piece."""
BLOCKS = [
    # Two houses under one copper roof each: to the west, with the bays, the eaves are 2.8 m higher than on the other three sides.
    # Each piece stands on the ground at its own corners in the game: the two lower heights are set so that the eaves differ by that much there.
    ((38337, 15387), 8, [
        (10.9, [38495,15628,38490,15629,38472,15620,38468,15612,38471,15589,38461,15567,38442,15556,38424,15521,38427,15498,38399,15440,38382,15432,38364,15395,38366,15375,38371,15372,38460,15329,38584,15585]),  # 3848,-1548 311 m2
        (7.5, [38517,15675,38495,15628,38584,15585,38460,15329,38371,15372,38362,15354,38478,15262,38496,15253,38666,15603]),  # 3851,-1546 336 m2
        (13.4, [38322,15315,38317,15318,38298,15309,38280,15273,38284,15249,38256,15192,38239,15184,38220,15145,38224,15126,38228,15125,38317,15082,38411,15272]),  # 3832,-1520 235 m2
        (9.6, [38343,15362,38322,15315,38411,15272,38317,15082,38228,15125,38203,15076,38352,15004,38478,15262,38362,15354]),  # 3834,-1518 292 m2
    ]),
    # A villa of flat boxes, two storeys and a lower one: where they meet is read off the photo, the height of the lower one off its shadow.
    ((35192, 8753), 6, [
        (6.7, [35319,8706,35267,8713,35276,8776,35328,8769]),  # 3530,-874 33 m2
        (6.9, [35207,8721,35215,8784,35276,8776,35267,8713]),  # 3524,-875 39 m2
        (6.7, [35333,8808,35328,8769,35276,8776,35281,8815]),  # 3530,-879 21 m2
        (4.9, [35220,8823,35281,8815,35276,8776,35215,8784]),  # 3525,-880 24 m2
    ]),
    # and what is built on to it, two metres further north than on the map
    ((35234, 8811), 4, [
        (4.3, [35235,8821,35316,8810,35319,8836,35239,8847], {"c": "detached"}),  # 3528,-883 21 m2
    ]),
]
