// What lies in and on a street: manholes, drains, patches, cracks, seams of tar and leaves. The game draws them flat (src/features/street-wear.js); here
// each of its quads becomes the thing itself, in the same place.
#pragma once
#include "geo.h"

struct Lying { V3 p[4]; V3 at(float s, float t) const { return mix3(mix3(p[0], p[1], s), mix3(p[2], p[3], s), t); } }; // corners by texture: s across, t along
inline uint32_t mark(V3 p) { return uint32_t(int(std::lround(p.x * 20))) * 73856093u ^ uint32_t(int(std::lround(p.z * 20))) * 19349663u; }

/// A narrow band over points on the ground. `w`: half width at each point.
inline void band(Geo& g, const std::vector<V3>& p, const std::vector<float>& w, float lift, uint16_t m) {
  auto side = [&](size_t k) { V3 d = norm(p[std::min(k + 1, p.size() - 1)] - p[k ? k - 1 : 0]); return V3{-d.z, 0, d.x} * w[k] ; }; const V3 up{0, lift, 0};
  for (size_t k = 0; k + 1 < p.size(); k++) { const V3 a = side(k), b = side(k + 1); g.quad(p[k] - a + up, p[k] + a + up, p[k + 1] + b + up, p[k + 1] - b + up, {1, 1, 1}, m); }
}
/// A line from a to b that wanders like a crack.
inline void wander(Geo& g, Rng& r, V3 a, V3 b, float step, float stray, float w, float lift, uint16_t m) {
  const float L = std::sqrt(dot(b - a, b - a)); const int n = std::max(2, int(L / step)); V3 d = norm(b - a), x{-d.z, 0, d.x}; float off = 0, lean = 0; std::vector<V3> p; std::vector<float> ws;
  for (int k = 0; k <= n; k++) { const float t = float(k) / float(n); lean = lean * .6f + r.in(-1, 1); off += lean * stray * .5f; off *= .93f; p.push_back(mix3(a, b, t) + x * off); ws.push_back(w * r.in(.45f, 1.3f)); }
  band(g, p, ws, lift, m);
}
inline void ringOf(Geo& g, V3 c, V3 x, V3 z, float r0, float r1, float y0, float y1, int n, V3 col, uint16_t m) { // flat or sloping ring, a disc when r0 = 0
  auto q = [&](float r, float y, int k) { const float t = float(k) / float(n) * 6.2831853f; return c + x * (cosf(t) * r) + z * (sinf(t) * r) + V3{0, y, 0}; };
  for (int k = 0; k < n; k++) { if (r0 <= 0) { V3 p[3] = {c + V3{0, y0, 0}, q(r1, y1, k), q(r1, y1, k + 1)}, u[3] = {{0, 1, 0}, {0, 1, 0}, {0, 1, 0}}, cc[3] = {col, col, col}; g.tri(p, u, cc, m); } else g.quad(q(r0, y0, k), q(r1, y1, k), q(r1, y1, k + 1), q(r0, y0, k + 1), col, m); }
}
inline void leaf(Geo& g, Rng& r, V3 c, uint16_t m) { // curled a little, brown to ochre
  const float t = r.in(0, 6.2831853f), L = r.in(.028f, .055f), W = L * r.in(.55f, .8f), curl = r.in(.002f, .016f); const V3 x{cosf(t), 0, sinf(t)}, z{-sinf(t), 0, cosf(t)}; const float a = r();
  const V3 col = mix3(a < .5f ? V3{.16f, .085f, .035f} : a < .85f ? V3{.28f, .16f, .05f} : V3{.42f, .28f, .07f}, {.08f, .05f, .03f}, r.in(0, .6f)), up{0, .003f, 0}, hi{0, .003f + curl, 0};
  const V3 A = c - x * L + up, B = c + x * L + hi, C = c + x * (L * .1f) + z * W + hi, D = c + x * (L * .1f) - z * W + V3{0, .003f + curl * .4f, 0}, M = c + x * (L * .1f) + up; for (auto& e : {std::array<V3, 3>{A, C, M}, {C, B, M}, {B, D, M}, {D, A, M}}) { V3 n = norm(cross(e[1] - e[0], e[2] - e[0])); if (n.y < 0) n = n * -1.f; V3 nn[3] = {n, n, n}, cc[3] = {col, col, col}; g.tri(e.data(), nn, cc, m); }
}

