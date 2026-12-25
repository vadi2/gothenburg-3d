"""The playground of Lackarebäck and the lawns between the offices by the railway, which the map does not know (T54): public/data/landuse.json.

Usage: python3 -I pipeline/lackareback_yards.py [DATA_DIR]    before asphalt_yards.py, which leaves these lawns out; running it twice changes nothing.
Traced off the city's aerial photo of 2021 (CC0). Between the offices much lies in the shade: where a lawn ends there is a guess of a metre or two.

The offices lie on what the game takes for one industrial yard (src/features/outskirts.js), but terrain.bin has it as unpaved, so src/core/drape.js would leave
these lawns out as "the same as the ground below". One fifteenth of paving in terrain.bin, too little to be seen, makes it lay them. Does terrain.bin conflict in
a merge? Take the one from main and run this again.
"""
import gzip, json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from bjorkekarr_yards import add

# x east, z south, in metres
PLACES = [
    ("playground", [(3900.0, 4411.5), (3905.7, 4417.2), (3907.6, 4427.8), (3895.2, 4429.3), (3891.7, 4422.0), (3895.2, 4414.3)]),  # in the middle of the four terraces
    ("grass", [(3076.5, 4431.9), (3086.2, 4433.8), (3086.2, 4460.0), (3087.8, 4487.5), (3083.1, 4487.5), (3080.0, 4475.0), (3076.5, 4460.0)]),  # offices: along the red wing
    ("grass", [(3091.0, 4442.5), (3093.5, 4442.5), (3099.4, 4480.0), (3094.4, 4480.0), (3091.9, 4462.5)]),  # offices: along the wing east of it
    ("grass", [(3107.8, 4430.0), (3110.6, 4430.0), (3114.4, 4452.5), (3116.2, 4470.0), (3118.1, 4480.0), (3114.4, 4481.2)]),  # offices: on the other side of that wing
    ("grass", [(3116.2, 4430.0), (3128.8, 4436.2), (3132.5, 4455.0), (3136.9, 4478.8), (3126.2, 4480.0), (3124.4, 4470.0), (3120.6, 4456.2), (3117.5, 4441.2)]),  # offices: the garden before the eastern wing
    ("grass", [(3053.8, 4481.2), (3060.6, 4487.5), (3065.0, 4507.5), (3056.2, 4508.8)]),  # offices: the garden behind the red wing
    ("grass", [(3017.9, 4547.7), (3041.7, 4547.7), (3041.7, 4557.4), (3036.8, 4561.8), (3018.4, 4556.9)]),  # offices: before the southern front, west
    ("grass", [(3061.2, 4547.7), (3093.2, 4546.0), (3094.2, 4550.9), (3085.6, 4558.5), (3080.2, 4562.3), (3062.8, 4565.0)]),  # offices: before the southern front, east
    ("grass", [(3020.6, 4566.1), (3029.2, 4567.2), (3036.8, 4574.8), (3043.3, 4580.2), (3047.7, 4583.4), (3045.5, 4592.1), (3021.7, 4589.9), (3019.5, 4584.5)]),  # offices: south of the forecourt
    ("grass", [(3250.5, 4514.5), (3251.5, 4529.0), (3246.0, 4534.0), (3240.0, 4538.0), (3238.0, 4544.0), (3203.0, 4544.0), (3225.0, 4527.0)]),  # dry grass between the road and the wood
    ("grass", [(3256.0, 4511.5), (3276.0, 4500.5), (3274.5, 4506.0), (3270.8, 4507.0), (3270.8, 4519.0), (3273.0, 4530.5), (3277.0, 4531.5), (3278.5, 4538.8), (3256.5, 4538.8)]),  # the same, between the bays
    ("grass", [(3286.5, 4499.0), (3298.0, 4488.0), (3306.0, 4485.0), (3308.5, 4493.0), (3309.0, 4538.8), (3288.0, 4538.8), (3287.0, 4519.0)]),  # the same, by the railway
]


OFFICES = (3010, 4400, 3320, 4560)  # x0, z0, x1, z1


def lay_lawns(data):
    head, path = json.loads((data / "terrain.json").read_text()), data / "terrain.bin"
    terrain = bytearray(gzip.decompress(path.read_bytes()))
    before, paved, start, x0, z0, x1, z1 = bytes(terrain), head["paved"], head["cols"] * head["rows"] * 2, *OFFICES
    side = head["cell"] * paved["step"]
    for row in range(paved["rows"]):
        for col in range(paved["cols"]):
            n = start + row * paved["cols"] + col
            if x0 <= head["x0"] + col * side <= x1 and z0 <= head["z0"] + row * side <= z1 and terrain[n] < 16:
                terrain[n] += 16
    if terrain != before:
        path.write_bytes(gzip.compress(bytes(terrain), 9, mtime=0))


if __name__ == "__main__":
    data = pathlib.Path(*sys.argv[1:2] or ["public/data"])
    add(data / "landuse.json", "landuse", PLACES)
    lay_lawns(data)
