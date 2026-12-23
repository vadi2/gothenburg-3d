// gbg-compile: turns a dump of the game (tools/export.mjs) into a scene for the renderer (.gscn).
//   gbg-compile renderer/scenes/harbour out.gscn [--detail 170] [--mid 480] [--focus x,z[,x,z...]]
// The game draws brick, windows, paving and glass in shader code. Here they become geometry and named materials instead.
#include "facade.h"
#include "tree.h"
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <functional>
#include <map>
#include <nlohmann/json.hpp>
using json = nlohmann::json;

struct Dump {
  json j; std::vector<uint8_t> bin;
  struct Attr { std::string type; int size = 0; size_t count = 0, at = 0; bool norm = false; };
  bool open(const std::string& dir) {
    std::ifstream f(dir + "/scene.json"); if (!f) return false; f >> j;
    std::ifstream b(dir + "/scene.bin", std::ios::binary | std::ios::ate); if (!b) return false;
    bin.resize(size_t(b.tellg())); b.seekg(0); b.read(reinterpret_cast<char*>(bin.data()), std::streamsize(bin.size())); return bool(b);
  }
  std::vector<float> floats(const json& a) const {
    std::string t = a["type"]; size_t n = a["count"].get<size_t>() * a["size"].get<size_t>(), at = a["at"]; bool nrm = a["normalized"]; std::vector<float> o(n);
    const uint8_t* p = &bin[at];
    auto go = [&](auto zero, float top) { decltype(zero) v; for (size_t i = 0; i < n; i++) { memcpy(&v, p + i * sizeof v, sizeof v); o[i] = nrm ? float(v) / top : float(v); } };
    if (t == "f32") go(0.f, 1); else if (t == "u16") go(uint16_t(0), 65535); else if (t == "i16") go(int16_t(0), 32767); else if (t == "u8") go(uint8_t(0), 255); else if (t == "i8") go(int8_t(0), 127); else if (t == "u32") go(uint32_t(0), 4294967295.f); else go(int32_t(0), 2147483647.f);
    return o;
  }
  const float* raw(size_t at) const { return reinterpret_cast<const float*>(&bin[at]); }
};

struct Mat4 { float m[16]; V3 point(V3 p) const { return {m[0] * p.x + m[4] * p.y + m[8] * p.z + m[12], m[1] * p.x + m[5] * p.y + m[9] * p.z + m[13], m[2] * p.x + m[6] * p.y + m[10] * p.z + m[14]}; }
  V3 dir(V3 p) const { return {m[0] * p.x + m[4] * p.y + m[8] * p.z, m[1] * p.x + m[5] * p.y + m[9] * p.z, m[2] * p.x + m[6] * p.y + m[10] * p.z}; } };

