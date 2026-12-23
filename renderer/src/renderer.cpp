#include "renderer.h"
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <map>

static const WGPUBufferUsage STORE = WGPUBufferUsage_Storage;
template <class T> static WGPUBuffer store(Gpu& g, const char* name, const std::vector<T>& v) {
  T none{}; return g.buffer(name, std::max<size_t>(1, v.size()) * sizeof(T), STORE, v.empty() ? &none : v.data());
}

using Best = std::vector<std::pair<float, int>>;
static float worth(const Light& l, float x, float z) { // how much a lamp matters round here
  const float dx = l.p[0] - x, dz = l.p[2] - z, d2 = dx * dx + dz * dz;
  if (l.cosCut > -.99f && d2 > 144) { float q = sqrtf(d2); if ((-dx * l.dir[0] - dz * l.dir[2]) / q < l.cosCut * .8f - .2f) return 0; } // turned away
  return (l.color[0] + l.color[1] + l.color[2]) * l.r * l.r / std::max(d2, 25.f);
}
static Light cellOf(const std::pair<float, int>* best, size_t k) {
  float f[12] = {}; for (size_t i = 0; i < k; i++) f[i / 2] += float(best[i].second + 1) * (i % 2 ? 4096.f : 1.f);
  Light c; static_assert(sizeof c == sizeof f); memcpy(&c, f, sizeof f); return c;
}

/// The lamps, and which of them matter where: a header (origin, cell size, cells each way), the lamps, then per cell of the city the 24
/// strongest, as two numbers (from 1, 0 = none) per float. Everything has the size of a Light, so one binding serves all.
/// Lamps in `drives` are left out of the cells, and `still` gets what stands in each: see Renderer::drive.
static std::vector<Light> lightList(const std::vector<Light>& in, const std::vector<uint8_t>& drives = {}, Best* still = nullptr) {
  std::vector<Light> o(1); if (in.empty()) return o;
  const float cell = 8; float lo[2] = {1e9f, 1e9f}, hi[2] = {-1e9f, -1e9f};
  for (auto& l : in) for (int k = 0; k < 2; k++) { lo[k] = std::min(lo[k], l.p[k * 2] - 60); hi[k] = std::max(hi[k], l.p[k * 2] + 60); }
  int nx = int((hi[0] - lo[0]) / cell) + 1, nz = int((hi[1] - lo[1]) / cell) + 1; size_t n = std::min<size_t>(in.size(), 4095);
  o[0].p[0] = lo[0]; o[0].p[1] = lo[1]; o[0].p[2] = cell; o[0].color[0] = float(nx); o[0].color[1] = float(nz); o[0].color[2] = float(n);
  o.insert(o.end(), in.begin(), in.begin() + long(n));
  Best best;
  for (int z = 0; z < nz; z++) for (int x = 0; x < nx; x++) {
    float cx = lo[0] + (float(x) + .5f) * cell, cz = lo[1] + (float(z) + .5f) * cell; best.clear();
    for (size_t i = 0; i < n; i++) { if (!drives.empty() && drives[i]) continue; if (float w = worth(in[i], cx, cz); w > 0) best.push_back({-w, int(i)}); }
    size_t k = std::min<size_t>(24, best.size()); std::partial_sort(best.begin(), best.begin() + long(k), best.end()); best.resize(k);
    if (still) still->insert(still->end(), best.begin(), best.end()), still->resize(still->size() + 24 - k, {0.f, -1});
    o.push_back(cellOf(best.data(), k));
  }
  return o;
}

void Renderer::setScene(const Scene& s, int threads) {
  bvh.build(s, threads);
  bNodes = store(g, "nodes", bvh.nodes); bTris = store(g, "triangles", bvh.tris); bAttrs = store(g, "attributes", bvh.attrs);
  bInst = store(g, "instances", bvh.instances); bMat = store(g, "materials", s.materials); home.lights = s.lights;
  std::vector<uint8_t> drives; for (auto& a : s.actors) if (a.bend != 0 && a.lightCount) { drives.resize(s.lights.size()); std::fill_n(drives.begin() + a.firstLight, a.lightCount, uint8_t(1)); }
  driving.clear(); stillLamps.clear(); for (uint32_t i = 0; i < drives.size(); i++) if (drives[i]) driving.push_back(i);
  lamps = lightList(s.lights, drives, &stillLamps); bLights = store(g, "lights", lamps); drive(s);
  nLights = uint32_t(s.lights.size()); g0 = nullptr; setCrowd(s);
}

