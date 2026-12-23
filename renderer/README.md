# The film renderer

A renderer of our own in C++ for the city: a path tracer that runs on the graphics card, with an anamorphic lens and film
stock simulated behind it. No game engine and no three.js. The browser game in `src/` is separate and does not change.

## Pictures

| | Place | Size | Mode | Render time here |
|---|---|---|---|---|
GALLERY
These were made on a computer **without a graphics card** (4 processor cores emulating one), so the times say nothing about
a real card. What a real card manages is not known yet: nobody has measured it.

## Make a picture (Linux)

You need clang, CMake, Ninja, Node 22 and a Vulkan driver. On Ubuntu 24.04:

```sh
sudo apt install clang cmake ninja-build nlohmann-json3-dev libstb-dev zlib1g-dev mesa-vulkan-drivers python3-pil python3-numpy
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

How it works and what is next: [NOTES.md](NOTES.md).
