// The people of tools/people.mjs, and umbrellas for some of them.
#pragma once
#include "geo.h"
#include <array>
#include <cstring>
#include <fstream>
#include <nlohmann/json.hpp>

/// An open umbrella: eight stretched panels, ribs, a stick through `hand`, leaning a little.
inline void umbrella(Geo& g, Mats& M, V3 hand, V3 lean, uint16_t cloth) {
  const int N = 8, R = 4, S = 3; const float r0 = .54f; V3 up = norm(lean), x = norm(cross(up, {0, 0, 1})), z = cross(x, up); V3 top = hand + up * .74f;
  auto at = [&](float ring, float a) { float seg = a / 6.2831853f * N, f = seg - std::floor(seg), dip = 4 * f * (1 - f), r = ring * r0 * (1 - .055f * dip * ring); // between the ribs the cloth hangs in
    return top + x * (r * cosf(a)) + z * (r * sinf(a)) - up * (.235f * ring * ring + .022f * dip * ring); };
  for (int i = 0; i < N * S; i++) for (int k = 0; k < R; k++) {
    float a0 = float(i) / (N * S) * 6.2831853f, a1 = float(i + 1) / (N * S) * 6.2831853f; if (i % S == S - 1) a1 -= 1e-4f; V3 a = at(float(k) / R, a0), b = at(float(k) / R, a1), c = at(float(k + 1) / R, a1), d = at(float(k + 1) / R, a0);
    if (k) g.quad(a, b, c, d, {1, 1, 1}, cloth); else { V3 p[3] = {a, c, d}, n[3]; n[0] = n[1] = n[2] = norm(cross(c - a, d - a)); V3 w[3] = {{1, 1, 1}, {1, 1, 1}, {1, 1, 1}}; g.tri(p, n, w, cloth); }
  }
  uint16_t steel = M("umbrella steel", {.color = {.5f, .5f, .5f}, .rough = .25f, .metal = 1}), grip = M("umbrella grip", {.color = {.03f, .025f, .02f}, .rough = .4f});
  tube(g, hand - up * .02f, top + up * .05f, .0045f, 5, steel, {1, 1, 1}); tube(g, hand - up * .13f, hand + up * .03f, .013f, 6, grip, {1, 1, 1});
  for (int i = 0; i < N; i++) { float a = float(i) / N * 6.2831853f; tube(g, at(.5f, a) - up * .006f, top - up * .28f, .0016f, 3, steel, {1, 1, 1}); tube(g, at(.03f, a) - up * .005f, at(.55f, a) - up * .006f, .0016f, 3, steel, {1, 1, 1}); tube(g, at(.55f, a) - up * .006f, at(1, a) - up * .005f, .0016f, 3, steel, {1, 1, 1}); }
}

