"""Seen from above on Ringön, by the tunnel, in Brämaregården and at Volvo (T43): what the map draws wider, joined or in one piece. Outlines and heights off the roofs of the
city's base map (Baskarta, CC0), above the ground there (2.1 m on Ringön and by the tunnel, 3.8 m on Hisingsgatan, 19.4 m at Volvo); that they are right was checked on its aerial photo of 2025.
See split_blocks.py."""

BLOCKS = [
    # The round silo by the river: 21 m across, not 33, and 34.7 m high, not 7.6
    ((13212, 16414), 19, [
        (34.7, [13255,16412,13255,16369,13272,16330,13300,16299,13340,16282,13381,16282,13420,16301,13450,16332,13464,16370,13464,16410,13448,16451,13419,16479,13381,16497,13339,16497,13300,16479,13270,16449]),
    ]),
    # The long hall behind it, and the dark shed before its south wall that the map had as a wing
    ((14205, 16750), 12, [
        (5.9, [14035,16520,13488,16881,13654,17133,14201,16772]),
        (3.5, [13893,16613,13809,16669,13702,16506,13786,16451]),
    ]),
    # Hisingsgatan: two houses with a gap of 9 m, one of them square under a hip roof
    ((-13188, 13113), 6, [
        (9.7, [-13017,13574,-13035,13127,-13200,13134,-13181,13581]),
        (9.6, [-13012,13672,-13237,13681,-13228,13908,-13003,13898]),
    ]),
    # The tunnel's southern building: a high part to the river, a low one before it
    ((13282, 14698), 6, [
        (9.4, [13350,14828,13380,14793,13281,14710,13252,14746]),
        (4.6, [13450,14779,13252,14611,13213,14658,13279,14713,13281,14710,13380,14793,13350,14828,13384,14857]),
    ]),
    # Volvo Penta: a long house under sedum, 13 m high, before the low end of the hall
    ((-25517, 11033), 6, [
        (13.3, [-26353,10803,-26314,10690,-25680,10908,-25722,11020]),
        (6.1, [-25507,10986,-25687,10925,-25722,11020,-26353,10803,-26378,10867,-25503,11171,-25462,11050,-25517,11033]),
    ]),
]
