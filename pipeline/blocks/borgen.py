"""Borgen on Godhemsberget (docs/reference/godhemsberget.md) by the roof edges of the city's base map (CC0): the map has the ring six metres too far west, and all of it as high. Cut where the roof
steps up two metres. The form of the list is told in ../split_blocks.py."""

BLOCKS = [
    ((-20125, -15962), 12, [
        (16.4, [-20732,-16246,-20856,-16322,-21323,-15561,-20568,-15095,-20242,-15626,-20355,-15687,-20610,-15272,-21147,-15604,-20788,-16188], {"e": 1}),  # west, north and half of the north-east: eaves 64.1 over the sea
        (16.5, [-20788,-16188,-20664,-16112,-20358,-16610,-19985,-16379,-20210,-16012,-20191,-15986,-20369,-15696,-20355,-15687,-20242,-15626,-20256,-15635,-20069,-15939,-20095,-15954,-19808,-16421,-20269,-16705,-20290,-16671,-20422,-16752,-20732,-16246], {"e": 1}),  # the rest: eaves 66.0 over the sea
    ]),
    # The low shed in the play yard, which had the height of a house
    ((-20398, -16440), 4, [
        (2.2, [-20396,-16413,-20418,-16426,-20468,-16345,-20446,-16332], {"c": "shed"}),  # roof 55.7 over the sea
    ]),
]
