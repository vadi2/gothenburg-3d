// Chairs of the outdoor cafés, in place of the game's boxes. The origin is on the ground, +z is the way one looks when sitting.
#pragma once
#include "geo.h"

struct Chairs {
  /// Woven surface: small squares that alternate between two tones, with every other one a little higher. `at` maps 0..1, 0..1 to a point; seen from both sides.
  template <class F> static void weave(Geo& g, F at, int nu, int nv, V3 a, V3 b, uint16_t m) {
    for (int i = 0; i < nu; i++) for (int j = 0; j < nv; j++) {
      const float u0 = float(i) / float(nu), u1 = float(i + 1) / float(nu), v0 = float(j) / float(nv), v1 = float(j + 1) / float(nv); V3 p[4] = {at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)};
      const V3 n = norm(cross(p[2] - p[0], p[3] - p[1])); const bool up = (i + j) % 2; const V3 c = up ? a : b; V3 q[4]; for (int k = 0; k < 4; k++) { q[k] = p[k] - n * .004f; p[k] = p[k] + n * (up ? .0015f : 0.f); }
      g.quad(p[0], p[1], p[2], p[3], c, m); g.quad(q[3], q[2], q[1], q[0], c, m); } }

  static Geo rattan(Mats& mats) { // a hoop of bent cane from one hind leg over the back to the other
    const uint16_t cane = mats("café cane", {.rough = .38f, .flags = F_WET}), net = mats("café weave", {.rough = .5f, .flags = F_WET}); Geo g; const V3 honey{.34f, .16f, .06f}, pale{.62f, .55f, .42f}, dark{.035f, .06f, .05f};
    std::vector<V3> hoop{{-.2f, 0, -.24f}, {-.185f, .25f, -.2f}, {-.18f, .45f, -.19f}}; for (int k = 0; k <= 10; k++) { const float a = 3.14159265f * float(k) / 10; hoop.push_back({-.19f * cosf(a), .68f + .2f * sinf(a), -.235f - .05f * sinf(a)}); } hoop.push_back({.18f, .45f, -.19f}); hoop.push_back({.185f, .25f, -.2f}); hoop.push_back({.2f, 0, -.24f});
    limb(g, hoop, std::vector<float>(hoop.size(), .0135f), 8, cane, std::vector<V3>(hoop.size(), honey));
    for (float s : {-1.f, 1.f}) { limb(g, {{.2f * s, 0, .21f}, {.185f * s, .25f, .185f}, {.17f * s, .45f, .16f}}, {.013f, .013f, .013f}, 8, cane, {honey, honey, honey}); // legs, and bows between them
      std::vector<V3> bow; for (int k = 0; k <= 6; k++) { const float t = float(k) / 6 * 2 - 1; bow.push_back({.187f * s, .24f + .17f * (1 - t * t), .185f * t}); } limb(g, bow, std::vector<float>(7, .008f), 6, cane, std::vector<V3>(7, honey)); }
    std::vector<V3> front; for (int k = 0; k <= 6; k++) { const float t = float(k) / 6 * 2 - 1; front.push_back({.182f * t, .24f + .17f * (1 - t * t), .183f}); } limb(g, front, std::vector<float>(7, .008f), 6, cane, std::vector<V3>(7, honey));
    auto edge = [](float a, float k) { const float c = cosf(a), s = sinf(a), r = std::pow(std::pow(std::fabs(c), 3.f) + std::pow(std::fabs(s), 3.f), -1 / 3.f); return V3{c * r * .215f * k, .455f, s * r * .21f * k}; }; // a rounded square
    std::vector<V3> rim; for (int k = 0; k <= 24; k++) rim.push_back(edge(6.2831853f * float(k) / 24, 1)); limb(g, rim, std::vector<float>(25, .014f), 8, cane, std::vector<V3>(25, honey));
    weave(g, [&](float u, float v) { const float x = u * 2 - 1, y = v * 2 - 1, m = std::max(std::fabs(x), std::fabs(y)); if (m < 1e-4f) return V3{0, .457f, 0}; V3 p = edge(std::atan2(y, x), 1); const float full = std::max(std::fabs(p.x) / .215f, std::fabs(p.z) / .21f), k = m / std::max(full, 1e-4f) * full; p = {p.x * k, .463f - .012f * (1 - m * m), p.z * k}; return p; }, 18, 18, pale, dark, net);
    weave(g, [&](float u, float v) { const float y = .52f + v * .36f, top = y > .68f ? std::sqrt(std::max(0.f, 1 - (y - .68f) * (y - .68f) / .04f)) : 1.f, w = (y > .68f ? .19f * top : .18f + .01f * (y - .45f) / .23f); return V3{(1 - u * 2) * w, y, (y > .68f ? -.235f - .25f * (y - .68f) : -.19f - .045f * (y - .45f) / .23f)}; }, 16, 15, pale, dark, net);
    limb(g, {{-.181f, .52f, -.205f}, {.181f, .52f, -.205f}}, {.01f, .01f}, 6, cane, {honey, honey}); return g; }

  static Geo steel(Mats& mats) { // the folding chair of parks: crossed legs, slats; white, for the paint to be tinted
    const uint16_t paint = mats("café steel", {.rough = .36f, .flags = F_WET}); Geo g; const V3 one{1, 1, 1};
    for (float s : {-1.f, 1.f}) { limb(g, {{.2f * s, 0, -.22f}, {.2f * s, .25f, 0}, {.2f * s, .445f, .175f}}, {.0095f, .0095f, .0095f}, 7, paint, {one, one, one});
      limb(g, {{.183f * s, 0, .22f}, {.183f * s, .25f, .02f}, {.183f * s, .45f, -.15f}, {.183f * s, .55f, -.195f}, {.183f * s, .86f, -.27f}}, std::vector<float>(5, .0095f), 7, paint, std::vector<V3>(5, one)); tube(g, {.19f * s, .43f, .17f}, {.19f * s, .43f, -.18f}, .008f, 6, paint, one); }
    tube(g, {-.2f, .1f, -.13f}, {.2f, .1f, -.13f}, .007f, 6, paint, one); tube(g, {-.183f, .1f, .14f}, {.183f, .1f, .14f}, .007f, 6, paint, one);
    auto slat = [&](V3 mid, V3 across, float wide, float bow) { const V3 n = norm(cross({1, 0, 0}, across)); const int N = 6; for (int k = 0; k < N; k++) { const float a = float(k) / float(N) * 2 - 1, b = float(k + 1) / float(N) * 2 - 1; auto at = [&](float x, float e, float t) { return mid + V3{x * .205f, 0, 0} + across * (e * wide / 2) + n * (t + bow * (1 - x * x)); };
        g.quad(at(a, 1, .007f), at(a, -1, .007f), at(b, -1, .007f), at(b, 1, .007f), one, paint); g.quad(at(b, 1, -.007f), at(b, -1, -.007f), at(a, -1, -.007f), at(a, 1, -.007f), one, paint); g.quad(at(a, 1, -.007f), at(a, 1, .007f), at(b, 1, .007f), at(b, 1, -.007f), one, paint); g.quad(at(b, -1, -.007f), at(b, -1, .007f), at(a, -1, .007f), at(a, -1, -.007f), one, paint); } };
    for (int k = 0; k < 7; k++) slat({0, .447f, .175f - .056f * float(k)}, {0, 0, 1}, .043f, 0); for (float y : {.63f, .72f, .81f}) slat({0, y, -.195f - .075f * (y - .55f) / .31f}, norm(V3{0, .31f, -.075f}), .06f, -.014f); return g; }

  /// A blanket over the back, for guests who sit outside in December. White, to be tinted.
  static Geo blanket(Mats& mats) {
    const uint16_t wool = mats("café blanket", {.rough = .95f}); Geo g; const int U = 10, V = 16; std::vector<V3> p;
    for (int v = 0; v <= V; v++) for (int u = 0; u <= U; u++) { const float x = float(u) / U * 2 - 1, t = float(v) / V; // from the front hem over the back to the rear hem
      const float s = t < .42f ? t / .42f : t < .58f ? 1 : 1 - (t - .58f) / .42f, over = std::clamp((t - .42f) / .16f, 0.f, 1.f), y = (t < .5f ? .56f : .42f) + (t < .5f ? .33f : .47f) * s + .022f * sinf(over * 3.14159265f), lean = -.2f - .24f * std::max(0.f, y - .55f), wave = .01f * sinf(x * 7 + 1) * (1 - s * .8f);
      p.push_back({x * (.17f + .01f * (1 - s)), y + .012f * x * (t < .5f ? 1.f : -1.f) * (1 - s), lean + (t < .5f ? .022f : -.024f) * (1 - 2 * std::fabs(over - (t < .5f ? 0.f : 1.f)) * .5f) + (t < .5f ? wave : -wave)}); }
    for (int v = 0; v < V; v++) for (int u = 0; u < U; u++) { auto q = [&](int a, int b) { return p[size_t(b * (U + 1) + a)]; }; const float shade = (v % 8 < 2) ? .55f : 1.f; g.quad(q(u, v), q(u + 1, v), q(u + 1, v + 1), q(u, v + 1), {shade, shade, shade}, wool); }
    return g; }
};
