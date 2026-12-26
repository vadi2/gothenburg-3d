"""Three houses in Olskroken with parts of different heights, docs/reference/olskroken-gardahallen.md. The form of the list is told in ../split_blocks.py.

The lines are read off the city's aerial photo of 2025 and moved back by the lean of its roofs, which is another one at each house (south at Olskroksgatan 28, north at Redbergsskolan)."""

BLOCKS = [
    # Flamman: the low foyer round the corner, and the hall behind it, 3 m higher by the shadow it throws on the foyer's roof (heights count from each piece's own ground). The bulge in the north was a canopy.
    ((20653, 8129), 20, [
        (5.7, [20693,8100,20653,8129,20598,8189,20552,8277,20549,8310,20558,8338,20570,8353,20604,8372,20631,8372,20652,8365,20662,8348,20729,8365,20589,8277,20626,8204,20674,8150,20717,8126]),  # 2063,-824
        (7.6, [20746,8375,20790,8404,20906,8423,20917,8423,20937,8411,20945,8391,20940,8368,20717,8126,20674,8150,20626,8204,20589,8277,20729,8365]),  # 2077,-828
    ]),
    # Redbergsskolan: two wings of four floors and between them a part of three; the wings as high as measured, the middle by a photo
    ((21399, 9745), 8, [
        (17.4, [21181,9519,21358,9463,21384,9544,21339,9558,21207,9600]),  # 2128,-954
        (17.4, [21291,9866,21266,9787,21399,9745,21439,9732,21464,9811]),  # 2136,-979
        (12, [21207,9600,21339,9558,21399,9745,21266,9787]),  # 2130,-967
    ]),
    # Olskroksgatan 28: the railway's house of 1899 on the southern tip, 13 m deep and four floors over a cellar (its height is counted on a photo), and the offices behind it
    ((19891, 11499), 5, [
        (12.7, [20111,12360,20044,12003,19985,12040,19885,12030,19880,11990,19790,12002,19679,11877,19589,11781,19467,11895,19956,12431]),  # 1979,-1210
        (16, [19955,11531,19891,11499,19589,11781,19679,11877,19856,11711,19901,11954,20030,11930], {"c": "apartments"}),  # 1981,-1172
    ]),
]
