# Two groups of houses in Krokslätt that are one outline on the map, cut along the roof lines of the city's base map and what its aerial photo of 2025 shows;
# docs/reference/krokslatt-car-parks.md. Heights off that map's roof lines; those marked "guess" are not.
BLOCKS = [
    # The works by the river, a car dealer's: halls and offices built together
    ((19746, -24376), 12, [
        (7.3, [20038,-24196,20347,-24181,20355,-24346,20043,-24352], {"rs": "flat"}),  # 2020,2427 the high hall in the north, guess: its shadow
        (3.3, [19743,-24300,20040,-24288,20043,-24352,19746,-24370], {"rs": "flat"}),  # 1989,2433 the shed west of it, which no map has, guess: the shadow on it
        (5.8, [20043,-24352,20355,-24346,20362,-24465,19905,-24476,19751,-24480,19746,-24370], {"rs": "flat", "e": 1}),  # 2003,2441 the long part across
        (6.0, [19905,-24476,20362,-24465,20365,-24720,19910,-24735], {"rs": "gabled", "e": 1}),  # 2014,2460 northern hall
        (6.0, [20015,-24732,20365,-24720,20370,-24990,20025,-25000], {"rs": "gabled", "e": 1}),  # 2019,2486 southern hall
        (5.9, [19751,-24480,19905,-24476,19910,-24735,20015,-24732,20025,-25000,19965,-25018], {"rs": "flat", "e": 1}),  # 1993,2474 along the river
        (6.2, [19965,-25018,20025,-25000,20149,-25008,20166,-25144,20030,-25171], {"rs": "flat", "e": 1}),  # 2007,2507 south-western corner
        (5.5, [20149,-25008,20370,-24990,20437,-24990,20445,-25075,20378,-25118,20166,-25144], {"rs": "flat", "e": 1}),  # 2032,2505 south of the halls
        (4.5, [20362,-24465,20430,-24446,20437,-24990,20370,-24990,20365,-24720], {"rs": "flat"}),  # 2039,2472 between the halls and the offices, guess
        (8.4, [20430,-24446,20564,-24440,20593,-25084,20445,-25075,20437,-24990], {"rs": "flat", "e": 1, "c": "office"}),  # 2049,2481 the offices
        (4.3, [20356,-24368,20517,-24360,20521,-24442,20430,-24446,20362,-24465], {"rs": "flat", "e": 1}),  # 2044,2442 the low part in the north-east
    ]),
    # The bent block at 1780,2645: its northern wing stands three floors higher than the rest
    ((17939, -26914), 12, [
        (12.8, [17659,-26224,17781,-26609,17903,-26570,17781,-26186], {"rs": "gabled"}),  # 1778,2640 the northern wing, four floors
        (3.4, [17903,-26570,17882,-26502,18001,-26462,18030,-26553], {"rs": "flat"}),  # 1795,2652 the link
        (3.4, [18001,-26462,18124,-26850,18232,-26816,18109,-26427], {"rs": "gabled"}),  # 1812,2664 eastern wing
        (3.4, [17834,-26592,17781,-26609,17766,-26562,17702,-26583,17818,-26949,17936,-26912], {"rs": "gabled"}),  # 1781,2670 western wing
    ]),
]
