# The film renderer

A renderer of our own in C++ for the city: a path tracer that runs on the graphics card, with an anamorphic lens and film
stock simulated behind it. No game engine and no three.js. The browser game in `src/` is separate and does not change.

## Pictures

| | Place | Size | Mode | Render time here |
|---|---|---|---|---|
| ![](gallery/ship.webp) | The sailing ship at the quay, strung with lights in December | 1920 x 804 | still, 48 rays per pixel, denoised | 4 min |
| ![](gallery/gota.webp) | Poseidon at Götaplatsen, looking down Avenyn in the first snow | 1920 x 804 | still, 48 rays per pixel, denoised | 9 min |
| ![](gallery/roofs.webp) | Skansen Kronan above the snowy roofs of Haga | 1920 x 804 | still, 48 rays per pixel, denoised | 7 min |
| ![](gallery/tram.webp) | A tram at Valand on a wet December evening | 1920 x 804 | still, 48 rays per pixel, denoised | 14 min |
| ![](gallery/umbrella.webp) | Haga Nygata in drizzle, a December evening | 1920 x 804 | still, 40 rays per pixel, denoised | 8 min |
| ![](gallery/fog.webp) | Avenyn in fog: every lamp lights the air around it | 1920 x 804 | still, 64 rays per pixel, denoised | 34 min |

These were made on a computer **without a graphics card** (4 processor cores emulating one), so the times say nothing about
a real card. What a real card manages is not known yet: nobody has measured it.

## The film

[**gothenburg-short-film.mp4**](https://github.com/vadi2/gothenburg-3d/releases/download/renderer-latest/gothenburg-short-film.mp4), 1920 x 804, 24 pictures a second, 4 rays per pixel,
denoised: from the harbour in evening mist over Avenyn and Haga to the ship strung with lights. No frame is touched up; the sound is made by code too.

## Try it

**In the browser:** <https://vadi2.github.io/gothenburg-3d/film/>. It needs WebGPU: Chrome or Edge. Chrome on Linux may need the
switch `chrome://flags/#enable-unsafe-webgpu`. There are eight places to
choose from: the sailing ship strung with lights (about 56 MB), Götaplatsen in the snow (about 83 MB), the roofs of Haga in snow (about 83 MB), the fish hall by the canal in the first snow (about 81 MB), Avenyn on a wet evening in December (about 94 MB), Haga in drizzle or snow (about 87 MB), a tram at Valand (about 83 MB) and the harbour in low sun (about 63 MB).

**On Linux** from 2022 or later (Ubuntu 22.04, Fedora 36, Debian 12 …), with a Vulkan driver and a processor with AVX2, nothing to install:

```sh
curl -LO https://github.com/vadi2/gothenburg-3d/releases/download/renderer-latest/gothenburg-film-linux.tar.gz
tar xzf gothenburg-film-linux.tar.gz
gothenburg-film/start.sh            # Avenyn; `start.sh ship`, `start.sh gota`, `start.sh roofs`, `start.sh canal`, `start.sh haga`, `start.sh valand` or `start.sh harbour` for the others. --full: whole screen, --fly: start with the flight
gothenburg-film/start.sh --bench    # how fast is this computer? 240 frames of 1920 x 804, then one line of figures
```

| | |
|---|---|
| drag, wheel | look around, focal length |
| W A S D, Q E, Shift | move, down and up, faster |
| 1 2 3 … | viewpoints |
| F | the flight |
| Space | holds everything still and lets the picture develop: after some seconds it is as good as a still |
| click, X | focus on this, focus by itself again |
| G, J L, + − | rain, sun further round, exposure |
| R | full size, or a size that keeps it smooth (standard) |
| P (Linux) | saves the picture |

In Haga, viewpoint 4 is in snowfall. In Avenyn, Haga and at Valand people walk about. The bar shows how long the card needs for a frame and at which size.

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
build/gbg-compile scenes/harbour scenes/harbour.gscn --detail 90 --mid 400 --focus -70,-650,-220,-480
build/gbg-render --scene scenes/harbour.gscn --shots shots/harbour.txt --only bridge --size 1920x804 --spp 40 --out .
```

`gbg-render` options: camera `--eye x,y,z --at x,y,z --focal mm --stop T --focus m`, light `--env sky.hdr --sun bearing
--wet 0..1 --night 0..1 --fog per-metre --snow 0..1 --flakes per-cubic-metre`, picture `--ev stops --streak --ghosts --bloom --halation --grain --contrast
--saturation`. `--keep file.light` saves the light, and `--redo file.light` runs lens and film again in a second.

### Avenyn in December, with people

```sh
renderer/tools/fetch-people.sh /tmp/rocketbox                               # characters and clips (MIT), about 1.3 GB
node renderer/tools/export.mjs --x 640 --z 950 --radius 800 --out renderer/scenes/avenyn
cd renderer
sh tools/places.sh build                                                    # all places, for Linux and for the browser
build/gbg-render --scene scenes/avenyn.gscn --shots scenes/avenyn-shots.txt --only avenyn --size 1920x804 --spp 36 --out .
```

### A film

Compile with `--moving <seconds>`: the people walk and the cars drive. Then every frame gets its own file, and a stopped run is
continued with `--from`:

```sh
build/gbg-render --scene scenes/avenyn-film.gscn --flight shots/film-1.txt --fps 24 --size 1280x536 --spp 4 --out frames
ffmpeg -framerate 24 -i frames/%05d.png -c:v libx264 -crf 17 -pix_fmt yuv420p film.mp4
```

The whole film: the workflow `Film` renders the shots that `shots/film/settings.json` lists (push to a branch `film/<name>`). `shots/film/cut.json` says which run
holds which shot and which frames to use; push to a branch `cut/<name>`, and the workflow `Film cut` puts the film together (`tools/film-join.py`), with sound that
`tools/film-sound.py` makes from scratch, and publishes it.

How it works and what is next: [NOTES.md](NOTES.md).
