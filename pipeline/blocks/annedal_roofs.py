"""Two houses in Annedal, each drawn as one outline though its parts differ in height and roof, cut by the roofs in the city's base map (CC0) (T47).
The form is that of BLOCKS in split_blocks.py. docs/reference/annedal.md."""
BLOCKS = [
    ((-4000, -16410), 12, [
        (19.8, [-4360,-16200,-4500,-16118,-4243,-15677,-4103,-15759]),  # the high arm, -430,1594; what the map has north of it is a porch and a ramp
        (19.3, [-4212,-15947,-4158,-15854,-4126,-15873,-4180,-15966]),  # in the corner of the yard, -417,1591
        (15.1, [-4103,-15759,-3739,-15965,-3798,-16065,-4158,-15854]),  # between the arms, -395,1591
        (14.2, [-4000,-16410,-3798,-16065,-3739,-15965,-3613,-16039,-3873,-16484]),  # the arm on Brunnsgatan, -381,1622
    ]),
    ((-6637, -16905), 15, [
        (18.6, [-6358,-16461,-5782,-15494,-5743,-15515,-5471,-15019,-5420,-15004,-5316,-15066,-5367,-15154,-5622,-15591,-5660,-15569,-6220,-16549,-6262,-16523]),  # along Övre Husargatan
        (16.9, [-6637,-16905,-6639,-16868,-6385,-16446,-6262,-16523,-6518,-16974]),  # its southern end, a house with a pale roof, -645,1671
    ]),
]
