"""Danska Vägen and Sankt Pauligatan in Lunden, docs/reference/lunden.md. Cut where the roof edges in the city's base map (CC0) jump, each part
as high as its roof edge there is above the ground round it."""
BLOCKS = [
    # The block at Nobelplatsen has a low flat house against its north-west end: roof edges 37.8 and 27.5 m above the sea.
    ((22598, 7632), 16, [
        (16.2, [22765,7521,22928,7622,23465,7060,23775,6550,23654,6471,23502,6758,23424,6897,23295,7065,22930,7454,22642,7275,22567,7396]),
        (6.6, [22668,7676,22765,7521,22567,7396,22522,7367,22436,7505,22610,7613,22598,7632]),
    ]),
    # The long house on Sankt Pauligatan climbs the street in three steps: 44.3, 47.1 and 50 m.
    ((23351, 5501), 4, [
        (9.9, [23309,5325,23177,5356,23218,5532,23351,5501]),
        (9.8, [23214,4924,23081,4955,23177,5356,23309,5325]),
        (10.9, [23078,4353,22946,4384,23081,4955,23214,4924]),
    ]),
]
