"""Blocks cut into their houses, docs/reference/gamlestaden.md. The form of the list is told in ../split_blocks.py."""

BLOCKS = [
    # SKF's factory on Artillerigatan, docs/reference/gamlestaden.md, from the east: the C-works of 1935 to 1960, the K-works of 1937 to 1943, and the
    # A-works of 1909 to 1917 in three parts, the middle one a floor higher. Cut where the edges of the roofs jump in the city's base map and aerial photo;
    # heights at the eaves from the base map, those of K and of the A-works' eastern part from the length of their shadows in the photo
    ((31268, 25459), 36, [
        (16.3, [29407,25013,31136,25705,31268,25459,31031,25358,31005,25423,30498,25220,30520,25166,30267,25065,30245,25118,30224,25110,30245,25056,29924,24928,29903,24981,29487,24814]),  # 3034,-2526
        (26, [28724,24739,29407,25013,29487,24814,28804,24541], {"n": "SKF K-fabriken"}),  # 2911,-2478
        (20, [28008,24453,28724,24739,28795,24563,28679,24515,28672,24531,28641,24519,28633,24523,28092,24307,28098,24290,28092,24276,28081,24271], {"n": "SKF A-fabriken"}),  # 2840,-2450
        (20.8, [27689,24114,27647,24097,27575,24279,28008,24453,28081,24271,27974,24228,27962,24233,27955,24252,27688,24145,27694,24128], {"n": "SKF A-fabriken"}),  # 2783,-2428
        (17.6, [27647,24097,27571,24067,27558,24072,27551,24090,27195,23947,27446,23315,27292,23252,26991,24005,26993,24034,27012,24054,27575,24279], {"n": "SKF A-fabriken"}),  # 2732,-2377
    ]),
    # SKF's first office, 1913: only a low strip along its south side, not the whole house, ends where the outline does (base map: the eaves of the strip 14.6 m below the others)
    ((27852, 24000), 10, [
        (17.4, [27967,24047,27972,24035,28115,24093,28188,23913,27822,23764,27768,23896,27742,23886,27723,23933,27856,23987,27852,24000], {"ro": "pitched"}),  # 2795,-2392
        (2.8, [27851,23694,27822,23764,28188,23913,28216,23844], {"ro": "flat"}),  # 2801,-2380
    ]),
]