void Renderer::refresh(const Scene& s, int threads) {
  auto c = bvh.refresh(s, threads);
  for (auto& r : c.nodes) g.write(bNodes, &bvh.nodes[r.first], r.count * sizeof(Node8), r.first * sizeof(Node8));
  for (auto& r : c.tris) { g.write(bTris, &bvh.tris[r.first], r.count * sizeof(TriPos), r.first * sizeof(TriPos)); g.write(bAttrs, &bvh.attrs[r.first], r.count * sizeof(TriAttr), r.first * sizeof(TriAttr)); }
  g.write(bInst, bvh.instances.data(), bvh.instances.size() * sizeof(GpuInstance));
}
/// Headlights of cars that drive for ever: sorted into the cells they reach, among the lamps that stand there.
void Renderer::drive(const Scene& s) {
  if (driving.empty()) return; const float x0 = lamps[0].p[0], z0 = lamps[0].p[1], cell = lamps[0].p[2]; const int nx = int(lamps[0].color[0]), nz = int(lamps[0].color[1]); const size_t n = size_t(lamps[0].color[2]), first = 1 + n;
  std::map<size_t, Best> more; const int REACH = 11; // cells: beyond 90 m nobody sees by them
  for (uint32_t i : driving) { if (i >= n) continue; const Light& l = s.lights[i]; lamps[1 + i] = l; const int cx = int((l.p[0] - x0) / cell), cz = int((l.p[2] - z0) / cell);
    for (int z = std::max(0, cz - REACH); z <= std::min(nz - 1, cz + REACH); z++) for (int x = std::max(0, cx - REACH); x <= std::min(nx - 1, cx + REACH); x++)
      if (float w = worth(l, x0 + (float(x) + .5f) * cell, z0 + (float(z) + .5f) * cell); w > 0) more[size_t(z * nx + x)].push_back({-w, int(i)}); }
  auto put = [&](size_t c, const Best* extra) { Best b(stillLamps.begin() + long(c * 24), stillLamps.begin() + long(c * 24 + 24)); while (!b.empty() && b.back().second < 0) b.pop_back();
    if (extra) { b.insert(b.end(), extra->begin(), extra->end()); std::sort(b.begin(), b.end()); } lamps[first + c] = cellOf(b.data(), std::min<size_t>(24, b.size())); };
  for (size_t c : lit) if (!more.count(c)) put(c, nullptr);
  lit.clear(); for (auto& [c, b] : more) { put(c, &b); lit.push_back(c); }
  g.write(bLights, lamps.data(), lamps.size() * sizeof(Light));
}
void Renderer::relight(const Scene& s) { auto l = lightList(s.lights); const uint64_t size = l.size() * sizeof(Light); if (size > wgpuBufferGetSize(bLights)) { bLights = store(g, "lights", l); g0 = nullptr; } else g.write(bLights, l.data(), size); }

static uint8_t srgb8(float c) { c = std::clamp(c, 0.f, 1.f); c = c <= 0.0031308f ? c * 12.92f : 1.055f * powf(c, 1 / 2.4f) - 0.055f; return uint8_t(c * 255 + 0.5f); }
static float linear8(uint8_t b) { static float t[256]; if (!t[255]) for (int i = 0; i < 256; i++) { float c = i / 255.f; t[i] = c <= 0.04045f ? c / 12.92f : powf((c + 0.055f) / 1.055f, 2.4f); } return t[b]; }

