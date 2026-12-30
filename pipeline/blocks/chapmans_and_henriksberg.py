# Two places cut into their real levels, by the city's survey of the roofs and its aerial photo of 2025 (both CC0): each point house at Chapmans torg has a part one floor higher than the rest,
# and Henriksberg on Stigbergsliden has a lower front towards the river and a roof terrace in its north-eastern corner. Where the step between the two parts of the point houses runs, inside the
# outline, is judged from the photo: halfway along for two of them.
LEVEL = {"e": 1, "rs": "flat"}
BLOCKS = [
    # The south-western point house
    ((-28866, -15598), 8, [
        (26.6, [-28849,-15609,-28809,-15547,-28658,-15645,-28699,-15709,-28717,-15697], LEVEL),  # the higher part, 135 m2
        (23.9, [-28866,-15598,-28849,-15609,-28717,-15697,-28773,-15784,-28923,-15681], LEVEL),  # the lower, 184 m2
    ]),
    # The point house in the middle
    ((-28597, -15179), 8, [
        (25.7, [-28565,-15182,-28528,-15124,-28375,-15222,-28427,-15304,-28453,-15288,-28504,-15255,-28489,-15231], LEVEL),  # the higher part, 151 m2
        (22.8, [-28453,-15288,-28487,-15342,-28641,-15244,-28597,-15179,-28565,-15182,-28489,-15231,-28504,-15255], LEVEL),  # the lower, 149 m2
    ]),
    # The northern one
    ((-28381, -14826), 8, [
        (25.9, [-28335,-14854,-28312,-14817,-28176,-14903,-28230,-14987,-28255,-14971,-28297,-14944,-28267,-14897], LEVEL),  # the higher part, 115 m2
        (23, [-28255,-14971,-28292,-15029,-28440,-14934,-28381,-14826,-28335,-14854,-28267,-14897,-28297,-14944], LEVEL),  # the lower, 196 m2
    ]),
    # Henriksberg on Stigbergsliden
    ((-18345, -8313), 26, [
        (10.4, [-17965,-8420,-17935,-8443,-17950,-8473,-18073,-8475,-18272,-8471,-18330,-8308,-18345,-8313,-18360,-8277,-18307,-8260,-18310,-8232,-18300,-8213,-18281,-8200,-18266,-8200,-18145,-8197,-18145,-8287,-18105,-8287,-18080,-8330,-17992,-8289,-17955,-8360,-17985,-8375], LEVEL),  # the house, 760 m2
        (8.8, [-18041,-8194,-17992,-8289,-18080,-8330,-18105,-8287,-18145,-8287,-18145,-8197], {**LEVEL, "n": None}),  # the roof terrace, 143 m2
        (15.8, [-18266,-8200,-18268,-8165,-18038,-8159,-18023,-8185,-18002,-8185,-18000,-8222,-17979,-8222,-17978,-8260,-17959,-8260,-17958,-8300,-17938,-8300,-17935,-8342,-17915,-8342,-17913,-8391,-17965,-8420,-17985,-8375,-17955,-8360,-18041,-8194,-18145,-8197], {**LEVEL, "n": None}),  # the lower front to the river, 178 m2
    ]),
]
