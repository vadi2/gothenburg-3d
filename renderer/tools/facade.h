// Facades as geometry. Layout (bays, floors, window sizes) follows src/features/buildings.js, so that a house keeps its look.
#pragma once
#include "geo.h"
#include <map>

struct WallTris { std::vector<V3> p, n; std::vector<float> u, v; float L = 0, H = 0; int style = 0, blank = 0, seed = 0, floors = 1, flags = 0, lod = 0; V3 color{1, 1, 1}; };
enum Style { PLAIN, LANDSHOVDING, STONE, LAMELLA, WOOD, MODERN, INDUSTRY, CHURCH, ROOF_TILE = 10, ROOF_METAL, ROOF_FLAT, ROOF_GLASS, SEATS };
struct Opening { float x0, x1, y0, y1; int kind; };   // kind 0 window, 1 door, 2 glazed entrance

inline V3 mix(V3 a, V3 b, float t) { return a * (1 - t) + b * t; }
/// House paint outdoors is duller than it looks on a colour card.
inline V3 calm(V3 c, float keep = .8f) { float l = dot(c, {.2126f, .7152f, .0722f}); return mix({l * 1.02f, l, l * .96f}, c, keep); }

inline std::vector<Opening> openings(const WallTris& w) {
  std::vector<Opening> o; const float L = w.L, H = w.H, seed = float(w.seed) / 255; const int fl = w.floors, st = w.style;
  if (L < 1.3f || H < 2) return o;
  float g0 = H / float(fl); if (st == STONE && fl >= 3) g0 = std::min(4.f, g0 * 1.25f);
  float fh = fl > 1 ? (H - g0) / float(fl - 1) : H;
  float bay = st == LANDSHOVDING ? 2.5f : st == STONE ? 2.6f : st == LAMELLA ? 3.3f : st == WOOD ? 2.9f : st == MODERN ? (seed < .45f ? 1.6f : seed < .75f ? 2.7f : 1.35f) : st == INDUSTRY ? 5.f : st == CHURCH ? 4.2f : 2.9f;
  int bays = int(L / bay + .25f); if (bays < 1) return o; float bw = L / float(bays);
  int door = (w.flags >> 2) - 1;
  for (int f = std::max(0, w.blank); f < fl; f++) {
    float base = f ? g0 + float(f - 1) * fh : 0, cell = f ? fh : g0, top = H - (f == fl - 1 ? (st == STONE ? .95f : .45f) : 0);
    float hw = .55f, hh = .8f, mid = std::min(1.75f, cell * .56f);
    switch (st) {
      case LANDSHOVDING: hw = .52f; hh = .75f; break;
      case STONE: hw = .56f; hh = .95f; if (!f) { hw = .85f; hh = 1.1f; mid = std::min(1.9f, cell * .52f); } break;
      case LAMELLA: hw = .8f; hh = .65f; break;
      case WOOD: hw = .5f; hh = .62f; break;
      case MODERN: hw = seed < .45f ? bw * .46f : seed < .75f ? bw * .3f : bw * .46f; hh = seed < .45f ? cell * .31f : seed < .75f ? cell * .3f : cell * .42f; mid = cell * .52f; break;
      case INDUSTRY: hw = 1.7f; hh = .45f; mid = cell * .72f; break;
      case CHURCH: hw = .75f; hh = std::min(cell * .34f, 3.6f); mid = cell * .54f; break;
    }
    hw = std::min(hw, bw * .46f); hh = std::min(hh, cell * .42f); if (hh < .25f || hw < .2f) continue;
    for (int b = 0; b < bays; b++) {
      float c = (float(b) + .5f) * bw;
      if (!f && b == door) { float dw = st == INDUSTRY ? 1.6f : st == STONE ? .78f : st == LAMELLA ? .72f : st == CHURCH ? .9f : .52f, dh = st == INDUSTRY ? 3 : st == STONE ? 2.9f : st == LAMELLA ? 2.24f : st == CHURCH ? 3 : 2.3f; dw = std::min(dw, bw * .46f); dh = std::min(dh, cell - .3f); o.push_back({c - dw, c + dw, 0.02f, dh, st == MODERN || st == LAMELLA ? 2 : 1}); continue; }
      float y1 = std::min(base + mid + hh, top); float y0 = base + mid - hh; if (y1 - y0 < .5f) continue; o.push_back({c - hw, c + hw, y0, y1, 0});
    }
  }
  return o;
}

