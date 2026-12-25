"""The care home in Kålltorp: its middle house and the two covered walkways to the wings beside it, one outline on the map (T68). docs/reference/kalltorp.md.
The form is that of BLOCKS in split_blocks.py. Heights from the survey: the walkways' roofs 2.6 m over the ground at the upper end; the house has eaves
3.3 m up on the west side and 6 m on the east side, here the mean of both."""
BLOCKS = [
    ((34342, 14024), 15, [
        (4.6, [34218,14107,34110,13932,33964,14029,34059,14177,34106,14253,34254,14163,34235,14136], {"rs": "gabled"}),  # 3411,-1410
        (2.6, [34059,14177,34038,14188,34032,14211,34052,14247,33991,14289,34008,14314,34106,14253], {"rs": "flat"}),  # 3404,-1424
        (2.6, [34218,14107,34235,14136,34350,14060,34427,14071,34430,14036,34342,14024], {"rs": "flat"}),  # 3432,-1407
    ]),
]
