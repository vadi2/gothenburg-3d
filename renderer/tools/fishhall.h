#pragma once
#include "geo.h"
/// The inside of Feskekôrka: one open hall under a boarded roof, counters with ice and fish along both sides, lamps over them. It stands `DOWN` metres
/// below the real one; rays that pass the glass go on there (`path` in shaders/pathtrace.wgsl). Measures as in FISH in src/features/landmarks-river.js.
struct FishHall {
  static constexpr float X = -535.1f, Z = 689.7f, DOWN = 62, L = 19.6f, W = 8.35f, EAVE = 4.06f, RIDGE = 14.8f, GABLE = 8.05f; static constexpr int BAYS = 7;
  Geo& g; Mats& mats; float ground; uint32_t dice = 4711;
  const float a = std::atan2(-9.1f, 39.1f), k = (RIDGE - EAVE) / W, bay = 2 * L / BAYS, half = bay / 2;
  float roll(float lo, float hi) { dice = dice * 1664525u + 1013904223u; return lo + (hi - lo) * float(dice >> 16) / 65536; }
  V3 along() const { return {cosf(a), 0, -sinf(a)}; }
  V3 across() const { return {-sinf(a), 0, -cosf(a)}; }
  /// u along the hall, v across, y above the ground.
  V3 at(float u, float v, float y) const { return V3{X, ground - DOWN + y, Z} + along() * u + across() * v; }
  void beam(V3 p, V3 q, float r, uint16_t m, V3 c) { tube(g, p, q, r * 1.41f, 4, m, c); }

