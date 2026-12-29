"""After molndalsvagen.py, which cuts it off the halls behind (the files run by name). The old printing works on Grafiska vägen: the two floors with their light wells, and before them towards the river a strip of one floor. Lines and heights off the city's base map (byggnad_l), but the strip
is 4 m deep where the map has 5.4: the game's street runs too close. The porch between them is the third piece, for
the model in src/features/landmarks/krokslatt-printers.js. The fourth light well is where it was: the base map does not have it."""
BLOCKS = [
    ((22254, -30779), 9, [
        (6.4, [22089,-30327,22344,-30236,22261,-30011,22336,-29985,22892,-31504,22547,-31625,22499,-31502,22536,-31488],
              [22437,-30579,22375,-30413,22273,-30452,22335,-30618], [22545,-30871,22485,-30706,22384,-30744,22445,-30908], [22656,-31163,22594,-30998,22494,-31036,22556,-31201], [22654,-31408,22708,-31538,22808,-31500,22754,-31369]),
        (3.3, [22254,-30854,22287,-30841,22536,-31488,22499,-31502]),
        (3.3, [22229,-30788,22266,-30774,22291,-30839,22254,-30853]),
    ]),
]