struct People {
  nlohmann::json j; std::vector<uint8_t> bin; std::map<int, size_t> made;   // person * 8 + pose -> place in `many`
  bool open(const std::string& dir) { std::ifstream f(dir + "/people.json"); if (!f) return false; f >> j; std::ifstream b(dir + "/people.bin", std::ios::binary); bin.assign(std::istreambuf_iterator<char>(b), {}); return !bin.empty(); }
  int count() const { return int(j.size()); }
  bool holds(int p) const { return j[size_t(p)]["umbrella"].get<int>() != 0; }
  /// `indoor`: without coat, hat and gloves; which = 0, 1 stand and talk, 2 sits.
  Geo pose(int who, int which, Mats& M, bool indoor = false) const {
    const auto& p = indoor ? j[size_t(who)]["indoor"] : j[size_t(who)]; const auto& s = p["poses"][size_t(which)]; auto fl = [&](const nlohmann::json& o) { return reinterpret_cast<const float*>(&bin[o.get<size_t>()]); };
    const float *P = fl(s["position"]), *N = fl(s["normal"]), *U = fl(p["uv"]); const uint32_t* I = reinterpret_cast<const uint32_t*>(&bin[p["index"].get<size_t>()]); const uint8_t* K = &bin[p["parts"].get<size_t>()];
    std::string code = j[size_t(who)]["code"]; int cell = who % 2; std::string head = "heads_" + std::to_string(who / 2); const uint32_t F = F_UV | F_TANGENT;
    // Winter clothes (winter.mjs): coat, scarf, hat. Dark wool or a shiny padded jacket, and something brighter around the neck.
    struct Dye { V3 coat; bool shiny; V3 knit, hat; }; static const Dye dyes[] = {
      {{.05f, .05f, .05f}, false, {.42f, .36f, .27f}, {.42f, .36f, .27f}}, {{.30f, .20f, .11f}, false, {.05f, .05f, .06f}, {.1f, .1f, .1f}}, {{.11f, .11f, .12f}, false, {.3f, .3f, .3f}, {.35f, .05f, .05f}},
      {{.05f, .058f, .08f}, false, {.5f, .47f, .42f}, {.5f, .47f, .42f}}, {{.16f, .035f, .03f}, true, {.1f, .1f, .1f}, {.10f, .11f, .14f}}, {{.028f, .028f, .032f}, false, {.33f, .06f, .05f}, {.1f, .1f, .1f}},
      {{.24f, .22f, .19f}, false, {.06f, .09f, .16f}, {.1f, .1f, .1f}}, {{.04f, .042f, .05f}, false, {.17f, .18f, .2f}, {.1f, .1f, .1f}}, {{.04f, .05f, .075f}, true, {.1f, .1f, .1f}, {.05f, .05f, .055f}},
      {{.05f, .05f, .05f}, false, {.09f, .13f, .10f}, {.09f, .10f, .09f}}, {{.055f, .07f, .045f}, true, {.1f, .1f, .1f}, {.30f, .14f, .04f}}, {{.13f, .12f, .11f}, false, {.05f, .07f, .12f}, {.1f, .1f, .1f}},
      {{.022f, .022f, .024f}, true, {.3f, .28f, .25f}, {.04f, .06f, .11f}}, {{.032f, .034f, .042f}, false, {.28f, .24f, .19f}, {.1f, .1f, .1f}}};
    const Dye& dye0 = dyes[size_t(who) % 14]; const std::string id = std::to_string(who); auto cloth = [&](const char* what, const char* layer, V3 c, float scale, float rough, float bump, uint32_t more = 0) { c = c * .85f; return M(what + id, {.color = {c.x, c.y, c.z}, .rough = rough, .layer = layer[0] ? M.layer(layer) : -1, .scale = scale, .bump = bump, .flags = F | more, .spec = .35f}); };
    uint16_t mt[8] = {M("clothes " + code, {.rough = 1, .layer = M.layer((code + "_body").c_str()), .bump = 1, .texMix = 1, .flags = F, .spec = .35f}), M(head, {.rough = 1, .layer = M.layer(head.c_str()), .bump = 1, .texMix = 1, .flags = F, .spec = .4f}),
      M(head + " hair", {.rough = 1, .layer = M.layer(head.c_str()), .bump = 0, .texMix = 1, .flags = F | F_CUTOUT, .spec = .4f}),
      cloth("coat ", dye0.shiny ? "" : "wool", dye0.coat, dye0.shiny ? 1.5f : 3.5f, dye0.shiny ? .42f : .95f, dye0.shiny ? .3f : .8f, F_DYE), cloth("scarf ", "knit", dye0.knit, 1.5f, 1, 1.6f), cloth("hat ", "knit", dye0.hat, 1.4f, 1, 1.6f), M("buttons", {.color = {.02f, .017f, .015f}, .rough = .3f}), who % 3 == 1 ? cloth("gloves ", "knit", dye0.knit, 2.2f, 1, 1.2f) : M("leather gloves", {.color = {.022f, .019f, .017f}, .rough = .48f, .flags = F, .spec = .4f})};
    Geo o; size_t nv = p["vertices"], nt = p["triangles"]; std::vector<int> part(nv, 0); for (size_t t = 0; t < nt; t++) for (size_t k = 0; k < 3; k++) part[I[t * 3 + k]] = K[t];
    for (size_t v = 0; v < nv; v++) { float u = U[v * 2], w = 1 - U[v * 2 + 1]; if (part[v] >= 3) w = U[v * 2 + 1]; else if (u < 0 || u > 1) u -= std::floor(u); if (part[v] < 3 && (w < 0 || w > 1)) w -= std::floor(w); if (part[v] == 1 || part[v] == 2) { u = (u + float(cell)) / 2; w = (w + (part[v] == 2 ? 1.f : 0.f)) / 2; }
      o.verts.push_back({{P[v * 3], P[v * 3 + 1], P[v * 3 + 2]}, packNormal(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]), packUV(u, w), 0xffffffff}); }
    // Hidden by the hat: skull and hair would poke through the wool. Its rim is lower at the neck than at the brow, so look all round.
    std::array<float, 16> rim; rim.fill(1e9f); float cx = 0, cz = 0, cn = 0; for (size_t t = 0; t < nt * 3; t++) if (K[t / 3] == 5) { cx += P[I[t] * 3]; cz += P[I[t] * 3 + 2]; cn++; } cx /= std::max(cn, 1.f); cz /= std::max(cn, 1.f);
    auto way = [&](uint32_t v) { return size_t((std::atan2(P[v * 3 + 2] - cz, P[v * 3] - cx) / 6.2831853f + .5f) * 15.99f); };
    if (cn > 0) { for (size_t t = 0; t < nt * 3; t++) if (K[t / 3] == 5) { float& y = rim[way(I[t])]; y = std::min(y, P[I[t] * 3 + 1]); } }
    for (size_t t = 0; t < nt; t++) { if (cn > 0 && (K[t] == 1 || K[t] == 2)) { bool under = true; for (size_t k = 0; k < 3; k++) { const uint32_t v = I[t * 3 + k]; under = under && P[v * 3 + 1] > rim[way(v)] + .012f; } if (under) continue; }
      o.index.insert(o.index.end(), I + t * 3, I + t * 3 + 3); o.mat.push_back(mt[K[t]]); }
    if (s["hold"].is_array()) { V3 h{s["hold"][0], s["hold"][1], s["hold"][2]}; static const V3 dye[] = {{.012f, .012f, .014f}, {.02f, .03f, .06f}, {.16f, .018f, .02f}, {.012f, .012f, .014f}}; int c = who % 4;
      uint16_t cloth = c == 1 ? M("clear umbrella", {.color = {.9f, .93f, .95f}, .rough = .05f, .kind = M_GLASS}) : M("umbrella cloth " + std::to_string(c), {.color = {dye[c].x, dye[c].y, dye[c].z}, .rough = .45f, .flags = F_WET}); umbrella(o, M, h, {which >= 4 ? .03f : which % 2 ? .05f : -.04f, 1, .1f}, cloth); }
    return o;
  }
};
