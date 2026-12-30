"""Karl Johansgatan 27 and 29, west of the brewery Kronan: the map drew each long tall house and the low halls round it as one outline of one floor. Cut by split_blocks.py
along the roofs of the city's base map, which has the eaves of both tall houses 21.9 m above the sea. The outline of the eastern one also had a stray corner at Kronan's far end."""
BLOCKS = [
    ((-24872, -11979), 14, [
        (16.5, [-24747,-11345,-24593,-11260,-24349,-11689,-24503,-11774], {"ro": None}),  # number 27
        (4.9, [-24560,-11806,-24787,-11390,-24747,-11345,-24503,-11774]),  # the hall west of it
        (4.9, [-24349,-11689,-24593,-11260,-24422,-11175,-24371,-11268,-24233,-11502,-24192,-11602]),  # the hall towards Kronan
    ]),
    ((-24923, -11972), 6, [
        (15.1, [-25110,-11545,-24963,-11464,-24723,-11897,-24872,-11979], {"ro": None}),  # number 29; the game sets it 0.5 m up on its slope
        (4.9, [-24923,-11972,-25130,-11601,-25110,-11545,-24872,-11979]),  # the shops round the corner
    ]),
]
