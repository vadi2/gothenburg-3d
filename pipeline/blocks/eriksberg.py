"""Outlines at Eriksberg and on Södra Vårvindsgatan that hold more than one house, cut along the roofs seen in the city's aerial photos of 2021 and 2025 (CC0), docs/reference/eriksberg.md.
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
    # The slab at the head of the dock and the tower at its end, 14.6 m higher by the edges of their roofs in the base map
    ((-35351, -7930), 4, [
        (22.7, [-35065,-7868,-35035,-8008,-35320,-8070,-35351,-7930]),
        (37.3, [-35065,-7868,-34914,-7836,-34884,-7975,-35035,-8008]),
    ]),
    # The tower of 2024 and the lower parts round it. Their roofs in the base map less the ground, 11 m by the offices beside it: 23.6, 32.3 and 17.7 m. Its main terrace is at 60.6 m, the two top floors stand back
    ((-29757, -4249), 5, [
        (72.3, [-29721,-4250,-29542,-4253,-29534,-4053,-29710,-4051]),
        (23.6, [-29757,-4249,-29721,-4250,-29710,-4051,-29754,-4050]),
        (32.3, [-29542,-4253,-29512,-4254,-29504,-4054,-29534,-4053]),
        (17.7, [-29512,-4254,-29507,-4254,-29371,-4208,-29429,-4055,-29504,-4054]),
    ]),
    # Södra Vårvindsgatan: the house with the shops, and the low part behind it, whose height is a guess
    ((-38176, -148), 6, [
        (6.5, [-38253,-30,-38164,29,-38086,-89,-38176,-148]),
        (2.9, [-38218,-84,-38240,-98,-38275,-45,-38253,-30]),
    ]),
]