using Poly = std::vector<std::array<float, 2>>;
inline Poly clip(const Poly& p, int axis, float at, bool below) { // keeps the part under (or over) a line
  Poly o; for (size_t i = 0; i < p.size(); i++) { auto a = p[i], b = p[(i + 1) % p.size()]; float da = (a[size_t(axis)] - at) * (below ? 1.f : -1.f), db = (b[size_t(axis)] - at) * (below ? 1.f : -1.f); if (da <= 0) o.push_back(a); if ((da < 0 && db > 0) || (da > 0 && db < 0)) { float t = da / (da - db); o.push_back({a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t}); } } return o.size() < 3 ? Poly{} : o;
}

inline void wall(Geo& g, Mats& M, const WallTris& w) {
  const bool brick = w.flags & 1; const float seed = float(w.seed) / 255; V3 c = calm(w.color);
  if (w.style >= ROOF_TILE) {
    uint16_t m = w.style == ROOF_TILE ? M.tile() : w.style == ROOF_METAL ? M.slate() : w.style == ROOF_GLASS ? M("window grid", {.rough = .02f, .kind = M_GLASS}) : M.felt();
    for (size_t i = 0; i + 2 < w.p.size(); i += 3) { V3 k[3] = {c, c, c}; g.tri(&w.p[i], &w.n[i], k, m); } return;
  }
  uint16_t base = brick ? M.brick() : w.style == WOOD || w.style == LANDSHOVDING ? (w.seed % 3 ? M.uprights() : M.boards()) : w.style == INDUSTRY ? M.corrugated() : w.style == MODERN && seed < .75f ? M.panels() : w.style == STONE ? M.stone() : M.plaster();
  auto flat = [&] { for (size_t i = 0; i + 2 < w.p.size(); i += 3) { V3 k[3] = {c, c, c}; g.tri(&w.p[i], &w.n[i], k, base); } };
  // How u and v lie in space.
  Frame f{}; bool found = false;
  for (size_t i = 0; i + 2 < w.p.size() && !found; i += 3) {
    float a = w.u[i + 1] - w.u[i], b = w.v[i + 1] - w.v[i], p = w.u[i + 2] - w.u[i], q = w.v[i + 2] - w.v[i], det = a * q - b * p; if (std::fabs(det) < .2f) continue;
    V3 e = w.p[i + 1] - w.p[i], h = w.p[i + 2] - w.p[i]; f.T = (e * q - h * b) * (1 / det); f.B = (h * a - e * p) * (1 / det); f.o = w.p[i] - f.T * w.u[i] - f.B * w.v[i]; found = true;
  }
  if (!found || std::fabs(std::sqrt(dot(f.T, f.T)) - 1) > .15f || std::fabs(std::sqrt(dot(f.B, f.B)) - 1) > .1f || std::fabs(dot(f.T, f.B)) > .1f) { flat(); return; }
  f.N = norm(cross(f.T, f.B)); if (dot(f.N, w.n[0]) < 0) f.N = f.N * -1.f; const bool mirrored = dot(cross(f.T, f.B), f.N) < 0;
  auto inside = [&](float u, float v) { for (size_t i = 0; i + 2 < w.p.size(); i += 3) { float s[3]; for (size_t k = 0; k < 3; k++) { size_t a = i + k, b = i + (k + 1) % 3; s[k] = (w.u[b] - w.u[a]) * (v - w.v[a]) - (w.v[b] - w.v[a]) * (u - w.u[a]); } if ((s[0] >= -1e-3f && s[1] >= -1e-3f && s[2] >= -1e-3f) || (s[0] <= 1e-3f && s[1] <= 1e-3f && s[2] <= 1e-3f)) return true; } return false; };
  std::vector<Opening> open; for (auto& o : openings(w)) if (inside(o.x0, o.y0) && inside(o.x1, o.y0) && inside(o.x0, o.y1) && inside(o.x1, o.y1) && inside((o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2)) open.push_back(o);
  // Which way round a quad goes depends on the direction of u.
  auto quad = [&](V3 a, V3 b, V3 cc, V3 d, V3 col, uint16_t m) { if (mirrored) g.quad(b, a, d, cc, col, m); else g.quad(a, b, cc, d, col, m); };
  auto pane = [&](const Opening& o, float depth, int lights) {
    float hw = (o.x1 - o.x0) / 2, hh = (o.y1 - o.y0) / 2, cx = o.x0 + hw, cy = o.y0 + hh; (void)lights; V3 p[4] = {f.at(o.x0, o.y0, depth), f.at(o.x1, o.y0, depth), f.at(o.x1, o.y1, depth), f.at(o.x0, o.y1, depth)};
    float s = mirrored ? -1.f : 1.f, uv[4][2] = {{-hw * s, -hh}, {hw * s, -hh}, {hw * s, hh}, {-hw * s, hh}}; uint32_t id = paneId(hw, hh, uint32_t(int(p[0].x * 7)) * 73856093u ^ uint32_t(int(p[0].y * 7)) * 19349663u ^ uint32_t(int(p[0].z * 7)) * 83492791u); (void)cx; (void)cy;
    uint16_t m = M("window", {.rough = .02f, .kind = M_WINDOW}); for (auto t : {std::array<int, 3>{0, 1, 2}, std::array<int, 3>{0, 2, 3}}) { V3 a[3]; float b[3][2]; for (int k = 0; k < 3; k++) { a[k] = p[t[size_t(k)]]; b[k][0] = uv[t[size_t(k)]][0]; b[k][1] = uv[t[size_t(k)]][1]; } g.triRaw(a, f.N, b, id, m); } };
  static const V3 FRAMES[] = {{.7f, .69f, .65f}, {.7f, .69f, .65f}, {.62f, .58f, .48f}, {.05f, .1f, .07f}, {.16f, .05f, .03f}, {.05f, .05f, .055f}};
  V3 fc = w.style == MODERN ? V3{.05f, .052f, .056f} : FRAMES[(w.seed / 7) % 6]; uint16_t paint = M("window paint", {.rough = .45f}), tin = M("sheet metal", {.rough = .42f, .flags = F_WET});

  // Far away a row of equal windows is one strip; the shader leaves out what lies between them (cutoutOpen in shaders/trace.wgsl).
  auto strip = [&](const Opening* const* o, int n) {
    const Opening &a = *o[0], &z = *o[n - 1]; const float bay = (z.x0 - a.x0) / float(n - 1), hw = (a.x1 - a.x0) / 2, hh = (a.y1 - a.y0) / 2, s = mirrored ? -1.f : 1.f, far = bay * float(n - 1) + hw; uint32_t pitch; memcpy(&pitch, &bay, 4);
    V3 p[4] = {f.at(a.x0, a.y0, .03f), f.at(z.x1, a.y0, .03f), f.at(z.x1, a.y1, .03f), f.at(a.x0, a.y1, .03f)}; const float uv[4][2] = {{-hw * s, -hh}, {far * s, -hh}, {far * s, hh}, {-hw * s, hh}};
    const uint32_t id = paneId(hw, hh, uint32_t(int(p[0].x * 7)) * 73856093u ^ uint32_t(int(p[0].y * 7)) * 19349663u ^ uint32_t(int(p[0].z * 7)) * 83492791u); const uint16_t m = M("window row", {.rough = .02f, .kind = M_WINDOW, .flags = F_CUTOUT});
    for (auto t : {std::array<size_t, 3>{0, 1, 2}, std::array<size_t, 3>{0, 2, 3}}) { V3 q[3]; float b[3][2]; for (size_t k = 0; k < 3; k++) { q[k] = p[t[k]]; b[k][0] = uv[t[k]][0]; b[k][1] = uv[t[k]][1]; } g.triRaw(q, f.N, b, id, m); for (size_t k = g.verts.size() - 3; k < g.verts.size(); k++) g.verts[k].n = pitch; } }; // the normal is known anyway: its place holds the distance from window to window
  if (w.lod == 0) { flat(); std::vector<const Opening*> row; auto flush = [&] { if (row.size() == 1) pane(*row[0], .03f, 1); else if (!row.empty()) strip(row.data(), int(row.size())); row.clear(); };
    for (auto& o : open) if (o.kind == 0) { const size_t n = row.size(); if (n && (std::fabs(o.y0 - row[0]->y0) + std::fabs(o.y1 - row[0]->y1) + std::fabs((o.x1 - o.x0) - (row[0]->x1 - row[0]->x0)) > .01f || n > 15 || (n > 1 && std::fabs((o.x0 - row[n - 1]->x0) - (row[1]->x0 - row[0]->x0)) > .01f))) flush(); row.push_back(&o); } flush();
    for (auto& o : open) if (o.kind == 0) continue; else box(g, f, o.x0, o.x1, o.y0, o.y1, 0, .04f, fc * .6f, paint); return; }

  // The wall itself, with holes.
  float yb = w.style == LANDSHOVDING ? (w.floors > 1 ? w.H / float(w.floors) : 0) : 0; // brick or stone ground floor under wooden ones
  uint16_t low = w.style == LANDSHOVDING ? (seed < .6f ? M.brick() : M.plinth()) : base; V3 lowC = w.style == LANDSHOVDING ? (seed < .6f ? V3{.3f, .13f, .08f} : V3{.3f, .28f, .25f}) : c;
  std::vector<float> rows; for (auto& o : open) { rows.push_back(o.y0); rows.push_back(o.y1); } if (yb > 0) rows.push_back(yb); std::sort(rows.begin(), rows.end()); rows.erase(std::unique(rows.begin(), rows.end(), [](float a, float b) { return b - a < 1e-3f; }), rows.end());
  auto emit = [&](const Poly& p) { if (p.size() < 3) return; float mv = 0; for (auto& q : p) mv += q[1]; mv /= float(p.size()); bool isLow = mv < yb;
    for (size_t k = 1; k + 1 < p.size(); k++) { V3 a[3] = {f.at(p[0][0], p[0][1], 0), f.at(p[k][0], p[k][1], 0), f.at(p[k + 1][0], p[k + 1][1], 0)}, n[3] = {f.N, f.N, f.N}, cc = isLow ? lowC : c, q[3] = {cc, cc, cc}; V3 x = cross(a[1] - a[0], a[2] - a[0]); if (dot(x, x) > 1e-10f) g.tri(a, n, q, isLow ? low : base); } };
  for (size_t i = 0; i + 2 < w.p.size(); i += 3) {
    Poly rest{{w.u[i], w.v[i]}, {w.u[i + 1], w.v[i + 1]}, {w.u[i + 2], w.v[i + 2]}};
    for (size_t r = 0; r <= rows.size() && !rest.empty(); r++) {
      Poly strip = rest; if (r < rows.size()) { strip = clip(rest, 1, rows[r], true); rest = clip(rest, 1, rows[r], false); }
      if (strip.empty()) continue; float mv = 0; for (auto& q : strip) mv += q[1]; mv /= float(strip.size());
      std::vector<const Opening*> in; for (auto& o : open) if (mv > o.y0 && mv < o.y1) in.push_back(&o); std::sort(in.begin(), in.end(), [](auto a, auto b) { return a->x0 < b->x0; });
      for (auto* o : in) { emit(clip(strip, 0, o->x0, true)); strip = clip(strip, 0, o->x1, false); if (strip.empty()) break; }
      emit(strip);
    }
  }
  const int st = w.style; const bool old = st == LANDSHOVDING || st == STONE || st == WOOD || st == CHURCH || (st == PLAIN && brick), full = w.lod == 2;
  const float depth = st == LANDSHOVDING || st == WOOD ? .09f : st == STONE ? .2f : st == LAMELLA ? .12f : st == CHURCH ? .4f : st == MODERN ? .12f : .14f, fw = st == MODERN ? .045f : .07f;
  V3 trim = st == STONE ? mix(c, {.5f, .47f, .42f}, .55f) : st == WOOD || st == LANDSHOVDING ? V3{.62f, .6f, .55f} : c * 1.05f;
  for (auto& o : open) {
    float dd = o.kind == 1 ? depth + .15f : depth; bool isLow = o.y1 < yb; V3 rc = isLow ? lowC : c; uint16_t rm = isLow ? low : base;
    quad(f.at(o.x0, o.y0, 0), f.at(o.x0, o.y0, -dd), f.at(o.x0, o.y1, -dd), f.at(o.x0, o.y1, 0), rc, rm); quad(f.at(o.x1, o.y0, -dd), f.at(o.x1, o.y0, 0), f.at(o.x1, o.y1, 0), f.at(o.x1, o.y1, -dd), rc, rm);
    quad(f.at(o.x0, o.y1, -dd), f.at(o.x1, o.y1, -dd), f.at(o.x1, o.y1, 0), f.at(o.x0, o.y1, 0), rc, rm); quad(f.at(o.x0, o.y0, 0), f.at(o.x1, o.y0, 0), f.at(o.x1, o.y0, -dd), f.at(o.x0, o.y0, -dd), rc, rm);
    float W = o.x1 - o.x0, Hh = o.y1 - o.y0, w0 = -dd, w1 = -dd + .055f;
    if (o.kind == 1) { // a panelled door under a small window
      V3 dc = (w.seed & 3) == 0 ? V3{.05f, .11f, .08f} : (w.seed & 3) == 1 ? V3{.17f, .07f, .035f} : (w.seed & 3) == 2 ? V3{.09f, .045f, .025f} : V3{.12f, .13f, .14f}; uint16_t dm = M("door", {.rough = .4f, .layer = M.layer("planks"), .scale = 1.6f, .bump = .4f});
      float top = Hh > 2.5f ? o.y1 - .55f : o.y1; box(g, f, o.x0, o.x1, o.y0, top, w0 - .02f, w0, dc, dm); if (top < o.y1) pane({o.x0 + .05f, o.x1 - .05f, top + .05f, o.y1 - .05f, 0}, w0, 1);
      if (full) { int leaves = W > 1.2f ? 2 : 1; float lw = W / float(leaves); for (int l = 0; l < leaves; l++) for (int k = 0; k < 3; k++) { float a = o.x0 + lw * float(l) + .12f, b = a + lw - .24f, y = o.y0 + .15f + float(k) * (top - o.y0 - .2f) / 3, e = y + (top - o.y0 - .2f) / 3 - .12f; box(g, f, a, b, y, e, w0, w0 + .025f, dc * 1.1f, dm); } box(g, f, o.x0, o.x1, top - .03f, top + .06f, w0, w1, dc, dm); tube(g, f.at(o.x1 - .14f, 1.0f, w0 + .06f), f.at(o.x1 - .14f, 1.22f, w0 + .06f), .012f, 6, M("brass", {.color = {.8f, .6f, .3f}, .rough = .3f, .metal = 1}), {1, 1, 1}); }
      continue;
    }
    pane(o, w0 + .012f, 1);
    if (!full) { box(g, f, o.x0, o.x0 + fw, o.y0, o.y1, w0, w1, fc, paint, FRONT | RIGHT); box(g, f, o.x1 - fw, o.x1, o.y0, o.y1, w0, w1, fc, paint, FRONT | LEFT); box(g, f, o.x0, o.x1, o.y1 - fw, o.y1, w0, w1, fc, paint, FRONT | UNDER); box(g, f, o.x0, o.x1, o.y0, o.y0 + fw, w0, w1, fc, paint, FRONT); if (old && W > .8f) box(g, f, (o.x0 + o.x1) / 2 - fw / 2, (o.x0 + o.x1) / 2 + fw / 2, o.y0, o.y1, w0, w1, fc, paint, FRONT | LEFT | RIGHT); if (st == STONE) { box(g, f, o.x0 - .15f, o.x1 + .15f, o.y1, o.y1 + .26f, 0, .12f, trim, M.stone(), FRONT | UNDER); box(g, f, o.x0 - .15f, o.x1 + .15f, o.y0 - .13f, o.y0 - .01f, 0, .07f, trim, M.stone(), FRONT | TOP); } continue; }
    // Frame, then casements a little in front of it.
    for (int s = 0; s < 2; s++) { box(g, f, s ? o.x1 - fw : o.x0, s ? o.x1 : o.x0 + fw, o.y0, o.y1, w0, w1, fc, paint, FRONT | (s ? LEFT : RIGHT)); box(g, f, o.x0 + fw, o.x1 - fw, s ? o.y1 - fw : o.y0, s ? o.y1 : o.y0 + fw, w0, w1, fc, paint, FRONT | (s ? UNDER : TOP)); }
    int cols = st == INDUSTRY ? 4 : st == MODERN ? (W > 2 ? 2 : 1) : W > 1.45f ? 3 : W > .8f ? 2 : 1; float cw = (W - 2 * fw) / float(cols), ty = old && Hh > 1.3f ? o.y0 + Hh * .68f : 0;
    for (int k = 1; k < cols; k++) { float x = o.x0 + fw + cw * float(k); box(g, f, x - fw * .55f, x + fw * .55f, o.y0 + fw, o.y1 - fw, w0, w1 + .01f, fc, paint, FRONT | LEFT | RIGHT); }
    if (ty > 0) box(g, f, o.x0 + fw, o.x1 - fw, ty - fw * .5f, ty + fw * .5f, w0, w1 + .006f, fc, paint, FRONT | TOP | UNDER);
    if (old) for (int k = 0; k < cols; k++) { float a = o.x0 + fw + cw * float(k), yt = ty > 0 ? ty : o.y1 - fw; box(g, f, a + .03f, a + cw - .03f, o.y0 + fw, o.y0 + fw + .045f, w0, w1 - .012f, fc, paint, FRONT | TOP); if (st == WOOD || st == LANDSHOVDING) box(g, f, a, a + cw, (o.y0 + yt) / 2 - .013f, (o.y0 + yt) / 2 + .013f, w0, w1 - .02f, fc, paint, FRONT | TOP | UNDER); }
    if (SNOW > 0 && !(isLow && (st == LANDSHOVDING || st == WOOD))) { const float in = -std::min(dd - .06f, .05f), mid = (in + .07f) / 2; drift(g, M, f.at(o.x0 - .04f, o.y0 - .006f, mid), f.at(o.x1 + .04f, o.y0 - .006f, mid), norm(f.at(0, 0, 1) - f.at(0, 0, 0)), (.07f - in) / 2, .25f, uint32_t(o.x0 * 977 + o.y0 * 131) + w.seed * 7919u); }
    // Sill of bent sheet metal, and a surround where the style has one.
    box(g, f, o.x0 - .05f, o.x1 + .05f, o.y0 - .035f, o.y0 - .004f, -dd * .5f, .07f, st == MODERN ? V3{.1f, .1f, .105f} : V3{.33f, .33f, .32f}, tin);
    if (st == STONE || st == WOOD || (st == LANDSHOVDING && !isLow)) { float b = st == STONE ? .15f : .1f, z = st == STONE ? .055f : .028f; uint16_t tm = st == STONE ? M.stone() : M("trim boards", {.rough = .6f});
      for (int s = 0; s < 2; s++) box(g, f, s ? o.x1 : o.x0 - b, s ? o.x1 + b : o.x0, o.y0, o.y1, 0, z, trim, tm, FRONT | LEFT | RIGHT); box(g, f, o.x0 - b, o.x1 + b, o.y1, o.y1 + b * 1.2f, 0, z, trim, tm);
      if (st == STONE) { box(g, f, o.x0 - b - .06f, o.x1 + b + .06f, o.y1 + b * 1.2f, o.y1 + b * 1.2f + .09f, 0, .16f, trim, tm); box(g, f, o.x0 - b, o.x1 + b, o.y0 - .13f, o.y0 - .035f, 0, .05f, trim, tm); } }
    else if (!brick && (st == PLAIN || st == LAMELLA)) { const V3 pale = c * 1.14f; const uint16_t pm = M.plaster(); for (int s = 0; s < 2; s++) box(g, f, s ? o.x1 : o.x0 - .09f, s ? o.x1 + .09f : o.x0, o.y0, o.y1 + .09f, 0, .016f, pale, pm, FRONT | (s ? RIGHT : LEFT)); box(g, f, o.x0, o.x1, o.y1, o.y1 + .09f, 0, .016f, pale, pm, FRONT | UNDER); }
    else if (brick) { V3 h = c * .8f; box(g, f, o.x0, o.x1, o.y1, o.y1 + .24f, 0, .012f, h, M("soldier course", {.rough = .85f, .layer = M.layer("brick_b"), .scale = 1.1f, .flags = F_TURN})); }
  }
  if (st == MODERN && seed < .75f && open.size() > 3) { // panels: a joint between every two, a thin metal edge over and under each row of windows
    const uint16_t gap = M("panel joint", {.rough = .8f}); std::vector<float> xs, tops, feet; for (auto& o : open) { xs.push_back(o.x0); tops.push_back(o.y1); feet.push_back(o.y0); }
    auto once = [](std::vector<float>& q) { std::sort(q.begin(), q.end()); q.erase(std::unique(q.begin(), q.end(), [](float a, float b) { return b - a < .2f; }), q.end()); }; once(xs); once(tops); once(feet);
    for (size_t k = 1; k < xs.size(); k += 2) { float x = xs[k] - .06f; if (inside(x, 1) && inside(x, w.H - .3f)) box(g, f, x - .011f, x + .011f, .1f, w.H - .12f, -.005f, .004f, c * .22f, gap); }
    for (auto* rows2 : {&tops, &feet}) for (float y : *rows2) if (y > .6f && inside(.05f, y) && inside(w.L - .05f, y)) { const float e = rows2 == &tops ? y + .01f : y - .06f; box(g, f, 0, w.L, e, e + .05f, 0, .05f, V3{.3f, .3f, .29f}, tin); }
  }
  if (full && !brick && (st == LANDSHOVDING || st == WOOD) && w.L > 1.5f) { // wooden boards stand out from the wall: lapped ones, or upright ones with a batten over each joint
    const float from = std::max(yb, .42f) + .06f, end = w.H - .23f, L = w.L; const bool lapped = w.seed % 3 == 0; uint32_t dice = uint32_t(w.seed) * 7919u + uint32_t(L * 100); auto tone = [&] { dice = dice * 1664525u + 1013904223u; return c * (.93f + .14f * float(dice >> 16) / 65536); };
    // The free pieces of a line between a and b, beside the windows and their surrounds, and only where there is a wall.
    auto free = [&](bool upright, float at, float half, float a, float b, auto&& put) { std::vector<std::array<float, 2>> cut; for (auto& o : open) { const float m = .1f; const float p0 = upright ? o.x0 - m : o.y0 - .04f, p1 = upright ? o.x1 + m : o.y1 + m * 1.2f; if (at + half > p0 && at - half < p1) cut.push_back(upright ? std::array<float, 2>{o.y0 - .04f, o.y1 + m * 1.2f} : std::array<float, 2>{o.x0 - m, o.x1 + m}); }
      std::sort(cut.begin(), cut.end()); cut.push_back({b, b}); for (auto& q : cut) { const float e = std::min(q[0], b); if (e - a > .03f) { auto in = [&](float t) { return upright ? inside(at, t) : inside(t, at); }; if (in(a + .01f) && in(e - .01f)) put(a, e); } a = std::max(a, q[1]); } };
    if (lapped) { const int n = std::max(1, int((end - from) / .165f)); const float h = (end - from) / float(n);
      for (int k = 0; k < n; k++) { const float y = from + h * float(k); const V3 col = tone(); free(false, y + h / 2, h / 2, .0f, L, [&](float a, float b) { quad(f.at(a, y, .026f), f.at(b, y, .026f), f.at(b, y + h, .006f), f.at(a, y + h, .006f), col, base); quad(f.at(a, y, .002f), f.at(b, y, .002f), f.at(b, y, .026f), f.at(a, y, .026f), col * .8f, base); }); } }
    else { const int n = std::max(1, int(L / .19f)); const float step = L / float(n);
      for (int k = 0; k <= n; k++) { const float x = std::clamp(step * float(k), .025f, L - .025f); const V3 col = tone(); free(true, x, .024f, from, end, [&](float a, float b) { box(g, f, x - .023f, x + .023f, a, b, 0, .022f, col, base, FRONT | LEFT | RIGHT); }); } }
    const uint16_t tm = M("trim boards", {.rough = .6f}); if (yb > 0 && inside(.05f, yb) && inside(L - .05f, yb)) { box(g, f, 0, L, yb - .1f, yb + .05f, 0, .05f, trim, tm); box(g, f, 0, L, yb + .05f, yb + .065f, 0, .1f, {.3f, .3f, .29f}, tin); drift(g, M, f.at(.02f, yb + .064f, .05f), f.at(L - .02f, yb + .064f, .05f), norm(f.at(0, 0, 1) - f.at(0, 0, 0)), .05f, .35f, w.seed * 131u + 5u); } // a ledge between stone and wood
    if (yb > 0) for (int k = 2; k < w.floors; k++) { const float y = yb + float(k - 1) * (w.H - yb) / float(w.floors - 1); if (inside(.05f, y) && inside(L - .05f, y)) box(g, f, 0, L, y - .06f, y + .06f, 0, .034f, mix(c, trim, .6f), tm); }
    for (float x : {.0f, L - .13f}) if (inside(x + .06f, from + .2f) && inside(x + .06f, end - .1f)) box(g, f, x, x + .13f, from, end, 0, .032f, mix(c, trim, .6f), tm, FRONT | LEFT | RIGHT); // boards at the corners
  }
  if (st == STONE && w.floors > 3 && !open.empty()) { // balconies one above the other in a few bays, and a small pediment over every second window of the main floor
    std::map<int, std::vector<const Opening*>> bays; for (auto& o : open) if (o.kind == 0 && o.y0 > 3) bays[int((o.x0 + o.x1) * 2)].push_back(&o);
    const uint16_t iron = M("railing", {.rough = .5f, .metal = .3f}), slab = M.stone(); const V3 black{.03f, .032f, .035f}; int n = 0, every = 3 + w.seed % 3, from = 1 + w.seed / 5 % 2;
    for (auto& [key, col] : bays) { const int k = n++; float lowest = 1e9f, highest = 0; for (auto* o : col) { lowest = std::min(lowest, o->y0); highest = std::max(highest, o->y0); }
      for (auto* o : col) { const float m = (o->x0 + o->x1) / 2, hw = (o->x1 - o->x0) / 2 + .42f, y = o->y0 - .2f;
        if (k % every == from && o->y0 > lowest + .5f && o->y0 < highest - .5f && m - hw > .1f && m + hw < w.L - .1f) { const float D = .95f, R = 1.02f;
          box(g, f, m - hw, m + hw, y - .16f, y, 0, D, trim, slab); for (float s : {-1.f, 1.f}) box(g, f, m + s * hw * .7f - .07f, m + s * hw * .7f + .07f, y - .5f, y - .16f, 0, .5f, trim, slab);
          auto bar = [&](float u, float d) { if (full) box(g, f, u - .009f, u + .009f, y, y + R, d - .018f, d, black, iron, FRONT | LEFT | RIGHT); };
          for (float u = m - hw + .03f; u < m + hw; u += .115f) bar(u, D - .03f); for (float d = .1f; d < D - .05f; d += .115f) { bar(m - hw + .03f, d); bar(m + hw - .03f, d); }
          for (float h : {.1f, R}) { box(g, f, m - hw, m + hw, y + h - .02f, y + h + .02f, D - .06f, D - .01f, black, iron); for (float s : {-1.f, 1.f}) box(g, f, m + s * (hw - .03f) - .02f, m + s * (hw - .03f) + .02f, y + h - .02f, y + h + .02f, 0, D - .02f, black, iron); }
        } else if (full && o->y0 < lowest + .1f && k % 2 == 0) { const float b = o->y1 + .27f, W = hw - .12f; V3 A = f.at(m - W, b, .16f), B = f.at(m + W, b, .16f), C = f.at(m, b + .42f, .16f), a0 = f.at(m - W, b, 0), b0 = f.at(m + W, b, 0), c0 = f.at(m, b + .42f, 0);
          V3 t[3] = {A, B, C}, q[3] = {f.N, f.N, f.N}, cc[3] = {trim, trim, trim}; g.tri(t, q, cc, slab); quad(A, C, c0, a0, trim, slab); quad(C, B, b0, c0, trim, slab); } } }
  }
  // Along the whole wall: plinth, string course, cornice, gutter and downpipes. Only where the wall really reaches that high.
  float L = w.L; bool foot = inside(.05f, .3f) && inside(L - .05f, .3f), head = inside(.05f, w.H - .05f) && inside(L - .05f, w.H - .05f) && w.H > 2.3f;
  if (foot && L > 1.5f) {
    float x = 0; std::vector<Opening> doors; for (auto& o : open) if (o.y0 < .3f) doors.push_back(o); doors.push_back({L, L, 0, 0, 0}); float bottom = w.v[0]; for (float v : w.v) bottom = std::min(bottom, v);
    if (st != INDUSTRY && st != MODERN) for (auto& o : doors) { if (o.x0 - x > .05f) box(g, f, x, o.x0, bottom, st == STONE ? .7f : .42f, 0, .045f, {.24f, .225f, .21f}, M.plinth()); x = o.x1; }
  }
  if (head && L > 1.5f) {
    uint16_t cm = st == STONE || st == CHURCH ? M.stone() : M("trim boards", {.rough = .6f}); V3 cc = st == WOOD || st == LANDSHOVDING ? trim : st == STONE ? trim : c * .95f; float y = w.H;
    if (st == STONE) { box(g, f, -.04f, L + .04f, y - .75f, y - .62f, 0, .09f, cc, cm); box(g, f, -.1f, L + .1f, y - .36f, y - .24f, 0, .2f, cc, cm); box(g, f, -.18f, L + .18f, y - .24f, y - .1f, 0, .34f, cc, cm); box(g, f, -.24f, L + .24f, y - .1f, y + .02f, 0, .46f, cc, cm); if (full) for (float x = .3f; x < L - .2f; x += .62f) box(g, f, x, x + .2f, y - .5f, y - .24f, 0, .26f, cc, cm, FRONT | LEFT | RIGHT | UNDER); }
    else if (st == MODERN || st == INDUSTRY) box(g, f, 0, L, y - .12f, y + .03f, 0, .03f, {.1f, .1f, .105f}, tin);
    else { box(g, f, -.02f, L + .02f, y - .22f, y, 0, .1f, cc, cm); box(g, f, -.02f, L + .02f, y - .1f, y + .02f, .1f, .24f, {.2f, .19f, .18f}, tin); }
    if (st == STONE && w.floors > 2) { float g0 = std::min(4.f, w.H / float(w.floors) * 1.25f); box(g, f, 0, L, g0 - .14f, g0 + .04f, 0, .11f, cc, cm); box(g, f, 0, L, g0 + .04f, g0 + .07f, 0, .13f, {.3f, .3f, .29f}, tin); }
    if (full && L > 7 && foot && st != MODERN) for (float x : {.28f, L - .28f}) { V3 pc = st == STONE ? c * .7f : V3{.3f, .3f, .29f}; tube(g, f.at(x, .25f, .13f), f.at(x, y - .8f, .13f), .05f, 8, tin, pc); tube(g, f.at(x, y - .8f, .13f), f.at(x, y - .15f, .3f), .05f, 8, tin, pc); tube(g, f.at(x, .25f, .13f), f.at(x, .12f, .24f), .05f, 8, tin, pc); }
  }
}
