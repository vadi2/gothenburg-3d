"""Karlastaden and Lindholmsallén: houses that the map draws as one outline, cut along the roofs of the city's base map (Baskarta, CC0). See split_blocks.py."""

BLOCKS = [
    # Lindholmsallén 9: a yellow office, the low hall at its end and the stair tower before its front
    ((-14950, 4085), 14, [
        (22, [-15062,3966,-14430,4642,-14313,4532,-14946,3856]),
        (8.5, [-15062,3966,-15004,3911,-15060,3850,-15006,3800,-15187,3609,-15539,3942,-15017,4148,-14950,4085]),
        (25, [-14794,4018,-14691,4129,-14667,4107,-14772,3998]),
    ]),
    # Capella: the northern of its four houses, and the garden on a low roof between all four, which the map lacks
    ((-17844, 2773), 5, [
        (30.1, [-17833,2751,-18051,2528,-18198,2662,-17970,2907,-17844,2773]),
        (8.8, [-17833,2751,-17763,2555,-17875,2535,-17966,2431,-17946,2311,-17999,2255,-18058,2295,-18166,2393,-18051,2528]),
    ]),
]