void Renderer::setTextures(const std::vector<TextureSet>& sets) {
  int size = sets.empty() ? 4 : sets[0].size, mips = 1; while (size >> mips) mips++;
  uint32_t n = std::max<uint32_t>(2, uint32_t(sets.size()));     // a single layer would make the view a plain 2D one
  auto use = WGPUTextureUsage_TextureBinding | WGPUTextureUsage_CopyDst;
  tColor = g.texture("colour", size, size, WGPUTextureFormat_RGBA8UnormSrgb, use, n, mips);
  tDetail = g.texture("detail", size, size, WGPUTextureFormat_RGBA8Unorm, use, n, mips);
  for (size_t l = 0; l < sets.size(); l++) for (int which = 0; which < 2; which++) {
    std::vector<uint8_t> px = which ? sets[l].detail : sets[l].color;
    for (int m = 0, s = size; m < mips; m++, s /= 2) {
      g.upload(which ? tDetail : tColor, uint32_t(l), m, s, s, 4, px.data());
      if (s == 1) break;
      std::vector<uint8_t> half(size_t(s / 2) * (s / 2) * 4);
      for (int y = 0; y < s / 2; y++) for (int x = 0; x < s / 2; x++) for (int c = 0; c < 4; c++) {
        const uint8_t* a = &px[(size_t(2 * y) * s + 2 * x) * 4 + c]; int v[4] = {a[0], a[4], a[size_t(s) * 4], a[size_t(s) * 4 + 4]};
        half[(size_t(y) * (s / 2) + x) * 4 + c] = !which && c < 3 ? srgb8((linear8(v[0]) + linear8(v[1]) + linear8(v[2]) + linear8(v[3])) / 4) : uint8_t((v[0] + v[1] + v[2] + v[3] + 2) / 4);
      }
      px = std::move(half);
    }
  }
  g0 = nullptr;
}

void Renderer::setAtlas(const Drawing& a, const Drawing& b) {
  for (int k = 0; k < 2; k++) {
    Drawing p = k ? b : a; if (p.px.empty()) { p.w = p.h = 1; p.px.assign(4, 255); }
    int mips = 1; while (mips < 7 && (p.w >> mips) && (p.h >> mips)) mips++;
    tAtlas[k] = g.texture("atlas", p.w, p.h, WGPUTextureFormat_RGBA8UnormSrgb, WGPUTextureUsage_TextureBinding | WGPUTextureUsage_CopyDst, 1, mips);
    for (int m = 0;; m++) {
      g.upload(tAtlas[k], 0, m, p.w, p.h, 4, p.px.data()); if (m + 1 == mips) break;
      Drawing h; h.w = p.w / 2; h.h = p.h / 2; h.px.resize(size_t(h.w) * h.h * 4);
      for (int y = 0; y < h.h; y++) for (int x = 0; x < h.w; x++) for (int c = 0; c < 4; c++) {
        const uint8_t* q = &p.px[(size_t(2 * y) * p.w + 2 * x) * 4 + c]; int v[4] = {q[0], q[4], q[size_t(p.w) * 4], q[size_t(p.w) * 4 + 4]};
        h.px[(size_t(y) * h.w + x) * 4 + c] = c < 3 ? srgb8((linear8(v[0]) + linear8(v[1]) + linear8(v[2]) + linear8(v[3])) / 4) : uint8_t((v[0] + v[1] + v[2] + v[3] + 2) / 4);
      }
      p = std::move(h);
    }
  }
  g0 = nullptr;
}

