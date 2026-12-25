"""Two villas of Skår on outlines of their own. The large one at (2033, 1154) was built since the survey: a black hipped roof set back behind a broad pale terrace on all four sides (T64). The other is 2141,1004. docs/reference/skar-north.md.
Both outlines were read off the city's aerial photo of 2025, good to half a metre; the heights are a guess. The house keeps the mark of a measured height (e) of the old outline, so that its eaves, not its ridge, are at 6.4 m. The form is that of BLOCKS in split_blocks.py."""
BLOCKS = [
    # The recess in the north-east corner is dark on the photo; the drive ends there.
    ((20424, -11599), 4, [
        (6.4, [20435,-11565,20290,-11635,20225,-11515,20350,-11450]),  # 2033,1154 209 m2
        (6, [20465,-11577,20280,-11672,20182,-11495,20353,-11411,20365,-11434,20387,-11423], [20435,-11565,20350,-11450,20225,-11515,20290,-11635], {"e": None}),
    ]),
    # 2141,1004: the survey has a smaller house there. The photo shows a hipped roof of 15.5 by 14.4 m; the eaves are as high as the old ones.
    ((21492, -10047), 4, [
        (5.4, [21320,-9992,21467,-9944,21509,-10082,21358,-10130], {"rs": "hipped"}),  # 223 m2
    ]),
]
