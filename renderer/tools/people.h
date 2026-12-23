// The people of tools/people.mjs, and umbrellas for some of them.
#pragma once
#include "geo.h"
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
  Geo pose(int who, int which, Mats& M) const {
    const auto& p = j[size_t(who)]; const auto& s = p["poses"][size_t(which)]; auto fl = [&](const nlohmann::json& o) { return reinterpret_cast<const float*>(&bin[o.get<size_t>()]); };
    const float *P = fl(s["position"]), *N = fl(s["normal"]), *U = fl(p["uv"]); const uint32_t* I = reinterpret_cast<const uint32_t*>(&bin[p["index"].get<size_t>()]); const uint8_t* K = &bin[p["parts"].get<size_t>()];
    std::string code = p["code"]; int cell = who % 2; std::string head = "heads_" + std::to_string(who / 2); const uint32_t F = F_UV | F_TANGENT;
    uint16_t mt[3] = {M("clothes " + code, {.rough = 1, .layer = M.layer((code + "_body").c_str()), .bump = 1, .texMix = 1, .flags = F, .spec = .35f}), M(head, {.rough = 1, .layer = M.layer(head.c_str()), .bump = 1, .texMix = 1, .flags = F, .spec = .4f}),
      M(head + " hair", {.rough = 1, .layer = M.layer(head.c_str()), .bump = 0, .texMix = 1, .flags = F | F_CUTOUT, .spec = .4f})};
    Geo o; size_t nv = p["vertices"], nt = p["triangles"]; std::vector<int> part(nv, 0); for (size_t t = 0; t < nt; t++) for (size_t k = 0; k < 3; k++) part[I[t * 3 + k]] = K[t];
    for (size_t v = 0; v < nv; v++) { float u = U[v * 2], w = 1 - U[v * 2 + 1]; if (u < 0 || u > 1) u -= std::floor(u); if (w < 0 || w > 1) w -= std::floor(w); if (part[v]) { u = (u + float(cell)) / 2; w = (w + (part[v] == 2 ? 1.f : 0.f)) / 2; }
      o.verts.push_back({{P[v * 3], P[v * 3 + 1], P[v * 3 + 2]}, packNormal(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]), packUV(u, w), 0xffffffff}); }
    o.index.assign(I, I + nt * 3); for (size_t t = 0; t < nt; t++) o.mat.push_back(mt[K[t]]);
    if (s["hold"].is_array()) { V3 h{s["hold"][0], s["hold"][1], s["hold"][2]}; static const V3 dye[] = {{.012f, .012f, .014f}, {.02f, .03f, .06f}, {.16f, .018f, .02f}, {.012f, .012f, .014f}}; int c = who % 4;
      uint16_t cloth = c == 1 ? M("clear umbrella", {.color = {.9f, .93f, .95f}, .rough = .05f, .kind = M_GLASS}) : M("umbrella cloth " + std::to_string(c), {.color = {dye[c].x, dye[c].y, dye[c].z}, .rough = .45f, .flags = F_WET}); umbrella(o, M, h, {which >= 4 ? .03f : which % 2 ? .05f : -.04f, 1, .1f}, cloth); }
    return o;
  }
};
