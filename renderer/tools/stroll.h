// Where people can walk: a map of what stands on the ground, and for each of them a way to and fro that is free (Actor::bend in src/scene.h).
#pragma once
#include "geo.h"

struct Stroll {
  static constexpr float CELL = .1f, LOW = .35f, HIGH = 1.9f; float x0, z0; int nx, nz; std::vector<uint8_t> full;
  Stroll(float ax, float az, float bx, float bz) : x0(ax), z0(az), nx(int((bx - ax) / CELL) + 1), nz(int((bz - az) / CELL) + 1), full(size_t(nx) * size_t(nz)) {}
  void mark(float x, float z) { int i = int((x - x0) / CELL), k = int((z - z0) / CELL); if (i >= 0 && k >= 0 && i < nx && k < nz) full[size_t(k) * size_t(nx) + size_t(i)] = 1; }
  void disc(float x, float z, float r) { for (float a = -r; a <= r; a += CELL * .8f) for (float b = -r; b <= r; b += CELL * .8f) if (a * a + b * b <= r * r) mark(x + a, z + b); }
  bool free(float x, float z, float r) const { int i0 = int((x - r - x0) / CELL), i1 = int((x + r - x0) / CELL), k0 = int((z - r - z0) / CELL), k1 = int((z + r - z0) / CELL); if (x - r < x0 || z - r < z0 || i1 >= nx || k1 >= nz) return false;
    for (int k = k0; k <= k1; k++) for (int i = i0; i <= i1; i++) if (full[size_t(k) * size_t(nx) + size_t(i)]) { float a = x0 + (float(i) + .5f) * CELL - x, b = z0 + (float(k) + .5f) * CELL - z; if (a * a + b * b < r * r) return false; } return true; }
  /// Marks what a triangle covers between knee and hat.
  template <class H> void tri(const V3* q, H&& height) {
    float ax = std::min({q[0].x, q[1].x, q[2].x}), bx = std::max({q[0].x, q[1].x, q[2].x}), az = std::min({q[0].z, q[1].z, q[2].z}), bz = std::max({q[0].z, q[1].z, q[2].z}); if (bx < x0 || bz < z0 || ax > x0 + float(nx) * CELL || az > z0 + float(nz) * CELL) return;
    float y0 = std::min({q[0].y, q[1].y, q[2].y}), y1 = std::max({q[0].y, q[1].y, q[2].y}), g = height((ax + bx) / 2, (az + bz) / 2), slack = .3f + .06f * std::max(bx - ax, bz - az); if (y1 < g + LOW - slack || y0 > g + HIGH + slack) return;
    std::vector<V3> p(q, q + 3), o; for (int side = 0; side < 2; side++) { const float at = side ? g + HIGH + slack : g + LOW - slack, s = side ? -1.f : 1.f; o.clear(); // only the slice that matters
      for (size_t i = 0; i < p.size(); i++) { V3 a = p[i], b = p[(i + 1) % p.size()]; float da = (a.y - at) * s, db = (b.y - at) * s; if (da >= 0) o.push_back(a); if ((da >= 0) != (db >= 0)) o.push_back(a + (b - a) * (da / (da - db))); } p = o; if (p.size() < 3) return; }
    for (size_t i = 1; i + 1 < p.size(); i++) { V3 e = p[i] - p[0], f = p[i + 1] - p[0]; int n = std::clamp(int(std::sqrt(std::max({dot(e, e), dot(f, f), dot(f - e, f - e)})) / (CELL * .7f)) + 1, 1, 2000);
      for (int a = 0; a <= n; a++) for (int b = 0; a + b <= n; b++) { V3 c = p[0] + e * (float(a) / float(n)) + f * (float(b) / float(n)); float h = c.y - height(c.x, c.z); if (h > LOW && h < HIGH) mark(c.x, c.z); } }
  }
  /// The longest way for somebody who starts at a.x, a.z towards a.turn; false if there is no room.
  bool way(Actor& a, float most) const {
    const float R = .3f; float best = 0; Actor o = a;
    for (float bend : {.7f, -.7f, .5f, -.5f}) { Actor t = a; t.bend = bend; const float dx = sinf(a.turn), dz = cosf(a.turn), side = 2 * bend;
      auto open = [&](float s) { float x = a.x + dx * s, z = a.z + dz * s; return free(x, z, R) && free(x + dz * side, z - dx * side, R); }; if (!open(0)) continue;
      float f = 0, b = 0; while (f < most && open(f + .1f)) f += .1f; while (b < most && open(-b - .1f)) b += .1f;
      auto turnFree = [&](float s, float dir) { for (float q = 0; q <= 3.15f; q += .15f) { float al = s + dir * std::fabs(bend) * sinf(q), si = bend * (1 - cosf(q)); if (!free(a.x + dx * al + dz * si, a.z + dz * al - dx * si, R)) return false; } return true; };
      while (f >= 0 && !turnFree(f, 1)) f -= .1f; while (b >= 0 && !turnFree(-b, -1)) b -= .1f; if (f < 0 || b < 0) continue;
      if (f + b > best) { best = f + b; t.ahead = f; t.back = b; o = t; } }
    if (best < 5) return false; a = o; return true;
  }
};
