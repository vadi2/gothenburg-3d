# Hotell Kusten by Stigbergsliden: the map draws the hotel and the low house in its yard as one outline of one height. Cut where the city's survey of the roofs (CC0) has the hotel's wall to the yard.
LEVEL = {"e": 1, "g": 1, "rs": "flat"}
BLOCKS = [
    ((-28888, -14795), 18, [
        (22.8, [-28888,-14795,-28922,-14930,-29040,-14896,-29106,-14877,-29263,-15094,-29319,-15171,-29207,-15322,-29232,-15344,-29329,-15413,-29512,-15172,-29166,-14701], LEVEL),  # hotel, 1457 m2
        (8.7, [-29106,-14877,-29040,-14896,-29089,-15098,-29112,-15177,-29141,-15214,-29201,-15197,-29206,-15150,-29193,-15101,-29238,-15079,-29253,-15099,-29263,-15094], {**LEVEL, "n": None}),  # yard house, 364 m2
    ]),
]
