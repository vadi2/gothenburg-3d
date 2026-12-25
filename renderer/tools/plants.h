// What grows in the plant boxes of the cafés in December: skimmia, evergreen, a whorl of leaves at the end of every twig and red buds on some.
#pragma once
#include "geo.h"

/// One twig that ends at `top`; `deep`: how far down the earth is.
inline void skimmia(Geo& g, Mats& M, V3 top, float deep, V3 color, uint32_t seed) {
  Rng r(seed); const uint16_t leaf = M("skimmia leaf", {.rough = .55f, .kind = M_LEAF}), wood = M("skimmia twig", {.color = {.09f, .075f, .035f}, .rough = .8f}), bud = M("skimmia bud", {.color = {.17f, .018f, .022f}, .rough = .6f});
  const float lean = r.in(0, 6.28f); const V3 foot = top + V3{cosf(lean) * deep * .25f, -deep, sinf(lean) * deep * .25f}, up = norm(top - foot + V3{0, deep * .6f, 0}), x = norm(cross(up, V3{sinf(lean), 0, cosf(lean)})), y = cross(up, x);
  tube(g, foot, top, .0028f, 3, wood, {1, 1, 1}, .0018f);
  auto blade = [&](V3 o, float turn, float rise, float l, V3 c, bool fine) { // folded a little along its rib, the tip bent down
    const V3 out = x * cosf(turn) + y * sinf(turn), way = norm(out * cosf(rise) + up * sinf(rise)), s = norm(cross(up, out)), n = norm(cross(way, s)), N = dot(n, up) < 0 ? n * -1.f : n; const float w = l * r.in(.17f, .21f);
    const V3 rib = o + way * (l * .55f) - N * (l * .02f), a = rib + s * w + N * (w * .3f), b = rib - s * w + N * (w * .3f), tip = o + way * l - N * (l * .16f), na = norm(N - s * .35f), nb = norm(N + s * .35f), nt = norm(N + way * .3f), pale = c * 1.25f;
    auto t = [&](V3 p0, V3 p1, V3 p2, V3 n0, V3 n1, V3 n2, V3 c0, V3 c1, V3 c2) { if (dot(cross(p1 - p0, p2 - p0), N) < 0) { std::swap(p1, p2); std::swap(n1, n2); std::swap(c1, c2); } const V3 p[3] = {p0, p1, p2}, q[3] = {n0, n1, n2}, k[3] = {c0, c1, c2}; g.tri(p, q, k, leaf); };
    if (!fine) { t(o, a, tip, N, na, nt, c, c, c); t(o, tip, b, N, nt, nb, c, c, c); return; }
    t(o, a, rib, N, na, N, c, c, pale); t(o, rib, b, N, N, nb, c, pale, c); t(rib, a, tip, N, na, nt, pale, c, c); t(rib, tip, b, N, nt, nb, pale, c, c); };
  auto whorl = [&](V3 o, int count, float low, float high, float size, float shade, bool fine) { const float first = r.in(0, 6.28f); for (int i = 0; i < count; i++) blade(o - up * r.in(0, .012f), first + (float(i) + r.in(-.25f, .25f)) * 6.2832f / float(count), r.in(low, high), size * r.in(.8f, 1.15f), color * (shade * r.in(.8f, 1.2f)), fine); };
  whorl(top, 7, .15f, .75f, .06f, 1, true); for (float d = .04f; d < std::min(deep, .2f); d += .045f) whorl(top - up * d, 5, -.35f, .3f, .072f, .8f, false); // the lower leaves are larger and hang
  if (r() < .3f) for (int i = 0; i < 9; i++) { // the buds stand in a small cone
      const float t = float(i) * 2.4f, h = float(i) / 9; const V3 c = top + up * (.012f + .026f * h) + (x * cosf(t) + y * sinf(t)) * (.012f * (1 - h * .8f)); const float q = .0042f; const V3 e[5] = {c + x * q, c + y * q, c - x * q, c - y * q, c + up * (q * 1.4f)};
      for (int k = 0; k < 4; k++) { const V3 p[3] = {e[k], e[(k + 1) % 4], e[4]}, n[3] = {norm(p[0] - c), norm(p[1] - c), up}, w[3] = {{1, 1, 1}, {1, 1, 1}, {1, 1, 1}}; g.tri(p, n, w, bud); } }
}

/// Twigs at the places where the game has leaves; the lowest leaves near by tell where the earth is.
inline void plantBoxes(Geo& g, Mats& M, const std::vector<std::pair<V3, V3>>& leaves) {
  uint32_t seed = 1; for (auto& [p, color] : leaves) {
    float low = p.y, high = p.y; for (auto& [q, c] : leaves) if (std::fabs(q.x - p.x) < .5f && std::fabs(q.z - p.z) < .5f) { low = std::min(low, q.y); high = std::max(high, q.y); }
    const float t = (p.y - low) / std::max(high - low, .05f), h = .09f + .22f * t; skimmia(g, M, {p.x, low - .04f + h, p.z}, h, color, seed++); }
}
