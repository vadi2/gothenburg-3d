// Grown trees: a crown shape is filled with buds, branches grow towards them (space colonisation, Runions et al. 2007),
// and every thin twig carries leaves with a fold along the middle.
#pragma once
#include "geo.h"

inline void tree(Geo& g, Mats& M, int species, uint32_t seed, float amount, bool winter = false, bool lights = false, std::vector<V3>* sparks = nullptr) {
  Rng r(seed * 31 + uint32_t(species) * 1009 + 7);
  if (species == 2) { // spruce: whorls of drooping branches with flat sprays of needles
    uint16_t bark = M("bark", {.rough = .95f, .layer = M.layer("bark"), .scale = .9f}), leaf = M("needles", {.rough = .6f, .kind = M_LEAF}); const float top = 12.2f;
    tube(g, {0, -.3f, 0}, {0, top, 0}, .2f, 9, bark, {.12f, .085f, .06f}, .015f);
    for (float y = 1.1f; y < top - .3f; y += .27f + .1f * r()) { float k = 1 - y / top, len = 2.7f * std::pow(k, .8f) + .12f; int n = 5 + int(r() * 3); float turn = r() * 6.28f;
      for (int i = 0; i < n; i++) { float a = turn + float(i) * 6.2832f / float(n) + r.in(-.25f, .25f), l = len * r.in(.75f, 1.1f); V3 out{cosf(a), 0, sinf(a)}, side{-out.z, 0, out.x}; auto at = [&](float t) { return V3{out.x * l * t, y + l * (.12f * t - .42f * t * t + .16f * t * t * t), out.z * l * t}; };
        for (int q = 0; q < 4; q++) tube(g, at(float(q) / 4), at(float(q + 1) / 4), .028f * (1 - float(q) / 4) * (k + .3f), 4, bark, {.1f, .07f, .05f}, .028f * (1 - float(q + 1) / 4) * (k + .3f) + .003f);
        float step = .05f / std::sqrt(amount); for (float t = .12f; t < 1; t += step / l) for (int s = -1; s <= 1; s += 2) { V3 p = at(t); float tl = l * .34f * (1.05f - t) + .1f; V3 d = norm(out * .75f + side * float(s) * r.in(.6f, 1.f) + V3{0, r.in(-.45f, .02f), 0}), e = p + d * tl, w = norm(cross(d, {0, 1, 0})) * (.028f / std::sqrt(amount)); V3 up = norm(cross(w, d)); float shade = .55f + .45f * t; V3 c = V3{.030f, .062f, .026f} * (shade * r.in(.8f, 1.25f)), cc[3] = {c, c, c}; for (int b = 0; b < 2; b++) { V3 ww = b ? up * (.5f * .05f / std::sqrt(amount)) : w, nn = b ? norm(w) : up, tri[3] = {p + ww, p - ww, e}, n[3] = {nn, nn, nn}; g.tri(tri, n, cc, leaf); } }
      } }
    return;
  }
  const bool birch = species == 1; const float cy = birch ? 6.9f : 6.4f, rx = birch ? 1.9f : 3.1f, ry = birch ? 4.4f : 3.7f, first = birch ? 2.2f : 2.5f;
  struct Node { V3 p; int up; float w = 0; int kids = 0; V3 pull{0, 0, 0}; int n = 0; }; std::vector<Node> t; std::vector<V3> buds; const float D = .24f, KILL = .42f, SEE = 1.9f;
  // Lumpy outline: a real crown is a handful of masses, not an egg.
  std::vector<std::array<float, 4>> lump; for (int i = 0; i < 9; i++) { V3 d = norm({r.in(-1, 1), r.in(-.8f, 1), r.in(-1, 1)}); lump.push_back({d.x, d.y, d.z, r.in(.05f, .3f)}); }
  while (buds.size() < (birch ? 1500u : 2300u)) { V3 d{r.in(-1, 1), r.in(-1, 1), r.in(-1, 1)}; float q = std::sqrt(dot(d, d)); if (q > 1 || q < .1f) continue; V3 n = d * (1 / q); float edge = .78f; for (auto& l : lump) { float c = n.x * l[0] + n.y * l[1] + n.z * l[2]; edge += l[3] * std::max(0.f, c * 6 - 5); } if (q > edge || r() > .25f + .75f * q) continue; float sq = d.y < 0 ? 1.f + .12f * d.y : 1.f; buds.push_back({d.x * rx * sq * 1.12f, cy + d.y * ry * 1.05f, d.z * rx * sq * 1.12f}); }
  V3 lean{r.in(-.05f, .05f), 1, r.in(-.05f, .05f)}; t.push_back({{0, -.3f, 0}, -1}); while (t.back().p.y < first) { V3 p = t.back().p + norm(lean + V3{r.in(-.06f, .06f), 0, r.in(-.06f, .06f)}) * D; t.push_back({p, int(t.size()) - 1}); }
  for (float y = first; y < cy + ry * (birch ? .75f : .35f); y += D) { V3 p = t.back().p + norm(lean + V3{r.in(-.2f, .2f), 0, r.in(-.2f, .2f)}) * D; t.push_back({p, int(t.size()) - 1}); }
  std::vector<int> best(buds.size(), 0); std::vector<float> bd(buds.size(), 1e9f); size_t seen = 0;
  for (int it = 0; it < 90 && !buds.empty(); it++) {
    for (size_t b = 0; b < buds.size(); b++) for (size_t k = std::max<size_t>(seen, size_t(first / D)); k < t.size(); k++) { V3 e = buds[b] - t[k].p; float q = dot(e, e); if (q < bd[b]) { bd[b] = q; best[b] = int(k); } }
    for (size_t b = 0; b < buds.size();) if (bd[b] < KILL * KILL) { buds[b] = buds.back(); best[b] = best.back(); bd[b] = bd.back(); buds.pop_back(); best.pop_back(); bd.pop_back(); } else b++;
    for (auto& n : t) { n.pull = {0, 0, 0}; n.n = 0; } for (size_t b = 0; b < buds.size(); b++) if (bd[b] < SEE * SEE * (it < 25 ? 4 : 1)) { Node& n = t[size_t(best[b])]; n.pull = n.pull + norm(buds[b] - n.p); n.n++; }
    seen = t.size(); for (size_t k = 0; k < seen; k++) if (t[k].n && t[k].kids < 4) { V3 d = norm(t[k].pull + V3{r.in(-.25f, .25f), birch ? -.1f : .12f, r.in(-.25f, .25f)} * float(std::min(t[k].n, 4))); t[k].kids++; t.push_back({t[k].p + d * D, int(k)}); }
    if (t.size() == seen) break;
  }
  for (size_t k = t.size(); k-- > 0;) { if (t[k].w == 0) t[k].w = 1; if (t[k].up >= 0) t[size_t(t[k].up)].w += t[k].w; }
  float thick = birch ? .15f : .21f, total = t[0].w; auto rad = [&](const Node& n) { return std::max(.004f, thick * std::pow(n.w / total, .47f)); };
  uint16_t bark = birch ? M("birch bark", {.rough = .7f, .layer = M.layer("plaster_old"), .scale = 1 / .9f, .flags = F_UV | F_TANGENT}) : M(lights ? "trunk with lights" : "trunk", {.rough = .95f, .emit = {lights ? .03f : 0.f, lights ? .0175f : 0.f, lights ? .007f : 0.f}, .layer = M.layer("bark"), .scale = 1 / .9f, .bump = 1.6f, .flags = F_UV | F_TANGENT}) /* what its own small lamps give it, which are not in the list of lamps */, leaf = M(birch ? "birch leaves" : "leaves", {.rough = .5f, .kind = M_LEAF});
  std::vector<int> kids(t.size(), 0); for (auto& n : t) if (n.up >= 0) kids[size_t(n.up)]++;
  // Limbs: from every fork the thickest branch goes on, the others start a limb of their own inside it.
  std::vector<int> next(t.size(), -1); for (size_t k = 1; k < t.size(); k++) { int& n = next[size_t(t[k].up)]; if (n < 0 || t[k].w > t[size_t(n)].w) n = int(k); }
  for (size_t k = 1; k < t.size(); k++) { const bool on = next[size_t(t[k].up)] == int(k); if (on && k != 1) continue; // it belongs to a limb that is drawn already
    std::vector<V3> p, c; std::vector<float> q; auto add = [&](size_t j, float r0) { V3 w = birch ? (r0 > .03f ? V3{.55f, .53f, .49f} : V3{.09f, .06f, .05f}) : V3{.115f, .095f, .075f}; if (birch && t[j].p.y < .9f) w = w * .4f; p.push_back(t[j].p); q.push_back(r0); c.push_back(w); };
    add(size_t(t[k].up), k == 1 ? rad(t[0]) * 1.75f : rad(t[k]) * 1.25f);
    for (int j = int(k); j >= 0; j = next[size_t(j)]) { float r0 = rad(t[size_t(j)]); if (amount < .5f && r0 < .02f) break; if (t[0].up < 0 && j == 1) r0 *= 1.3f; if (j == 2) r0 *= 1.1f; add(size_t(j), r0); }
    // Thin ends get by with fewer sides: the limb is cut where it changes.
    for (size_t a = 0; a + 1 < p.size();) { auto sides = [&](float r0) { return r0 > .09f ? 14 : r0 > .045f ? 9 : r0 > .015f ? 5 : 3; }; const int n = sides(q[a]); size_t b = a + 1; while (b + 1 < p.size() && sides(q[b]) == n) b++;
      limb(g, {p.begin() + long(a), p.begin() + long(b) + 1}, {q.begin() + long(a), q.begin() + long(b) + 1}, n, bark, {c.begin() + long(a), c.begin() + long(b) + 1}); a = b; } }
  // Leaves: on every thin twig, facing the light, hanging a little. Heart-shaped enough at 4 triangles.
  if (winter) { // bare: fine twigs in place of leaves, and for a festive street strings of small lamps wound along the branches
    uint16_t bulb = M("fairy light", {.emit = {8.6f, 5, 1.9f}, .kind = M_EMIT, .extra = -2}); float walked = 0;
    for (size_t k = 1; k < t.size(); k++) { const V3 a = t[size_t(t[k].up)].p, b = t[k].p, dir = norm(b - a), out = norm(b - V3{0, cy, 0}); float rk = rad(t[k]);
      if (rk < .02f && b.y > first - .2f) for (int i = 0; i < (amount > .5f ? 3 + (kids[k] ? 0 : 3) : 1); i++) { V3 p = a + (b - a) * r(), d = norm(dir * .7f + out * .35f + V3{r.in(-1, 1), r.in(-.5f, 1), r.in(-1, 1)} * .8f); float l = r.in(.16f, .42f); V3 m = p + d * (l * .5f), e = m + norm(d + V3{r.in(-.4f, .4f), .3f, r.in(-.4f, .4f)}) * (l * .5f); tube(g, p, m, .0035f, 3, bark, {.08f, .062f, .05f}, .0026f); tube(g, m, e, .0026f, 3, bark, {.08f, .062f, .05f}, .0012f); }
      if (!lights || b.y < .5f || rk < .007f) continue;
      V3 s = norm(cross(dir, {.3f, .2f, .9f})), u = cross(dir, s); float every = rk > .06f ? .085f : .16f;
      for (walked += D; walked > every; walked -= every) { const float on = 1 - (walked - every) / D, turn = (b.y * 7 + on * 2.2f) * (rk > .06f ? 3.f : 1.f) + r() * .8f, q = .014f; V3 c = a + (b - a) * std::clamp(on, 0.f, 1.f) + (s * cosf(turn) + u * sinf(turn)) * (rk + .009f); if (sparks) sparks->push_back(c); V3 e[6] = {c + V3{q, 0, 0}, c + V3{0, 0, q}, c - V3{q, 0, 0}, c - V3{0, 0, q}, c + V3{0, q, 0}, c - V3{0, q, 0}}, w[3] = {{1, 1, 1}, {1, 1, 1}, {1, 1, 1}};
        for (int i = 0; i < 4; i++) for (int j = 4; j < 6; j++) { V3 p[3] = {e[i], e[(i + 1) % 4], e[j]}, m = norm(p[0] + p[1] + p[2] - c * 3.f), n[3] = {m, m, m}; g.tri(p, n, w, bulb); } } }
    return;
  }
  float size = (birch ? .062f : .105f) / std::sqrt(amount); int per = std::max(1, int((birch ? 17 : 13) * amount + .5f));
  for (size_t k = 1; k < t.size(); k++) { if (rad(t[k]) > .02f || t[k].p.y < first - .2f) continue; V3 c0{0, cy, 0}, out = norm(t[k].p - c0), dir = norm(t[k].p - t[size_t(t[k].up)].p); int n = per + (kids[k] ? 0 : per);
    float hue = r();
    for (int i = 0; i < n; i++) {
      V3 p = t[k].p - dir * (D * r()) + V3{r.in(-1, 1), r.in(-1, .6f), r.in(-1, 1)} * (birch ? .15f : .17f); V3 d = norm(out * .5f + V3{r.in(-1, 1), birch ? -1.1f : -.55f, r.in(-1, 1)}), nn = norm(V3{r.in(-.7f, .7f), 1, r.in(-.7f, .7f)} + out * .5f), s = norm(cross(d, nn)); nn = norm(cross(s, d));
      float l = size * r.in(.7f, 1.2f), w = l * .42f; V3 a = p, b = p + d * (l * .38f) + s * w + nn * (l * .1f), e = p + d * l - nn * (l * .08f), f = p + d * (l * .38f) - s * w + nn * (l * .1f), mid = p + d * (l * .42f);
      V3 c = birch ? mix3({.085f, .125f, .028f}, {.13f, .14f, .03f}, hue * r()) : mix3({.042f, .083f, .022f}, {.085f, .115f, .026f}, hue * r()); c = c * r.in(.75f, 1.2f); V3 cc[3] = {c, c, c};
      auto put = [&](V3 x, V3 y, V3 z) { V3 q[3] = {x, y, z}, m = norm(cross(y - x, z - x)); if (dot(m, nn) < 0) m = m * -1.f; V3 nnn[3] = {m, m, m}; g.tri(q, nnn, cc, leaf); };
      if (amount > .5f) { put(a, b, mid); put(b, e, mid); put(a, mid, f); put(mid, e, f); } else { put(a, b, e); put(a, e, f); }
    } }
}
