#include "film.h"
#include <algorithm>
#include <cmath>
#include <cstring>

Film::Tex& Film::texture(const std::string& name, uint32_t tw, uint32_t th) {
  tw = std::max(1u, tw); th = std::max(1u, th); auto it = tex.find(name);
  if (it != tex.end()) { if (it->second.w == tw && it->second.h == th) return it->second; wgpuTextureViewRelease(it->second.v); wgpuTextureRelease(it->second.t); tex.erase(it); }
  Tex t; t.w = tw; t.h = th; t.t = g.texture(name.c_str(), tw, th, WGPUTextureFormat_RGBA16Float, WGPUTextureUsage_TextureBinding | WGPUTextureUsage_StorageBinding); t.v = wgpuTextureCreateView(t.t, nullptr);
  return tex[name] = t;
}

void Film::develop(WGPUBuffer light, uint32_t nw, uint32_t nh) {
  if (!mod) {
    mod = g.shader("film", shaderSource("film.wgsl")); u = g.buffer("film look", 64 + 16, WGPUBufferUsage_Uniform);
    WGPUSamplerDescriptor d = WGPU_SAMPLER_DESCRIPTOR_INIT; d.minFilter = d.magFilter = WGPUFilterMode_Linear; samp = wgpuDeviceCreateSampler(g.device, &d);
    for (const char* e : {"load", "down", "up", "bright", "narrow", "widen", "oval", "develop"}) pipes[e] = g.compute(e, mod, e);
  }
  if (!picture || nw != w || nh != h) { if (picture) wgpuBufferRelease(picture); w = nw; h = nh; picture = g.buffer("picture", uint64_t(w) * h * 4, WGPUBufferUsage_Storage | WGPUBufferUsage_CopySrc); }
  struct { float res[2]; FilmLook l; } k{{float(w), float(h)}, look}; g.write(u, &k, sizeof k);
  WGPUCommandEncoder e = wgpuDeviceCreateCommandEncoder(g.device, nullptr); std::vector<WGPUBindGroup> groups;
  auto pass = [&](const char* name, uint32_t pw, uint32_t ph, const std::vector<std::pair<uint32_t, Bind>>& in) {
    WGPUBindGroupLayout lay = wgpuComputePipelineGetBindGroupLayout(pipes[name], 0); groups.push_back(bindGroup(g, lay, in)); wgpuBindGroupLayoutRelease(lay);
    WGPUComputePassEncoder p = wgpuCommandEncoderBeginComputePass(e, nullptr); wgpuComputePassEncoderSetPipeline(p, pipes[name]); wgpuComputePassEncoderSetBindGroup(p, 0, groups.back(), 0, nullptr);
    wgpuComputePassEncoderDispatchWorkgroups(p, (pw + 7) / 8, (ph + 7) / 8, 1); wgpuComputePassEncoderEnd(p); wgpuComputePassEncoderRelease(p);
  };
  auto step = [&](const char* name, Tex& a, Tex* b, Tex& d) { std::vector<std::pair<uint32_t, Bind>> in{{2, a.v}, {4, d.v}, {5, samp}}; if (b) in.push_back({3, b->v}); pass(name, d.w, d.h, in); };
  Tex full = texture("full", w, h); pass("load", w, h, {{0, u}, {1, light}, {4, full.v}});
  // Glow: small pictures of the picture, added up again from the smallest.
  const int N = 6; Tex d[N], up[N]; for (int i = 0; i < N; i++) { d[i] = texture("down" + std::to_string(i), w >> (i + 1), h >> (i + 1)); step("down", i ? d[i - 1] : full, nullptr, d[i]); }
  up[N - 1] = d[N - 1]; for (int i = N - 2; i >= 0; i--) { up[i] = texture("up" + std::to_string(i), d[i].w, d[i].h); step("up", d[i], &up[i + 1], up[i]); }
  const int S = 8; Tex n[S], wide[S]; Tex br = texture("bright", w / 2, h / 2); step("bright", d[0], nullptr, br);
  for (int i = 0; i < S; i++) { n[i] = texture("narrow" + std::to_string(i), w >> (i + 2), h / 2); step("narrow", i ? n[i - 1] : br, nullptr, n[i]); }
  wide[S - 1] = n[S - 1]; for (int i = S - 2; i >= 0; i--) { wide[i] = texture("wide" + std::to_string(i), n[i].w, n[i].h); step("widen", n[i], &wide[i + 1], wide[i]); }
  Tex gs = texture("ghost source", w / 8, h / 8), gh = texture("ghosts", w / 4, h / 4); { Tex t2 = texture("ghost half", w / 4, h / 4); step("down", br, nullptr, t2); step("down", t2, nullptr, gs); } step("oval", gs, nullptr, gh);
  pass("develop", w, h, {{0, u}, {2, full.v}, {5, samp}, {6, up[0].v}, {7, wide[0].v}, {8, gh.v}, {9, picture}});
  WGPUCommandBuffer c = wgpuCommandEncoderFinish(e, nullptr); wgpuQueueSubmit(g.queue, 1, &c); wgpuCommandBufferRelease(c); wgpuCommandEncoderRelease(e); for (auto b : groups) wgpuBindGroupRelease(b);
}

float meter(const float* p, size_t n) {
  // The mean of the logarithms without the darkest tenth and the brightest twentieth, put a little under middle grey.
  std::vector<float> l; for (size_t i = 0; i < n; i += 7) { float y = 0.2126f * p[i * 4] + 0.7152f * p[i * 4 + 1] + 0.0722f * p[i * 4 + 2]; l.push_back(std::log(std::max(y, 1e-5f))); }
  std::sort(l.begin(), l.end()); double s = 0; size_t a = l.size() / 10, b = l.size() * 19 / 20; for (size_t i = a; i < b; i++) s += l[i];
  return 0.15f / float(std::exp(s / double(std::max<size_t>(1, b - a))));
}
