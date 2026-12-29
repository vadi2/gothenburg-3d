"""Hisingen west of x -2600, docs/reference/odd-houses.md: houses of several parts that the map draws as one outline."""
BLOCKS = [
    # Sörhallstorget 10, an office in the brick buildings of the old yard. The ring begins at another corner of the outline than the map's.
    ((-26538, -5046), 10, [
        (16.5, [-26971,-5228,-26939,-5048,-26865,-5061,-26701,-5087,-26733,-5270]),  # south-west, a dark ridged roof
        (16.5, [-26345,-5338,-26733,-5270,-26709,-5131,-26340,-5196]),  # south-east, a white hipped one
        (13, [-26645,-5027,-26538,-5046,-26336,-5081,-26340,-5196,-26709,-5131,-26701,-5087,-26655,-5094]),  # the low strip behind it
        (11.5, [-26489,-4816,-26327,-4846,-26336,-5081,-26538,-5046]),  # north-east
        (11.5, [-26816,-4777,-26837,-4901,-26630,-4937,-26609,-4813]),  # north-west
        (11.5, [-26856,-5012,-26865,-5061,-26701,-5087,-26655,-5094,-26645,-5027,-26630,-4937,-26837,-4901]),  # between them
        (19.5, [-26931,-5000,-26856,-5012,-26865,-5061,-26939,-5048]),  # the stair tower
        (12, [-26609,-4813,-26607,-4782,-26486,-4800,-26489,-4816,-26538,-5046,-26645,-5027,-26630,-4937]),  # a hall in the yard, new between the photos of 2023 and 2025; its height is a guess
    ]),
    # The brick house in Säterigatan's bend: its low side building
    ((-32419, -5116), 8, [
        (12.7, [-32267,-5130,-32271,-5167,-32277,-5243,-32281,-5276,-32431,-5260,-32419,-5116]),
        (5, [-32171,-5175,-32271,-5167,-32277,-5243,-32174,-5252]),
    ]),
    # Flats with a low part under the slope of the hill, Säterigatan
    ((-33417, -3303), 4, [
        (12.1, [-33659,-3352,-33747,-2924,-33601,-2895,-33513,-3322]),
        (6.4, [-33513,-3322,-33601,-2895,-33504,-2875,-33417,-3303]),
    ]),
]