void Env::takeSun(float cosRadius) {
  // The brightest spot is the sun: cut it out, keep its light and hand it to the shader as a disc of its own.
  size_t best = 0; float top = 0;
  auto lum = [&](size_t i) { return 0.2126f * rgb[i * 3] + 0.7152f * rgb[i * 3 + 1] + 0.0722f * rgb[i * 3 + 2]; };
  for (size_t i = 0; i < size_t(w) * h; i++) if (lum(i) > top) { top = lum(i); best = i; }
  auto dir = [&](int x, int y, float* d) { float p = (float(x) + 0.5f) / w * 2 * M_PI - M_PI, t = (float(y) + 0.5f) / h * M_PI; d[0] = cosf(p) * sinf(t); d[1] = cosf(t); d[2] = sinf(p) * sinf(t); };
  dir(int(best % w), int(best / w), sunDir);
  // How bright is the sky around it? Everything above that belongs to the sun.
  std::vector<float> ring; float d[3];
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x += 2) { dir(x, y, d); float c = d[0] * sunDir[0] + d[1] * sunDir[1] + d[2] * sunDir[2]; if (c > cosf(0.10f) && c < cosf(0.06f)) ring.push_back(lum(size_t(y) * w + x)); }
  std::sort(ring.begin(), ring.end()); float level = ring.empty() ? 1 : ring[ring.size() / 2] * 2.5f, sum[3] = {0, 0, 0};
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
    dir(x, y, d); if (d[0] * sunDir[0] + d[1] * sunDir[1] + d[2] * sunDir[2] < cosf(0.10f)) continue;
    size_t i = size_t(y) * w + x; float l = lum(i); if (l <= level) continue;
    float solid = 2 * M_PI / w * M_PI / h * sinf((float(y) + 0.5f) / h * M_PI), keep = level / l;
    for (int k = 0; k < 3; k++) { sum[k] += rgb[i * 3 + k] * (1 - keep) * solid; rgb[i * 3 + k] *= keep; }
  }
  float disc = 2 * M_PI * (1 - cosRadius);
  for (int k = 0; k < 3; k++) sunRad[k] = sum[k] / disc;
}

void Renderer::setEnv(const Env& e) {
  int mips = 1; while ((e.w >> mips) && (e.h >> mips)) mips++;
  tEnv = g.texture("sky", e.w, e.h, WGPUTextureFormat_RGBA16Float, WGPUTextureUsage_TextureBinding | WGPUTextureUsage_CopyDst, 1, mips);
  std::vector<float> cur = e.rgb; int w0 = e.w, h0 = e.h; const int AW = 512, AH = 256; std::vector<float> small;
  for (int m = 0; m < mips; m++) {
    std::vector<uint16_t> half(size_t(w0) * h0 * 4);
    for (size_t i = 0; i < size_t(w0) * h0; i++) { for (int k = 0; k < 3; k++) half[i * 4 + k] = toHalf(cur[i * 3 + k]); half[i * 4 + 3] = 0x3c00; }
    g.upload(tEnv, 0, m, w0, h0, 8, half.data());
    if (w0 == AW) small = cur;
    if (w0 < 2 || h0 < 2) break;
    std::vector<float> next(size_t(w0 / 2) * (h0 / 2) * 3);
    for (int y = 0; y < h0 / 2; y++) for (int x = 0; x < w0 / 2; x++) for (int k = 0; k < 3; k++)
      next[(size_t(y) * (w0 / 2) + x) * 3 + k] = 0.25f * (cur[(size_t(2 * y) * w0 + 2 * x) * 3 + k] + cur[(size_t(2 * y) * w0 + 2 * x + 1) * 3 + k] + cur[(size_t(2 * y + 1) * w0 + 2 * x) * 3 + k] + cur[(size_t(2 * y + 1) * w0 + 2 * x + 1) * 3 + k]);
    cur = std::move(next); w0 /= 2; h0 /= 2;
  }
  // Alias table: picks a direction in proportion to its light with one lookup. The lower half of the sky photo is ground: rare.
  struct A { float p, alias, pdf, w; }; std::vector<A> t(size_t(AW) * AH); std::vector<double> q(t.size()); double sum = 0;
  if (small.empty()) small.assign(t.size() * 3, 1.f);
  for (int y = 0; y < AH; y++) for (int x = 0; x < AW; x++) { size_t i = size_t(y) * AW + x; q[i] = (small[i * 3] * 0.3 + small[i * 3 + 1] * 0.6 + small[i * 3 + 2] * 0.1 + 1e-4) * sin((y + 0.5) / AH * M_PI) * (y > AH * 0.52 ? 0.02 : 1); sum += q[i]; }
  std::vector<uint32_t> lo, hi;
  for (size_t i = 0; i < q.size(); i++) {
    double s = sin((double(i / AW) + 0.5) / AH * M_PI);
    q[i] *= q.size() / sum; t[i] = {1, float(i), float(q[i] / (2 * M_PI * M_PI * s)), float(AW)}; (q[i] < 1 ? lo : hi).push_back(uint32_t(i));
  }
  while (!lo.empty() && !hi.empty()) { uint32_t a = lo.back(), b = hi.back(); lo.pop_back(); t[a].p = float(q[a]); t[a].alias = float(b); q[b] -= 1 - q[a]; if (q[b] < 1) { hi.pop_back(); lo.push_back(b); } }
  bAlias = store(g, "sky directions", t);
  memcpy(look.sunRad, e.sunRad, 12); g0 = nullptr;
}

