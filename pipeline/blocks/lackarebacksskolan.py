"""Lackarebäcksskolan in Mölndal (T64): the parts of two outlines whose roofs lie at different heights on the photo of 2021. docs/reference/lackareback.md.
The form is that of BLOCKS in split_blocks.py. All heights are guesses from the shadows and from how far the roofs lean in the photo."""
BLOCKS = [
    # The long school: the northern house under a ridge of white metal, the low corner beside it, the ridged middle, and the south beyond the edge of the photo
    ((41713, -47918), 32, [
        (7.5, [40930,-46517,40781,-46606,40923,-46988,40944,-46979,40997,-46962,40997,-46843,41072,-46797,41095,-46790]),  # 4093,-4674 735 m2
        (6, [41072,-46797,40997,-46843,40997,-46962,41116,-46919]),  # 4105,-4688 127 m2
        (5.5, [40944,-46979,41140,-47527,41332,-47458,41296,-47354,41168,-46995,41143,-47004,41116,-46919,40997,-46962]),  # 4114,-4722 1169 m2
        (6, [41713,-47918,41541,-47979,41423,-47647,41559,-47599,41503,-47442,41419,-47472,41367,-47329,41296,-47354,41332,-47458,41140,-47527,40913,-47608,40870,-47488,40757,-47528,40890,-47903,41001,-47863,40996,-47848,41036,-47833,41022,-47792,41246,-47712,41263,-47758,41252,-47762,41351,-48041,40985,-48172,41034,-48307,41759,-48048]),  # 4126,-4781 3605 m2
    ]),
    # The hall west of it, and the low part along its northern and eastern sides
    ((40929, -47251), 6, [
        (3.6, [40842,-47281,40929,-47251,40823,-46934,40683,-46981,40691,-47005,40741,-46987]),  # 4083,-4710 326 m2
        (8.5, [40691,-47005,40584,-47041,40681,-47334,40842,-47281,40741,-46987]),  # 4071,-4716 519 m2
    ]),
]
