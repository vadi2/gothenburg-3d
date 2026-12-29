"""The works at Lundby, on the outlines of the city's survey: docs/reference/lundby-works.md. Heights: the survey's roof edges, over the foot of the walls as the game sets it on a slope (`lift` in measure_heights.py)."""
BLOCKS = [
    # The long narrow house with the orange roof: 15 m wide, not 20
    ((-27413, 7916), 4, [(10.6, [-27612,7944,-27459,7945,-27459,7235,-27612,7234])]),
    # The long hall by Gropegårdsgatan with its stair on the east side; the low annexe on the west is a house of its own
    ((-26249, 7762), 4, [(9, [-26300,8458,-26299,8074,-26269,8074,-26269,8014,-26299,8014,-26298,7775,-26514,7775,-26516,8457])]),
    # The brick-red works by the rock, and its lower wing in the north-west
    ((-26337, 8779), 6, [
        (6.4, [-26496,9156,-26221,8914,-26337,8782,-26390,8828,-26459,8749,-26681,8944]),
        (4.2, [-26752,9005,-26568,9216,-26519,9173,-26704,8962]),
    ]),
    # An office, a hall whose northern end is higher, and a low part between them
    ((-30431, 8801), 4, [
        (9.9, [-30676,8939,-30382,9432,-30168,9314,-30443,8809]),
        (6, [-30777,8995,-30491,9492,-30382,9432,-30676,8939]),
    ]),
    ((-30741, 8977), 4, [
        (7.9, [-31051,9146,-30842,9529,-30564,9371,-30777,8995]),
        (12.6, [-30842,9529,-30780,9643,-30491,9492,-30564,9371]),
    ]),
    # The transformer station: a frame round an open slit
    ((-26883, 5563), 4, [(12.3, [-26870,5493,-26985,5902,-26575,6018,-26460,5608], [-26832,5691,-26851,5764,-26594,5834,-26574,5760])]),
    # The tall white hall: an orange house before it in the north, a house under a pyramid of glass and sheet on its west side,
    # a box for plant beside that, and a low storey under sedum with two low links
    ((-25947, 6054), 29, [
        (22, [-25661,5816,-25735,6114,-25752,6111,-25829,6422,-25818,6431,-25834,6490,-25843,6495,-25888,6483,-25885,6468,-25999,6440,-25956,6256,-25909,6061,-25833,5756]),
        (10.6, [-25885,6468,-25892,6496,-25916,6491,-25963,6680,-26097,6652,-26044,6429,-25999,6440]),
        (17.3, [-25909,6061,-26033,6032,-26071,6181,-25947,6212]),
        (23.6, [-25947,6212,-25956,6256,-26007,6247,-25996,6200]),
        (18.3, [-25976,6344,-26009,6336,-25996,6287,-25965,6295]),
        (5.1, [-26095,5836,-26193,6224,-26099,6248,-26002,5860]),
        (2, [-26033,5982,-25936,6007,-25948,6053,-26045,6029]),
        (2.9, [-26082,6178,-25996,6200,-26007,6247,-26094,6225]),
    ]),
]