void Renderer::resize(uint32_t nw, uint32_t nh) {
  w = nw; h = nh; if (film) wgpuBufferRelease(film);
  film = g.buffer("film", uint64_t(w) * h * 64, STORE | WGPUBufferUsage_CopySrc); g1 = nullptr; frame = 0;
}

static void norm(float* v) { float l = sqrtf(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); for (int k = 0; k < 3; k++) v[k] /= l; }
static void cross3(const float* a, const float* b, float* o) { o[0] = a[1] * b[2] - a[2] * b[1]; o[1] = a[2] * b[0] - a[0] * b[2]; o[2] = a[0] * b[1] - a[1] * b[0]; }

Globals Renderer::globals() const {
  Globals u{}; memcpy(u.eye, cam.eye, 12); u.frame = frame;
  float dist = 0; for (int k = 0; k < 3; k++) { u.fwd[k] = cam.at[k] - cam.eye[k]; dist += u.fwd[k] * u.fwd[k]; } dist = sqrtf(dist); norm(u.fwd);
  float y[3] = {0, 1, 0}; cross3(u.fwd, y, u.right); norm(u.right); cross3(u.right, u.fwd, u.up);
  if (cam.roll) { float c = cosf(cam.roll), s = sinf(cam.roll); for (int k = 0; k < 3; k++) { float a = u.right[k], b = u.up[k]; u.right[k] = a * c + b * s; u.up[k] = b * c - a * s; } }
  u.focus = cam.focus > 0 ? cam.focus : dist;
  // Super 35, 4-perf: the picture is 18.7 mm high on film, and the lens squeezes the width.
  float aspect = float(w) / h;
  u.tanY = 0.5f * 18.7f / cam.focal * (1 - 0.02f * std::min(1.f, 2 / u.focus)); u.tanX = u.tanY * aspect; // breathing: a near focus sees a little less
  float pupil = 0.5f * cam.focal * 0.001f / cam.stop; u.lens[0] = pupil / cam.squeeze; u.lens[1] = pupil; u.lens[2] = distortion; u.lens[3] = 0.55f;
  memcpy(u.sun, look.sunDir, 12); u.sunCos = look.sunCos; memcpy(u.sunRad, look.sunRad, 12); u.wet = look.wet;
  u.res[0] = w; u.res[1] = h; u.spp = 1; u.bounces = bounces;
  u.fog[0] = look.fog; u.fog[1] = look.fogHeight; u.fog[2] = look.fogG; u.fog[3] = look.fogBase;
  u.snow[0] = look.snow; u.snow[1] = look.flakes; u.snow[2] = look.trod[4]; memcpy(u.trod, look.trod, 16);
  u.envRot[0] = cosf(look.envTurn); u.envRot[1] = sinf(look.envTurn); u.envScale = look.envScale; u.night = look.night;
  u.time = time; u.clampAt = clampAt; u.lights = nLights; u.lightScale = look.lightScale;
  u.live = live; u.first = live ? count : salt + frame;
  auto halton = [](uint32_t i, uint32_t b) { float f = 1, r = 0; for (i++; i; i /= b) { f /= float(b); r += f * float(i % b); } return r; }; u.jitter[0] = halton(count % 64, 2) - .5f; u.jitter[1] = halton(count % 64, 3) - .5f;
  return u;
}

