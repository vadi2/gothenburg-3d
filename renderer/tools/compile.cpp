// gbg-compile: turns a dump of the game (tools/export.mjs) into a scene for the renderer (.gscn).
//   gbg-compile renderer/scenes/harbour out.gscn [--detail 170] [--mid 480] [--focus x,z[,x,z...]]
// The game draws brick, windows, paving and glass in shader code. Here they become geometry and named materials instead.
#include <unordered_map>
#include <unistd.h>
#include "chairs.h"
#include "facade.h"
#include "shopfit.h"
#include "fishhall.h"
#include "wear.h"
#include "garland.h"
#include "plants.h"
#include "people.h"
#include "stroll.h"
#include <sstream>
#include "tree.h"
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <functional>
#include <map>
#include <set>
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
  const float SMALL = opt.count("small") ? strtof(opt["small"].c_str(), nullptr) : .003f; // pieces that look smaller than this from the focus (size / distance) are left out
  float NEAR = opt.count("detail") ? strtof(opt["detail"].c_str(), nullptr) : 170, MID = opt.count("mid") ? strtof(opt["mid"].c_str(), nullptr) : 480;
  std::vector<float> focus{d.j["x"], d.j["z"]};
  if (opt.count("focus")) { focus.clear(); const char* p = opt["focus"].c_str(); char* e; while (*p) { focus.push_back(strtof(p, &e)); p = *e ? e + 1 : e; } }
  auto away = [&](V3 p) { float b = 1e9; for (size_t i = 0; i + 1 < focus.size(); i += 2) b = std::min(b, std::hypot(p.x - focus[i], p.z - focus[i + 1])); return b; };

  Scene s; Mats mats(s); Geo world;   // everything that stands once
  std::vector<std::pair<Geo, std::vector<Instance>>> many; std::vector<V3> stacks; std::vector<std::array<float, 4>> smokes; // chimneys of houses, and smoke from a file of extras
  std::map<std::string, size_t> report;
  const bool WINTER = opt.count("season") && opt["season"] == "winter";
  const float REACH = opt.count("reach") ? strtof(opt["reach"].c_str(), nullptr) : 1300;

  // How high the streets, paths and squares lie near the camera, on a fine grid. The ground stops under them: two sheets a few centimetres
  // apart cut through each other on a slope. People and what a file of extras adds stand on them.
  const float CELL = .25f, NONE = -1e9f, LIFT = .22f; float bx0 = 1e9f, bz0 = 1e9f, bx1 = -1e9f, bz1 = -1e9f; for (size_t i = 0; i + 1 < focus.size(); i += 2) { bx0 = std::min(bx0, focus[i] - MID); bx1 = std::max(bx1, focus[i] + MID); bz0 = std::min(bz0, focus[i + 1] - MID); bz1 = std::max(bz1, focus[i + 1] + MID); }
  const int cw = int((bx1 - bx0) / CELL) + 1, ch = int((bz1 - bz0) / CELL) + 1; std::vector<float> sheet(size_t(cw) * size_t(ch), NONE);
  auto cells = [=](V3 a, V3 b, V3 c, auto&& f) { float D = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z); if (std::fabs(D) < 1e-7f) return;
    int x0 = std::max(0, int((std::min({a.x, b.x, c.x}) - bx0) / CELL)), x1 = std::min(cw - 1, int((std::max({a.x, b.x, c.x}) - bx0) / CELL)), z0 = std::max(0, int((std::min({a.z, b.z, c.z}) - bz0) / CELL)), z1 = std::min(ch - 1, int((std::max({a.z, b.z, c.z}) - bz0) / CELL));
    for (int z = z0; z <= z1; z++) for (int x = x0; x <= x1; x++) { float px = bx0 + (float(x) + .5f) * CELL - a.x, pz = bz0 + (float(z) + .5f) * CELL - a.z, u = (px * (c.z - a.z) - pz * (c.x - a.x)) / D, v = ((b.x - a.x) * pz - (b.z - a.z) * px) / D; if (u >= 0 && v >= 0 && u + v <= 1) f(size_t(z) * size_t(cw) + size_t(x), a.y + u * (b.y - a.y) + v * (c.y - a.y)); } };
  std::vector<uint8_t> river(sheet.size(), 0); // where there is water, the ground stays out of sight
  for (auto& r : d.j["meshes"]) { std::string rp = r["path"]; const bool wet = rp == "water" || (rp.empty() && d.j["geometries"][r["geometry"].get<int>()]["attributes"].contains("color")); if (!wet && rp != "roads" && rp != "paths" && rp != "landuse" && rp != "track-beds") continue; const json& rg = d.j["geometries"][r["geometry"].get<int>()]; auto RP = d.floats(rg["attributes"]["position"]); std::vector<uint32_t> RI; if (rg["index"].is_object()) { auto f = d.floats(rg["index"]); RI.assign(f.begin(), f.end()); } else { RI.resize(RP.size() / 3); for (size_t i = 0; i < RI.size(); i++) RI[i] = uint32_t(i); }
    Mat4 q; memcpy(q.m, d.raw(r["matrices"]), 64); auto at3 = [&](size_t i) { size_t v = RI[i] * 3; return q.point({RP[v], RP[v + 1], RP[v + 2]}); }; for (size_t i = 0; i + 2 < RI.size(); i += 3) cells(at3(i), at3(i + 1), at3(i + 2), [&](size_t c, float y) { if (wet) river[c] = 1; else sheet[c] = std::max(sheet[c], y); }); }
  auto sheetAt = [&](float px, float pz) { int x = int((px - bx0) / CELL), z = int((pz - bz0) / CELL); return x >= 0 && z >= 0 && x < cw && z < ch ? sheet[size_t(z) * size_t(cw) + size_t(x)] : NONE; };
  // The game holds its wear and paint 5.5 cm above the street, clear of every unevenness; this lays a point of them down on it.
  auto lay = [&](V3 p) { const float fx = (p.x - bx0) / CELL - .5f, fz = (p.z - bz0) / CELL - .5f; const int x = int(std::floor(fx)), z = int(std::floor(fz)); if (x < 0 || z < 0 || x + 1 >= cw || z + 1 >= ch) return p - V3{0, .055f, 0};
    const size_t i = size_t(z) * size_t(cw) + size_t(x), w = size_t(cw); const float a = sheet[i], b = sheet[i + 1], c = sheet[i + w], e = sheet[i + w + 1], u = fx - float(x), v = fz - float(z), y = (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + e * u) * v;
    return std::min({a, b, c, e}) > NONE && std::fabs(y - p.y) < .2f ? V3{p.x, y, p.z} : p - V3{0, .055f, 0}; };
  const json& gr = d.j["ground"]; const float* GY = d.raw(gr["at"]); const int gn = gr["n"]; const float gs = gr["step"], gx = d.j["x"], gz = d.j["z"];
  // `bed` and `far`, made below: the ground beside the streets, level with the nearest sheet, and how many metres away that sheet is.
  // `trod`: once the world is built, the surface that really lies there; people are placed after that.
  std::vector<float> bed, far, trod;
  auto height = [&](float px, float pz) { const int cx = int((px - bx0) / CELL), cz = int((pz - bz0) / CELL); const bool inside = cx >= 0 && cz >= 0 && cx < cw && cz < ch; const size_t c = inside ? size_t(cz) * size_t(cw) + size_t(cx) : 0;
    if (inside && !trod.empty() && trod[c] > NONE) return trod[c];
    float y = sheetAt(px, pz); if (y > NONE) return y;
    float fx = std::clamp((px - gx) / gs + float(gn - 1) / 2, 0.f, float(gn) - 1.01f), fz = std::clamp((pz - gz) / gs + float(gn - 1) / 2, 0.f, float(gn) - 1.01f); int i = int(fx), k = int(fz); float u = fx - float(i), v = fz - float(k); auto at = [&](int a, int b) { return GY[b * gn + a]; };
    y = (at(i, k) * (1 - u) + at(i + 1, k) * u) * (1 - v) + (at(i, k + 1) * (1 - u) + at(i + 1, k + 1) * u) * v + LIFT;
    // Next to a street the ground leads up to it, see settle() below: whoever stands there stands on that.
    if (bed.empty() || !inside) return y;
    const float w = std::clamp((far[c] - 2) / 5, 0.f, 1.f); return w < 1 && bed[c] > NONE ? y * w + (bed[c] - .012f) * (1 - w) : y; };
  // The ground beside the streets: level with the nearest sheet, and from there over a few metres back to the hills. `far` is how many metres away that sheet is.
  bed = sheet; far.assign(sheet.size(), 1e9f); {
    std::vector<uint32_t> from(sheet.size()); for (size_t i = 0; i < sheet.size(); i++) { from[i] = uint32_t(i); if (sheet[i] > NONE) far[i] = 0; }
    auto take = [&](int x, int z, int dx, int dz) { int a = x + dx, b = z + dz; if (a < 0 || b < 0 || a >= cw || b >= ch) return; size_t i = size_t(z) * size_t(cw) + size_t(x), j = size_t(b) * size_t(cw) + size_t(a); if (far[j] > 1e8f) return;
      int sx = int(from[j] % uint32_t(cw)), sz = int(from[j] / uint32_t(cw)); float q = std::hypot(float(sx - x), float(sz - z)) * CELL; if (q < far[i]) { far[i] = q; from[i] = from[j]; } };
    for (int z = 0; z < ch; z++) { for (int x = 0; x < cw; x++) { take(x, z, -1, 0); take(x, z, 0, -1); take(x, z, -1, -1); take(x, z, 1, -1); } for (int x = cw; x--;) take(x, z, 1, 0); }
    for (int z = ch; z--;) { for (int x = cw; x--;) { take(x, z, 1, 0); take(x, z, 0, 1); take(x, z, 1, 1); take(x, z, -1, 1); } for (int x = 0; x < cw; x++) take(x, z, -1, 0); }
    for (size_t i = 0; i < bed.size(); i++) if (bed[i] <= NONE && far[i] < 8) bed[i] = sheet[from[i]];
    // Between two sheets of different height a slope, not a step.
    for (int turn = 0; turn < 6; turn++) { std::vector<float> old(bed); for (int z = 1; z + 1 < ch; z++) for (int x = 1; x + 1 < cw; x++) { size_t i = size_t(z) * size_t(cw) + size_t(x); if (sheet[i] > NONE || old[i] <= NONE) continue; float sum = 0; int n = 0; for (int b = -1; b < 2; b++) for (int a = -1; a < 2; a++) { float v = old[i + size_t(b * cw + a)]; if (v > NONE) { sum += v; n++; } } bed[i] = sum / float(n); } }
  }
  auto cellAt = [&](float px, float pz) { int x = int((px - bx0) / CELL), z = int((pz - bz0) / CELL); return x > 0 && z > 0 && x + 1 < cw && z + 1 < ch ? long(z) * cw + x : -1L; };
  // The fine ground, piece by piece, and the points where one of them was cut in two: a neighbour that was not cut there gets the same point, or a crack opens between them.
  std::vector<std::pair<V3, V3>> twigs; // the plants of the cafés: place and colour
  struct Leaf { V3 p[3], n; uint16_t mat; }; std::vector<Leaf> leaves; std::set<std::pair<long, long>> joints; auto joint = [](V3 p) { return std::pair<long, long>{std::lround(p.x * 500), std::lround(p.z * 500)}; };
  auto near = [&](V3 p) { long k = cellAt(p.x, p.z); return k < 0 ? 1e9f : far[size_t(k)]; };
  auto settle = [&](V3 p) { long k = cellAt(p.x, p.z); if (k < 0) return p; size_t i = size_t(k); if (river[i] && sheet[i] <= NONE) { p.y -= 1.5f; return p; } if (sheet[i] > NONE) { float y = sheet[i]; for (int v : {-cw, -1, 1, cw}) { float w = sheet[size_t(k + v)]; if (w > NONE) y = std::min(y, w); } p.y = y - .05f; return p; }
    float w = std::clamp((far[i] - 2) / 5, 0.f, 1.f); if (w < 1 && bed[i] > NONE) p.y = p.y * w + (bed[i] - .012f) * (1 - w); return p; };
  // Extras, one per line: "person <who> x z heading <pose 0-2 walk, 3 stands>" or "copy <mesh of the game> x z heading r g b [m/s]", heading in degrees from south to east;
  // "clear x z radius" takes away the game's own cars, trams and people there;
  // "garland x z  x z up": spruce with lamps and a lit heart across the street, fastened that high;
  // "loop x z  x z  width speed": for the viewer: cars with a speed drive round it for ever, a lane there and one back to the left of it;
  // "flood x z up  x z up  r g b half-angle": a floodlight, metres above the ground, aimed at a point; r g b is its power.
  struct Extra { std::string what; int who, pose; float x, z, turn; V3 tint; float speed; }; std::vector<Extra> extras; std::vector<std::array<float, 3>> clear; auto cleared = [&](float x, float z) { for (auto& c : clear) if (std::hypot(x - c[0], z - c[1]) < c[2]) return true; return false; };
  std::vector<std::array<V3, 2>> strings; std::vector<std::array<float, 7>> bulbs; float loop[6] = {};
  // A tram of the game with all its parts: three carriages of 10 m, `x, z` the middle of the first; so many of its seats (0..1) are taken.
  std::vector<Extra> signs;
  struct Rider { V3 at; int who; bool sits; float turn, way, speed; bool inside = false; }; std::vector<Rider> riders;
  float hallFloor = 1e9f; // the lowest pane of the fish hall
  struct Pane { V3 at, n; float wide, floor; int kind; }; std::vector<Pane> panes; auto below = [](int kind) { return ShopFit::builds(kind) ? 33.2f : 42.8f; }; // the shop windows close by, and how far below them their guests are, apart from the shops that are built: see shop() in shaders/pathtrace.wgsl
  // Chairs of the outdoor cafés: the game's boxes are left out where one stands, see chairs.h.
  struct Seat { V3 at, table; bool terrace, roofed; V3 paint{.05f, .05f, .05f}; bool seen = false; }; std::vector<Seat> seats; struct OnTable { V3 sum[2] = {}; float n[2] = {}; }; std::map<std::pair<int, int>, OnTable> onTables; /* a candle, a glass; by the place of the table in cm */ std::map<std::pair<int, int>, std::vector<size_t>> seatsAt;
  if (d.j.contains("tables")) for (auto& t : d.j["tables"]) for (auto& e : t["seats"]) { const float x = e[0], z = e[1]; for (int i = -1; i < 2; i++) for (int k = -1; k < 2; k++) seatsAt[{int(std::floor(x)) + i, int(std::floor(z)) + k}].push_back(seats.size()); seats.push_back({{x, t["y"], z}, {t["x"], t["y"], t["z"]}, t["terrace"], t["roofed"]}); }
  auto partOfSeat = [&](const V3* p) -> Seat* { auto it = seatsAt.find({int(std::floor(p[0].x)), int(std::floor(p[0].z))}); if (it == seatsAt.end()) return nullptr;
    for (size_t k : it->second) { Seat& q = seats[k]; const V3 w = norm(V3{q.table.x - q.at.x, 0, q.table.z - q.at.z}); bool in = true; for (int i = 0; i < 3 && in; i++) { const V3 e = p[i] - q.at; in = std::fabs(e.x * w.x + e.z * w.z) < .25f && std::fabs(e.x * w.z - e.z * w.x) < .28f && e.y > -.05f && e.y < .9f; } if (in) return &q; } return nullptr; };
  auto wholeTram = [&](float x, float z, float turn, float speed, float taken) {
    for (int k = 0; k < 3; k++) { const float cx = x - sinf(turn) * 10 * float(k), cz = z - cosf(turn) * 10 * float(k), ground = height(cx, cz);
      for (const char* part : {"trams-", "tram-detail-", "tram-glass-", "tram-interior-"}) extras.push_back({part + std::to_string(k), 0, 0, cx, cz, turn, {1, 1, 1}, speed});
      uint32_t dice = uint32_t(k) * 7919 + uint32_t(std::fabs(x) * 10); auto roll = [&] { dice = dice * 1664525u + 1013904223u; return float(dice >> 16) / 65536; }; int last = 0;
      auto rider = [&](float rx, float rz, float ry, bool sits) { if (k == 2) { rx = -rx; rz = -rz; ry += 3.14159265f; } int who = int(roll() * 14); if (who == last) who = (who + 5) % 14; last = who; const float c = cosf(turn), q = sinf(turn); riders.push_back({{cx + rx * c + rz * q, ground + .76f, cz - rx * q + rz * c}, who, sits, turn + ry, turn, speed}); };
      // As in inside() of src/features/tram-model.js: rows of two, but none before the doors.
      const float d0 = k == 1 ? -2.4f : -2.6f, d1 = k == 1 ? 2.4f : 1.4f; const float doors = k == 2 ? 1.f : -1.f;
      for (float side : {-1.f, 1.f}) for (float rz = k == 1 ? -4.1f : -4.2f; rz <= (k == 1 ? 4.2f : 2.6f); rz += .82f) { if (side == doors && (std::fabs(d0 - rz) < 1.1f || std::fabs(d1 - rz) < 1.1f)) continue; for (float sx : {.99f, .52f}) if (roll() < taken * (sx > .9f ? 1.25f : .7f)) rider(side * sx, rz - .04f, 0, true); }
      for (float dz : {d0, d1}) for (int n = 0; n < 2; n++) if (roll() < taken * 1.3f) rider(doors * (.1f + .42f * float(n)), dz + (n ? .3f : -.35f), doors * (n ? 1.f : 1.9f) + roll() * .6f, false);
      if (!k) { rider(0, 3.68f, 0, true); signs.push_back({"", 0, 0, cx, cz, turn, {}, speed}); } } };
  if (opt.count("extras")) { std::ifstream f(opt["extras"]); std::string l; while (std::getline(f, l)) { std::istringstream in(l); std::string w; if (!(in >> w) || w[0] == '#') continue; Extra e{}; if (w == "clear") { std::array<float, 3> c{}; in >> c[0] >> c[1] >> c[2]; clear.push_back(c); continue; } if (w == "smoke") { std::array<float, 4> c{}; in >> c[0] >> c[1] >> c[2] >> c[3]; smokes.push_back(c); continue; } if (w == "flood" || w == "floodat") { const bool above = w == "flood"; float q[10]; for (float& x : q) in >> x; if (!in) { fprintf(stderr, "cannot read the line: %s\n", l.c_str()); return 1; } V3 a{q[0], (above ? height(q[0], q[1]) : 0) + q[2], q[1]}, b{q[3], (above ? height(q[3], q[4]) : 0) + q[5], q[4]}, n = norm(b - a); const float r = .15f, k = 1 / (3.1416f * r * r); s.lights.push_back({{a.x, a.y, a.z}, r, {q[6] * k, q[7] * k, q[8] * k}, cosf(q[9] * 3.14159f / 180), {n.x, n.y, n.z}}); continue; } if (w == "lights") { float q[7]; for (float& x : q) in >> x; if (!in) { fprintf(stderr, "cannot read the line: %s\n", l.c_str()); return 1; } bulbs.push_back({q[0], q[1], q[2], q[3], q[4], q[5], q[6]}); continue; }
    if (w == "loop") { for (float& x : loop) in >> x; if (!in) { fprintf(stderr, "cannot read the line: %s\n", l.c_str()); return 1; } continue; } if (w == "garland") { float q[5]; for (float& x : q) in >> x; if (!in) { fprintf(stderr, "cannot read the line: %s\n", l.c_str()); return 1; } const float y = height((q[0] + q[2]) / 2, (q[1] + q[3]) / 2) + q[4]; strings.push_back({V3{q[0], y, q[1]}, V3{q[2], y, q[3]}}); continue; } if (w == "tram") { float q[5]; for (float& x : q) in >> x; if (!in) { fprintf(stderr, "cannot read the line: %s\n", l.c_str()); return 1; } wholeTram(q[0], q[1], q[2] * 3.14159265f / 180, q[3], q[4]); continue; } if (w == "person") in >> e.who >> e.x >> e.z >> e.turn >> e.pose; else in >> e.what >> e.x >> e.z >> e.turn >> e.tint.x >> e.tint.y >> e.tint.z; if (!in) { fprintf(stderr, "cannot read the line: %s\n", l.c_str()); return 1; } if (!(in >> e.speed)) e.speed = 0; e.turn *= 3.14159265f / 180; extras.push_back(e); } }

  // For films, --moving <seconds>: cars with a speed drive and everybody walking near the camera walks on, that long.
  if (opt.count("snow")) SNOW = strtof(opt["snow"].c_str(), nullptr);
  const float MOVING = opt.count("moving") ? strtof(opt["moving"].c_str(), nullptr) : 0;
  // For the viewer, --living <people>: that many of those near the camera walk to and fro for ever, wherever the way is free.
  const size_t LIVING = opt.count("living") ? size_t(atoi(opt["living"].c_str())) : 0; const uint32_t STEPS = opt.count("steps") ? uint32_t(atoi(opt["steps"].c_str())) : 16; struct Walk { int who, pose; Instance x; bool stands = false; Actor a{}; }; std::vector<Walk> walks;
  auto actor = [&](float x, float z, float turn, float size, float speed) { Actor a{}; a.x = x; a.z = z; a.turn = turn; a.size = size; a.speed = speed; a.step = std::max(.5f, speed * MOVING / 58); float last = 0; for (int i = 0; i < 64; i++) { float d = float(i - 2) * a.step, y = height(x + sinf(turn) * d, z + cosf(turn) * d); if (i && std::fabs(y - last) > std::max(.3f, a.step * .25f)) y = last; a.y[i] = last = y; }
    s.actors.push_back(a); return uint32_t(s.actors.size()); };
  auto rounds = [&](const Extra& e) { // a car on the loop: its own way starts where it stands
    const float lx = loop[2] - loop[0], lz = loop[3] - loop[1], L = std::hypot(lx, lz), dx = lx / L, dz = lz / L, along = (e.x - loop[0]) * dx + (e.z - loop[1]) * dz; const bool there = sinf(e.turn) * dx + cosf(e.turn) * dz > 0; const float off = there ? 0 : loop[4];
    Actor a{}; a.turn = std::atan2(dx, dz) + (there ? 0 : 3.14159265f); a.x = loop[0] + dx * along + dz * off; a.z = loop[1] + dz * along - dx * off; a.size = 1; a.speed = loop[5]; a.metres = 1; a.back = there ? along : L - along; a.ahead = L - a.back; a.bend = loop[4] / 2; // left of a heading (dx, dz) is (dz, -dx)
    for (int k = 0; k < 64; k++) { float o[3]; a.at(a.round() * float(k) / 63 - a.back, o); a.y[k] = height(o[0], o[1]); }
    float worst = 0; for (int k = 0; k < 630; k++) { float o[3]; a.at(a.round() * float(k) / 630 - a.back, o); const float q = float(k) / 10; const int i = int(q); if (std::fabs(std::remainder(o[2] - a.turn, 3.14159265f)) < .01f) worst = std::max(worst, std::fabs(height(o[0], o[1]) - a.y[i] - (a.y[i + 1] - a.y[i]) * (q - float(i)))); } if (worst > .05f) printf("a car on the loop is up to %.0f cm off the road\n", worst * 100);
    s.actors.push_back(a); return uint32_t(s.actors.size()); }; // an instance says in `pad` which actor (from 1) moves it

  size_t walls = 0, bare = 0; std::string was; size_t had = 0; auto tally = [&](const std::string& now) { report[was] += world.tris() - had; had = world.tris(); was = now; };
  for (auto& m : d.j["meshes"]) {
    const std::string path = m["path"], name = m["material"][0]["name"]; const json& mat = m["material"][0];
    auto has = [&](const char* w) { return path.find(w) != std::string::npos; };
    static const char* skip[] = {"sky", "contact", "shadow-shape", "traffic-glow", "beams", "landmark-steps", "people", "prams", "tram-passengers", "passage-floors", "trees", "grass", "wall-foot", "tram-signs", "tree-beds"};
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
    std::vector<float> moreM, moreC; std::map<size_t, uint32_t> driven;
    if (count > 1 || path.compare(0, 4, "traf") == 0) if (!clear.empty() && (path.compare(0, 7, "traffic") == 0 || path.compare(0, 4, "tram") == 0)) { size_t kept = 0; for (size_t k = 0; k < count; k++) { const float* q = M + k * 16; if (cleared(q[12], q[14])) continue; kept++; moreM.insert(moreM.end(), q, q + 16); for (int c = 0; c < 3; c++) moreC.push_back(IC ? IC[k * 3 + size_t(c)] : 1.f); }
      count = kept; if (!kept) { moreM.reserve(16 * 32); moreM.clear(); } M = moreM.data(); IC = moreC.data(); }
    for (auto& e : extras) if (!e.what.empty() && e.what == path) { // the game's own model once more, somewhere else
      if (moreM.empty() && count) { moreM.assign(M, M + count * 16); if (IC) moreC.assign(IC, IC + count * 3); else moreC.assign(count * 3, 1.f); }
      float c = cosf(e.turn), q = sinf(e.turn), a = height(e.x + q * 1.5f, e.z + c * 1.5f), b = height(e.x - q * 1.5f, e.z - c * 1.5f), sl = (a - b) / 3, k = 1 / std::sqrt(1 + sl * sl);
      for (float v : {c, 0.f, -q, 0.f, -q * sl * k, k, -c * sl * k, 0.f, q * k, sl * k, c * k, 0.f, e.x, (a + b) / 2, e.z, 1.f}) moreM.push_back(v);
      moreC.insert(moreC.end(), {e.tint.x, e.tint.y, e.tint.z}); if (MOVING > 0 && e.speed > 0) driven[moreM.size() / 16 - 1] = actor(e.x, e.z, e.turn, 1, e.speed); else if (LIVING && loop[5] > 0 && e.speed > 0) driven[moreM.size() / 16 - 1] = rounds(e); }
    if (!moreM.empty()) { M = moreM.data(); IC = moreC.data(); count = moreM.size() / 16; }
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
    if (path == "shops" && at.contains("uv")) { // signs and woodwork; behind the glass a drawn room each
      auto U = d.floats(at["uv"]), L = d.floats(at["glow"]); std::vector<float> R = at.contains("room") ? d.floats(at["room"]) : std::vector<float>(), Q = at.contains("kind") ? d.floats(at["kind"]) : std::vector<float>();
      Mat4 q; memcpy(q.m, M, 64); auto shines = [](float g) { return g < -1.5f ? .5f : g < -1.001f ? -g - .5f : std::fabs(g); };
      // The game draws a leaf as a small square and the same square again from behind: four triangles on four corners. Green fruit and bouquets are not like that.
      auto bothSides = [&](size_t t) { if (t + 4 > tris) return false; V3 at4[4]; int found = 0, uses[4] = {};
        for (size_t v = t * 3; v < t * 3 + 12; v++) { const V3 a = pos(I[v]); int k = 0; while (k < found && dot(at4[k] - a, at4[k] - a) > 1e-8f) k++; if (k == 4 || dot(a - at4[0], a - at4[0]) * float(found > 0) > .2f * .2f) return false; if (k == found) at4[found++] = a; uses[k]++; }
        return found == 4 && *std::min_element(uses, uses + 4) >= 2; };
      for (size_t t = 0; t < tris; t++) {
        V3 p[3], n[3], c[3]; float uv[3][2]; for (int k = 0; k < 3; k++) { uint32_t v = I[t * 3 + size_t(k)]; p[k] = q.point(pos(v)); n[k] = nor(v); c[k] = col(v); uv[k][0] = U[v * 2]; uv[k][1] = U[v * 2 + 1]; }
        if (away(p[0]) > REACH) continue; uint32_t v0 = I[t * 3]; float g = shines(L[v0]);
        if (name == "terrace-glass") { world.tri(p, n, c, mats("clear glass", {.color = {.5f, .6f, .6f}, .rough = .02f, .kind = M_GLASS})); continue; } // wind screens round the outdoor tables
        if (R.empty()) {
          if (auto it = seatsAt.find({int(std::floor(p[0].x)), int(std::floor(p[0].z))}); it != seatsAt.end()) { bool small = false; for (size_t k : it->second) { const V3 o = seats[k].table; bool in = seats[k].terrace; for (int i = 0; i < 3 && in; i++) in = std::hypot(p[i].x - o.x, p[i].z - o.z) < .3f && p[i].y > o.y + .7385f && p[i].y < o.y + .9f; if (!in || (std::fabs(n[0].y) > .5f && std::max({p[0].y, p[1].y, p[2].y}) < o.y + .75f)) continue;
              OnTable& e = onTables[{int(std::lround(o.x * 100)), int(std::lround(o.z * 100))}]; const int w = g > .02f && c[0].x > c[0].z * 1.5f ? 0 : 1; if (std::fabs(n[0].y) > .5f) { const V3 lo{std::min({p[0].x, p[1].x, p[2].x}), 0, std::min({p[0].z, p[1].z, p[2].z})}, hi{std::max({p[0].x, p[1].x, p[2].x}), 0, std::max({p[0].z, p[1].z, p[2].z})}; e.sum[w] = e.sum[w] + (lo + hi) * .5f; e.n[w]++; } small = true; break; } if (small) continue; }
          if (std::lround(Q[v0]) == 0 && g < .3f && c[0].y > c[0].x && c[0].y > c[0].z * 1.15f && bothSides(t)) { // a leaf of the plant boxes: near by a twig of a real plant takes its place
            if (away(p[0]) < std::min(NEAR * .7f, 22.f)) twigs.push_back({(p[0] + p[1] + p[2]) * (1 / 3.f), c[0]});
            else for (size_t f = t; f < t + 4; f++) { for (int k = 0; k < 3; k++) { const uint32_t v = I[f * 3 + size_t(k)]; p[k] = q.point(pos(v)); n[k] = nor(v); } world.tri(p, n, c, mats("café leaf", {.rough = .7f, .kind = M_LEAF})); }
            t += 3; continue; }
          if (Seat* q = partOfSeat(p)) { q->paint = c[0]; q->seen = true; continue; }
          if (L[v0] < -1.5f) continue; // the cards that say "Stängt": it is early evening
          int k = int(Q[v0] + .5f); static const char* names[] = {"shop sign", "awning cloth", "shop wood", "shop board", "shop metal", "shop stone"}; k = std::clamp(k, 0, 5); int b = int(g * 5 + .5f);
          Material mt{.rough = k == 1 ? .85f : k == 5 ? .75f : k == 4 ? .35f : .42f, .metal = k == 4 ? .85f : 0.f, .flags = F_ATLAS | F_WET, .extra = float(b) / 5 * 1.6f}; mt.kind = k == 2 || k == 3 ? M_PAINT : M_OPAQUE;
          world.tri(p, n, c, mats(std::string(names[k]) + (b ? " lit " + std::to_string(b) : ""), mt), uv, true); continue; }
        float room = R[v0], w = std::fmod(std::fabs(room), 100.f), l = g * (.55f + .55f * .9f);
        uint32_t id = uint32_t(std::clamp(w * 20 + .5f, 1.f, 255.f)) | (room < 0 ? 256u : 0u) | uint32_t(std::clamp(l * .72f * 255, 0.f, 255.f)) << 16;
        if (away(p[0]) < 62) { const float mu = (uv[0][0] + uv[1][0] + uv[2][0]) / 3 * 4, mv = (uv[0][1] + uv[1][1] + uv[2][1]) / 3 * 7; const int kind = int(mu) + 4 * (6 - int(mv)); id |= (ShopFit::builds(kind) ? 1u : 4u) << 9; if (t % 2 == 0) { V3 a = p[0], b = p[0]; for (int k = 1; k < 3; k++) { a = {std::min(a.x, p[k].x), std::min(a.y, p[k].y), std::min(a.z, p[k].z)}; b = {std::max(b.x, p[k].x), std::max(b.y, p[k].y), std::max(b.z, p[k].z)}; }
          panes.push_back({(a + b) * .5f, norm({n[0].x, 0, n[0].z}), std::hypot(b.x - a.x, b.z - a.z), p[0].y - (uv[0][1] * 7 - std::floor(mv)) * 2.8f + .44f, kind}); } }
        world.triRaw(p, n[0], uv, id, mats("shop window", {.rough = .02f, .kind = M_SHOP}), true);
        if (t % 2 == 0) { // one lamp of the list for each pane: what falls out onto the pavement
          V3 far = p[0]; float top = 0; for (int k = 1; k < 3; k++) { V3 e = p[k] - p[0]; if (dot(e, e) > top) { top = dot(e, e); far = p[k]; } }
          V3 e = far - p[0]; float area = std::hypot(e.x, e.z) * std::fabs(e.y); if (area < .3f) continue; float r = std::min(.4f, std::sqrt(area) * .3f), I0 = 2.2f * l * area; V3 at0 = (p[0] + far) * .5f + n[0] * .12f;
          Light a{{at0.x, at0.y, at0.z}, r, {I0, I0 * .76f, I0 * .5f}, 0, {n[0].x, n[0].y, n[0].z}}; for (float& x : a.color) x /= 3.1416f * r * r; s.lights.push_back(a); }
      }
      continue;
    }
    if ((name == "street wear" || name == "street dirt") && at.contains("uv")) { // manholes, drains, patches, cracks, leaves: quads of two triangles
      auto U = d.floats(at["uv"]); Mat4 q; memcpy(q.m, M, 64);
      for (size_t t = 0; t + 1 < tris; t += 2) {
        const V3 first = q.point(pos(I[t * 3])); const float far = away(first); if (far > MID) continue; float u0 = 9, u1 = -9, v0 = 9, v1 = -9; for (size_t k = 0; k < 6; k++) { const uint32_t v = I[t * 3 + k]; u0 = std::min(u0, U[v * 2]); u1 = std::max(u1, U[v * 2]); v0 = std::min(v0, U[v * 2 + 1]); v1 = std::max(v1, U[v * 2 + 1]); }
        Lying l{}; for (size_t k = 0; k < 6; k++) { const uint32_t v = I[t * 3 + k]; l.p[(U[v * 2] > (u0 + u1) / 2 ? 1 : 0) + (U[v * 2 + 1] > (v0 + v1) / 2 ? 2 : 0)] = lay(q.point(pos(v))); }
        wear(world, mats, l, (u0 + u1) * 512, (2 - v0 - v1) * 512, C.empty() ? V3{1, 1, 1} : col(I[t * 3]), far); }
      if (name == "street dirt") continue;
    }
    if (path == "street-details" && at.contains("uv") && (name == "street wear" || (cSize == 3 && !C.empty() && C[0] > .69f && C[0] < .75f && C[0] > C[2]))) {
      // Pavements and kerbs, whose texture coordinates run along the street (PAVE and STRIP in src/features/street-wear.js); of what lies on the road just the paint.
      auto U = d.floats(at["uv"]); Mat4 q; memcpy(q.m, M, 64); const bool wear = name == "street wear";
      const uint16_t kerb = mats("kerb stone", {.color = {.29f, .28f, .265f}, .rough = .7f, .layer = mats.layer("concrete"), .scale = 1 / 1.4f, .bump = 1.4f, .flags = F_WET | F_UV}), setts = mats("paving setts", {.color = {.24f, .23f, .21f}, .rough = .72f, .layer = mats.layer("setts"), .scale = 1 / 1.25f, .flags = F_WET | F_GROUND | F_UV}),
        slabs = mats("slabs", {.color = {.27f, .26f, .24f}, .rough = .75f, .layer = mats.layer("slabs"), .scale = 1 / 1.4f, .flags = F_WET | F_GROUND | F_UV}), paint = mats("road paint", {.color = {.62f, .62f, .6f}, .rough = .6f, .layer = mats.layer("asphalt"), .scale = 1 / 3.2f, .bump = .5f, .flags = F_WET | F_UV});
      std::vector<float> top(wear ? 0 : sheet.size(), NONE); if (!wear) for (size_t t = 0; t < tris; t++) { V3 p[3]; for (size_t k = 0; k < 3; k++) p[k] = q.point(pos(I[t * 3 + k])); if (norm(q.dir(nor(I[t * 3]))).y > .9f) cells(p[0], p[1], p[2], [&](size_t c, float y) { top[c] = std::max(top[c], y); }); }
      auto topAt = [&](V3 p) { long c = cellAt(p.x, p.z); return c < 0 ? NONE : top[size_t(c)]; };
      for (size_t t = 0; t < tris; t++) { V3 p[3], n[3], w[3]; float uv[3][2], u = 0; for (int k = 0; k < 3; k++) { uint32_t v = I[t * 3 + size_t(k)]; p[k] = q.point(pos(v)); n[k] = norm(q.dir(nor(v))); w[k] = {1, 1, 1}; uv[k][0] = U[v * 2] * 4; uv[k][1] = U[v * 2 + 1] * 4; u += U[v * 2] / 3; }
        if (away(p[0]) > REACH) continue; if (wear && (u < .672f || u > .711f)) continue;
        float base = std::floor(uv[0][1] / 14) * 14; for (auto& x : uv) x[1] -= base; if (wear) for (int k = 0; k < 3; k++) { uv[k][0] = std::fmod(std::fabs(p[k].x - p[0].x) + 1, 100.f); uv[k][1] = p[k].z - p[0].z; p[k] = lay(p[k]); p[k].y += .004f; }
        u *= 4; world.tri(p, n, w, wear ? paint : u < .4f ? kerb : u < 1 ? setts : slabs, uv);
        // One stretch of pavement a few centimetres above the next, with a stone across: a short slope leads down.
        if (!wear && std::fabs(n[0].y) < .3f) for (int k = 0; k < 3; k++) { V3 a = p[k], b = p[(k + 1) % 3], c = p[(k + 2) % 3], out = norm({n[0].x, 0, n[0].z}); if (c.y > std::min(a.y, b.y) - .02f || std::fabs(a.y - b.y) > .05f || std::hypot(a.x - b.x, a.z - b.z) < .3f) continue;
          // Over a narrow strip of bare ground it leads straight to the pavement on the other side.
          const V3 half = (a + b) * .5f; float run = .9f, low = topAt(half + out * .5f), over = NONE; if (topAt(half + out * .12f) <= NONE) for (float s = .2f; s < 1.2f && over <= NONE; s += .1f) { over = topAt(half + out * s); if (over > NONE) run = s + .3f; }
          const bool bridge = over > NONE && std::fabs(over - half.y) < .08f; if (!bridge) run = .9f;
          const long under = cellAt(half.x + out.x * .5f, half.z + out.z * .5f); if (low <= NONE && under >= 0 && sheet[size_t(under)] <= NONE) low = bed[size_t(under)]; const float drop = half.y - low; if (bridge) low = over; else if (low <= NONE || drop < .015f || drop > .16f) continue;
          V3 a1 = a + out * run, b1 = b + out * run; auto down = [&](V3& x) { const float y = topAt(x), most = bridge ? half.y + .08f : half.y; x.y = (y > NONE && std::fabs(y - low) < .15f && y < most ? y : low) - .022f; }; down(a1); down(b1);
          V3 m = norm(cross(b - a, out)); if (m.y < 0) m = m * -1.f; const float L = std::hypot(a.x - b.x, a.z - b.z); V3 m3[3] = {m, m, m}, q1[3] = {a, b, b1}, q2[3] = {a, b1, a1}; float u1[3][2] = {{0, 0}, {L, 0}, {L, run}}, u2[3][2] = {{0, 0}, {L, run}, {0, run}}; world.tri(q1, m3, w, slabs, u1); world.tri(q2, m3, w, slabs, u2); }
        // The kerbstone stands a little higher than the pavement: its back, which the game leaves out.
        if (!wear && u < .4f && n[0].y > .9f) for (int k = 0; k < 3; k++) { int j = (k + 1) % 3, i = (k + 2) % 3; if (uv[k][0] < .3f || uv[j][0] < .3f || uv[i][0] > .3f) continue; const V3 down{0, .09f, 0}, out = norm({(p[k].x + p[j].x) * .5f - p[i].x, 0, (p[k].z + p[j].z) * .5f - p[i].z});
          V3 a[3] = {p[k], p[j], p[j] - down}, b[3] = {p[k], p[j] - down, p[k] - down}, m[3] = {out, out, out}; float ua[3][2] = {{uv[k][0], uv[k][1]}, {uv[j][0], uv[j][1]}, {uv[j][0] + .09f, uv[j][1]}}, ub[3][2] = {{uv[k][0], uv[k][1]}, {uv[j][0] + .09f, uv[j][1]}, {uv[k][0] + .09f, uv[k][1]}}; world.tri(a, m, w, kerb, ua); world.tri(b, m, w, kerb, ub); } }
      continue;
    }
    if (path == "buildings/balconies") { // a slab, a frame of steel with sheet metal in it, a rail; and what people keep there
      const uint16_t slab = mats("balcony slab", {.color = {.42f, .41f, .39f}, .rough = .85f, .layer = mats.layer("concrete"), .scale = 2.f, .flags = F_WET}), steel = mats("balcony steel", {.rough = .4f}), sheet = mats("balcony sheet", {.rough = .5f}), dark = mats("balcony things", {.rough = .7f}), twig = mats("balcony spruce", {.color = {.028f, .05f, .022f}, .rough = .8f});
      const bool winter = opt.count("season") && opt["season"] == "winter";
      for (size_t k = 0; k < count; k++) { Mat4 q; memcpy(q.m, M + k * 16, 64); const V3 o = q.point({0, 0, 0}), X = q.dir({1, 0, 0}), Z = q.dir({0, 0, 1}); const float r = away(o); if (r > REACH) continue;
        const float w = std::sqrt(dot(X, X)), d = 1.25f * std::sqrt(dot(Z, Z)); Frame f{o, norm(X), {0, 1, 0}, norm(Z)}; V3 c = IC ? V3{IC[k * 3], IC[k * 3 + 1], IC[k * 3 + 2]} : V3{.6f, .6f, .6f};
        uint32_t dice = uint32_t(int(o.x * 7)) * 73856093u ^ uint32_t(int(o.y * 5)) * 19349663u ^ uint32_t(int(o.z * 7)) * 83492791u; auto roll = [&] { dice = dice * 1664525u + 1013904223u; return float(dice >> 16) / 65536; }; roll(); roll();
        box(world, f, -w, w, -.16f, 0, 0, d, {1, 1, 1}, slab); const V3 grey{.5f, .5f, .5f};
        if (r > MID) { box(world, f, -w, w, .06f, 1, d - .06f, d - .03f, c, sheet); box(world, f, -w, -w + .03f, .06f, 1, 0, d - .03f, c, sheet); box(world, f, w - .03f, w, .06f, 1, 0, d - .03f, c, sheet); continue; }
        const float a = w - .04f, e = d - .05f; const V3 corner[4] = {{-a, 0, .02f}, {-a, 0, e}, {a, 0, e}, {a, 0, .02f}}; auto at3 = [&](V3 p) { return f.at(p.x, p.y, p.z); };
        for (int s3 = 0; s3 < 3; s3++) { V3 p0 = corner[s3], p1 = corner[s3 + 1], dir = norm(p1 - p0); const float L = std::sqrt(dot(p1 - p0, p1 - p0)); const V3 out = cross(dir, {0, 1, 0}) * -1.f; const int posts = L > 2 ? 3 : 1;
          for (int j = 0; j <= posts; j++) { V3 b = p0 + dir * (L * float(j) / float(posts)); tube(world, at3(b), at3(b + V3{0, 1.03f, 0}), .018f, 6, steel, grey); }
          for (float y : {.085f, .95f}) tube(world, at3(p0 + V3{0, y, 0}), at3(p1 + V3{0, y, 0}), .013f, 5, steel, grey); tube(world, at3(p0 + V3{0, 1.04f, 0}), at3(p1 + V3{0, 1.04f, 0}), .024f, 8, steel, grey);
          const bool ribs = r < NEAR; const int n = ribs ? std::max(4, int(L / .038f)) : 1; const V3 off = out * -.03f; // trapezoid ribs, 76 mm apart
          for (int j = 0; j < n; j++) { V3 u0 = p0 + dir * (L * float(j) / float(n)) + off, u1 = p0 + dir * (L * float(j + 1) / float(n)) + off; if (ribs) { u0 = u0 + out * (j % 2 ? .016f : 0.f); u1 = u1 + out * (j % 2 ? 0.f : .016f); }
            const V3 lo{0, .1f, 0}, hi{0, .93f, 0}; world.quad(at3(u0 + lo), at3(u1 + lo), at3(u1 + hi), at3(u0 + hi), c, sheet); world.quad(at3(u1 + lo), at3(u0 + lo), at3(u0 + hi), at3(u1 + hi), c * .9f, sheet); } }
        if (roll() < .45f) { // a table and a chair, their upper edges just over the rail's shadow
          const float u = (roll() - .5f) * w; const V3 col = roll() < .5f ? V3{.05f, .05f, .05f} : V3{.4f, .27f, .15f}; tube(world, f.at(u, .7f, .6f), f.at(u, .72f, .6f), .3f, 12, dark, col); tube(world, f.at(u, 0, .6f), f.at(u, .7f, .6f), .025f, 6, dark, col); box(world, f, u + .5f, u + .92f, .42f, .46f, .4f, .82f, col, dark); box(world, f, u + .9f, u + .93f, .46f, 1.02f, .4f, .82f, col, dark); }
        if (roll() < .4f) { // a box of spruce on the rail
          const float u = (roll() - .5f) * w, L = .35f + roll() * .3f; box(world, f, u - L, u + L, .86f, 1.06f, d, d + .17f, roll() < .5f ? V3{.05f, .05f, .05f} : V3{.35f, .12f, .07f}, dark);
          for (int j = 0; j < 90; j++) { const float x = u + (roll() * 2 - 1) * L * .95f; V3 b = f.at(x, 1.05f, d + .085f), g = norm(f.T * (roll() * 2 - 1) + f.B * (.5f + roll()) + f.N * ((roll() * 2 - 1) * .9f)); const V3 side = norm(cross(g, {roll(), roll(), roll()})) * .022f; const float h = .12f + roll() * .16f; world.quad(b - side, b + side, b + g * h + side * .2f, b + g * h - side * .2f, {1, 1, 1}, twig); world.quad(b + side, b - side, b + g * h - side * .2f, b + g * h + side * .2f, {1, 1, 1}, twig); } }
        if (winter && roll() < .35f) { for (float u = -a; u < a; u += .11f) { const float x = u, sag = .03f * sinf(u * 14); V3 p = f.at(x, 1.0f + sag, e + .035f); const float b = .5f + roll() * .5f; s.sparks.push_back({{p.x, p.y, p.z}, .007f, {37 * b, 20.5f * b, 7.4f * b}}); } } }
      continue;
    }
    if (at.contains("aWall")) {
      std::vector<float> W = d.floats(at["aWall"]); F = d.floats(at["aFac"]);
      for (size_t k = 0; k < count; k++) { Mat4 q; memcpy(q.m, M + k * 16, 64);
        for (size_t i = 0; i < tris;) {
          // All triangles of one wall follow each other.
          WallTris w; uint32_t a = I[i * 3]; w.style = int(F[a * 4]) % 16; w.blank = int(F[a * 4]) / 16; w.seed = int(F[a * 4 + 1]); w.floors = std::max(1, int(F[a * 4 + 2])); w.flags = int(F[a * 4 + 3]); w.L = std::fabs(W[a * 4 + 2]) / 50; w.H = std::fabs(W[a * 4 + 3]) / 50; /* negative: ends in a corner */ w.color = col(a);
          V3 n0 = norm(nor(a)); size_t e = i;
          for (; e < tris; e++) { uint32_t b = I[e * 3]; V3 n = norm(nor(b)); if (e > i && (int(F[b * 4]) != int(F[a * 4]) || F[b * 4 + 1] != F[a * 4 + 1] || F[b * 4 + 3] != F[a * 4 + 3] || W[b * 4 + 2] != W[a * 4 + 2] || W[b * 4 + 3] != W[a * 4 + 3] || dot(n, n0) < 0.999f)) break;
            for (int c = 0; c < 3; c++) { uint32_t v = I[e * 3 + c]; w.p.push_back(q.point(pos(v))); w.u.push_back(W[v * 4] / 50); w.v.push_back(W[v * 4 + 1] / 50); w.n.push_back(norm(q.dir(nor(v)))); } }
          static const bool tell = getenv("WALLS"); if (tell && away(w.p[0]) < 40 && w.L > 3) printf("wall %.1f,%.1f style %d flags %d seed %d floors %d blank %d L %.1f H %.1f color %.2f %.2f %.2f\n", w.p[0].x, w.p[0].z, w.style, w.flags, w.seed, w.floors, w.blank, w.L, w.H, w.color.x, w.color.y, w.color.z);
          if (n0.y > .95f && w.p.size() >= 6) { V3 lo = w.p[0], hi = lo; for (auto& p : w.p) { lo = {std::min(lo.x, p.x), std::min(lo.y, p.y), std::min(lo.z, p.z)}; hi = {std::max(hi.x, p.x), std::max(hi.y, p.y), std::max(hi.z, p.z)}; }
            const float a_ = hi.x - lo.x, b_ = hi.z - lo.z; if (std::min(a_, b_) > .75f && std::max(a_, b_) < 2.1f && away(lo) < REACH) stacks.push_back({(lo.x + hi.x) / 2, hi.y, (lo.z + hi.z) / 2}); } // the top of a chimney
          float r = away(w.p[0]); w.lod = r < NEAR ? 2 : r < MID ? 1 : 0; size_t had_ = world.tris(); wall(world, mats, w); if (w.lod && w.L > 6 && w.floors > 2 && w.style < 8) { walls++; bare += world.tris() - had_ < 40; } i = e;
        } }
      continue;
    }

    // Which material a triangle gets, and texture coordinates where its pattern has a direction.
    bool model = false; // built once around its own origin, to be placed later: distances mean nothing then
    // Modelled houses come with every sill and railing, however far away. What hangs together is one piece; pieces that would be a few pixels are left out. Single panes stay, or there would be holes.
    auto tooSmall = [&](const Mat4& q) { std::vector<bool> lost; if (tris < 200 || (path.compare(0, 9, "landmarks") && path.compare(0, 14, "street-details") && path.compare(0, 13, "highway-rails"))) return lost;
      std::unordered_map<uint64_t, uint32_t> at_; std::vector<uint32_t> up, corner(tris * 3); auto top = [&](uint32_t x) { while (up[x] != x) x = up[x] = up[up[x]]; return x; };
      for (size_t i = 0; i < tris * 3; i++) { const V3 p = pos(I[i]); const uint64_t key = (uint64_t(uint32_t(int(std::lround(p.x * 200)) + (1 << 20)) & 0x1fffff) << 42) | (uint64_t(uint32_t(int(std::lround(p.y * 200)) + (1 << 20)) & 0x1fffff) << 21) | (uint32_t(int(std::lround(p.z * 200)) + (1 << 20)) & 0x1fffff);
        auto [it, fresh] = at_.try_emplace(key, uint32_t(up.size())); if (fresh) up.push_back(it->second); corner[i] = it->second; }
      for (size_t i = 0; i < tris; i++) { up[top(corner[i * 3 + 1])] = top(corner[i * 3]); up[top(corner[i * 3 + 2])] = top(corner[i * 3]); }
      struct Box { V3 a{1e9f, 1e9f, 1e9f}, b{-1e9f, -1e9f, -1e9f}; uint32_t n = 0; }; std::vector<Box> box(up.size());
      for (size_t i = 0; i < tris * 3; i++) { Box& x = box[top(corner[i])]; const V3 p = q.point(pos(I[i])); x.a = {std::min(x.a.x, p.x), std::min(x.a.y, p.y), std::min(x.a.z, p.z)}; x.b = {std::max(x.b.x, p.x), std::max(x.b.y, p.y), std::max(x.b.z, p.z)}; x.n++; }
      lost.resize(tris); for (size_t i = 0; i < tris; i++) { const Box& x = box[top(corner[i * 3])]; const V3 d_ = x.b - x.a; float e[3] = {d_.x, d_.y, d_.z}; std::sort(e, e + 3); lost[i] = x.n > 6 && e[2] * std::max(e[1], .02f) < std::pow(SMALL * away((x.a + x.b) * .5f), 2.f); } return lost; };
    std::function<void(Geo&, const Mat4&, V3, size_t)> put;
    std::vector<float> K = at.contains("aKind") ? d.floats(at["aKind"]) : std::vector<float>(), G2 = at.contains("glass") ? d.floats(at["glass"]) : std::vector<float>();
    auto plain = [&](Geo& o, const Mat4& q, V3 tint, size_t t, uint16_t mt, V3* c = nullptr) {
      V3 p[3], n[3], cc[3]; for (int k = 0; k < 3; k++) { uint32_t v = I[t * 3 + k]; p[k] = q.point(pos(v)); n[k] = norm(q.dir(nor(v))); V3 x = c ? *c : col(v); cc[k] = {x.x * tint.x, x.y * tint.y, x.z * tint.z}; }
      if (!model && std::min({away(p[0]), away(p[1]), away(p[2])}) > REACH) return;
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
      if (k == 9 || k == 14 || k == 15 || k == 17 || k == 23) { pane(o, q, t, mats("window", {.rough = .02f, .kind = M_WINDOW})); return; }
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
        case 16: w = mats("bronze", {.rough = .48f, .metal = .45f, .layer = mats.layer("concrete"), .scale = 1.7f, .bump = .15f}); break;
        case 18: w = mats.felt(); break; case 19: w = mats.paving("slabs", 1.6f); break;
        default: w = flat ? mats("stone top", {.rough = .75f, .layer = mats.layer("concrete"), .scale = 2.5f, .flags = F_WET}) : mats.plaster();
      }
      if (path.find("Poseidon") != std::string::npos && k == 16) { V3 x = col(I[t * 3]); float l = x.x * .3f + x.y * .6f + x.z * .1f; x = {(x.x * .6f + l * .4f) * .55f, (x.y * .6f + l * .4f) * .55f, (x.z * .6f + l * .4f) * .55f}; plain(o, q, tint, t, w, &x); return; } // old bronze is greyer
      if (const V3 x = col(I[t * 3]); (k == 0 || k > 19) && x.y > x.x * 1.12f && x.y > x.z * 1.2f) { const float l = (x.x + x.y + x.z) / 3; V3 y{(x.x * .5f + l * .5f) * .42f, (x.y * .5f + l * .5f) * .42f, (x.z * .5f + l * .5f) * .42f}; plain(o, q, tint, t, mats("evergreen", {.rough = .75f}), &y); return; } // box and ivy in December
      plain(o, q, tint, t, w); };
    else if (!G2.empty()) put = [&](Geo& o, const Mat4& q, V3 tint, size_t t) {
      float k = G2[I[t * 3] * 2], lit = G2[I[t * 3] * 2 + 1];
      if (k > .5f && lit > 1) { V3 p[3]; for (int c = 0; c < 3; c++) p[c] = q.point(pos(I[t * 3 + c])); if (std::hypot(p[0].x - FishHall::X, p[0].z - FishHall::Z) < 25 && away(p[0]) < MID) { // Feskekôrka: behind its glass is a hall that was built
        V3 n = norm(cross(p[1] - p[0], p[2] - p[0])); if (dot(n, q.dir(nor(I[t * 3]))) < 0) n = n * -1.f; const float uv[3][2] = {}; for (V3& c : p) hallFloor = std::min(hallFloor, c.y); o.triRaw(p, n, uv, 10u << 9, mats("shop window", {.rough = .02f, .kind = M_SHOP}), true); return; } }
      if (k > .5f && WINTER && path.find("Viking") != std::string::npos) { // the ship is a hotel: most cabins are lit
        const V3 c = pos(I[t * 3]); const uint32_t h = (uint32_t(int(c.x * 7)) * 0x8da6b343u ^ uint32_t(int(c.z * 7)) * 0xd8163841u) * 2654435761u; const float on = (h >> 9 & 0xff) < 190 ? .55f + float(h >> 17 & 0xff) / 255 * .6f : .03f;
        plain(o, q, tint, t, mats("cabin window " + std::to_string(int(on * 4)), {.rough = .2f, .emit = {2.6f * on, 1.55f * on, .72f * on}, .kind = M_EMIT})); return; }
      if (k > .5f) { pane(o, q, t, mats("window", {.rough = .02f, .kind = M_WINDOW})); return; }
      if (k > .01f) { plain(o, q, tint, t, mats("lamp glass", {.rough = .2f, .emit = {6 * lit, 4.2f * lit, 2.4f * lit}, .kind = M_EMIT})); return; }
      V3 n = nor(I[t * 3]);
      if (k < -3) { // photographed: -3 - (place in PHOTOS of src/features/landmarks-river.js) - roughness
        struct Skin { const char *name, *layer; float scale, bump; }; static const Skin skins[] = {{"yellow brick", "brick_b", 1.1f, 1}, {"red brick", "brick", 1.1f, 1}, {"rough plaster", "plaster_old", 2.6f, 1}, {"smooth plaster", "plaster", 2.2f, .7f}, {"cast stone", "concrete", 3.f, .7f},
          {"wood panel", "planks", 1.6f, 1}, {"granite blocks", "granite", 2.2f, 1}, {"granite slabs", "slabs", 2.2f, .7f}, {"roof tiles", "rooftile", 2.2f, 1}, {"setts", "setts", 2.2f, 1}, {"rock", "granite", 4.f, 1}};
        const Skin& c = skins[std::clamp(int(-k) - 3, 0, 10)]; const float rough = std::clamp(-k - std::floor(-k), .3f, 1.f);
        plain(o, q, tint, t, mats("river " + std::string(c.name) + " " + std::to_string(int(rough * 10)), {.rough = rough, .layer = mats.layer(c.layer), .scale = c.scale, .bump = c.bump, .flags = F_WET})); return; }
      if (k < -1) plain(o, q, tint, t, mats("bare metal " + std::to_string(int(-1 - k * 10)), {.rough = std::max(.15f, -1 - k), .metal = 1}));
      else if (k < 0) { V3 c = col(I[t * 3]); bool wood = c.x > c.z * 1.6f && c.x > .12f;
        if (wood && n.y > .7f) plain(o, q, tint, t, mats("deck", {.rough = .6f, .layer = mats.layer("deck"), .scale = 1.4f, .flags = F_WET}));
        else plain(o, q, tint, t, mats("ship paint", {.rough = std::max(.2f, -k * .7f), .kind = M_PAINT, .flags = F_WET})); }
      else if (n.y > .7f) plain(o, q, tint, t, mats("stone top", {.rough = .75f, .layer = mats.layer("concrete"), .scale = 2.5f, .flags = F_WET}));
      else plain(o, q, tint, t, mats("matt", {.rough = .8f, .layer = mats.layer("concrete"), .scale = 3.f, .bump = .5f})); };
    else if (path == "roads") put = [&](Geo& o, const Mat4& q, V3 tint, size_t t) {
      V3 c = col(I[t * 3]), grey{1, 1, 1};
      if (c.x > .3f) plain(o, q, tint, t, mats("setts street", {.color = {.2f, .19f, .175f}, .rough = .7f, .layer = mats.layer("setts"), .scale = 2.2f, .flags = F_WET | F_GROUND | F_ROAD}), &grey);
      else plain(o, q, tint, t, mats("asphalt", {.color = {.085f, .083f, .08f}, .rough = .85f, .layer = mats.layer("asphalt"), .scale = 3.2f, .flags = F_WET | F_GROUND | F_ROAD}), &grey); };
    else if (path == "paths" || path == "landuse") put = [&](Geo& o, const Mat4& q, V3 tint, size_t t) {
      V3 c = col(I[t * 3]), grey{1, 1, 1}; bool green = path == "landuse" && !(c.z > .25f && c.x < .6f);
      if (green) { bool sand = c.x > c.y; plain(o, q, tint, t, sand ? mats("sand", {.color = {.3f, .25f, .17f}, .rough = .95f, .layer = mats.layer("gravel"), .scale = 2.f, .flags = F_WET | F_GROUND}) : mats("lawn", {.color = {.8f, .8f, .8f}, .rough = .95f, .layer = mats.layer("lawn"), .scale = 2.4f, .texMix = 1, .flags = F_WET}), &grey); return; }
      // The direction of a path or square is in its colour (footpathColor, streetBlue and squareBlue in src/core/geo.js).
      bool laid = path == "landuse" || c.x > .44f; float a; int kind = 1;
      if (laid) { bool square = c.z < .405f; a = std::floor((c.z - (square ? .3f : .41f)) * 3600 + .5f) / 360 * (square ? 1.5708f : 3.14159f); }
      else { a = std::clamp((c.y - .33f) / .03f, 0.f, 1.f) * 3.14159f; kind = std::clamp(int((c.z - .2f) / .03f + .001f), 0, 2); }
      uint16_t mt = laid ? mats("paving setts", {.color = {.24f, .23f, .21f}, .rough = .72f, .layer = mats.layer("setts"), .scale = 1 / 1.25f, .flags = F_WET | F_GROUND | F_UV})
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
        put = [&, paved](Geo& o, const Mat4& q0, V3 tint, size_t t) { V3 g{1, 1, 1}; Mat4 q = q0; q.m[13] += away(q.point(pos(I[t * 3]))) < MID ? LIFT : .08f; // it lies a little deep, out of the way of everything on it
          bool pv = paved[I[t * 3]] + paved[I[t * 3 + 1]] + paved[I[t * 3 + 2]] > 1.5f;
          uint16_t street = mats("paved ground", {.color = {.17f, .165f, .155f}, .rough = .85f, .layer = mats.layer("asphalt"), .scale = 2.6f, .flags = F_WET | F_GROUND});
          uint16_t gm = pv ? street : mats("lawn", {.color = {.8f, .8f, .8f}, .rough = .95f, .layer = mats.layer("lawn"), .scale = 2.4f, .texMix = 1, .flags = F_WET});
          V3 a = q.point(pos(I[t * 3])), b = q.point(pos(I[t * 3 + 1])), c = q.point(pos(I[t * 3 + 2])), n = norm(q.dir(nor(I[t * 3]))); if (std::min({away(a), away(b), away(c)}) > MID) { plain(o, q, tint, t, gm, &g); return; }
          { Mat4 low = q; low.m[13] -= .45f; plain(o, low, tint, t, gm, &g); } // and once more deeper down, so that no crack shows the sky
          std::function<void(V3, V3, V3)> split = [&](V3 a, V3 b, V3 c) { size_t on = 0, all = 0, wet = 0; cells(a, b, c, [&](size_t k, float) { all++; on += sheet[k] > NONE; wet += river[k]; }); if (all && wet == all && !on) return; float l[3] = {dot(b - a, b - a), dot(c - b, c - b), dot(a - c, a - c)}, top = std::max({l[0], l[1], l[2]}), side = std::sqrt(top); V3 mid = (a + b + c) * (1 / 3.f);
            if (all && on == all && near(a) + near(b) + near(c) == 0) { bool edge = false; for (V3 p : {a, b, c}) for (int d = 0; d < 4; d++) edge |= near(p + V3{d == 0 ? .5f : d == 1 ? -.5f : 0, 0, d == 2 ? .5f : d == 3 ? -.5f : 0}) > 0; if (!edge && away(mid) > 60) return; }
            const float want = away(mid) < 30 ? .6f : away(mid) < 60 ? 1.2f : 3.f, by = near(mid) - side; if (by > 7 || side < (all && on == all ? want * 2 : want) || (!on && by > .5f && side < 3)) {
              leaves.push_back({{a, b, c}, n, near(mid) < 6 ? street : gm}); return; }
            joints.insert(joint((l[0] == top ? a + b : l[1] == top ? b + c : c + a) * .5f));
            if (l[0] == top) { V3 m = (a + b) * .5f; split(a, m, c); split(m, b, c); } else if (l[1] == top) { V3 m = (b + c) * .5f; split(b, m, a); split(m, c, a); } else { V3 m = (c + a) * .5f; split(c, m, b); split(m, a, b); } };
          split(a, b, c); };
      } else {
        if (path == "water" || (path.empty() && own.x < .1f && at.contains("color"))) { mt = mats("water", {.color = {.012f, .022f, .02f}, .rough = .02f, .kind = M_WATER, .extra = 1}); fixed = {1, 1, 1}; use = &fixed; }
        else if (path == "rails") { mt = mats("rail", {.color = {.42f, .4f, .38f}, .rough = .3f, .metal = 1}); fixed = {1, 1, 1}; use = &fixed; }
        else if (path == "passages") { mt = mats.plaster(); fixed = {.5f, .47f, .42f}; use = &fixed; }
        else if (path == "track-beds") { mt = mats("setts street", {.color = {.2f, .19f, .175f}, .rough = .7f, .layer = mats.layer("setts"), .scale = 2.2f, .flags = F_WET | F_GROUND | F_ROAD}); fixed = {1, 1, 1}; use = &fixed; }
        else if (path == "tram-platforms" || path == "bike-share-slabs") { mt = mats.paving("slabs", 1.4f); fixed = {.3f, .29f, .27f}; use = &fixed; }
        else if (path == "bridges/bridge-surface") mt = mats("bridge deck", {.rough = .85f, .layer = mats.layer("asphalt"), .scale = 3.2f, .flags = F_WET | F_GROUND | F_ROAD});
        else if (has("bridge-lines")) mt = mats("road paint", {.color = {.8f, .8f, .8f}, .rough = .6f, .flags = F_WET});
        else if (has("bridge-bars") || has("posts") || has("bollards")) mt = mats("painted metal", {.rough = .42f, .flags = F_WET});
        else if (has("bridges") || path == "bridges/bridge-structure") mt = mats("bridge concrete", {.rough = .82f, .layer = mats.layer("concrete"), .scale = 3.f});
        else if (path.compare(0, 13, "tram-interior") == 0) mt = mats("tram inside", {.rough = .5f});
        else if (name == "vehicle-window" || has("glass") || mat["transparent"].get<bool>()) mt = mats("clear glass", {.color = {.5f, .6f, .6f}, .rough = .02f, .kind = M_GLASS});
        else if (path.compare(0, 6, "trams-") == 0) mt = mats("tram paint", {.rough = .45f, .kind = M_PAINT, .flags = F_GROUND});
        else if (path.compare(0, 7, "traffic") == 0 || path.compare(0, 4, "tram") == 0) mt = mats("car paint", {.rough = .45f, .kind = M_PAINT});
        else if (name == "stone rim") mt = mats("granite kerb", {.rough = .7f, .layer = mats.layer("concrete"), .scale = 1.5f, .flags = F_WET});
        else mt = mats("painted metal", {.rough = .42f, .flags = F_WET});
        const bool tram = path.compare(0, 6, "trams-") == 0 || path.compare(0, 9, "old-trams") == 0 || path.compare(0, 12, "tram-detail-") == 0 || path.compare(0, 14, "tram-interior-") == 0, whole = tram && !moreM.empty() && clear.empty() == false && path.compare(0, 4, "tram") == 0;
        std::vector<float> distant = whole && at.contains("far") ? d.floats(at["far"]) : std::vector<float>(); // panes for trams far away; those of `tram` in the extras have real glass
        std::vector<float> part = at.contains("part") ? d.floats(at["part"]) : std::vector<float>(), glow = at.contains("glow") && tram ? d.floats(at["glow"]) : std::vector<float>();
        put = [&, mt, use, part, glow, distant](Geo& o, const Mat4& q, V3 tint, size_t t) {
          uint32_t v = I[t * 3]; uint16_t m2 = mt; V3 white{1, 1, 1}; if (!distant.empty() && distant[v] > .5f) return;
          if (!part.empty()) { // PART in src/traffic/models.js
            int k = int(part[v] + .5f); if (k != 1) tint = white;
            if (k == 6) { plain(o, q, tint, t, mats("headlight", {.emit = {800, 760, 690}, .kind = M_EMIT, .extra = -1}), &white); return; }
            if (k == 2) { plain(o, q, tint, t, mats("tail light", {.emit = {9, .32f, .12f}, .kind = M_EMIT}), &white); return; }
            if (k == 0 || k == 3 || k == 8 || k >= 10) m2 = mats("car fittings", {.rough = .6f}); }
          if (!glow.empty() && glow[v] > .005f) {
            if (glow[v] > 1.5f && path.compare(0, 13, "tram-interior") == 0) { plain(o, q, tint, t, mats("tram ceiling lamp", {.emit = {22, 18.5f, 13.8f}, .kind = M_EMIT, .extra = -1}), &white); return; }
            if (glow[v] > 1.5f && !distant.empty() && col(v).z > .6f && std::fabs(P[v * 3]) > .85f && P[v * 3 + 1] > 1.05f && P[v * 3 + 1] < 1.35f) { plain(o, q, tint, t, mats("headlight", {.emit = {800, 760, 690}, .kind = M_EMIT, .extra = -1}), &white); return; }
            if (glow[v] > 1.5f) { V3 c = col(v) * 40.f; plain(o, q, tint, t, mats("tram lamp " + std::to_string(pack8(col(v)) & 0xffffff), {.emit = {c.x, c.y, c.z}, .kind = M_EMIT}), &white); return; }
            m2 = mats("tram window", {.color = {.03f, .035f, .035f}, .rough = .04f, .emit = {1.5f, 1.25f, .9f}, .kind = M_PAINT}); plain(o, q, tint, t, m2, &white); return; }
          plain(o, q, tint, t, m2, use); };
        if (path == "bridges/bridge-structure" && cSize == 4) { // quays and bridges: the fourth number of the colour says what it is, MADE_OF in src/features/bridges.js
          const std::array<uint16_t, 11> of = {mt, mt, mt, mats("quay stone", {.rough = .78f, .layer = mats.layer("granite"), .scale = 4.2f, .bump = 1.1f, .flags = F_WET}), mt, mats("bridge planks", {.rough = .75f, .layer = mats.layer("planks"), .scale = 1.6f, .flags = F_WET}), mt, mats("painted metal", {.rough = .42f, .flags = F_WET}), mats("bridge steel", {.rough = .35f, .metal = .8f, .flags = F_WET}), mats("lawn", {.color = {.8f, .8f, .8f}, .rough = .95f, .layer = mats.layer("lawn"), .scale = 2.4f, .texMix = 1, .flags = F_WET}), mt};
          const uint16_t coping = mats("quay coping", {.rough = .7f, .layer = mats.layer("concrete"), .scale = 1.5f, .flags = F_WET});
          put = [&, of, coping](Geo& o, const Mat4& q, V3 tint, size_t t) { const uint32_t v = I[t * 3]; const int k = std::clamp(int(C[v * 4 + 3] * 255 / 25 + .5f), 0, 10); plain(o, q, tint, t, k == 3 && std::fabs(nor(v).y) > .7f ? coping : of[size_t(k)]); }; }
        if ((path == "water" || (path.empty() && own.x < .1f)) && cSize >= 3) { // the red says how sheltered it is, see src/features/water.js: a canal between houses hardly moves
          const uint16_t canal = mats("canal water", {.color = {.012f, .022f, .02f}, .rough = .02f, .kind = M_WATER, .extra = .2f}), pond = mats("pond water", {.color = {.012f, .022f, .02f}, .rough = .02f, .kind = M_WATER, .extra = .3f});
          put = [&, mt, canal, pond](Geo& o, const Mat4& q, V3 tint, size_t t) { const float still = C[I[t * 3] * cSize]; V3 one{1, 1, 1}; plain(o, q, tint, t, still < .1f ? mt : still < .9f ? canal : pond, &one); }; }
        if (!part.empty() && name != "vehicle-window") for (size_t k = 0; k < count; k++) { // dipped headlights
          Mat4 q; memcpy(q.m, M + k * 16, 64); const size_t firstLight = s.lights.size(); for (float side : {-1.f, 1.f}) { V3 c{0, 0, 0}; float n = 0; for (uint32_t v = 0; v < part.size(); v++) if (int(part[v] + .5f) == 6 && P[v * 3] * side > 0) { c = c + pos(v); n += 1; } if (!n) continue;
            V3 a = q.point(c * (1 / n) + V3{0, 0, .12f}), f = norm(q.dir({side * .02f, -.045f, 1})); if (away(a) > MID) continue; s.lights.push_back({{a.x, a.y, a.z}, .07f, {5600, 5100, 4350}, .80f, {f.x, f.y, f.z}, .22f}); } if (driven.count(k)) { Actor& a = s.actors[driven[k] - 1]; a.firstLight = uint32_t(firstLight); a.lightCount = uint32_t(s.lights.size() - firstLight); } }
      }
      if (path.compare(0, 14, "tram-interior-") == 0 || path == "trams-0") for (size_t k = 0; k < count; k++) { // the ceiling lamps light the saloon and the street beside it, the headlights the rails
        Mat4 q; memcpy(q.m, M + k * 16, 64); const size_t first = s.lights.size(); if (path == "trams-0" ? moreM.empty() : false) continue;
        if (path == "trams-0") for (float side : {-1.f, 1.f}) { V3 a = q.point({side * .95f, 1.13f, 5.06f}), f = norm(q.dir({side * .02f, -.05f, 1})); s.lights.push_back({{a.x, a.y, a.z}, .07f, {5600, 5100, 4350}, .80f, {f.x, f.y, f.z}, .22f}); }
        else for (float z : {-3.4f, -.4f, 2.4f}) for (float x : {-.5f, .5f}) { V3 a = q.point({x, 2.6f, z}), f = norm(q.dir({0, -1, 0})); s.lights.push_back({{a.x, a.y, a.z}, .09f, {380, 318, 236}, 0, {f.x, f.y, f.z}}); }
        if (driven.count(k)) { Actor& a = s.actors[driven[k] - 1]; a.firstLight = uint32_t(first); a.lightCount = uint32_t(s.lights.size() - first); } }
      // Few or small: into the one big mesh. Many: instances.
      if ((count > 1 && tris * count > 3000) || !driven.empty()) {
        Geo o; Mat4 id{{1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1}}; model = true; for (size_t t = 0; t < tris; t++) put(o, id, {1, 1, 1}, t); model = false;
        std::vector<Instance> in; for (size_t k = 0; k < count; k++) { Instance x; const float* q = M + k * 16; if (away({q[12], q[13], q[14]}) > REACH) continue; if (driven.count(k)) x.pad = driven[k]; for (int r = 0; r < 3; r++) for (int c = 0; c < 4; c++) x.m[r * 4 + c] = q[c * 4 + r]; x.seed = uint32_t(k * 7919 + many.size()); if (IC) x.tint = pack8({IC[k * 3], IC[k * 3 + 1], IC[k * 3 + 2]}); in.push_back(x); }
        if (!in.empty()) { report[path.substr(0, path.find('/'))] += o.tris(); many.push_back({std::move(o), std::move(in)}); } continue;
      }
      for (size_t k = 0; k < count; k++) { Mat4 q; memcpy(q.m, M + k * 16, 64); V3 tint = IC ? V3{IC[k * 3], IC[k * 3 + 1], IC[k * 3 + 2]} : V3{1, 1, 1}; const std::vector<bool> lost = tooSmall(q); for (size_t t = 0; t < tris; t++) if (lost.empty() || !lost[t]) put(world, q, tint, t); }
      continue;
    }
    for (size_t k = 0; k < count; k++) { Mat4 q; memcpy(q.m, M + k * 16, 64); const std::vector<bool> lost = tooSmall(q); for (size_t t = 0; t < tris; t++) if (lost.empty() || !lost[t]) put(world, q, {1, 1, 1}, t); }
    if (path == "roads" || path == "paths" || path == "landuse") { // these are sheets: give their open edges a kerb, so that nobody looks under them
      Mat4 q; memcpy(q.m, M, 64); uint16_t mt = SNOW > 0 ? mats("kerb in snow", {.color = {.78f, .8f, .84f}, .rough = .9f}) : mats("kerb", {.color = {.26f, .25f, .24f}, .rough = .75f, .layer = mats.layer("granite"), .scale = 1.6f, .flags = F_WET});
      auto id = [&](V3 p) { return (uint64_t(uint32_t(int(std::lround(p.x * 50)) + (1 << 20))) << 42) ^ (uint64_t(uint32_t(int(std::lround(p.z * 50)) + (1 << 20))) << 21) ^ uint32_t(int(std::lround(p.y * 20)) + 1000); };
      std::map<std::pair<uint64_t, uint64_t>, std::pair<int, size_t>> edge;
      for (size_t t = 0; t < tris; t++) { if (away(q.point(pos(I[t * 3]))) > MID * 1.3f) continue; for (size_t e = 0; e < 3; e++) { uint64_t a = id(q.point(pos(I[t * 3 + e]))), b = id(q.point(pos(I[t * 3 + (e + 1) % 3]))); if (a == b) continue; auto& x = edge[{std::min(a, b), std::max(a, b)}]; x.first++; x.second = t * 3 + e; } }
      for (auto& [k, x] : edge) if (x.first == 1) { size_t t = x.second / 3 * 3, e = x.second % 3; V3 a = q.point(pos(I[t + e])), b = q.point(pos(I[t + (e + 1) % 3])), c = q.point(pos(I[t + (e + 2) % 3])); V3 n = cross(b - a, V3{0, 1, 0}); if (dot(n, c - a) > 0) std::swap(a, b);
        // Where one sheet ends just above another, a short slope instead of a step.
        V3 out = norm(V3{b.z - a.z, 0, a.x - b.x}); if (dot(out, c - a) > 0) out = out * -1.f; V3 sl = out * .3f + V3{0, -.1f, 0}, dn = sl + V3{0, -.22f, 0}; world.quad(a + sl, b + sl, b, a, {1, 1, 1}, mt); world.quad(a + dn, b + dn, b + sl, a + sl, {1, 1, 1}, mt); }
    }
  }

  { std::function<void(const Leaf&, int)> lay = [&](const Leaf& l, int deep) {
      if (deep < 12) for (int k = 0; k < 3; k++) { V3 a = l.p[k], b = l.p[(k + 1) % 3], c = l.p[(k + 2) % 3], m = (a + b) * .5f; if (dot(b - a, b - a) < .01f || !joints.count(joint(m))) continue; lay({{a, m, c}, l.n, l.mat}, deep + 1); lay({{m, b, c}, l.n, l.mat}, deep + 1); return; }
      V3 p[3] = {settle(l.p[0]), settle(l.p[1]), settle(l.p[2])}, m = norm(cross(p[1] - p[0], p[2] - p[0])), nn[3], w[3] = {{1, 1, 1}, {1, 1, 1}, {1, 1, 1}}; if (m.y < 0) m = m * -1.f; if (m.y < .8f) m = l.n; for (auto& x : nn) x = m; world.tri(p, nn, w, l.mat); };
    for (auto& l : leaves) lay(l, 0); }
  tally("");
  for (size_t i = 0; i < bulbs.size(); i++) { const auto& q = bulbs[i]; lampString(world, mats, s, {q[0], q[1], q[2]}, {q[3], q[4], q[5]}, q[6], uint32_t(i) + 77); }
  { const size_t was = world.tris(); plantBoxes(world, mats, twigs); report["plants of the cafés"] += world.tris() - was; }
  for (size_t i = 0; i < strings.size(); i++) garland(world, mats, s, strings[i][0], strings[i][1], uint32_t(i) + 7);
  for (auto& e : signs) { // the line and where it goes, in amber lamps: before the driver and above the first window on each side
    static const std::map<char, std::array<const char*, 7>> font = {{'5', {"#####", "#....", "####.", "....#", "....#", "#...#", ".###."}}, {'T', {"#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."}}, {'O', {".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."}}, {'R', {"####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"}}, {'P', {"####.", "#...#", "#...#", "####.", "#....", "#....", "#...."}}};
    const std::string text = "5  TORP"; Geo o; const uint16_t lamp = mats("sign lamp", {.emit = {9, 3.6f, .35f}, .kind = M_EMIT, .extra = -1}); const float c = .0205f, r = .0068f, wide = c * float(text.size() * 6 - 1);
    for (size_t n = 0; n < text.size(); n++) { auto f = font.find(text[n]); if (f == font.end()) continue; for (int row = 0; row < 7; row++) for (int col = 0; col < 5; col++) if (f->second[size_t(row)][col] == '#') for (int side = 0; side < 3; side++) {
      const float u = c * float(n * 6 + size_t(col)) - wide / 2, v = c * (3.f - float(row)); V3 x{1, 0, 0}, y{0, 1, 0}, at;
      if (!side) { y = {0, .9238f, -.3829f}; at = V3{0, 2.69f, 4.318f - .083f * u * u} + x * u + y * v; } else { const float s = side == 1 ? 1.f : -1.f; x = {0, 0, -s}; at = V3{s * 1.336f, 2.85f, 2.9f} + x * u + y * v; }
      o.quad(at - x * r - y * r, at + x * r - y * r, at + x * r + y * r, at - x * r + y * r, {1, 1, 1}, lamp); } }
    Instance i{}; const float h = cosf(e.turn), q = sinf(e.turn), a = height(e.x + q * 1.5f, e.z + h * 1.5f), b = height(e.x - q * 1.5f, e.z - h * 1.5f), sl = (a - b) / 3, k = 1 / std::sqrt(1 + sl * sl); // stands like the carriage, see `extras` above
    const float m[12] = {h, -q * sl * k, q * k, e.x, 0, k, sl * k, (a + b) / 2, -q, -h * sl * k, h * k, e.z}; memcpy(i.m, m, sizeof m); i.tint = 0xffffffff; if (MOVING > 0 && e.speed > 0) i.pad = actor(e.x, e.z, e.turn, 1, e.speed); report["tram signs"] += o.tris(); many.push_back({std::move(o), {i}}); }
  if (!seats.empty()) { // chairs of cane where the game has wooden ones, else of painted steel; blankets, and some who sit outside even in December
    std::vector<Instance> cane, steel, wool; uint32_t dice = 4711; auto roll = [&] { dice = dice * 1664525u + 1013904223u; return float(dice >> 16) / 65536; }; size_t out = 0; const size_t turn = opt.count("guests") ? size_t(atoi(opt["guests"].c_str())) : 0; const uint16_t china = mats("guest china", {.color = {.75f, .74f, .7f}, .rough = .2f});
    static const V3 wools[] = {{.34f, .045f, .035f}, {.22f, .22f, .23f}, {.5f, .45f, .36f}, {.05f, .1f, .16f}}; const bool winter = opt.count("season") && opt["season"] == "winter";
    for (auto& q : seats) { if (!q.seen || away(q.at) > MID) continue; const V3 to = norm(V3{q.table.x - q.at.x, 0, q.table.z - q.at.z}); const float house = std::floor(q.table.x / 9) + std::floor(q.table.z / 9) * 7; const bool taken = opt.count("people") && q.roofed && roll() < (winter ? .3f : .6f), warm = !taken && winter && q.roofed && roll() < .45f;
      const float a = std::atan2(to.x, to.z) + (roll() - .5f) * (taken ? .2f : .45f), c = cosf(a), t = sinf(a); Instance i{}; const float m[12] = {c, 0, t, q.at.x, 0, 1, 0, q.at.y, -t, 0, c, q.at.z}; memcpy(i.m, m, sizeof m); i.seed = uint32_t(cane.size() + steel.size());
      const V3 p = q.paint; if (p.x > p.z * 1.8f && p.y > p.z * 1.2f) cane.push_back(i); else { i.tint = pack8(p); steel.push_back(i); }
      if (warm) { i.tint = pack8(wools[(uint32_t(int(house)) + (roll() < .2f)) % 4]); wool.push_back(i); }
      if (taken) { riders.push_back({q.at, int((out * 3 + turn) % 5) * 3, true, a, 0, 0}); /* five people: a figure takes 19 000 triangles; --guests 1 to 4 seats them in another order */ out++; const V3 cup = q.table + V3{0, .741f, 0} - to * .2f + V3{to.z, 0, -to.x} * .1f; tube(world, cup, cup + V3{0, .006f, 0}, .07f, 12, china, {1, 1, 1}); tube(world, cup + V3{0, .006f, 0}, cup + V3{0, .07f, 0}, .026f, 10, china, {1, 1, 1}, .04f); } }
    const uint16_t wax = mats("guest candle", {.emit = {60, 32, 11}, .kind = M_EMIT, .extra = .15f}), jar = mats("candle jar", {.color = {.95f, .6f, .28f}, .rough = .02f, .kind = M_GLASS}), clear2 = mats("clear glass", {.color = {.5f, .6f, .6f}, .rough = .02f, .kind = M_GLASS});
    for (auto& [key, e] : onTables) { V3 at{float(key.first) / 100, 0, float(key.second) / 100}; if (away(at) > MID) continue; float y = 0; for (auto& q : seats) if (std::hypot(q.table.x - at.x, q.table.z - at.z) < .02f) { y = q.table.y + .741f; break; }
      if (e.n[0] > 0) { V3 c = e.sum[0] * (1 / e.n[0]); c.y = y; tube(world, c, c + V3{0, .075f, 0}, .034f, 14, jar, {1, 1, 1}, .04f); tube(world, c + V3{0, .002f, 0}, c + V3{0, .03f, 0}, .028f, 10, china, {.9f, .82f, .65f}); tube(world, c + V3{0, .032f, 0}, c + V3{0, .05f, 0}, .006f, 6, wax, {1, 1, 1}, .001f); }
      if (e.n[1] > 0) { V3 c = e.sum[1] * (1 / e.n[1]); c.y = y; tube(world, c, c + V3{0, .12f, 0}, .028f, 14, clear2, {1, 1, 1}, .034f); tube(world, c, c + V3{0, .008f, 0}, .027f, 12, clear2, {1, 1, 1}); } }
    printf("%zu café chairs outside, %zu of cane, %zu blankets, %zu guests\n", cane.size() + steel.size(), cane.size(), wool.size(), out);
    for (auto* l : {&cane, &steel, &wool}) if (!l->empty()) { Geo o = l == &cane ? Chairs::rattan(mats) : l == &steel ? Chairs::steel(mats) : Chairs::blanket(mats); report["café chairs"] += o.tris(); many.push_back({std::move(o), *l}); } }
  if (hallFloor < 1e8f) { FishHall hall{world, mats, hallFloor - .08f}; size_t had = world.tris(); hall.build([&](V3 p, V3 c) { s.lights.push_back({{p.x, p.y, p.z}, .15f, {c.x, c.y, c.z}, -1, {0, -1, 0}}); }); report["fish hall"] += world.tris() - had;
    // What falls out of its windows; and customers.
    for (int i = 0; i <= FishHall::BAYS; i++) for (float d : {-1.f, 1.f}) { const bool end = i == FishHall::BAYS; const V3 n = (end ? hall.along() : hall.across()) * d, p = (end ? hall.at(d * (FishHall::L + .6f), 0, 3.4f) : hall.at(-FishHall::L + (float(i) + .5f) * hall.bay, d * (FishHall::W + .6f), 3.2f)) + V3{0, FishHall::DOWN, 0}; const float e = end ? 14 : 9; s.lights.push_back({{p.x, p.y, p.z}, .5f, {e, e * .68f, e * .4f}, 0, {n.x, n.y, n.z}}); }
    if (opt.count("people")) { int who = 3; for (auto [u, v, a] : std::vector<std::array<float, 3>>{{-14, 1.9f, 1}, {-9, -1.8f, -1}, {-8.2f, -1.9f, -1}, {-3, 2, 1}, {2.5f, -2, -1}, {4, 5.2f, -1}, {-6, -5.1f, 1}, {9, 2, 1}, {9.8f, 1.9f, 1}, {13, -1.7f, -1}, {14, 5.2f, -1}}) { const V3 to = hall.across() * a; riders.push_back({hall.at(u, v, .25f), who = (who + 5) % 14, false, std::atan2(to.x, to.z), 0, 0, true}); } } }
  if (opt.count("people")) { // guests in cafés and shops, at real tables: S sits, T has a counter, D stands about
    static const char* what = ".SSSDDDDDDD.DDDDSSDDD.D.D..."; std::vector<V3> had; uint32_t dice = 77; int last = 0; auto roll = [&] { dice = dice * 1664525u + 1013904223u; return float(dice >> 16) / 65536; };
    const uint16_t wood = mats("guest table", {.color = {.2f, .1f, .05f}, .rough = .35f}), iron = mats("guest chair", {.color = {.045f, .04f, .038f}, .rough = .45f}), china = mats("guest china", {.color = {.75f, .74f, .7f}, .rough = .2f}), flame = mats("guest candle", {.emit = {60, 32, 11}, .kind = M_EMIT, .extra = .15f});
    auto guest = [&](V3 p, V3 to, bool sits) { int who = int(roll() * 14); if (who == last) who = (who + 5) % 14; last = who; riders.push_back({p, who, sits, std::atan2(to.x, to.z), 0, 0, true}); };
    { // Trades without a photographed room get one that is built: neighbouring panes of the same trade on one line are one shop. The nearest first, as many as 170 000 triangles pay for.
      std::stable_sort(panes.begin(), panes.end(), [&](const Pane& a, const Pane& b) { return away(a.at) < away(b.at); });
      std::vector<bool> done(panes.size()); size_t shops = 0, before = world.tris(); std::string list;
      for (size_t i = 0; i < panes.size(); i++) { if (done[i] || !ShopFit::builds(panes[i].kind) || away(panes[i].at) > 62 || world.tris() - before > 170000) continue; const Pane& q = panes[i]; const V3 T{-q.n.z, 0, q.n.x}; float lo = -q.wide / 2, hi = q.wide / 2, near = away(q.at);
        for (bool more = true; more;) { more = false; for (size_t j = 0; j < panes.size(); j++) { if (j == i || done[j]) continue; const Pane& r = panes[j]; const V3 d = r.at - q.at; const float u = dot(d, T); if (r.kind != q.kind || dot(r.n, q.n) < .99f || std::fabs(dot(d, q.n)) > .5f || std::fabs(r.floor - q.floor) > .4f || u + r.wide / 2 < lo - 1.6f || u - r.wide / 2 > hi + 1.6f || std::max(hi, u + r.wide / 2) - std::min(lo, u - r.wide / 2) > 9) continue; done[j] = true; more = true; lo = std::min(lo, u - r.wide / 2); hi = std::max(hi, u + r.wide / 2); near = std::min(near, away(r.at)); } }
        done[i] = true; const V3 in = q.n * -1.f, o = V3{q.at.x, q.floor - below(q.kind), q.at.z} + T * ((lo + hi) / 2) + in * .06f; ShopFit fit{world, mats, Frame{o, cross({0, 1, 0}, in), {0, 1, 0}, in}, std::max(1.2f, (hi - lo) / 2 + .15f), uint32_t(int(o.x * 9)) * 73856093u ^ uint32_t(int(o.z * 9)) * 19349663u}; fit.fine = near < 26; fit.roll(); fit.build(q.kind); shops++; char x[80]; snprintf(x, sizeof x, "shop %d at %.1f,%.1f,%.1f out %.2f,%.2f wide %.1f\n", q.kind, o.x, q.floor, o.z, q.n.x, q.n.z, hi - lo); list += x; }
      if (shops) printf("%zu shops built, %zu triangles\n", shops, world.tris() - before); if (getenv("SHOPS")) printf("%s", list.c_str()); report["shops inside"] += world.tris() - before; }
    for (auto& q : panes) { const V3 T{q.n.z, 0, -q.n.x}, in = q.n * -1.f; const char k = what[std::clamp(q.kind, 0, 27)]; if (k == '.' || q.wide < .9f || roll() > (k == 'S' ? .9f : .65f)) continue;
      V3 c = V3{q.at.x, q.floor - below(q.kind), q.at.z} + in * (k == 'S' ? .62f + roll() * .35f : .9f + roll() * 1.3f) + T * ((roll() - .5f) * .3f); bool near = false; for (auto& h : had) near |= std::hypot(h.x - c.x, h.z - c.z) < (k == 'S' ? 1.95f : 1.1f); if (near) continue; had.push_back(c);
      if (k == 'D') { const float a = roll() * 6.2832f; guest(c, {sinf(a), 0, cosf(a)}, false); if (roll() < .35f) guest(c + V3{sinf(a), 0, cosf(a)} * .85f, {-sinf(a), 0, -cosf(a)}, false); continue; }
      const V3 up{0, 1, 0}; Frame f{c, T, up, in}; box(world, f, -.35f, .35f, .72f, .75f, -.35f, .35f, {1, 1, 1}, wood); world.quad(f.at(-.35f, .75f, -.35f), f.at(-.35f, .75f, .35f), f.at(.35f, .75f, .35f), f.at(.35f, .75f, -.35f), {1, 1, 1}, wood); tube(world, c, c + up * .72f, .03f, 8, iron, {1, 1, 1}); tube(world, c, c + up * .02f, .22f, 12, iron, {1, 1, 1});
      tube(world, f.at(.05f, .75f, .04f), f.at(.05f, .82f, .04f), .032f, 10, china, {1, 1, 1}); tube(world, f.at(.05f, .82f, .04f), f.at(.05f, .85f, .04f), .009f, 6, flame, {1, 1, 1});
      for (float side : {-1.f, 1.f}) { const V3 to = T * -side, at = c + T * (side * .7f); Frame s{at, cross(up, to), up, to}; box(world, s, -.21f, .21f, .41f, .45f, -.21f, .21f, {1, 1, 1}, iron); for (float u : {-.19f, .19f}) for (float w : {-.19f, .19f}) tube(world, s.at(u, 0, w), s.at(u, w < 0 ? .88f : .42f, w), .014f, 5, iron, {1, 1, 1}); box(world, s, -.2f, .2f, .68f, .88f, -.215f, -.195f, {1, 1, 1}, iron);
        if (roll() < .8f) { guest(at, to, true); const V3 cup = c + T * (side * .22f) + in * -.12f; tube(world, cup + up * .752f, cup + up * .757f, .07f, 12, china, {1, 1, 1}); tube(world, cup + up * .757f, cup + up * .82f, .026f, 10, china, {1, 1, 1}, .04f); } } }
    printf("%zu shop windows close by, with %zu tables or groups behind them\n", panes.size(), had.size());
  }
  // The surface people stand on: the highest flat piece of the world within a step of where the ground should be.
  { std::vector<float> top(sheet.size(), NONE), base(sheet.size(), NONE); auto expected = [&](size_t c) { float& y = base[c]; if (y <= NONE) y = height(bx0 + (float(c % size_t(cw)) + .5f) * CELL, bz0 + (float(c / size_t(cw)) + .5f) * CELL); return y; };
    for (size_t i = 0; i + 2 < world.index.size(); i += 3) { V3 q[3]; for (size_t k = 0; k < 3; k++) { const float* a = world.verts[world.index[i + k]].p; q[k] = {a[0], a[1], a[2]}; } if (std::fabs(norm(cross(q[1] - q[0], q[2] - q[0])).y) > .9f) cells(q[0], q[1], q[2], [&](size_t c, float y) { if (y > top[c] && std::fabs(y - expected(c)) < .16f) top[c] = y; }); }
    trod = std::move(top); }
  // People, where the game has them, and those a file of extras puts before the camera: "person x z heading pose" (pose 0-2 walk, 3 stands).
  People folk; if (opt.count("people") && folk.open(opt["people"])) {
    std::map<int, std::vector<Instance>> in; std::vector<V3> taken; const float CROWD = opt.count("crowd") ? strtof(opt["crowd"].c_str(), nullptr) : 170;
    auto add = [&](int who, int pose, V3 p, float h, float size) { Instance x{}; float c = cosf(h) * size, q = sinf(h) * size; float m[12] = {c, 0, q, p.x, 0, size, 0, p.y, -q, 0, c, p.z}; memcpy(x.m, m, sizeof m); x.seed = uint32_t(taken.size());
      // What people wear in December: much black, grey and navy, and now and then a colour.
      static const V3 coats[] = {{.022f, .022f, .024f}, {.10f, .10f, .105f}, {.03f, .04f, .075f}, {.36f, .24f, .13f}, {.05f, .05f, .052f}, {.075f, .09f, .05f}, {.22f, .035f, .03f}, {.025f, .025f, .028f}, {.33f, .30f, .25f}, {.035f, .055f, .10f}, {.16f, .15f, .14f}, {.03f, .085f, .085f}, {.10f, .03f, .045f}, {.04f, .04f, .045f}, {.30f, .17f, .035f}, {.06f, .062f, .07f}};
      x.tint = pack8(coats[(uint32_t(who) * 7 + x.seed * 5 + (x.seed >> 4)) % 16]) & 0xffffff; in[who * 8 + pose].push_back(x); taken.push_back(p); };
    for (auto& r : riders) { add(r.who, r.inside ? r.sits ? 7 : 5 + int(taken.size()) % 2 : r.sits ? 4 : 3, r.at, r.turn, 1); if (MOVING > 0 && r.speed > 0) { in[r.who * 8 + (r.sits ? 4 : 3)].back().pad = actor(r.at.x, r.at.z, r.way, 1, r.speed); s.actors.back().start = r.turn - r.way; for (float& y : s.actors.back().y) y += .76f; } }
    for (auto& e : extras) if (e.what.empty()) add(e.who % folk.count(), std::clamp(e.pose, 0, 3), {e.x, height(e.x, e.z), e.z}, e.turn, 1);
    for (auto& m : d.j["meshes"]) { std::string path = m["path"]; if (path.compare(0, 7, "people-") || !m.contains("instanced") || !m["instanced"].contains("aAnim")) continue; const float *M = d.raw(m["matrices"]), *A = d.raw(m["instanced"]["aAnim"]["at"]);
      for (size_t k = 0; k < m["count"].get<size_t>(); k++) { const float* q = M + k * 16; float tall = q[5]; int pose = int(A[k * 4 + 2]); V3 p{q[12], height(q[12], q[14]), q[14]}; if (std::fabs(p.y - q[13]) > .6f) p.y = q[13]; if (tall < .85f || pose >= 3 || away(p) > CROWD || cleared(p.x, p.z)) continue; bool near = false; for (auto& t : taken) near |= std::hypot(t.x - p.x, t.z - p.z) < .45f; if (near) continue;
        uint32_t h = uint32_t(A[k * 4 + 3] * 1e4f) * 2654435761u ^ uint32_t(k) * 40503u; add(int(h >> 8) % folk.count(), A[k * 4 + 1] > .3f ? int(h >> 20) % 3 : 3, p, std::atan2(q[8], q[0]), std::clamp(tall, .94f, 1.05f)); } }
    if (MOVING > 0) for (auto& [key, list] : in) if (key % 8 < 3) { // each walks in a mesh of their own, bent anew for every picture
      const int who = key / 8; std::vector<Geo> step; for (int k = 0; k < 16; k++) step.push_back(folk.pose(who, 4 + k, mats)); for (auto& g : step) if (g.verts.size() != step[0].verts.size()) { fprintf(stderr, "person %d changes shape while walking\n", who); return 1; }
      const uint32_t first = uint32_t(s.morph.size()); for (auto& g : step) for (auto& v : g.verts) s.morph.push_back({{v.p[0], v.p[1], v.p[2]}, v.n});
      for (Instance x : list) { const float size = x.m[5], turn = std::atan2(x.m[2], x.m[0]), metres = folk.j[size_t(who)]["cycle"]["metres"].get<float>() * size, seconds = folk.j[size_t(who)]["cycle"]["seconds"]; uint32_t id = actor(x.m[3], x.m[11], turn, size, metres / seconds); Actor& a = s.actors[id - 1]; a.phases = 16; a.vertCount = uint32_t(step[0].verts.size()); a.firstMorph = first; a.metres = metres; a.start = float(x.seed * 0x9E3779B1u >> 8 & 0xffff) / 65536; x.pad = id; report["people"] += step[0].tris(); many.push_back({step[0], {x}}); }
      list.clear(); }
    if (LIVING) { for (auto& [key, list] : in) if (key % 8 < 3) { for (auto& x : list) walks.push_back({key / 8, key % 8, x}); list.clear(); }
      std::sort(walks.begin(), walks.end(), [&](const Walk& a, const Walk& b) { return away({a.x.m[3], 0, a.x.m[11]}) < away({b.x.m[3], 0, b.x.m[11]}); }); }
    for (auto& [key, list] : in) if (!list.empty()) { Geo o = key % 8 > 4 ? folk.pose(key / 8, key % 8 - 5, mats, true) : folk.pose(key / 8, key % 8 == 4 ? 20 : key % 8, mats); report["people"] += o.tris(); many.push_back({std::move(o), std::move(list)}); }
    printf("%zu people\n", taken.size());
  }
  // Trees: a few grown models per species, turned and scaled so that no two look alike.
  if (d.j.contains("trees")) {
    const json& tr = d.j["trees"]; size_t n = tr["count"]; const float* M = d.raw(tr["matrices"]); const float* K = d.raw(tr["kinds"]);
    const float FAR = opt.count("trees") ? strtof(opt["trees"].c_str(), nullptr) : 1; // detail of the trees beyond --mid: at 1 they share the models of the near ones, which costs nothing
    const int VAR = 4; std::vector<std::vector<Instance>> in(3 * VAR), low(3 * VAR), lit(VAR); const bool winter = opt.count("season") && opt["season"] == "winter"; int strung = 0;
    auto along = [&](float x, float z) { float best = 1e9f; for (size_t i = 0; i + 3 < focus.size(); i += 2) { float ax = focus[i], az = focus[i + 1], dx = focus[i + 2] - ax, dz = focus[i + 3] - az, t = std::clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0.f, 1.f); best = std::min(best, std::hypot(x - ax - dx * t, z - az - dz * t)); } return best; };
    for (size_t i = 0; i < n; i++) {
      const float* q = M + i * 16; int sp = std::clamp(int(K[i * 2]), 0, 2); uint32_t h = uint32_t(K[i * 2 + 1] * 65535) * 2654435761u; int v = int(h >> 20) % VAR;
      Instance x; for (int r = 0; r < 3; r++) for (int c = 0; c < 4; c++) x.m[r * 4 + c] = q[c * 4 + r]; x.seed = h; float g = float(h >> 8 & 255) / 255; x.tint = pack8({.8f + .2f * g, .86f + .14f * float(h >> 16 & 255) / 255, .8f}); 
      if (winter && sp == 0 && along(q[12], q[14]) < 27) { // the trees along the street wear lights; for what they give to the ground, each is one large faint lamp
        lit[size_t(v)].push_back(x); strung++; s.lights.push_back({{q[12], q[13] + 5.4f, q[14]}, 2.6f, {1.1f, .63f, .25f}, -1, {0, -1, 0}}); continue; }
      (away({q[12], 0, q[14]}) < MID ? in : low)[size_t(sp * VAR + v)].push_back(x);
    }
    if (FAR >= 1) for (size_t k = 0; k < low.size(); k++) { in[k].insert(in[k].end(), low[k].begin(), low[k].end()); low[k].clear(); }
    for (int k = 0; k < 3 * VAR; k++) for (int far = 0; far < 2; far++) { auto& list = far ? low[size_t(k)] : in[size_t(k)]; if (list.empty()) continue; Geo o; tree(o, mats, k / VAR, uint32_t(k % VAR) * 77 + 5, far ? FAR : 1.f, winter); report["trees"] += o.tris() * list.size(); many.push_back({std::move(o), std::move(list)}); }
    for (int k = 0; k < VAR; k++) if (!lit[size_t(k)].empty()) { Geo o; std::vector<V3> at; tree(o, mats, 0, uint32_t(k) * 77 + 5, 1, true, true, &at); for (auto& i : lit[size_t(k)]) for (V3 p : at) { const uint32_t dice = uint32_t(s.sparks.size()) * 2654435761u; const float b = .45f + float(dice >> 24) / 255 * .75f, w = float(dice >> 16 & 255) / 255 * .16f; s.sparks.push_back({{i.m[0] * p.x + i.m[1] * p.y + i.m[2] * p.z + i.m[3], i.m[4] * p.x + i.m[5] * p.y + i.m[6] * p.z + i.m[7], i.m[8] * p.x + i.m[9] * p.y + i.m[10] * p.z + i.m[11]}, .008f, {37 * b, 20.5f * b * (1 + w), 7.4f * b * (1 + 2 * w)}}); } report["trees lit"] += o.tris(); many.push_back({std::move(o), std::move(lit[size_t(k)])}); }
    if (strung) printf("%d trees with lights\n", strung);
  }

  if (!walks.empty()) { // everything else is in place: see where they can go
    auto t1 = std::chrono::steady_clock::now(); size_t n = 0; while (n < walks.size() && n < LIVING * 2) n++; float b[4] = {1e9f, 1e9f, -1e9f, -1e9f}; for (size_t i = 0; i < n; i++) { const float* m = walks[i].x.m; b[0] = std::min(b[0], m[3] - 26); b[1] = std::min(b[1], m[11] - 26); b[2] = std::max(b[2], m[3] + 26); b[3] = std::max(b[3], m[11] + 26); }
    for (auto& a : s.actors) for (int k = 0; k < 16; k++) { float o[3]; a.at(a.round() * float(k) / 16, o); b[0] = std::min(b[0], o[0] - 20); b[1] = std::min(b[1], o[1] - 20); b[2] = std::max(b[2], o[0] + 20); b[3] = std::max(b[3], o[1] + 20); }
    Stroll map(b[0], b[1], b[2], b[3]); auto put = [&](const Geo& o, const float* m) { for (size_t i = 0; i + 2 < o.index.size(); i += 3) { V3 q[3]; for (size_t k = 0; k < 3; k++) { const float* p = o.verts[o.index[i + k]].p; q[k] = m ? V3{m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]} : V3{p[0], p[1], p[2]}; } map.tri(q, height); } };
    put(world, nullptr); for (auto& [o, in] : many) for (auto& i : in) if (!i.pad && i.m[3] > b[0] - 15 && i.m[3] < b[2] + 15 && i.m[11] > b[1] - 15 && i.m[11] < b[3] + 15) put(o, i.m);
    // Whoever has no room stands, which takes room from others: again until nothing changes.
    // Shorter ways leave room for more people: the length that gets most of them going wins.
    if (const auto car = std::find_if(s.actors.begin(), s.actors.end(), [](const Actor& q) { return !q.phases && q.bend != 0; }); car != s.actors.end()) { // nobody walks where the cars drive
      const Actor c = *car; std::vector<V3> road; for (float q = 0; q < c.round(); q += .4f) { float o[3]; c.at(q, o); road.push_back({o[0], 0, o[1]}); }
      std::string hit; for (size_t i = 0; i < road.size(); i++) if (road[i].x > b[0] + 1 && road[i].x < b[2] - 1 && road[i].z > b[1] + 1 && road[i].z < b[3] - 1 && !map.free(road[i].x, road[i].z, .9f)) { char x[48]; snprintf(x, sizeof x, " %.1f,%.1f", road[i].x, road[i].z); hit += x; } if (!hit.empty()) printf("something stands in the way of the cars:%s\n", hit.c_str());
      for (auto& p : road) map.disc(p.x, p.z, 1.3f);
      const size_t had = walks.size(); std::erase_if(walks, [&](const Walk& w) { for (auto& p : road) if (std::hypot(p.x - w.x.m[3], p.z - w.x.m[11]) < 1.5f) return true; return false; }); if (had > walks.size()) printf("%zu people stood in the way of the cars\n", had - walks.size()); n = std::min(n, walks.size()); }
    const std::vector<uint8_t> still = map.full; size_t going = 0, most = 0; std::vector<Walk> best;
    for (float far : {20.f, 14.f, 10.f, 7.f}) { for (size_t i = 0; i < walks.size(); i++) walks[i].stands = i >= n;
    for (bool again = true; again;) { again = false; going = 0; map.full = still; for (size_t i = 0; i < n; i++) if (walks[i].stands) map.disc(walks[i].x.m[3], walks[i].x.m[11], .3f);
      for (size_t i = 0; i < n; i++) { Walk& w = walks[i]; if (w.stands) continue; Actor a{}; a.x = w.x.m[3]; a.z = w.x.m[11]; a.turn = std::atan2(w.x.m[2], w.x.m[0]); a.size = w.x.m[5]; if (going >= LIVING || !map.way(a, far)) { w.stands = again = true; break; }
        w.a = a; going++; for (float q = 0; q < a.round(); q += .1f) { float o[3]; a.at(q, o); map.disc(o[0], o[1], .25f); } } }
    if (best.empty() || going > most + most / 5) { most = going; best = walks; } } walks = best; going = most;
    std::map<int, std::vector<Instance>> rest; std::map<int, std::pair<uint32_t, Geo>> made;
    for (size_t i = 0; i < walks.size(); i++) { Walk& w = walks[i]; if (w.stands) { rest[w.who * 8 + (i < n ? 3 : w.pose)].push_back(w.x); continue; }
      if (!made.count(w.who)) { // corners on a grid of 1/8 mm: they pack much better
        uint32_t first = uint32_t(s.morph.size()); Geo g; for (uint32_t k = 0; k < STEPS; k++) { g = folk.pose(w.who, 4 + int(k * 16 / STEPS), mats); for (auto& v : g.verts) { Moment q{{}, v.n}; for (int c = 0; c < 3; c++) q.p[c] = std::round(v.p[c] * 8192) / 8192; s.morph.push_back(q); } } for (auto& v : g.verts) { v.p[0] = v.p[1] = v.p[2] = 0; v.n = 0; } made[w.who] = {first, std::move(g)}; }
      auto& [first, g] = made[w.who]; Actor& a = w.a; const json& c = folk.j[size_t(w.who)]["cycle"]; a.phases = STEPS; a.vertCount = uint32_t(g.verts.size()); a.firstMorph = first; a.metres = c["metres"].get<float>() * a.size; a.speed = a.metres / c["seconds"].get<float>(); a.start = float(w.x.seed * 0x9E3779B1u >> 8 & 0xffff) / 65536;
      for (int k = 0; k < 64; k++) { float o[3]; a.at(a.round() * float(k) / 63 - a.back, o); a.y[k] = height(o[0], o[1]); } s.actors.push_back(a); w.x.pad = uint32_t(s.actors.size()); report["people"] += g.tris(); many.push_back({g, {w.x}}); }
    for (auto& [key, list] : rest) { Geo o = key % 8 > 4 ? folk.pose(key / 8, key % 8 - 5, mats, true) : folk.pose(key / 8, key % 8 == 4 ? 20 : key % 8, mats); report["people"] += o.tris(); many.push_back({std::move(o), std::move(list)}); }
    float all = 0; for (auto& a : s.actors) all += a.back + a.ahead; printf("%zu of %zu people walk, %.1f m each on average, found in %.1f s\n", going, walks.size(), all / float(std::max<size_t>(1, going)), std::chrono::duration<double>(std::chrono::steady_clock::now() - t1).count());
  }

  if (opt.count("season") && opt["season"] == "winter") { // Smoke from some of the chimneys, and what a file of extras asks for ("smoke x z  y length"): one box each, the rest is in `smoke` (pathtrace.wgsl)
    Geo cube; const uint16_t m = mats("smoke", {.kind = M_SMOKE}); const V3 one{1, 1, 1}; auto c = [](int k) { return V3{float(k & 1), float(k >> 1 & 1), float(k >> 2) - .5f}; };
    for (auto& f : {std::array<int, 4>{0, 1, 3, 2}, {4, 6, 7, 5}, {0, 4, 5, 1}, {2, 3, 7, 6}, {0, 2, 6, 4}, {1, 5, 7, 3}}) cube.quad(c(f[0]), c(f[1]), c(f[2]), c(f[3]), one, m);
    std::vector<Instance> all; auto put = [&](V3 p, float L, uint32_t seed) { Instance i{}; const float H = L * .62f, W = L * .6f, wx = .94f, wz = .34f; const float q[12] = {wx * L, 0, -wz * W, p.x, 0, H, 0, p.y - H * .035f, wz * L, 0, wx * W, p.z}; memcpy(i.m, q, 48); i.seed = seed; all.push_back(i); };
    std::sort(stacks.begin(), stacks.end(), [](V3 a, V3 b) { return a.x < b.x || (a.x == b.x && a.z < b.z); }); V3 last{1e9f, 0, 0};
    for (auto& p : stacks) { if (std::hypot(p.x - last.x, p.z - last.z) < 1.5f) continue; last = p; const uint32_t h = (uint32_t(int(p.x * 10)) * 0x8da6b343u ^ uint32_t(int(p.z * 10)) * 0xd8163841u) * 2654435761u; if ((h >> 8 & 0xff) > 15) continue; put(p, 7 + float(h >> 16 & 0xff) / 255 * 9, h); }
    for (auto& f : smokes) put({f[0], f[2], f[1]}, f[3], 77);
    printf("%zu chimneys, %zu smoke\n", stacks.size(), all.size()); if (!all.empty()) many.push_back({std::move(cube), std::move(all)});
  }
  if (d.j["lamps"].is_object()) { // Street lamps: warm white, along the streets thrown down, in the parks all round.
    const json& l = d.j["lamps"]; const float* L = d.raw(l["at"]); size_t n = l["count"]; const json& gr = d.j["ground"]; const float* G = d.raw(gr["at"]); int gn = gr["n"]; float gs = gr["step"], gx = d.j["x"], gz = d.j["z"];
    uint16_t lens = mats("street lamp", {.emit = {300, 205, 118}, .kind = M_EMIT, .extra = .15f});
    std::vector<Instance> heads[3]; for (size_t i = 0; i < n; i++) { V3 p{L[i * 4], L[i * 4 + 1] - .06f, L[i * 4 + 2]}; if (away(p) > REACH) continue;
      int ix = std::clamp(int((p.x - gx) / gs + float(gn - 1) / 2 + .5f), 0, gn - 1), iz = std::clamp(int((p.z - gz) / gs + float(gn - 1) / 2 + .5f), 0, gn - 1); float up = p.y - G[iz * gn + ix]; bool low = up < 5;
      Light a{{p.x, p.y - .02f, p.z}, .15f, {300, 205, 118}, low ? -.2f : .15f, {0, -1, 0}}; float k = low ? .22f : up < 7 ? .6f : 1.f; for (float& c : a.color) c *= k;
      a.shows = .7f; // half a ball of glass
      s.lights.push_back(a); if (away(p) < MID) { bowl(world, p, .15f, .06f, k < 1 ? mats(low ? "path lamp" : "side street lamp", {.emit = {300 * k, 205 * k, 118 * k}, .kind = M_EMIT, .extra = .15f}) : lens); continue; }
      Instance x{}; x.m[0] = x.m[5] = x.m[10] = 1; x.m[3] = p.x; x.m[7] = p.y; x.m[11] = p.z; heads[k < .3f ? 0 : k < 1 ? 1 : 2].push_back(x); }
    for (int c = 0; c < 3; c++) if (!heads[c].empty()) { const float k = c == 0 ? .22f : c == 1 ? .6f : 1.f; Geo o; bowl(o, {0, 0, 0}, .15f, .06f, c < 2 ? mats(c ? "side street lamp" : "path lamp", {.emit = {300 * k, 205 * k, 118 * k}, .kind = M_EMIT, .extra = .15f}) : lens); many.push_back({std::move(o), std::move(heads[c])}); } // far ones: one model for all
  }
  for (int k = 0; k < 3; k++) { std::ifstream f(std::string(argv[1]) + (k == 2 ? "/shop-photos.jpg" : k ? "/shop-rooms.png" : "/shop-fronts.png"), std::ios::binary); if (f) s.atlas[k].assign(std::istreambuf_iterator<char>(f), {}); }

  auto add = [&](Geo& o) { Mesh me{uint32_t(s.index.size()), uint32_t(o.index.size() / 3)}; uint32_t b = uint32_t(s.verts.size()); s.verts.insert(s.verts.end(), o.verts.begin(), o.verts.end()); for (uint32_t i : o.index) s.index.push_back(b + i); s.triMat.insert(s.triMat.end(), o.mat.begin(), o.mat.end()); s.meshes.push_back(me); return uint32_t(s.meshes.size() - 1); };
  Instance one{}; one.m[0] = one.m[5] = one.m[10] = 1; one.mesh = add(world); s.instances.push_back(one);
  for (auto& [o, in] : many) { uint32_t id = add(o); for (auto& i : in) { i.mesh = id; if (i.pad) { Actor& a = s.actors[i.pad - 1]; a.instance = uint32_t(s.instances.size()); if (a.phases) a.firstVert = uint32_t(s.verts.size() - o.verts.size()); i.pad = 0; } s.instances.push_back(i); } }
  if (walls > 50 && bare > walls * 3 / 4) { fprintf(stderr, "%zu of %zu walls came out without windows: has src/features/buildings.js changed how it describes them?\n", bare, walls); return 1; }
  // A buffer may be 128 MB everywhere: 36 bytes per triangle. Too many, and it runs again with a little less detail.
  if (s.index.size() / 3 > 3720000) { if (REACH < 250) { fprintf(stderr, "%zu triangles do not fit, however little detail\n", s.index.size() / 3); return 1; }
    const float mid = std::max(MID * .93f, 60.f), near_ = std::max(NEAR * .93f, 24.f), small = std::min(SMALL * 1.12f, .006f), reach = MID > 90 ? REACH : REACH * .92f; // the last streets on the horizon go before the houses close by lose more
    printf("%zu triangles are too many: again with --detail %.0f --mid %.0f --small %.4f --reach %.0f\n", s.index.size() / 3, near_, mid, small, reach); fflush(stdout);
    std::vector<std::string> a{argv[0], argv[1], argv[2]}; opt["detail"] = std::to_string(near_); opt["mid"] = std::to_string(mid); opt["small"] = std::to_string(small); opt["reach"] = std::to_string(reach); for (auto& [k, v] : opt) { a.push_back("--" + k); a.push_back(v); }
    std::vector<char*> c; for (auto& x : a) c.push_back(x.data()); c.push_back(nullptr); execv("/proc/self/exe", c.data()); return 1; }
  if (!s.save(argv[2])) return 1;
  { std::string f = argv[2]; f = f.substr(0, f.rfind('.')) + ".layers"; std::ofstream o(f); for (auto& l : s.layers) o << l << "\n"; } // the texture sets it needs, for tools/pack-web.py
  for (auto& [k, n] : report) printf("  %-22s %zu\n", k.c_str(), n);
  printf("%zu lamps\n", s.lights.size());
  printf("%zu triangles once, %zu in all; %zu instances, %zu materials, %.1f s\n", world.tris(), s.index.size() / 3, s.instances.size(), s.materials.size(), std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count());
}
