"""The preschool south of Svarte mosse (T59): three houses under low ridges side by side, each with its own bay on the east side; the map draws one outline.
Between them lie the entrances, 3.6 m wide and as deep: there the base map (CC0) has the edge of the roof further in. Without a ridge there: what lies low between two ridges.
See split_blocks.py and docs/reference/svarte-mosse.md."""

BLOCKS = [
    ((-47370, 18995), 4, [
        (2.4, [-47521, 19022, -47370, 18995, -47393, 18868, -47544, 18895]),  # -4746,-1895
        (2.4, [-47544, 18895, -47428, 18874, -47434, 18838, -47550, 18859], {"rs": None}),  # -4749,-1887
        (2.4, [-47550, 18859, -47399, 18832, -47422, 18705, -47573, 18732]),  # -4749,-1878
        (2.4, [-47573, 18732, -47457, 18711, -47463, 18676, -47579, 18696], {"rs": None}),  # -4752,-1870
        (2.4, [-47579, 18696, -47428, 18669, -47458, 18499, -47609, 18526]),  # -4752,-1860
    ]),
]