int main(int argc, char** argv) {
  if (argc < 3) { fprintf(stderr, "usage: gbg-compile <dump folder> <out.gscn> [--detail m] [--mid m] [--focus x,z,...]\n"); return 1; }
  auto t0 = std::chrono::steady_clock::now();
  std::map<std::string, std::string> opt; for (int i = 3; i + 1 < argc; i += 2) opt[argv[i] + 2] = argv[i + 1];
  Dump d; if (!d.open(argv[1])) { fprintf(stderr, "cannot read %s\n", argv[1]); return 1; }
  float NEAR = opt.count("detail") ? strtof(opt["detail"].c_str(), nullptr) : 170, MID = opt.count("mid") ? strtof(opt["mid"].c_str(), nullptr) : 480;
  std::vector<float> focus{d.j["x"], d.j["z"]};
  if (opt.count("focus")) { focus.clear(); const char* p = opt["focus"].c_str(); char* e; while (*p) { focus.push_back(strtof(p, &e)); p = *e ? e + 1 : e; } }
  auto away = [&](V3 p) { float b = 1e9; for (size_t i = 0; i + 1 < focus.size(); i += 2) b = std::min(b, std::hypot(p.x - focus[i], p.z - focus[i + 1])); return b; };

  Scene s; Mats mats(s); Geo world;   // everything that stands once
  std::vector<std::pair<Geo, std::vector<Instance>>> many;
  std::map<std::string, size_t> report;
  const float REACH = opt.count("reach") ? strtof(opt["reach"].c_str(), nullptr) : 1300;

  std::string was; size_t had = 0; auto tally = [&](const std::string& now) { report[was] += world.tris() - had; had = world.tris(); was = now; };
  for (auto& m : d.j["meshes"]) {
    const std::string path = m["path"], name = m["material"][0]["name"]; const json& mat = m["material"][0];
    auto has = [&](const char* w) { return path.find(w) != std::string::npos; };
    static const char* skip[] = {"sky", "contact", "shadow-shape", "traffic-glow", "beams", "landmark-steps", "people", "passage-floors", "trees", "grass", "street dirt", "street wear", "wall-foot", "tram-signs", "tree-beds", "shops"};
    bool drop = false; for (auto w : skip) drop |= path.compare(0, strlen(w), w) == 0 || name == w || has((std::string("/") + w).c_str()); if (drop) continue;
    tally(path.substr(0, path.find('/')));
    const json& g = d.j["geometries"][m["geometry"].get<int>()]; const json& at = g["attributes"];
    std::vector<float> P = d.floats(at["position"]), N = at.contains("normal") ? d.floats(at["normal"]) : std::vector<float>(), C, A, F;
    int nSize = at.contains("normal") ? at["normal"]["size"].get<int>() : 3, cSize = 3;
    if (at.contains("color")) { C = d.floats(at["color"]); cSize = at["color"]["size"]; }
    size_t nv = P.size() / 3; std::vector<uint32_t> I;
    if (g["index"].is_object()) { auto f = d.floats(g["index"]); I.assign(f.begin(), f.end()); } else { I.resize(nv); for (size_t i = 0; i < nv; i++) I[i] = uint32_t(i); }
    size_t count = m["count"], tris = I.size() / 3; const float* M = d.raw(m["matrices"]);
    const float* IC = m.contains("colors") ? d.raw(m["colors"]) : nullptr;
    V3 own{mat["color"][0], mat["color"][1], mat["color"][2]};
    
    auto pos = [&](uint32_t i) { return V3{P[i * 3], P[i * 3 + 1], P[i * 3 + 2]}; };
    auto nor = [&](uint32_t i) { return N.empty() ? V3{0, 1, 0} : V3{N[i * nSize], N[i * nSize + 1], N[i * nSize + 2]}; };
    auto col = [&](uint32_t i) { V3 c = C.empty() ? V3{1, 1, 1} : V3{C[i * cSize], C[i * cSize + 1], C[i * cSize + 2]}; return V3{c.x * own.x, c.y * own.y, c.z * own.z}; };

    if (m["lines"].get<bool>()) { // ropes: thin cylinders
      Mat4 q; memcpy(q.m, M, 64); uint16_t r = mats("rope", {.color = {.05f, .042f, .035f}, .rough = .9f});
      size_t step = m["segments"].get<bool>() ? 2 : 1; for (size_t i = 0; i + 1 < I.size(); i += step) tube(world, q.point(pos(I[i])), q.point(pos(I[i + 1])), 0.016f, 5, r, {1, 1, 1});
      continue;
    }
    if (path.empty() && !at.contains("color")) continue; // mirror planes for the water
    if (at.contains("wireA")) { // hung wires: thin tubes, thicker with the distance or they would only be noise
      auto A = d.floats(at["wireA"]), B = d.floats(at["wireB"]), R = d.floats(at["wireR"]); uint16_t mt = mats("wire", {.color = {.03f, .03f, .03f}, .rough = .5f});
      for (size_t i = 0; i < R.size(); i++) { V3 a{A[i * 3], A[i * 3 + 1], A[i * 3 + 2]}, b{B[i * 3], B[i * 3 + 1], B[i * 3 + 2]}; float r = away(a); if (r < REACH) tube(world, a, b, std::max(R[i], .006f), r < NEAR ? 5 : 3, mt, {1, 1, 1}); }
      continue;
    }
    if (at.contains("aWall")) {
      std::vector<float> W = d.floats(at["aWall"]); F = d.floats(at["aFac"]);
      for (size_t k = 0; k < count; k++) { Mat4 q; memcpy(q.m, M + k * 16, 64);
        for (size_t i = 0; i < tris;) {
          // All triangles of one wall follow each other.
          WallTris w; uint32_t a = I[i * 3]; w.style = int(F[a * 4]) % 16; w.blank = int(F[a * 4]) / 16; w.seed = int(F[a * 4 + 1]); w.floors = std::max(1, int(F[a * 4 + 2])); w.flags = int(F[a * 4 + 3]); w.L = W[a * 4 + 2] / 50; w.H = W[a * 4 + 3] / 50; w.color = col(a);
          V3 n0 = norm(nor(a)); size_t e = i;
          for (; e < tris; e++) { uint32_t b = I[e * 3]; V3 n = norm(nor(b)); if (e > i && (int(F[b * 4]) != int(F[a * 4]) || F[b * 4 + 1] != F[a * 4 + 1] || F[b * 4 + 3] != F[a * 4 + 3] || W[b * 4 + 2] != W[a * 4 + 2] || W[b * 4 + 3] != W[a * 4 + 3] || dot(n, n0) < 0.999f)) break;
            for (int c = 0; c < 3; c++) { uint32_t v = I[e * 3 + c]; w.p.push_back(q.point(pos(v))); w.u.push_back(W[v * 4] / 50); w.v.push_back(W[v * 4 + 1] / 50); w.n.push_back(norm(q.dir(nor(v)))); } }
          float r = away(w.p[0]); w.lod = r < NEAR ? 2 : r < MID ? 1 : 0; wall(world, mats, w); i = e;
        } }
      continue;
    }

    // Which material a triangle gets, and texture coordinates where its pattern has a direction.
    std::function<void(Geo&, const Mat4&, V3, size_t)> put;
    std::vector<float> K = at.contains("aKind") ? d.floats(at["aKind"]) : std::vector<float>(), G2 = at.contains("glass") ? d.floats(at["glass"]) : std::vector<float>();
    auto plain = [&](Geo& o, const Mat4& q, V3 tint, size_t t, uint16_t mt, V3* c = nullptr) {
      V3 p[3], n[3], cc[3]; for (int k = 0; k < 3; k++) { uint32_t v = I[t * 3 + k]; p[k] = q.point(pos(v)); n[k] = norm(q.dir(nor(v))); V3 x = c ? *c : col(v); cc[k] = {x.x * tint.x, x.y * tint.y, x.z * tint.z}; }
      if (std::min({away(p[0]), away(p[1]), away(p[2])}) > REACH) return;
      V3 f = cross(p[1] - p[0], p[2] - p[0]); if (dot(f, f) < 1e-14f) return; if (N.empty()) n[0] = n[1] = n[2] = norm(f);
      o.tri(p, n, cc, mt); };
    // Panes come as quads of two triangles: each gets a room of its own.
    auto pane = [&](Geo& o, const Mat4& q, size_t t, uint16_t mt) {
      V3 p[3]; for (int k = 0; k < 3; k++) p[k] = q.point(pos(I[t * 3 + k])); V3 n = cross(p[1] - p[0], p[2] - p[0]); if (dot(n, n) < 1e-12f) return; n = norm(n);
      if (dot(n, q.dir(nor(I[t * 3]))) < 0) n = n * -1.f;
      V3 T = std::fabs(n.y) > .95f ? V3{1, 0, 0} : norm(cross({0, 1, 0}, n)), B = cross(n, T); float lo[2] = {1e9f, 1e9f}, hi[2] = {-1e9f, -1e9f};
      auto grow = [&](size_t tt) { V3 a[3]; for (int k = 0; k < 3; k++) { a[k] = q.point(pos(I[tt * 3 + k])); if (std::fabs(dot(a[k] - p[0], n)) > .02f) return; } bool touch = false; for (auto& x : a) for (auto& y : p) touch |= dot(x - y, x - y) < 1e-4f; if (!touch) return; for (auto& x : a) { float u = dot(x, T), v = dot(x, B); lo[0] = std::min(lo[0], u); hi[0] = std::max(hi[0], u); lo[1] = std::min(lo[1], v); hi[1] = std::max(hi[1], v); } };
      grow(t); if ((t ^ 1) < tris) grow(t ^ 1);
      float hw = (hi[0] - lo[0]) / 2, hh = (hi[1] - lo[1]) / 2, cu = lo[0] + hw, cv = lo[1] + hh;
      uint32_t id = paneId(hw, hh, uint32_t(int(cu * 3)) * 73856093u ^ uint32_t(int(cv * 3)) * 19349663u ^ uint32_t(int(dot(p[0], n))) * 83492791u);
      float uv[3][2]; for (int k = 0; k < 3; k++) { uv[k][0] = dot(p[k], T) - cu; uv[k][1] = dot(p[k], B) - cv; } o.triRaw(p, n, uv, id, mt); };

    if (!K.empty()) put = [&](Geo& o, const Mat4& q, V3 tint, size_t t) {
      int k = int(K[I[t * 3]] + .5f) % 32;
      if (k == 9 || k == 14 || k == 15 || k == 17) { pane(o, q, t, mats("window", {.rough = .02f, .kind = M_WINDOW})); return; }
      V3 n = nor(I[t * 3]); bool flat = n.y > .7f; uint16_t w;
      switch (k) {
        case 1: w = mats.brick(); break;
        case 2: w = mats("granite blocks", {.rough = .75f, .layer = mats.layer("granite"), .scale = 2.2f, .flags = F_WET}); break;
        case 3: w = mats.tile(); break; case 4: w = mats.slate(); break;
        case 5: w = mats.copper(); break;
        case 7: w = mats("planks", {.rough = .7f, .layer = mats.layer("planks"), .scale = 1.6f}); break;
        case 8: w = mats("steps", {.rough = .7f, .layer = mats.layer("concrete"), .scale = 2.f, .flags = F_WET}); break;
        case 10: w = mats("painted metal", {.rough = .45f}); break;
        case 11: w = mats("pool", {.color = {.02f, .03f, .03f}, .rough = .03f, .kind = M_WATER, .extra = .15f}); break;
        case 12: w = mats("gold", {.rough = .28f, .metal = 1}); break;
        case 13: return;
        case 16: w = mats("bronze", {.rough = .45f, .metal = .8f}); break;
        case 18: w = mats.felt(); break; case 19: w = mats.paving("slabs", 1.6f); break;
        default: w = flat ? mats("stone top", {.rough = .75f, .layer = mats.layer("concrete"), .scale = 2.5f, .flags = F_WET}) : mats.plaster();
      }
      plain(o, q, tint, t, w); };
    else if (!G2.empty()) put = [&](Geo& o, const Mat4& q, V3 tint, size_t t) {
      float k = G2[I[t * 3] * 2], lit = G2[I[t * 3] * 2 + 1];
      if (k > .5f) { pane(o, q, t, mats("window", {.rough = .02f, .kind = M_WINDOW})); return; }
      if (k > .01f) { plain(o, q, tint, t, mats("lamp glass", {.rough = .2f, .emit = {6 * lit, 4.2f * lit, 2.4f * lit}, .kind = M_EMIT})); return; }
      V3 n = nor(I[t * 3]);
      if (k < -1) plain(o, q, tint, t, mats("bare metal " + std::to_string(int(-1 - k * 10)), {.rough = std::max(.15f, -1 - k), .metal = 1}));
      else if (k < 0) { V3 c = col(I[t * 3]); bool wood = c.x > c.z * 1.6f && c.x > .12f;
        if (wood && n.y > .7f) plain(o, q, tint, t, mats("deck", {.rough = .6f, .layer = mats.layer("deck"), .scale = 1.4f, .flags = F_WET}));
        else plain(o, q, tint, t, mats("ship paint", {.rough = std::max(.2f, -k * .7f), .kind = M_PAINT, .flags = F_WET})); }
      else if (n.y > .7f) plain(o, q, tint, t, mats("stone top", {.rough = .75f, .layer = mats.layer("concrete"), .scale = 2.5f, .flags = F_WET}));
      else plain(o, q, tint, t, mats("matt", {.rough = .8f, .layer = mats.layer("concrete"), .scale = 3.f, .bump = .5f})); };
    else if (path == "roads") put = [&](Geo& o, const Mat4& q, V3 tint, size_t t) {
      V3 c = col(I[t * 3]), grey{1, 1, 1};
      if (c.x > .3f) plain(o, q, tint, t, mats("setts street", {.color = {.2f, .19f, .175f}, .rough = .7f, .layer = mats.layer("setts"), .scale = 2.2f, .flags = F_WET | F_GROUND}), &grey);
      else plain(o, q, tint, t, mats("asphalt", {.color = {.085f, .083f, .08f}, .rough = .85f, .layer = mats.layer("asphalt"), .scale = 3.2f, .flags = F_WET | F_GROUND}), &grey); };
    else if (path == "paths" || path == "landuse") put = [&](Geo& o, const Mat4& q, V3 tint, size_t t) {
      V3 c = col(I[t * 3]), grey{1, 1, 1}; bool green = path == "landuse" && !(c.z > .25f && c.x < .6f);
      if (green) { bool sand = c.x > c.y; plain(o, q, tint, t, sand ? mats("sand", {.color = {.3f, .25f, .17f}, .rough = .95f, .layer = mats.layer("gravel"), .scale = 2.f, .flags = F_WET | F_GROUND}) : mats("lawn", {.color = {.8f, .8f, .8f}, .rough = .95f, .layer = mats.layer("lawn"), .scale = 2.4f, .texMix = 1, .flags = F_WET}), &grey); return; }
      // The direction of a path or square is in its colour (footpathColor, streetBlue and squareBlue in src/core/geo.js).
      bool laid = path == "landuse" || c.x > .44f; float a; int kind = 1;
      if (laid) { bool square = c.z < .405f; a = std::floor((c.z - (square ? .3f : .41f)) * 3600 + .5f) / 360 * (square ? 1.5708f : 3.14159f); }
      else { a = std::clamp((c.y - .33f) / .03f, 0.f, 1.f) * 3.14159f; kind = std::clamp(int((c.z - .2f) / .03f + .001f), 0, 2); }
      uint16_t mt = laid ? mats("paving setts", {.color = {.24f, .23f, .21f}, .rough = .72f, .layer = mats.layer("setts"), .scale = 1 / 2.f, .flags = F_WET | F_GROUND | F_UV})
        : kind == 0 ? mats("gravel", {.color = {.27f, .235f, .185f}, .rough = .95f, .layer = mats.layer("gravel"), .scale = 1 / 1.8f, .flags = F_WET | F_GROUND | F_UV})
        : mats("slabs", {.color = {.27f, .26f, .24f}, .rough = .75f, .layer = mats.layer("slabs"), .scale = 1 / 1.4f, .flags = F_WET | F_GROUND | F_UV});
      V3 p[3], n[3], cc[3]; float uv[3][2], ca = cosf(a), sa = sinf(a); for (int k = 0; k < 3; k++) { p[k] = q.point(pos(I[t * 3 + k])); n[k] = norm(q.dir(nor(I[t * 3 + k]))); cc[k] = grey; uv[k][0] = p[k].x * ca + p[k].z * sa; uv[k][1] = -p[k].x * sa + p[k].z * ca; }
      if (away(p[0]) > REACH) return;
      float per = 1 / s.materials[mt].scale; for (int x = 0; x < 2; x++) { float base = std::floor(uv[0][x] / per) * per; for (auto& u : uv) u[x] -= base; }
      o.tri(p, n, cc, mt, uv); };
    else {
      uint16_t mt = 0; V3 fixed; V3* use = nullptr;
      if (path == "terrain") {
        std::vector<float> paved = d.floats(at["paved"]);
        put = [&, paved](Geo& o, const Mat4& q, V3 tint, size_t t) { V3 g{1, 1, 1}; bool pv = paved[I[t * 3]] + paved[I[t * 3 + 1]] + paved[I[t * 3 + 2]] > 1.5f;
          plain(o, q, tint, t, pv ? mats("paved ground", {.color = {.17f, .165f, .155f}, .rough = .85f, .layer = mats.layer("asphalt"), .scale = 2.6f, .flags = F_WET | F_GROUND}) : mats("lawn", {.color = {.8f, .8f, .8f}, .rough = .95f, .layer = mats.layer("lawn"), .scale = 2.4f, .texMix = 1, .flags = F_WET}), &g); };
      } else {
        if (path == "water" || (path.empty() && own.x < .1f && at.contains("color"))) { mt = mats("water", {.color = {.012f, .022f, .02f}, .rough = .02f, .kind = M_WATER, .extra = 1}); fixed = {1, 1, 1}; use = &fixed; }
        else if (path == "rails") { mt = mats("rail", {.color = {.42f, .4f, .38f}, .rough = .3f, .metal = 1}); fixed = {1, 1, 1}; use = &fixed; }
        else if (path == "passages") { mt = mats.plaster(); fixed = {.5f, .47f, .42f}; use = &fixed; }
        else if (path == "track-beds") { mt = mats("setts street", {.color = {.2f, .19f, .175f}, .rough = .7f, .layer = mats.layer("setts"), .scale = 2.2f, .flags = F_WET | F_GROUND}); fixed = {1, 1, 1}; use = &fixed; }
        else if (path == "tram-platforms" || path == "bike-share-slabs") { mt = mats.paving("slabs", 1.4f); fixed = {.3f, .29f, .27f}; use = &fixed; }
        else if (path == "bridges/bridge-surface") mt = mats("bridge deck", {.rough = .85f, .layer = mats.layer("asphalt"), .scale = 3.2f, .flags = F_WET | F_GROUND});
        else if (has("bridge-lines")) mt = mats("road paint", {.color = {.8f, .8f, .8f}, .rough = .6f, .flags = F_WET});
        else if (has("bridge-bars") || has("posts") || has("bollards")) mt = mats("painted metal", {.rough = .42f, .flags = F_WET});
        else if (has("bridges")) mt = mats("bridge concrete", {.rough = .82f, .layer = mats.layer("concrete"), .scale = 3.f});
        else if (name == "vehicle-window" || has("glass") || mat["transparent"].get<bool>()) mt = mats("clear glass", {.color = {.5f, .6f, .6f}, .rough = .02f, .kind = M_GLASS});
        else if (path.compare(0, 7, "traffic") == 0 || path.compare(0, 5, "trams") == 0) mt = mats("car paint", {.rough = .45f, .kind = M_PAINT});
        else if (name == "stone rim") mt = mats("granite kerb", {.rough = .7f, .layer = mats.layer("concrete"), .scale = 1.5f, .flags = F_WET});
        else mt = mats("painted metal", {.rough = .42f, .flags = F_WET});
        put = [&, mt, use](Geo& o, const Mat4& q, V3 tint, size_t t) { plain(o, q, tint, t, mt, use); };
      }
      // Few or small: into the one big mesh. Many: instances.
      if (count > 1 && tris * count > 3000) {
        Geo o; Mat4 id{{1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1}}; for (size_t t = 0; t < tris; t++) put(o, id, {1, 1, 1}, t);
        std::vector<Instance> in; for (size_t k = 0; k < count; k++) { Instance x; const float* q = M + k * 16; for (int r = 0; r < 3; r++) for (int c = 0; c < 4; c++) x.m[r * 4 + c] = q[c * 4 + r]; x.seed = uint32_t(k * 7919 + many.size()); if (IC) x.tint = pack8({IC[k * 3], IC[k * 3 + 1], IC[k * 3 + 2]}); in.push_back(x); }
        many.push_back({std::move(o), std::move(in)}); continue;
      }
      for (size_t k = 0; k < count; k++) { Mat4 q; memcpy(q.m, M + k * 16, 64); V3 tint = IC ? V3{IC[k * 3], IC[k * 3 + 1], IC[k * 3 + 2]} : V3{1, 1, 1}; for (size_t t = 0; t < tris; t++) put(world, q, tint, t); }
      continue;
    }
    for (size_t k = 0; k < count; k++) { Mat4 q; memcpy(q.m, M + k * 16, 64); for (size_t t = 0; t < tris; t++) put(world, q, {1, 1, 1}, t); }
  }

  tally("");
  // Trees: a few grown models per species, turned and scaled so that no two look alike.
  if (d.j.contains("trees")) {
    const json& tr = d.j["trees"]; size_t n = tr["count"]; const float* M = d.raw(tr["matrices"]); const float* K = d.raw(tr["kinds"]);
    const int VAR = 4; std::vector<std::vector<Instance>> in(3 * VAR), low(3 * VAR);
    for (size_t i = 0; i < n; i++) {
      const float* q = M + i * 16; int sp = std::clamp(int(K[i * 2]), 0, 2); uint32_t h = uint32_t(K[i * 2 + 1] * 65535) * 2654435761u; int v = int(h >> 20) % VAR;
      Instance x; for (int r = 0; r < 3; r++) for (int c = 0; c < 4; c++) x.m[r * 4 + c] = q[c * 4 + r]; x.seed = h; float g = float(h >> 8 & 255) / 255; x.tint = pack8({.8f + .2f * g, .86f + .14f * float(h >> 16 & 255) / 255, .8f}); 
      (away({q[12], 0, q[14]}) < MID ? in : low)[size_t(sp * VAR + v)].push_back(x);
    }
    for (int k = 0; k < 3 * VAR; k++) for (int far = 0; far < 2; far++) { auto& list = far ? low[size_t(k)] : in[size_t(k)]; if (list.empty()) continue; Geo o; tree(o, mats, k / VAR, uint32_t(k % VAR) * 77 + 5, far ? .22f : 1.f); report["trees"] += o.tris() * list.size(); many.push_back({std::move(o), std::move(list)}); }
  }

  auto add = [&](Geo& o) { Mesh me{uint32_t(s.index.size()), uint32_t(o.index.size() / 3)}; uint32_t b = uint32_t(s.verts.size()); s.verts.insert(s.verts.end(), o.verts.begin(), o.verts.end()); for (uint32_t i : o.index) s.index.push_back(b + i); s.triMat.insert(s.triMat.end(), o.mat.begin(), o.mat.end()); s.meshes.push_back(me); return uint32_t(s.meshes.size() - 1); };
  Instance one{}; one.m[0] = one.m[5] = one.m[10] = 1; one.mesh = add(world); s.instances.push_back(one);
  for (auto& [o, in] : many) { uint32_t id = add(o); for (auto& i : in) { i.mesh = id; s.instances.push_back(i); } }
  if (!s.save(argv[2])) return 1;
  { std::string f = argv[2]; f = f.substr(0, f.rfind('.')) + ".layers"; std::ofstream o(f); for (auto& l : s.layers) o << l << "\n"; } // the texture sets it needs, for tools/pack-web.py
  for (auto& [k, n] : report) printf("  %-22s %zu\n", k.c_str(), n);
  printf("%zu triangles once, %zu in all; %zu instances, %zu materials, %.1f s\n", world.tris(), s.index.size() / 3, s.instances.size(), s.materials.size(), std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count());
}
