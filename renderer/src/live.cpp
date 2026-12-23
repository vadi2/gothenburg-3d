#include "live.h"
#include <algorithm>
#include <cmath>
#include <cstring>

void Live::setSparks(const std::vector<Spark>& s, uint32_t more) {
  if (sparks) { wgpuBufferRelease(sparks); sparks = nullptr; } fixed = count = uint32_t(s.size()); room = more; if (!(count + more)) return;
  std::vector<Spark> all = s; all.resize(s.size() + more); sparks = r.g.buffer("sparks", all.size() * sizeof(Spark), WGPUBufferUsage_Storage, all.data()); }
void Live::beacons(const std::vector<Spark>& s) { const uint32_t n = std::min(room, uint32_t(s.size())); if (n) r.g.write(sparks, s.data(), n * sizeof(Spark), fixed * sizeof(Spark)); count = fixed + n; }

void Live::frame(bool moved, uint32_t spp) {
  Gpu& g = r.g; const auto ST = WGPUBufferUsage_Storage;
  if (!pT) { auto m = g.shader("live", shaderSource("live.wgsl")); pT = g.compute("temporal", m, "temporal"); pV = g.compute("variance", m, "variance"); pS = g.compute("smooth", m, "smooth_"); pR = g.compute("resolve", m, "resolve"); for (auto& b : u) b = g.buffer("live", sizeof(Params), WGPUBufferUsage_Uniform); }
  if (w != r.w || h != r.h) {
    w = r.w; h = r.h; fresh = true; auto again = [&](WGPUBuffer& b, const char* n) { if (b) wgpuBufferRelease(b); b = g.buffer(n, uint64_t(w) * h * 16, ST | WGPUBufferUsage_CopySrc); };
    for (int i = 0; i < 2; i++) { again(hist[i], "history"); again(guide[i], "guide"); again(tmp[i], "filter"); again(pic[i], "live picture"); }
    again(lit, "live picture with sparks"); if (heap) wgpuBufferRelease(heap); heap = g.buffer("sparks added up", uint64_t(w) * h * 12, ST);
  }
  if (moved || fresh) { r.frame = 0; flip ^= 1; } else r.frame++;   // while nothing moves, the same history stays the base
  r.live = true; r.count++;
  for (uint32_t y = 0; y < h; y += 256) r.trace(0, y, w, std::min(256u, h - y), spp);
  samples = (r.frame + 1) * spp;
  Globals c = r.globals(); View v{}; memcpy(v.eye, c.eye, 12); memcpy(v.right, c.right, 12); memcpy(v.up, c.up, 12); memcpy(v.fwd, c.fwd, 12); v.tanX = c.tanX; v.tanY = c.tanY; v.lens = c.lens[2];
  if (moved || fresh) base = old;
  Params p{}; p.now = v; p.old = base; p.res[0] = w; p.res[1] = h; p.moving = moved; p.strength = strength;
  if (fresh) held = true; else if (moved) held = false; p.fresh = held;
  WGPUCommandEncoder e = wgpuDeviceCreateCommandEncoder(g.device, nullptr); std::vector<WGPUBindGroup> groups; int k = 0;
  auto pass = [&](WGPUComputePipeline pipe, std::vector<std::pair<uint32_t, Bind>> in, bool uses = true) {
    g.write(u[k], &p, sizeof p); (void)uses; in.push_back({0, u[k++]}); auto lay = wgpuComputePipelineGetBindGroupLayout(pipe, 0); groups.push_back(bindGroup(g, lay, in)); wgpuBindGroupLayoutRelease(lay);
    auto q = wgpuCommandEncoderBeginComputePass(e, nullptr); wgpuComputePassEncoderSetPipeline(q, pipe); wgpuComputePassEncoderSetBindGroup(q, 0, groups.back(), 0, nullptr); wgpuComputePassEncoderDispatchWorkgroups(q, (w + 7) / 8, (h + 7) / 8, 1); wgpuComputePassEncoderEnd(q); wgpuComputePassEncoderRelease(q); };
  uint32_t a = flip, b = flip ^ 1; // b holds the frame before the last movement
  pass(pT, {{1, r.film}, {2, hist[b]}, {3, guide[b]}, {4, hist[a]}, {5, guide[a]}, {11, r.moves}});
  pass(pV, {{6, guide[a]}, {8, tmp[0]}, {9, hist[a]}});
  const int N = 5; for (int i = 0; i < N; i++) { p.step = 1 << i; p.last = i == N - 1; pass(pS, {{1, r.film}, {6, guide[a]}, {7, tmp[i & 1]}, {8, tmp[(i & 1) ^ 1]}, {9, hist[a]}}); }
  pass(pR, {{1, r.film}, {6, guide[a]}, {7, tmp[N & 1]}, {8, pic[a]}, {10, pic[b]}, {11, r.moves}}); light = pic[a];
  const float flakes = c.snow[1]; if (count || flakes > 0) {
    if (!pP) { auto m = g.shader("sparks", shaderSource("sparks.wgsl")); pP = g.compute("splat", m, "splat"); pJ = g.compute("join", m, "join"); pF = g.compute("flakes", m, "flakes"); uP = g.buffer("sparks", 128, WGPUBufferUsage_Uniform); }
    struct { View v; uint32_t res[2], count; float scale, pupil[2], fog, time, low[3], cell; uint32_t box[3], pad; } q{v, {w, h}, count, c.lightScale, {c.lens[0], c.lens[1]}, c.fog[0], c.time, {}, 1, {}, 0}; static_assert(sizeof q == 128); q.v.pad = c.focus;
    if (flakes > 0) { q.cell = cbrtf(1 / flakes); const float drift[3] = {.55f, -1.25f, .2f}, reach = 14; // the box around what the camera sees, in cells that sink with the snow
      for (int i = 0; i < 3; i++) { float lo = v.eye[i], hi = lo; for (int s = 0; s < 4; s++) { float e = v.eye[i] + reach * (v.fwd[i] + v.right[i] * v.tanX * (s & 1 ? 1.2f : -1.2f) + v.up[i] * v.tanY * (s & 2 ? 1.2f : -1.2f)); lo = std::min(lo, e); hi = std::max(hi, e); }
        q.low[i] = floorf((lo - drift[i] * c.time) / q.cell); q.box[i] = uint32_t(floorf((hi - drift[i] * c.time) / q.cell) - q.low[i]) + 1; } }
    g.write(uP, &q, sizeof q);
    auto run = [&](WGPUComputePipeline pipe, const std::vector<std::pair<uint32_t, Bind>>& in, uint32_t x, uint32_t y) { auto lay = wgpuComputePipelineGetBindGroupLayout(pipe, 0); groups.push_back(bindGroup(g, lay, in)); wgpuBindGroupLayoutRelease(lay);
      auto s = wgpuCommandEncoderBeginComputePass(e, nullptr); wgpuComputePassEncoderSetPipeline(s, pipe); wgpuComputePassEncoderSetBindGroup(s, 0, groups.back(), 0, nullptr); wgpuComputePassEncoderDispatchWorkgroups(s, x, y, 1); wgpuComputePassEncoderEnd(s); wgpuComputePassEncoderRelease(s); };
    auto points = [&](WGPUComputePipeline pipe, uint32_t many, std::pair<uint32_t, Bind> from) { const uint32_t n = (many + 63) / 64, x = std::min(n, 1024u); run(pipe, {{0, uP}, from, {2, guide[a]}, {3, heap}}, x, (n + x - 1) / x); };
    if (count) points(pP, count, {1, sparks}); if (flakes > 0) points(pF, q.box[0] * q.box[1] * q.box[2], {4, pic[a]});
    run(pJ, {{0, uP}, {3, heap}, {4, pic[a]}, {5, lit}}, (w + 7) / 8, (h + 7) / 8); light = lit;
  }
  auto c2 = wgpuCommandEncoderFinish(e, nullptr); wgpuQueueSubmit(g.queue, 1, &c2); wgpuCommandBufferRelease(c2); wgpuCommandEncoderRelease(e); for (auto x : groups) wgpuBindGroupRelease(x);
  old = v; fresh = false;
}
