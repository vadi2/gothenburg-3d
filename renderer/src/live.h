// Live mode: a few rays per pixel and frame, made watchable by shaders/live.wgsl. Still camera: the picture keeps improving.
#pragma once
#include "renderer.h"

struct Live {
  Renderer& r; WGPUBuffer light = nullptr; float strength = 1; uint32_t samples = 0; // light: the finished frame, for Film
  explicit Live(Renderer& renderer) : r(renderer) {}
  /// Renders the next frame. `moved`: the camera or the light changed since the last one.
  void frame(bool moved, uint32_t spp = 1);
  WGPUBuffer distances() const { return guide[flip]; }   // direction and (w) metres to what every pixel shows
  void setSparks(const std::vector<Spark>& s, uint32_t more = 0); // fairy lights, drawn over the finished frame, and room for
  void beacons(const std::vector<Spark>& s);     // so many that change from frame to frame
  /// Size of the finished picture, `light`: at least that of what is traced (Renderer::w, h), which may change at any time without a break.
  void show(uint32_t width, uint32_t height) { wantW = width; wantH = height; }
  uint32_t width() const { return w; } uint32_t height() const { return h; }
  void reset() { fresh = true; }                 // cut to another place
private:
  struct View { float eye[3], tanX, right[3], tanY, up[3], lens, fwd[3], pad; };
  struct Params { View now, old; uint32_t res[2], moving, fresh; int32_t step; uint32_t last; float strength, pad; uint32_t out[2], oldRes[2]; float jitter[2], pad2[2]; };
  View old{}, base{}; bool fresh = true, held = true; uint32_t w = 0, h = 0, wantW = 0, wantH = 0, flip = 0, res[2]{}, baseRes[2]{}; WGPUBuffer hist[2]{}, guide[2]{}, tmp[2]{}, pic[2]{}, u[8]{}; WGPUBuffer sparks = nullptr, heap = nullptr, lit = nullptr, uP = nullptr, shows = nullptr; uint32_t count = 0, fixed = 0, room = 0; WGPUComputePipeline pP = nullptr, pF = nullptr, pJ = nullptr, pT = nullptr, pV = nullptr, pS = nullptr, pR = nullptr;
};
