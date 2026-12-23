# The film renderer

A renderer of our own in C++ for the city: a path tracer that runs on the graphics card, with an anamorphic lens and film
stock simulated behind it. No game engine and no three.js. The browser game in `src/` is separate and does not change.

## Pictures

| | Place | Size | Mode | Render time here |
|---|---|---|---|---|
| ![](gallery/avenyn.webp) | Avenyn towards Götaplatsen, a wet evening in December | 1920 x 804 | still, 36 rays per pixel, denoised | 17 min |
| ![](gallery/bridge.webp) | From Hisingsbron: Läppstiftet, Barken Viking, the opera, the river to the west | 1920 x 804 | still, 48 rays per pixel, denoised | 3 min |
| ![](gallery/viking.webp) | The bow of Barken Viking at the quay | 1920 x 804 | still, 48 rays per pixel, denoised | 3 min |
| ![](gallery/quay.webp) | Lilla Bommen from the river | 1920 x 804 | still, 48 rays per pixel, denoised | 3 min |

These were made on a computer **without a graphics card** (4 processor cores emulating one), so the times say nothing about
a real card. What a real card manages is not known yet: nobody has measured it.

## Try it

**In the browser:** <https://vadi2.github.io/gothenburg-3d/film/>. It needs WebGPU: Chrome or Edge. Chrome on Linux may need the
switch `chrome://flags/#enable-unsafe-webgpu`. It downloads about 50 MB.

**On Linux**, with a Vulkan driver, nothing to install:

```sh
curl -LO https://github.com/vadi2/gothenburg-3d/releases/download/renderer-latest/gothenburg-film-linux.tar.gz
tar xzf gothenburg-film-linux.tar.gz
gothenburg-film/start.sh            # --full: whole screen, --fly: start with the flight
gothenburg-film/start.sh --bench    # how fast is this computer? 240 frames of 1920 x 804, then one line of figures
```

| | |
|---|---|
| drag, wheel | look around, focal length |
| W A S D, Q E, Shift | move, down and up, faster |
| 1 2 3 | places |
| F | the flight |
| Space | holds everything still and lets the picture develop: after some seconds it is as good as a still |
| click, X | focus on this, focus by itself again |
| G, J L, + − | rain, sun further round, exposure |
| R | full size, or a size that keeps it smooth (standard) |
| P (Linux) | saves the picture |

The bar shows how long the card needs for a frame and at which size.

## Make a picture (Linux)

You need clang, CMake, Ninja, Node 22 and a Vulkan driver. On Ubuntu 24.04:

```sh
sudo apt install clang cmake ninja-build nlohmann-json3-dev libstb-dev zlib1g-dev libglfw3-dev mesa-vulkan-drivers python3-pil python3-numpy
# wgpu-native and, for noise-free stills, Open Image Denoise: unpack into /opt/wgpu and /opt/oidn
#   https://github.com/gfx-rs/wgpu-native/releases/download/v29.0.1.1/wgpu-linux-x86_64-release.zip
#   https://github.com/RenderKit/oidn/releases/download/v2.3.3/oidn-2.3.3.x86_64.linux.tar.gz

python3 renderer/tools/fetch-assets.py                                      # materials and skies, 140 MB
npm ci && npm run build                                                     # the game, which the city comes from
node renderer/tools/export.mjs --x -260 --z -330 --out renderer/scenes/harbour

cmake -S renderer -B renderer/build -G Ninja -DCMAKE_CXX_COMPILER=clang++ && ninja -C renderer/build
cd renderer
build/gbg-compile scenes/harbour scenes/harbour.gscn --detail 110 --mid 400
build/gbg-render --scene scenes/harbour.gscn --shots shots/harbour.txt --only bridge --size 1920x804 --spp 40 --out .
```

`gbg-render` options: camera `--eye x,y,z --at x,y,z --focal mm --stop T --focus m`, light `--env sky.hdr --sun bearing
--wet 0..1 --night 0..1 --fog per-metre`, picture `--ev stops --streak --ghosts --bloom --halation --grain --contrast
--saturation`. `--keep file.light` saves the light, and `--redo file.light` runs lens and film again in a second.

### Avenyn in December, with people

```sh
renderer/tools/fetch-people.sh /tmp/rocketbox                               # characters and clips (MIT), about 1.3 GB
node renderer/tools/export.mjs --x 640 --z 950 --radius 800 --out renderer/scenes/avenyn
cd renderer
python3 tools/place.py 640,953 .61,.79 < shots/avenyn-street.txt > shots/avenyn-extras.txt     # who and what stands where
build/gbg-compile scenes/avenyn scenes/avenyn.gscn --season winter --detail 45 --mid 150 --reach 900 \
  --focus 745,1090,690,1022,630,945 --people assets/people --extras shots/avenyn-extras.txt
build/gbg-render --scene scenes/avenyn.gscn --shots shots/avenyn.txt --only avenyn --size 1920x804 --spp 36 --out .
```

### A film

Compile with `--moving <seconds>`: the people walk and the cars drive. Then every frame gets its own file, and a stopped run is
continued with `--from`:

```sh
build/gbg-render --scene scenes/avenyn-film.gscn --flight shots/film-1.txt --fps 24 --size 1280x536 --spp 4 --out frames
ffmpeg -framerate 24 -i frames/%05d.png -c:v libx264 -crf 17 -pix_fmt yuv420p film.mp4
```

How it works and what is next: [NOTES.md](NOTES.md).