  template <class Lamp> void build(Lamp lamp) {
    const uint16_t boards = mats("hall boards", {.rough = .6f, .layer = mats.layer("planks"), .scale = 1.8f}), wall = mats("hall wall", {.rough = .8f, .layer = mats.layer("plaster"), .scale = 2.2f, .bump = .4f}), floor = mats("hall floor", {.rough = .3f, .layer = mats.layer("slabs"), .scale = 1.4f}),
      night = mats("hall pane", {.color = {.01f, .014f, .025f}, .rough = .04f}), steel = mats("hall steel", {.color = {.55f, .56f, .57f}, .rough = .28f, .metal = 1}), paint = mats("hall paint", {.rough = .45f}), ice = mats("hall ice", {.rough = .25f}), fish = mats("hall fish", {.rough = .22f}),
      bulb = mats("hall lamp", {.emit = {330, 240, 146}, .kind = M_EMIT, .extra = .15f});
    const V3 pine{.62f, .5f, .34f}, cream{.62f, .57f, .46f}, white{.8f, .82f, .84f}, dark{.09f, .055f, .035f}, one{1, 1, 1};
    const float foot = RIDGE - k * (W + .45f) + .05f, steep = (GABLE - foot) / half, F = .25f, IN = .14f; auto meets = [&](float x) { return (RIDGE - GABLE + steep * x) / k; }; auto roof = [&](float v) { return RIDGE - k * v - IN; };
    g.quad(at(-L, -W, F), at(L, -W, F), at(L, W, F), at(-L, W, F), {.36f, .35f, .33f}, floor);
    for (float d : {-1.f, 1.f}) {
      g.quad(at(-L, d * meets(0), GABLE - IN), at(L, d * meets(0), GABLE - IN), at(L, 0, RIDGE - IN), at(-L, 0, RIDGE - IN), pine, boards);
      for (int i = 0; i < BAYS; i++) { const float m = -L + (float(i) + .5f) * bay; const V3 shade = pine * roll(.92f, 1.04f);
        auto wallAt = [&](float x0, float x1, float y0, float y1, float y2) { g.quad(at(m + x0, d * W, y0), at(m + x1, d * W, y0), at(m + x1, d * W, y2), at(m + x0, d * W, y1), cream, wall); }; auto top = [&](float x) { return GABLE - IN - steep * std::fabs(x); };
        wallAt(-half, -1.4f, F, top(half), top(1.4f)); wallAt(1.4f, half, F, top(1.4f), top(half)); wallAt(-1.4f, 1.4f, F, 1.35f, 1.35f); wallAt(-1.4f, -.3f, 5.7f, top(1.4f), top(.3f)); wallAt(.3f, 1.4f, 5.7f, top(.3f), top(1.4f));
        g.quad(at(m - half, d * (W + .3f), 0), at(m + half, d * (W + .3f), 0), at(m + half, d * (W + .3f), GABLE), at(m - half, d * (W + .3f), GABLE), one, night);
        for (float x : {-.47f, .47f}) beam(at(m + x, d * (W + .2f), 1.3f), at(m + x, d * (W + .2f), 5.7f), .03f, paint, dark);
        for (float q : {-1.f, 1.f}) { const float e = m + q * half; // the small roof over each window, and what of the big one reaches down between them
          g.quad(at(m, d * (W + .3f), GABLE - IN), at(m, d * meets(0), GABLE - IN), at(e, d * meets(half), foot - IN), at(e, d * (W + .3f), foot - IN), shade, boards);
          const V3 p[3] = {at(e, d * meets(half), foot - IN), at(e, d * meets(0), GABLE - IN), at(m, d * meets(0), GABLE - IN)}; const V3 n = norm(cross(p[1] - p[0], p[2] - p[0])), nn[3] = {n, n, n}, c[3] = {pine, pine, pine}; g.tri(p, nn, c, boards); } }
      // End wall with its tall window.
      auto end = [&](float v0, float v1, float y0) { for (float q : {-1.f, 1.f}) g.quad(at(d * L, q * v0, y0), at(d * L, q * v1, y0), at(d * L, q * v1, roof(v1)), at(d * L, q * v0, roof(v0)), cream, wall); };
      end(2.25f, W, F); end(.5f, 2.25f, 7.35f); g.quad(at(d * (L + .4f), -2.6f, 0), at(d * (L + .4f), 2.6f, 0), at(d * (L + .4f), 2.6f, 10), at(d * (L + .4f), -2.6f, 10), one, night);
      for (float v : {-.75f, .75f}) beam(at(d * (L + .3f), v, 0), at(d * (L + .3f), v, 7.3f), .035f, paint, dark);
      // Counter: white boards, a steel edge, ice, fish in rows.
      for (int i = 0; i < 6; i++) { const float c0 = -15 + float(i) * 5 + .5f, c1 = c0 + 4; const Frame f{at(0, d * 3.4f, F), along(), {0, 1, 0}, across()}; static const V3 fronts[] = {{.7f, .7f, .67f}, {.07f, .16f, .2f}, {.24f, .12f, .06f}}; const V3 front = fronts[(i + (d > 0)) % 3];
        box(g, f, c0, c1, 0, .9f, -.6f, .6f, front, paint); box(g, {f.o + f.N * -.6f, f.T * -1.f, f.B, f.N * -1.f}, -c1, -c0, 0, .9f, -.01f, 0, front, paint); box(g, f, c0 - .02f, c1 + .02f, .9f, .94f, -.64f, .64f, one, steel);
        for (float u = c0 + .05f; u < c1 - .5f; u += .66f) for (float w : {-.55f, .02f}) { box(g, f, u, u + .6f, .94f, .99f, w, w + .52f, white * roll(.85f, 1), ice);
          static const V3 kinds[] = {{.75f, .28f, .13f}, {.42f, .47f, .5f}, {.7f, .62f, .55f}, {.6f, .16f, .09f}, {.3f, .34f, .3f}}; const V3 col = kinds[int(roll(0, 4.99f))]; const int n = int(roll(3, 6)); const float r = .2f / float(n);
          for (int j = 0; j < n; j++) { const float z = w + .08f + (float(j) + .5f) * .38f / float(n), y = .99f + r * .6f; const V3 p = f.at(u + .06f, y, z), q = f.at(u + roll(.46f, .56f), y, z + roll(-.03f, .03f)), way = q - p; const V3 c = col * roll(.75f, 1.05f); limb(g, {p, p + way * .15f, p + way * .4f, p + way * .8f, p + way * .88f, q}, {r * .2f, r * .7f, r, r * .35f, r * .3f, r * .9f}, 7, fish, {c, c, c, c * .9f, c * .8f, c * .7f}); } }
        for (float u : {c0 + .2f, c1 - .2f}) tube(g, f.at(u, .94f, .5f * d), f.at(u, 1.75f, .5f * d), .012f, 6, steel, one); box(g, f, c0 + .1f, c1 - .1f, 1.75f, 2.05f, .48f * d - .015f, .48f * d + .015f, front * .6f, paint); }
    }
    // Trusses between the windows, a lamp under each over both counters.
    for (int i = 0; i <= BAYS; i++) { const float u = std::clamp(-L + float(i) * bay, -L + .1f, L - .1f);
      for (float d : {-1.f, 1.f}) { beam(at(u, d * (W - .05f), EAVE - .3f), at(u, 0, RIDGE - .35f), .1f, paint, pine * .8f); beam(at(u, d * W * .62f, EAVE + W * .38f * k - .3f), at(u, 0, 6.2f), .07f, paint, pine * .8f); }
      beam(at(u, 0, 6.2f), at(u, 0, RIDGE - .3f), .07f, paint, pine * .8f); if (!i || i == BAYS) continue;
      for (float v : {-3.4f, 3.4f}) { const V3 p = at(u, v, 4.1f); tube(g, p, at(u, v, 7.4f), .012f, 5, paint, dark); tube(g, p + V3{0, .12f, 0}, p + V3{0, .3f, 0}, .26f, 14, paint, dark, .06f);
        std::vector<V3> ps, cs; std::vector<float> rs; for (int j = 0; j <= 8; j++) { const float t = float(j) / 8 * 3.14159f; ps.push_back(p + V3{0, -.15f * cosf(t), 0}); rs.push_back(std::max(.15f * sinf(t), .002f)); cs.push_back(one); } limb(g, ps, rs, 12, bulb, cs); lamp(p, V3{330, 240, 146}); } }
  }
};