void Renderer::bind() {
  if (!samp) { WGPUSamplerDescriptor d = WGPU_SAMPLER_DESCRIPTOR_INIT; d.addressModeU = d.addressModeV = d.addressModeW = WGPUAddressMode_Repeat; d.minFilter = d.magFilter = WGPUFilterMode_Linear; d.mipmapFilter = WGPUMipmapFilterMode_Linear; samp = wgpuDeviceCreateSampler(g.device, &d); }
  if (!uGlobals) uGlobals = g.buffer("globals", sizeof(Globals), WGPUBufferUsage_Uniform);
  if (!pt) pt = g.compute("path tracer", g.shader("pathtrace", shaderSource("pathtrace.wgsl")), "main");
  if (!tAtlas[0]) setAtlas({}, {});
  if (!g0) g0 = bindGroup(g, wgpuComputePipelineGetBindGroupLayout(pt, 0), {{0, uGlobals}, {1, bNodes}, {2, bTris}, {3, bAttrs}, {4, bInst}, {5, bMat}, {6, bLights}, {7, bAlias},
    {8, wgpuTextureCreateView(tEnv, nullptr)}, {9, wgpuTextureCreateView(tColor, nullptr)}, {10, wgpuTextureCreateView(tDetail, nullptr)}, {11, samp}, {12, wgpuTextureCreateView(tAtlas[0], nullptr)}, {13, wgpuTextureCreateView(tAtlas[1], nullptr)}});
  if (!g1) g1 = bindGroup(g, wgpuComputePipelineGetBindGroupLayout(pt, 1), {{0, film}});
}

void Renderer::trace(uint32_t x, uint32_t y, uint32_t tw, uint32_t th, uint32_t spp) {
  bind();
  Globals u = globals(); u.tile[0] = x; u.tile[1] = y; u.tile[2] = tw; u.tile[3] = th; u.spp = spp;
  g.write(uGlobals, &u, sizeof u);
  WGPUCommandEncoder e = wgpuDeviceCreateCommandEncoder(g.device, nullptr);
  WGPUComputePassEncoder p = wgpuCommandEncoderBeginComputePass(e, nullptr);
  wgpuComputePassEncoderSetPipeline(p, pt); wgpuComputePassEncoderSetBindGroup(p, 0, g0, 0, nullptr); wgpuComputePassEncoderSetBindGroup(p, 1, g1, 0, nullptr);
  wgpuComputePassEncoderDispatchWorkgroups(p, (tw + 7) / 8, (th + 7) / 8, 1);
  wgpuComputePassEncoderEnd(p);
  WGPUCommandBuffer c = wgpuCommandEncoderFinish(e, nullptr); wgpuQueueSubmit(g.queue, 1, &c);
  wgpuCommandBufferRelease(c); wgpuComputePassEncoderRelease(p); wgpuCommandEncoderRelease(e);
}

WGPUBuffer Renderer::probe(const std::vector<Ray>& rays) {
  bind(); if (!pr) pr = g.compute("probe", g.shader("probe", shaderSource("probe.wgsl")), "main");
  WGPUBuffer b = g.buffer("rays", rays.size() * sizeof(Ray), STORE | WGPUBufferUsage_CopySrc, rays.data());
  WGPUBindGroup a = bindGroup(g, wgpuComputePipelineGetBindGroupLayout(pr, 0), {{1, bNodes}, {2, bTris}, {3, bAttrs}, {4, bInst}, {5, bMat}, {9, wgpuTextureCreateView(tColor, nullptr)}, {11, samp}}), c = bindGroup(g, wgpuComputePipelineGetBindGroupLayout(pr, 1), {{0, b}});
  WGPUCommandEncoder e = wgpuDeviceCreateCommandEncoder(g.device, nullptr); WGPUComputePassEncoder p = wgpuCommandEncoderBeginComputePass(e, nullptr);
  wgpuComputePassEncoderSetPipeline(p, pr); wgpuComputePassEncoderSetBindGroup(p, 0, a, 0, nullptr); wgpuComputePassEncoderSetBindGroup(p, 1, c, 0, nullptr);
  wgpuComputePassEncoderDispatchWorkgroups(p, uint32_t(rays.size() + 63) / 64, 1, 1); wgpuComputePassEncoderEnd(p);
  WGPUCommandBuffer q = wgpuCommandEncoderFinish(e, nullptr); wgpuQueueSubmit(g.queue, 1, &q);
  wgpuCommandBufferRelease(q); wgpuComputePassEncoderRelease(p); wgpuCommandEncoderRelease(e); wgpuBindGroupRelease(a); wgpuBindGroupRelease(c); return b;
}
