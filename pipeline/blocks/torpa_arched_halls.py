# The two arched halls at the southern end of the ball-bearing works in Torpa (T67), which the map draws as one flat box: an aisle in the west, a taller front by the railway, a low link
# before it. Where they meet is read off the photo of 2025; the aisle's height and the roof on posts are the city's base map, the front's is about its highest points, the others are guesses.
BLOCKS = [
    ((25782, 19185), 6, [
        (5.5, [25210, 19657, 25265, 19671, 25374, 19245, 25384, 19206, 25397, 19151, 25342, 19137]),  # 2530.3,-1940.4: the aisle in the west
        (6, [25265, 19671, 25476, 19725, 25584, 19298, 25374, 19245]),  # 2542.4,-1948.5: the western hall under its arched roof
        (6, [25476, 19725, 25634, 19765, 25743, 19339, 25584, 19298]),  # 2560.9,-1953.2: the eastern one
        (4, [25374, 19245, 25584, 19298, 25743, 19339, 25753, 19300, 25384, 19206]),  # 2556.3,-1927.2: the low link
        (8.6, [25384, 19206, 25753, 19300, 25782, 19185, 25412, 19091, 25397, 19151]),  # 2558.3,-1919.5: the front by the railway
        (3.7, [25341, 19138, 25290, 19332, 25233, 19317, 25284, 19123], {"c": "roof", "e": None}),  # 2528.7,-1922.8: the red roof on posts
    ]),
]
