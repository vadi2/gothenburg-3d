"""The great villas and the parish hall of Örgryte, docs/reference/overas.md. The form is that of BLOCKS in split_blocks.py. Cut along the roof edges of the city's base map (CC0),
each at the height the map has for its eaves over the ground beside it."""
BLOCKS = [
    # Överås, 1861: the house, its tower with eight sides over the door, the entrance under it, the verandas in the east and the south
    ((20052, -6126), 19, [
        (8.6, [20161,-6314,20345,-6238,20198,-6025,19969,-6203,20034,-6297]),  # 2016,617: without its jogs and the notch behind the tower, or the edge of its roof has no room
        (16.2, [20117,-6310,20145,-6291,20150,-6258,20131,-6231,20099,-6225,20071,-6243,20065,-6276,20084,-6304]),  # 2011,627 54 m2
        (5.4, [20063,-6339,20123,-6350,20161,-6314,20117,-6310,20034,-6297,20048,-6303]),  # 2010,632 34 m2
        (5.3, [20269,-6128,20345,-6238,20363,-6222,20289,-6114]),  # 2032,618 32 m2
        (5.3, [20173,-6331,20188,-6340,20273,-6288,20261,-6270]),  # 2022,630 19 m2
    ]),
    # Wilhelmsberg: without its round towers, which are in src/buildings/districts/overas.js; the bay in the west
    ((18492, -8544), 27, [
        (7.5, [18593,-8469,18527,-8505,18544,-8536,18502,-8559,18549,-8646,18694,-8566,18647,-8481,18610,-8501]),  # 1860,856 189 m2; the steep roof ends at 11 m
        (7, [18530,-8512,18509,-8521,18497,-8531,18491,-8550,18497,-8573,18502,-8559,18544,-8536]),  # 1852,854 15 m2
    ]),
    # Örgryte församlingshem: the hall, the middle under a flat roof, the old house at the corner, the wing in the east; between them a yard
    ((22383, -5439), 22, [
        (2.9, [22170,-5382,22228,-5456,22465,-5266,22408,-5193]),  # 2232,532 284 m2
        (2.9, [22244,-5444,22300,-5489,22382,-5425,22454,-5516,22384,-5573,22420,-5612,22614,-5453,22583,-5413,22556,-5435,22438,-5288]),  # 2243,545 455 m2
        (3.2, [22326,-5499,22229,-5576,22378,-5765,22475,-5688]),  # 2235,563 298 m2
        (2.9, [22637,-5436,22420,-5612,22469,-5680,22499,-5656,22516,-5677,22707,-5524]),  # 2256,556 304 m2
    ]),
]
