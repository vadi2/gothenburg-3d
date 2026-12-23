// The renderer proper: owns the GPU copies of a scene and runs the passes. Knows nothing of files, windows or browsers.
#pragma once
#include "bvh.h"
#include "gpu.h"
#include "scene.h"

struct Globals {                       // as in shaders/scene.wgsl
  float eye[3]; uint32_t frame; float right[3], tanX, up[3], tanY, fwd[3], focus, sun[3], sunCos, sunRad[3], wet;
  uint32_t res[2], spp, bounces; float lens[4], fog[4], envRot[2], envScale, night; uint32_t tile[4];
  float time, clampAt; uint32_t lights; float lightScale; float jitter[2]; uint32_t live, first; float snow[4], trod[4];
};
struct Camera {
  float eye[3] = {0, 2, 0}, at[3] = {0, 2, -1}, roll = 0;
  float focal = 40, stop = 2.8f, focus = 0;   // mm (of the lens, as printed on it), T-stop, m; focus 0: on `at`
  float squeeze = 2;                          // an anamorphic lens sees twice as wide as its focal length suggests
};
struct Look {                                 // one kind of weather and light
  float sunDir[3] = {0.5f, 0.3f, 0}, sunRad[3] = {0, 0, 0}, sunCos = 0.99996f;
  float envTurn = 0, envScale = 1, wet = 0, night = 0, lightScale = 1, fog = 0.00025f, fogHeight = 0.012f, fogG = 0.76f, fogBase = 0;
  float snow = 0, flakes = 0, trod[5] = {0, 0, 1, 0, 0}; // lying, falling (per cubic metre), trodden path: point, direction, half width (0: none)
};
struct Env {                                  // sky photo without its sun
  int w = 0, h = 0; std::vector<float> rgb;
  float sunDir[3] = {0, 1, 0}, sunRad[3] = {0, 0, 0}; // as in the photo
  void takeSun(float cosRadius);
};
struct TextureSet { std::string name; int size = 0; std::vector<uint8_t> color, detail; }; // size x size x 4

struct Drawing { int w = 0, h = 0; std::vector<uint8_t> px; };

struct Renderer {
  Gpu& g; Bvh bvh;
  uint32_t w = 0, h = 0, frame = 0;
  Look look; Camera cam; float time = 0, distortion = 0.035f; uint32_t bounces = 5; float clampAt = 40;
  WGPUBuffer film = nullptr; bool live = false; uint32_t count = 0, salt = 0;   // film: 64 bytes per pixel, see Pixel in shaders/pathtrace.wgsl
  explicit Renderer(Gpu& gpu) : g(gpu) {}
  void setScene(const Scene& s, int threads);
  void refresh(const Scene& s, int threads);   // after Scene::move
  void relight(const Scene& s);                 // the same for its lamps; slower
  // For the viewer: people walk on the graphics card. setCrowd after setScene, then walk for every picture; `moves`: how far each actor went since the last one.
  void setCrowd(const Scene& s);
  void walk(Scene& s, float t);
  WGPUBuffer moves = nullptr;
  void setTextures(const std::vector<TextureSet>& sets);
  void setAtlas(const Drawing& signs, const Drawing& rooms); // may be empty
  void setEnv(const Env& e);
  void resize(uint32_t w, uint32_t h);
  void reset() { frame = 0; }
  // Adds samples to a rectangle of the film. The caller moves `frame` on when the whole picture is done.
  void trace(uint32_t x, uint32_t y, uint32_t tw, uint32_t th, uint32_t spp);
  struct Ray { float o[3], tmax, d[3], any; };             // see shaders/probe.wgsl
  WGPUBuffer probe(const std::vector<Ray>& rays);           // shoots single rays; the answers replace them in the buffer
  Globals globals() const;
private:
  struct Crowd { struct Walker { uint32_t a, b; float u; uint32_t corner, tri, node, box, pad; }; std::vector<Walker> walkers; std::vector<uint32_t> actor; // see shaders/crowd.wgsl
    struct Part { WGPUBuffer size; uint32_t x, y; WGPUBindGroup group = nullptr; }; std::vector<Part> parts; WGPUBuffer where = nullptr; WGPUComputePipeline bend = nullptr, refit = nullptr; } crowd;
  WGPUBuffer uGlobals = nullptr, bNodes = nullptr, bTris = nullptr, bAttrs = nullptr, bInst = nullptr, bMat = nullptr, bLights = nullptr, bAlias = nullptr;
  WGPUTexture tEnv = nullptr, tColor = nullptr, tDetail = nullptr, tAtlas[2] = {}; WGPUSampler samp = nullptr;
  WGPUComputePipeline pt = nullptr, pr = nullptr; WGPUBindGroup g0 = nullptr, g1 = nullptr;
  uint32_t nLights = 0;
  Scene home; std::vector<Light> lamps; std::vector<std::pair<float, int>> stillLamps; std::vector<uint32_t> driving; std::vector<size_t> lit; // home: where the lamps were at first
  void drive(const Scene& s);
  void bind();
};
