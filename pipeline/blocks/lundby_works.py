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
]
