"""Houses at Lindholmen and Lundbyskolan that the map draws as one outline, cut along the roofs of the city's base map. See split_blocks.py."""

BLOCKS = [
    # Tornen, Regnbågsgatan 6: two towers and the glass hall between them, a little out to the yard and in from the street
    ((-13305, 3716), 4, [
        (23, [-13135,3900,-12942,3723,-13110,3538,-13305,3716]),
        (25, [-13153,3917,-13034,4047,-12849,3877,-12967,3747]),
        (23, [-13015,4030,-12845,4214,-12655,4038,-12823,3853]),
    ]),
    # M2: the two side halls of the yard's engine works; the nave between them is on the map already
    ((-13755, 3926), 7, [
        (15.2, [-13755,3926,-13583,3764,-14423,2872,-14590,3045]),
        (15.2, [-13387,3580,-13216,3421,-14057,2523,-14102,2582,-14226,2688]),
    ]),
    # Gothia, Regnbågsgatan 8: the long house, its two short wings and the round stair tower between them
    ((-12510, 3915), 14, [
        (12.6, [-12510,3915,-12420,3828,-12502,3744,-12626,3615,-12677,3567,-12804,3434,-12889,3347,-12975,3430]),
        (12.6, [-12420,3828,-12360,3771,-12441,3686,-12502,3744]),
        (12.6, [-12889,3347,-12804,3434,-12740,3374,-12823,3283]),
        (14.5, [-12626,3615,-12613,3592,-12618,3568,-12638,3555,-12654,3554,-12677,3567]),
    ]),
    # Lindholmspiren by the dock: the southern of its two bays is lower, with a terrace on top
    ((-15160, -964), 10, [
        (24.1, [-15118,-1063,-15462,-1213,-15634,-813,-15183,-621,-15139,-723,-15245,-768,-15204,-863,-15160,-964]),
        (19.6, [-15098,-817,-15054,-918,-15160,-964,-15204,-863]),
    ]),
    # Lundbyskolan: the glass school, and the sports wing clad in dark boards
    ((-23295, 15147), 12, [
        (13.4, [-22863,14306,-23166,14225,-23178,14242,-23257,14220,-23259,14200,-23422,14155,-23574,14714,-23206,14814,-22964,14676]),  # -2329,1448
        (13.4, [-23295,15147,-22773,15289,-22632,14766,-22964,14676,-23206,14814]),  # -2297,1498
    ]),
    # Slottsberget, the long shed where the lane to the river bends: the western part is a house of its own, at the seam that its roof has in the city's base map
    ((-22285, -3489), 4, [
        (3.8, [-22227,-3510,-22138,-3543,-22150,-3576,-22240,-3544]),
        (3.8, [-22227,-3510,-22240,-3544,-22298,-3523,-22285,-3489]),
    ]),
]
