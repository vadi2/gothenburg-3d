// Lens and film: turns the renderer's light into a picture (shaders/film.wgsl).
#pragma once
#include "gpu.h"
#include <map>
#include <string>

struct FilmLook { // as `Film` in the shader, after res
  float exposure = 1, seed = 0, bloom = .035f, streak = .02f, ghosts = .004f, halation = .05f, fringe = .5f, soft = 1, grain = .6f, vignette = .8f, contrast = 1.28f, saturation = 1.18f, warmth = 1, fade = 1, balance[4] = {1.05f, .97f, 1.03f, 0};
};
struct Film {
  Gpu& g; FilmLook look; WGPUBuffer picture = nullptr; uint32_t w = 0, h = 0;
  explicit Film(Gpu& gpu) : g(gpu) {}
  /// `light`: one vec4f per pixel. The result is in `picture`, 8 bits per channel.
  void develop(WGPUBuffer light, uint32_t w, uint32_t h);
private:
  struct Tex { WGPUTexture t; WGPUTextureView v; uint32_t w, h; };
  std::map<std::string, Tex> tex; std::map<std::string, WGPUComputePipeline> pipes; WGPUSampler samp = nullptr; WGPUBuffer u = nullptr; WGPUShaderModule mod = nullptr;
  Tex& texture(const std::string& name, uint32_t w, uint32_t h);
};
/// Exposure that puts the picture's middle tones where a camera operator would.
float meter(const float* rgba, size_t pixels);
