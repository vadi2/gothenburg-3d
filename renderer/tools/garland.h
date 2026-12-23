// Garlands across a street in December: spruce on a wire, wound with small lamps, and a lit heart hanging in the middle.
#pragma once
#include "geo.h"

/// Lamps go both into the mesh (for mirrors) and into the list of sparks (drawn exactly). a, b: where the wire is fastened.
inline void garland(Geo& g, Mats& M, Scene& s, V3 a, V3 b, uint32_t seed) {
  Rng r(seed); const float L = std::sqrt(dot(b - a, b - a)), sag = L * .085f; const V3 along = norm(b - a), side = norm(cross(along, {0, 1, 0}));
  const uint16_t wire = M("garland wire", {.color = {.03f, .03f, .03f}, .rough = .5f}), needle = M("spruce garland", {.rough = .7f, .emit = {.008f, .0047f, .0018f}, .kind = M_LEAF}), warm = M("fairy light", {.emit = {8.6f, 5, 1.9f}, .kind = M_EMIT, .extra = -2}), red = M("fairy light red", {.emit = {8.5f, .75f, .32f}, .kind = M_EMIT, .extra = -2});
  auto at = [&](float t) { return a + (b - a) * t - V3{0, 4 * sag * t * (1 - t), 0}; };
  auto lamp = [&](V3 c, bool hot, float q) { const V3 e[6] = {c + V3{q, 0, 0}, c + V3{0, 0, q}, c - V3{q, 0, 0}, c - V3{0, 0, q}, c + V3{0, q, 0}, c - V3{0, q, 0}}, w[3] = {{1, 1, 1}, {1, 1, 1}, {1, 1, 1}};
    for (int i = 0; i < 4; i++) for (int j = 4; j < 6; j++) { V3 p[3] = {e[i], e[(i + 1) % 4], e[j]}, m = norm(p[0] + p[1] + p[2] - c * 3.f), n[3] = {m, m, m}; g.tri(p, n, w, hot ? red : warm); }
    const float k = r.in(.6f, 1.2f); s.sparks.push_back({{c.x, c.y, c.z}, .009f, {(hot ? 42.f : 37.f) * k, (hot ? 3.4f : 20.5f) * k, (hot ? 1.4f : 7.4f) * k}}); };
  const int N = int(L / .25f); std::vector<V3> p, c; std::vector<float> q; for (int i = 0; i <= N; i++) { p.push_back(at(float(i) / float(N))); q.push_back(.006f); c.push_back({1, 1, 1}); } limb(g, p, q, 4, wire, c);
  for (float x = .35f; x < L - .35f; x += .006f) { // needles stand out all round, longer below
    const V3 o = at(x / L), dir = norm(side * r.in(-1, 1) + V3{0, r.in(-1.1f, .8f), 0} + along * r.in(-.7f, .7f)); const float l = r.in(.08f, .19f); const V3 w = norm(cross(dir, along)) * .011f, m = norm(dir + V3{0, .6f, 0}); V3 t[3] = {o - w, o + w, o + dir * l}, n[3] = {m, m, m}, col = mix3({.02f, .045f, .018f}, {.045f, .075f, .03f}, r()), cc[3] = {col, col, col}; g.tri(t, n, cc, needle); }
  for (float x = .35f; x < L - .35f; x += r.in(.03f, .075f)) { const float t = r() * 6.2831853f; lamp(at(x / L) + (side * cosf(t) + V3{0, sinf(t) - .25f, 0}) * r.in(.06f, .12f), false, .013f); }
  for (float x = .3f; x < L - .5f;) { const float len = r.in(.15f, .7f); drift(g, M, at(x / L) + V3{0, .05f, 0}, at(std::min(x + len, L - .3f) / L) + V3{0, .05f, 0}, side, .055f, 0, uint32_t(x * 997) + seed); x += len + r.in(.02f, .3f); }
  // The heart, .95 m wide, on two short wires.
  const V3 mid = at(.5f) - V3{0, .62f, 0}; std::vector<V3> h; const int K = 46; for (int i = 0; i <= K; i++) { float t = float(i) / K * 6.2831853f, sx = sinf(t), x = sx * sx * sx, y = (13 * cosf(t) - 5 * cosf(2 * t) - 2 * cosf(3 * t) - cosf(4 * t)) / 16; h.push_back(mid + along * (x * .47f) + V3{0, y * .47f, 0}); }
  for (int i = 0; i < K; i++) { tube(g, h[size_t(i)], h[size_t(i) + 1], .008f, 4, wire, {1, 1, 1}); lamp(h[size_t(i)] + side * .012f, true, .013f); lamp((h[size_t(i)] + h[size_t(i) + 1]) * .5f - side * .012f, true, .013f); }
  for (float x : {-.22f, .22f}) tube(g, mid + along * x + V3{0, .42f, 0}, at(.5f + x / L), .004f, 3, wire, {1, 1, 1});
  // What all of them together give to the street.
  s.lights.push_back({{mid.x, mid.y, mid.z}, .4f, {6.5f, .75f, .32f}, -1, {0, -1, 0}}); for (float t : {.22f, .78f}) { V3 o = at(t); s.lights.push_back({{o.x, o.y, o.z}, .4f, {5.6f, 3.1f, 1.15f}, -1, {0, -1, 0}}); }
}

/// A plain string of lamps between two points, `sag` metres lower in the middle: the rigging of a ship in December.
inline void lampString(Geo& g, Mats& M, Scene& s, V3 a, V3 b, float sag, uint32_t seed) {
  Rng r(seed); const uint16_t wire = M("garland wire", {.color = {.03f, .03f, .03f}, .rough = .5f}), warm = M("string lamp", {.emit = {22, 13, 5}, .kind = M_EMIT, .extra = -2}); const float L = std::sqrt(dot(b - a, b - a));
  auto at = [&](float t) { return a + (b - a) * t - V3{0, 4 * sag * t * (1 - t), 0}; }; const int N = std::max(2, int(L / 1.5f)); for (int i = 0; i < N; i++) tube(g, at(float(i) / float(N)), at(float(i + 1) / float(N)), .008f, 4, wire, {1, 1, 1}, .008f);
  for (float x = .2f; x < L; x += .5f) { const V3 c = at(x / L) - V3{0, .04f, 0}, w[3] = {{1, 1, 1}, {1, 1, 1}, {1, 1, 1}}; const float q = .055f; const V3 e[6] = {c + V3{q, 0, 0}, c + V3{0, 0, q}, c - V3{q, 0, 0}, c - V3{0, 0, q}, c + V3{0, q, 0}, c - V3{0, q, 0}};
    for (int i = 0; i < 4; i++) for (int j = 4; j < 6; j++) { V3 p[3] = {e[i], e[(i + 1) % 4], e[j]}, m = norm(p[0] + p[1] + p[2] - c * 3.f), n[3] = {m, m, m}; g.tri(p, n, w, warm); }
    const float k = r.in(.75f, 1.15f); s.sparks.push_back({{c.x, c.y, c.z}, .026f, {60 * k, 36 * k, 14 * k}}); }
}
