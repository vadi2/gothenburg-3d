"""Ten houses in Kålltorp that the map draws 1.5 to 4 m off their place or in the wrong shape, moved to where the city's base map (CC0) has their roofs (T68). docs/reference/kalltorp.md.
The form is that of BLOCKS in split_blocks.py. The eaves are those of the same roofs, less the ground under each house."""
BLOCKS = [
    ((38563, 12907), 6, [(7.2, [38533,13030,38443,12956,38507,12878,38597,12951], {"rs": "gabled"})]),  # a villa, 3852,-1295 118 m2
    ((36911, 6564), 4, [(3.0, [36917,6748,36849,6746,36837,6644,36907,6646], {"rs": "gabled"})]),  # a low house under red sheet, an open yard south of it, 3688,-670 70 m2
    ((37324, 7163), 4, [(7.0, [37324,7174,36915,7160,36912,7274,37321,7288])]),  # a row; the three bays in its north wall are in the look, 3712,-722 467 m2
    # Four new houses on the slope in the south
    ((37963, 4854), 4, [(10.8, [38052,4770,38208,4894,38113,5015,37957,4891])]),  # 3808,-489 307 m2
    ((38208, 5363), 4, [(15.3, [38310,5222,38223,5402,38085,5335,38172,5155])]),  # 3820,-528 307 m2
    ((37815, 5212), 4, [(10.8, [38009,5299,37822,5235,37871,5090,38059,5155])]),  # 3794,-519 303 m2
    ((38362, 5108), 4, [(13.3, [38213,5007,38368,5131,38463,5014,38307,4888])]),  # 3834,-501 302 m2
    # Two rows of 1936 to 1938 and one of flats
    ((38464, 11649), 4, [(10.3, [38489,11667,38221,11249,38313,11190,38581,11607], {"rs": "gabled"})]),  # 3840,-1143 544 m2
    ((38808, 11615), 4, [(10.5, [38834,11631,38579,11235,38671,11175,38926,11571])]),  # 3875,-1140 517 m2
    ((35581, 16576), 4, [(9.9, [35927,16796,35517,16671,35546,16576,35956,16701])]),  # 3574,-1669 426 m2
]
