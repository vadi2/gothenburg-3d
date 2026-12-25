"""The offices north of Lyckholms and the car park at Södra vägen, with the outlines of the city's base map (byggnad_l): the map's were 1 to 6 m off.

The tower is two: a white house and a darker, lower one against its western side; the line between them runs on from the corner in the outline.
Heights: the edges of the roofs in the base map above its ground there, 2.8 m above the sea (8.6 at the car park).
"""
BLOCKS = [
    ((19224, -20352), 6, [
        (51.6, [19212,-20345,19337,-20696,19128,-20770,19062,-20586,18997,-20414]),  # 1917,2056, white
        (43.9, [19062,-20586,18961,-20622,18902,-20455,18997,-20414]),  # 1898,2052, dark
    ]),
    ((18542, -20727), 6, [(18.5, [18383,-20828,18305,-20666,18827,-20480,18887,-20649])]),  # 1860,2065
    ((18440, -20931), 4, [(22.5, [18126,-20729,18304,-20666,18433,-20933,18263,-21015])]),  # 1828,2084
    ((18612, -21312), 4, [(14.9, [18263,-21015,18433,-20933,18633,-21348,18468,-21429])]),  # 1845,2118
    ((14548, -16009), 6, [(9.5, [14771,-15866,14521,-16002,14782,-16477,14910,-16404,14895,-16375,15032,-16301,14985,-16146,14836,-15883,14793,-15908])]),  # 1478,1617
]
