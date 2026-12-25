# The curved house in Torpa, 2979,-2088 (T67): three curved parts side by side, the middle one highest. Its outline is the city's base map, 17 points to a side, 9 on the inner one so that its walls have room for windows; where the parts
# meet is read off the photo of 2025, to about a metre, and how much higher the middle one is, 2.6 m, off its shadow.
OUTER = [29534,20463,29519,20525,29504,20588,29493,20651,29488,20715,29489,20779,29495,20843,29506,20906,29524,20968,29547,21028,29576,21086,29610,21140,29648,21192,29691,21239,29738,21283,29789,21322,29843,21357]
WEST = [29622,20484,29608,20540,29595,20596,29584,20652,29579,20709,29579,20766,29583,20824,29593,20880,29608,20935,29628,20989,29653,21040,29683,21089,29717,21135,29756,21178,29798,21216,29844,21250,29892,21282]  # between the outer part and the middle one
EAST = [29797,20527,29787,20569,29776,20612,29767,20654,29760,20697,29757,20740,29760,20784,29765,20827,29775,20870,29790,20910,29808,20950,29831,20987,29856,21023,29886,21054,29919,21083,29954,21108,29991,21131]  # between the middle part and the inner one
INNER = [29892,20550,29874,20620,29858,20691,29855,20763,29866,20834,29892,20901,29931,20962,29984,21011,30044,21050]


def between(near, far):
    return near + [n for i in range(len(far) - 2, -1, -2) for n in far[i:i + 2]]


BLOCKS = [((29935, 20933), 16, [(6.4, between(WEST, OUTER)), (9, between(EAST, WEST)), (6.4, between(INNER, EAST))])]
