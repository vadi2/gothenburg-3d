"""Katrinelundsgymnasiet, Skånegatan 14: two long wings and a lower hall in one outline, cut along the ridges in the city's aerial photo of 2025 (CC0), with its colours (T40).
The form is that of BLOCKS in split_blocks.py. docs/reference/centre-from-above.md"""
BLOCKS = [
    ((11157, -4390), 14, [
        (14.7, [11080,-3786,11138,-3763,11273,-3834,11341,-4365,11157,-4390], {"rs": "gabled", "rc": "#4D626F"}),  # along Skånegatan
        (14.7, [11932,-3577,11273,-3834,11138,-3763,11477,-3555,11865,-3404], {"rs": "gabled", "rc": "#4D626F"}),  # along the yard; pale from above only where the sun shines on it, dark in a photo from the side
        (11.0, [11434,-3404,11478,-3510,11474,-3526,11477,-3555,11138,-3763,11126,-3669,11132,-3665,11117,-3528], {"rs": "flat", "rc": "#5B686E"}),  # the hall in the corner behind them; lower, as it lies in their shade: how much is a guess
    ]),
]
