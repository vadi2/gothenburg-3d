"""Two outlines at Eriksberg that hold more than one house, cut along the roofs seen in the city's aerial photos of 2021 and 2025 (CC0), docs/reference/eriksberg.md.
The roof of the arm lies level with that of the curve, and the front of the tower 5.7 m under its slab, as in the edges of the roofs in the city's base map (CC0). The arm and the front stand on lower ground than what they are measured against, hence their heights.
The form of the list is told in ../split_blocks.py."""

BLOCKS = [
    # The school: the curved house, the grey link of about 2021, and the brick arm that goes on into the long office
    ((-28849, -4789), 20, [
        (10.9, [-28849,-4789,-28822,-4819,-28784,-4835,-28784,-4841,-28802,-4989,-28811,-4989,-28862,-4974,-28921,-4938,-28970,-4887,-29020,-4817,-29059,-4749,-28999,-4725,-29014,-4691,-28933,-4653,-28892,-4729]),
        (10.9, [-28784,-4841,-28666,-4847,-28671,-4912,-28719,-4928,-28724,-4993,-28802,-4989]),
        (14.2, [-28666,-4847,-28630,-4393,-28490,-4405,-28539,-5022,-28724,-5009,-28719,-4928,-28671,-4912]),
    ]),
    # The tower of two parts: the wide one behind, and the lower one towards the river
    ((-28964, -5298), 8, [
        (31.3, [-28964,-5298,-29019,-5280,-29229,-5200,-29296,-5171,-29261,-5088,-28929,-5212]),
        (26.5, [-29019,-5280,-29047,-5353,-29258,-5270,-29229,-5200]),
    ]),
]