/// One quad of the game's wear. u and v: where its picture lies in the game's texture (px of 1024, from the top). `far`: metres from where the camera is.
inline void wear(Geo& g, Mats& M, const Lying& q, float u, float v, V3 tint, float far) {
  Rng r(mark(q.p[0]) ^ mark(q.p[3])); const V3 c = q.at(.5f, .5f), x = norm(q.p[1] - q.p[0]), z = norm(q.p[2] - q.p[0]); const float W = std::sqrt(dot(q.p[1] - q.p[0], q.p[1] - q.p[0])), L = std::sqrt(dot(q.p[2] - q.p[0], q.p[2] - q.p[0])); const V3 one{1, 1, 1};
  const uint32_t G = F_WET | F_GROUND; auto iron = [&] { return M("cast iron", {.color = {.13f, .12f, .11f}, .rough = .45f, .metal = .25f, .layer = M.layer("rust"), .scale = .8f, .bump = .4f, .flags = F_WET}); }; auto hole = [&] { return M("dark gap", {.color = {.006f, .006f, .006f}, .rough = 1}); };
  auto tar = [&] { return M("tar seam", {.color = {.022f, .022f, .023f}, .rough = .42f, .flags = F_WET}); }; auto crack = [&] { return M("crack", {.color = {.014f, .013f, .012f}, .rough = .95f}); };
  if (u > 740 && u < 876 && v < 140) { // manhole: a frame, a gap, a lid with studs
    const int n = far < 30 ? 32 : 16; const float R = std::min(W, L) * .5f; ringOf(g, c, x, z, R * .87f, R, .004f, .004f, n, one, iron()); ringOf(g, c, x, z, R * .84f, R * .87f, .0025f, .0025f, n, one, hole()); ringOf(g, c, x, z, 0, R * .84f, .0045f, .0045f, n, one, iron());
    if (far < 45) for (int i = -5; i <= 5; i++) for (int k = -5; k <= 5; k++) { const float a = float(i) * R * .145f, b = float(k) * R * .145f, h = R * .045f; if (std::hypot(a, b) > R * .76f) continue; Frame f{c + V3{0, .0045f, 0}, x, z, {0, 1, 0}}; box(g, f, a - h, a + h, b - h, b + h, 0, .006f, one, iron()); } }
  else if (u > 740 && u < 812 && v > 868 && v < 940) { ringOf(g, c, x, z, W * .42f, W * .5f, .0035f, .0035f, 14, one, iron()); ringOf(g, c, x, z, 0, W * .42f, .0045f, .0045f, 14, one, iron()); } // valve
  else if (u > 884 && v < 108) { // drain: bars over a dark hole
    g.quad(q.at(0, 0) + V3{0, .002f, 0}, q.at(1, 0) + V3{0, .002f, 0}, q.at(1, 1) + V3{0, .002f, 0}, q.at(0, 1) + V3{0, .002f, 0}, one, hole()); Frame f{q.p[0], x, z, {0, 1, 0}}; const uint16_t m = iron(); for (float b : {0.f, W - .03f}) box(g, f, b, b + .03f, 0, L, 0, .008f, one, m); for (float b : {0.f, L - .03f}) box(g, f, 0, W, b, b + .03f, 0, .008f, one, m); if (far < 60) for (float b = .05f; b < W - .05f; b += .042f) box(g, f, b, b + .02f, .02f, L - .02f, 0, .007f, one, m); }
  else if (u > 740 && v > 148 && v < 428) { // a repaired patch: other asphalt, tar along its edges
    const V3 up{0, .0022f, 0}; const V3 tone = tint * .95f; g.quad(q.p[0] + up, q.p[1] + up, q.p[3] + up, q.p[2] + up, tone, M("asphalt patch", {.color = {.066f, .065f, .064f}, .rough = .8f, .layer = M.layer("asphalt"), .scale = 2.1f, .flags = G}));
    if (far < 70) for (auto e : {std::array<int, 2>{0, 1}, {1, 3}, {3, 2}, {2, 0}}) wander(g, r, q.p[e[0]], q.p[e[1]], .3f, .012f, .016f, .0034f, tar()); }
  else if (u > 884 && v > 724) { if (far > 70) return; const int n = 2 + int(r() * 2); V3 a = q.at(r.in(.2f, .8f), 0), mid = q.at(r.in(.35f, .65f), r.in(.4f, .6f)); wander(g, r, a, mid, .07f, .05f, .0055f, .0024f, crack()); for (int k = 0; k < n; k++) wander(g, r, mid, q.at(r.in(-.1f, 1.1f), r.in(.8f, 1.1f)), .07f, .05f, .0045f, .0024f, crack()); }
  else if (u > 562 && u < 602) { if (far > 90) return; const bool sealed = r() < .5f; wander(g, r, q.at(.5f, 0), q.at(.5f, 1), sealed ? .35f : .09f, sealed ? .008f : .03f, sealed ? .024f : .006f, .0026f, sealed ? tar() : crack()); }
  else if (u > 740 && v > 436 && v < 716) { if (far > 60) return; const uint16_t m = M("fallen leaf", {.rough = .5f, .flags = F_WET}); for (int k = 0, n = int(14 * W * L); k < n; k++) leaf(g, r, q.at(.5f + r.in(-.5f, .5f) * r.in(.3f, 1.6f), r.in(-.2f, 1.2f)), m); }
}
