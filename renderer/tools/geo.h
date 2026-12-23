// Building blocks of the scene compiler: vectors, a bag of triangles, named materials.
#pragma once
#include "scene.h"
#include <algorithm>
#include <array>
#include <cmath>
#include <cstring>
#include <map>
#include <string>
#include <vector>

struct V3 { float x, y, z; V3 operator+(V3 o) const { return {x + o.x, y + o.y, z + o.z}; } V3 operator-(V3 o) const { return {x - o.x, y - o.y, z - o.z}; } V3 operator*(float k) const { return {x * k, y * k, z * k}; } };
inline float dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline V3 cross(V3 a, V3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
inline V3 mix3(V3 a, V3 b, float t) { return a * (1 - t) + b * t; }
inline V3 norm(V3 a) { float l = std::sqrt(dot(a, a)); return l > 1e-20f ? a * (1 / l) : V3{0, 1, 0}; }

struct Rng { uint32_t s; explicit Rng(uint32_t seed) : s(seed * 2654435761u + 12345u) { next(); } uint32_t next() { s ^= s << 13; s ^= s >> 17; s ^= s << 5; if (!s) s = 1; return s; } float operator()() { return float(next() >> 8) / 16777216.f; } float in(float a, float b) { return a + (b - a) * (*this)(); } };

inline uint32_t pack8(V3 c) { auto q = [](float f) { f = std::clamp(f, 0.f, 1.f); f = f <= .0031308f ? f * 12.92f : 1.055f * std::pow(f, 1 / 2.4f) - .055f; return uint32_t(f * 255 + .5f); }; return q(c.x) | q(c.y) << 8 | q(c.z) << 16 | 0xff000000u; }
/// Half the size of a pane and a number for the room behind it, as shaders/pathtrace.wgsl reads them.
inline uint32_t paneId(float hw, float hh, uint32_t seed) { auto q = [](float f) { return uint32_t(std::clamp(f * 20 + .5f, 1.f, 255.f)); }; seed ^= seed >> 15; seed *= 0x2c1b3c6du; seed ^= seed >> 12; return q(hw) | q(hh) << 8 | (seed & 0xffff) << 16; }

struct Geo {
  std::vector<Vertex> verts; std::vector<uint32_t> index; std::vector<uint16_t> mat;
  size_t tris() const { return index.size() / 3; }
  void tri(const V3* p, const V3* n, const V3* c, uint16_t m, const float (*uv)[2] = nullptr, bool unit = false) { // unit: uv within 0..1, kept finely
    uint32_t b = uint32_t(verts.size()); for (int k = 0; k < 3; k++) { verts.push_back({{p[k].x, p[k].y, p[k].z}, packNormal(n[k].x, n[k].y, n[k].z), uv ? (unit ? packUnitUV : packUV)(uv[k][0], uv[k][1]) : 0, pack8(c[k])}); index.push_back(b + uint32_t(k)); } mat.push_back(m);
  }
  void triRaw(const V3* p, V3 n, const float (*uv)[2], uint32_t color, uint16_t m, bool unit = false) {
    uint32_t b = uint32_t(verts.size()); for (int k = 0; k < 3; k++) { verts.push_back({{p[k].x, p[k].y, p[k].z}, packNormal(n.x, n.y, n.z), (unit ? packUnitUV : packUV)(uv[k][0], uv[k][1]), color}); index.push_back(b + uint32_t(k)); } mat.push_back(m);
  }
  /// a, b, c, d around the edge, seen from the side `n` points to.
  void quad(V3 a, V3 b, V3 c, V3 d, V3 col, uint16_t m) {
    V3 n = norm(cross(c - a, d - b)); uint32_t v = uint32_t(verts.size()), nn = packNormal(n.x, n.y, n.z), cc = pack8(col);
    for (V3 p : {a, b, c, d}) verts.push_back({{p.x, p.y, p.z}, nn, 0, cc}); for (uint32_t i : {0, 1, 2, 0, 2, 3}) index.push_back(v + i); mat.push_back(m); mat.push_back(m);
  }
};

/// A place on a wall: u along it, v up, w out of it.
struct Frame { V3 o, T, B, N; V3 at(float u, float v, float w) const { return o + T * u + B * v + N * w; } };
/// A box on a wall without its back. `faces`: which of its sides can be seen at all.
enum Faces { FRONT = 1, LEFT = 2, RIGHT = 4, TOP = 8, UNDER = 16 };
inline void box(Geo& g, const Frame& f, float u0, float u1, float v0, float v1, float w0, float w1, V3 c, uint16_t m, int faces = 31) {
  V3 a = f.at(u0, v0, w1), b = f.at(u1, v0, w1), d = f.at(u1, v1, w1), e = f.at(u0, v1, w1), A = f.at(u0, v0, w0), B = f.at(u1, v0, w0), D = f.at(u1, v1, w0), E = f.at(u0, v1, w0);
  if (faces & FRONT) g.quad(a, b, d, e, c, m); if (faces & LEFT) g.quad(A, a, e, E, c, m); if (faces & RIGHT) g.quad(b, B, D, d, c, m); if (faces & TOP) g.quad(e, d, D, E, c, m); if (faces & UNDER) g.quad(A, B, b, a, c, m);
}
inline void tube(Geo& g, V3 a, V3 b, float ra, int sides, uint16_t m, V3 c, float rb = -1) {
  if (rb < 0) rb = ra; V3 d = norm(b - a), x = norm(cross(std::fabs(d.y) < .9f ? V3{0, 1, 0} : V3{1, 0, 0}, d)), y = cross(d, x); uint32_t v = uint32_t(g.verts.size()), cc = pack8(c);
  for (int i = 0; i < sides; i++) { float t = float(i) / sides * 6.2831853f; V3 n = x * cosf(t) + y * sinf(t); for (int e = 0; e < 2; e++) { V3 p = e ? b + n * rb : a + n * ra; g.verts.push_back({{p.x, p.y, p.z}, packNormal(n.x, n.y, n.z), 0, cc}); } }
  for (int i = 0; i < sides; i++) { uint32_t p = v + uint32_t(i) * 2, q = v + uint32_t((i + 1) % sides) * 2; for (uint32_t k : {p, q, p + 1, q, q + 1, p + 1}) g.index.push_back(k); g.mat.push_back(m); g.mat.push_back(m); }
}

/// A limb through several points, one ring at each: no seams or twists between the pieces.
inline void limb(Geo& g, const std::vector<V3>& p, const std::vector<float>& r, int sides, uint16_t m, const std::vector<V3>& c) {
  const uint32_t v = uint32_t(g.verts.size()), n = uint32_t(sides) + 1; V3 x{1, 0, 0}; float along = 0; const float around = std::max(1.f, std::round(r[0] * 6.2831853f / .9f * 2) / 2) * .9f; // whole repeats of the bark, so that it closes
  for (size_t k = 0; k < p.size(); k++) { V3 d = norm(p[std::min(k + 1, p.size() - 1)] - p[k ? k - 1 : 0]); x = x - d * dot(x, d); x = dot(x, x) > 1e-6f ? norm(x) : norm(cross(d, {0, 0, 1})); V3 y = cross(d, x); if (k) along += std::sqrt(dot(p[k] - p[k - 1], p[k] - p[k - 1]));
    for (uint32_t i = 0; i < n; i++) { float t = float(i) / float(sides) * 6.2831853f; V3 e = x * cosf(t) + y * sinf(t), q = p[k] + e * r[k]; g.verts.push_back({{q.x, q.y, q.z}, packNormal(e.x, e.y, e.z), packUV(float(i) / float(sides) * around, along), pack8(c[k])}); } }
  for (uint32_t k = 0; k + 1 < p.size(); k++) for (uint32_t i = 0; i + 1 < n; i++) { uint32_t a = v + k * n + i, b = a + 1; for (uint32_t q : {a, b, a + n, b, b + n, a + n}) g.index.push_back(q); g.mat.push_back(m); g.mat.push_back(m); }
}

/// The glass of a lamp: a shallow bowl hanging down from `c`.
inline void bowl(Geo& g, V3 c, float r, float deep, uint16_t m) {
  const int N = 10; uint32_t v = uint32_t(g.verts.size()); g.verts.push_back({{c.x, c.y - deep, c.z}, packNormal(0, -1, 0), 0, 0xffffffff});
  for (int k = 1; k <= 2; k++) for (int i = 0; i < N; i++) { float a = float(i) / N * 6.2831853f, q = r * (k == 1 ? .6f : 1.f); g.verts.push_back({{c.x + q * cosf(a), c.y - deep * (k == 1 ? .75f : 0.f), c.z + q * sinf(a)}, packNormal(cosf(a), -1, sinf(a)), 0, 0xffffffff}); }
  for (uint32_t i = 0; i < uint32_t(N); i++) { uint32_t j = (i + 1) % uint32_t(N), a = v + 1 + i, b = v + 1 + j; for (uint32_t q : {v, a, b, a, a + uint32_t(N), b, b, a + uint32_t(N), b + uint32_t(N)}) g.index.push_back(q); for (int k = 0; k < 3; k++) g.mat.push_back(m); }
}

struct Mats {
  Scene& s; std::map<std::string, uint16_t> byName;
  explicit Mats(Scene& scene) : s(scene) {}
  uint16_t operator()(const std::string& name, Material m) {
    auto [it, fresh] = byName.try_emplace(name, uint16_t(s.materials.size())); if (fresh) { s.materials.push_back(m); s.materialNames.push_back(name); } return it->second;
  }
  int layer(const char* set) { for (size_t i = 0; i < s.layers.size(); i++) if (s.layers[i] == set) return int(i); s.layers.push_back(set); return int(s.layers.size()) - 1; }
  uint16_t brick() { return (*this)("brick", {.rough = .85f, .layer = layer("brick_b"), .scale = 1.1f}); }
  uint16_t plaster() { return (*this)("plaster", {.rough = .88f, .layer = layer("plaster_old"), .scale = 2.6f, .bump = .7f}); }
  uint16_t stone() { return (*this)("ashlar", {.rough = .8f, .layer = layer("plaster"), .scale = 2.2f, .bump = .8f}); }
  uint16_t uprights() { return (*this)("wood boards upright", {.rough = .72f, .layer = layer("planks"), .scale = 1.5f}); }
  uint16_t boards() { return (*this)("wood boards", {.rough = .72f, .layer = layer("planks"), .scale = 1.5f, .flags = F_TURN}); }
  uint16_t corrugated() { return (*this)("corrugated sheet", {.rough = .5f, .layer = layer("corrugated"), .scale = 1.6f}); }
  uint16_t panels() { return (*this)("panels", {.rough = .5f, .layer = layer("concrete"), .scale = 4.f, .bump = .3f}); }
  uint16_t tile() { return (*this)("roof tiles", {.rough = .75f, .layer = layer("rooftile"), .scale = 2.2f, .flags = F_WET}); }
  uint16_t slate() { return (*this)("sheet roof", {.rough = .45f, .layer = layer("sheet"), .scale = 2.4f, .flags = F_WET}); }
  uint16_t copper() { return (*this)("copper", {.rough = .6f, .layer = layer("plaster_old"), .scale = 3.f, .bump = .2f, .flags = F_WET}); }
  uint16_t felt() { return (*this)("roofing felt", {.rough = .9f, .layer = layer("felt"), .scale = 2.f, .flags = F_WET | F_GROUND}); }
  uint16_t plinth() { return (*this)("granite", {.rough = .7f, .layer = layer("granite"), .scale = 2.f}); }
  uint16_t paving(const char* set, float metres) { return (*this)(std::string("paving ") + set, {.rough = .72f, .layer = layer(set), .scale = metres, .flags = F_WET | F_GROUND}); }
};

inline float SNOW = 0; // `--snow <m>`: how deep it lies on sills, ledges and garlands
/// A ridge of snow from a to b, `half` wide to each side, rounded and uneven; `gaps` of it have slid off.
inline void drift(Geo& g, Mats& M, V3 a, V3 b, V3 side, float half, float gaps, uint32_t seed) {
  if (SNOW <= 0) return; Rng r(seed); const V3 along = b - a; const float L = std::sqrt(dot(along, along)); if (L < .05f) return;
  const uint16_t m = M("snow", {.color = {.84f, .865f, .9f}, .rough = .9f, .spec = .25f}); const int N = std::max(2, int(L / .11f)), K = 5; std::vector<float> h(size_t(N) + 1); float now = r.in(.6f, 1.1f);
  bool off = false; for (int i = 0; i <= N; i++) { now = std::clamp(now + r.in(-.22f, .22f), .45f, 1.25f); if (r() < (off ? .35f : gaps * .3f)) off = !off; h[size_t(i)] = i == 0 || i == N || off ? 0 : now; }
  auto at = [&](int i, int k) { const float q = float(k) / K * 3.14159265f, t = float(i) / float(N), y = h[size_t(i)]; return a + along * t + side * (-cosf(q) * half * (y > 0 ? .8f + .2f * y : .5f)) + V3{0, SNOW * y * std::pow(std::max(sinf(q), 0.f), .6f), 0}; };
  for (int i = 0; i < N; i++) { if (h[size_t(i)] == 0 && h[size_t(i) + 1] == 0) continue; for (int k = 0; k < K; k++) { V3 p[4] = {at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k)}, n[4]; for (int j = 0; j < 4; j++) { const float q = float(k + (j == 1 || j == 2)) / K * 3.14159265f; n[j] = norm(side * -cosf(q) + V3{0, sinf(q) + .15f, 0}); }
    const V3 c[3] = {{1, 1, 1}, {1, 1, 1}, {1, 1, 1}}; V3 p1[3] = {p[0], p[1], p[2]}, n1[3] = {n[0], n[1], n[2]}, p2[3] = {p[0], p[2], p[3]}, n2[3] = {n[0], n[2], n[3]}; g.tri(p1, n1, c, m); g.tri(p2, n2, c, m); } }
}
