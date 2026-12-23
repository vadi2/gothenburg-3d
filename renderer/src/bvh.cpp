#include "bvh.h"
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <functional>
#include <limits>
#ifndef __EMSCRIPTEN__
#include <thread>
#endif

namespace {
struct Box {
  float lo[3] = {1e30f, 1e30f, 1e30f}, hi[3] = {-1e30f, -1e30f, -1e30f};
  void add(const float* p) { for (int k = 0; k < 3; k++) { lo[k] = std::min(lo[k], p[k]); hi[k] = std::max(hi[k], p[k]); } }
  void add(const Box& b) { for (int k = 0; k < 3; k++) { lo[k] = std::min(lo[k], b.lo[k]); hi[k] = std::max(hi[k], b.hi[k]); } }
  float area() const { float x = hi[0] - lo[0], y = hi[1] - lo[1], z = hi[2] - lo[2]; return x < 0 ? 0 : x * y + y * z + z * x; }
};
struct Node2 { Box b; uint32_t left = 0, right = 0, first = 0, count = 0; };
constexpr int LEAF = 3, BINS = 16;

// Binary tree by binned surface area heuristic. `boxes` are the primitives; `order` is permuted.
struct Builder {
  const std::vector<Box>& boxes; std::vector<uint32_t> order; std::vector<Node2> nodes;
  explicit Builder(const std::vector<Box>& b) : boxes(b), order(b.size()) {
    for (size_t i = 0; i < order.size(); i++) order[i] = uint32_t(i);
    nodes.reserve(b.size() * 2);
    nodes.push_back({}); split(0, 0, uint32_t(b.size()));
  }
  void split(uint32_t root, uint32_t first0, uint32_t count0) {
    struct Job { uint32_t node, first, count; };
    std::vector<Job> stack{{root, first0, count0}};
    while (!stack.empty()) {
      auto [ni, first, count] = stack.back(); stack.pop_back();
      Box b, c;
      for (uint32_t i = first; i < first + count; i++) { const Box& x = boxes[order[i]]; b.add(x); float m[3]; for (int k = 0; k < 3; k++) m[k] = 0.5f * (x.lo[k] + x.hi[k]); c.add(m); }
      nodes[ni].b = b; nodes[ni].first = first; nodes[ni].count = count;
      if (count <= 1) continue;
      float best = 1e30f; int axis = -1, at = 0;
      for (int k = 0; k < 3; k++) {
        float w = c.hi[k] - c.lo[k]; if (w <= 0) continue;
        Box bin[BINS]; int n[BINS] = {};
        float s = BINS / w * 0.9999f;
        for (uint32_t i = first; i < first + count; i++) { const Box& x = boxes[order[i]]; int q = std::min(BINS - 1, int((0.5f * (x.lo[k] + x.hi[k]) - c.lo[k]) * s)); bin[q].add(x); n[q]++; }
        float right[BINS]; Box r; int rn = 0;
        for (int q = BINS - 1; q > 0; q--) { r.add(bin[q]); rn += n[q]; right[q] = rn ? r.area() * rn : 1e30f; }
        Box l; int ln = 0;
        for (int q = 1; q < BINS; q++) { l.add(bin[q - 1]); ln += n[q - 1]; if (!ln || ln == int(count)) continue; float cost = l.area() * ln + right[q]; if (cost < best) { best = cost; axis = k; at = q; } }
      }
      if (count <= LEAF && (axis < 0 || best + b.area() * 1.2f >= b.area() * count)) continue;
      uint32_t mid;
      if (axis < 0) mid = first + count / 2;
      else {
        float s = BINS / (c.hi[axis] - c.lo[axis]) * 0.9999f;
        mid = uint32_t(std::partition(order.begin() + first, order.begin() + first + count, [&](uint32_t i) { const Box& x = boxes[i]; return std::min(BINS - 1, int((0.5f * (x.lo[axis] + x.hi[axis]) - c.lo[axis]) * s)) < at; }) - order.begin());
      }
      uint32_t l = uint32_t(nodes.size()); nodes.push_back({}); nodes.push_back({});
      nodes[ni].left = l; nodes[ni].right = l + 1; nodes[ni].count = 0;
      stack.push_back({l, first, mid - first}); stack.push_back({l + 1, mid, first + count - mid});
    }
  }
};

/// Writes the boxes of a node's children, 8 bits per side and rounded outwards; the rest of the node stays.
void fit(Node8& o, const Box& box, const Box* kid, uint32_t used) {
  int e[3]; uint8_t q8[6][8] = {};
  for (int k = 0; k < 3; k++) {
    float w = std::max(box.hi[k] - box.lo[k], 1e-6f);
    e[k] = (int)ceilf(log2f(w / 255.f)); while (ldexpf(255.f, e[k]) < w) e[k]++;
    const float sc = ldexpf(1.f, e[k]);
    for (int s = 0; s < 8; s++) if (used >> s & 1) {
      int lo = std::clamp((int)floorf((kid[s].lo[k] - box.lo[k]) / sc), 0, 255), hi = std::clamp((int)ceilf((kid[s].hi[k] - box.lo[k]) / sc), 0, 255);
      while (lo > 0 && box.lo[k] + lo * sc > kid[s].lo[k]) lo--;
      while (hi < 255 && box.lo[k] + hi * sc < kid[s].hi[k]) hi++;
      q8[k][s] = uint8_t(lo); q8[k + 3][s] = uint8_t(hi);
    }
  }
  memcpy(o.w, box.lo, 12); o.w[3] = (o.w[3] & 0xff000000u) | uint32_t(e[0] & 255) | uint32_t(e[1] & 255) << 8 | uint32_t(e[2] & 255) << 16;
  for (int k = 0; k < 6; k++) memcpy(o.w + 8 + 2 * k, q8[k], 8);
}

// Collapse to eight children by always opening the child with the largest surface. `out` primitives are renumbered
// into leaf order; node and primitive numbers are relative to this tree and get their offset later.
struct Wide {
  std::vector<Node8> nodes; std::vector<uint32_t> prims;
  explicit Wide(const Builder& b) {
    nodes.push_back({});
    struct Job { uint32_t src, dst; };
    std::vector<Job> queue{{0, 0}};
    for (size_t q = 0; q < queue.size(); q++) {
      auto [src, dst] = queue[q];
      uint32_t kids[8]; int n = 0;
      if (b.nodes[src].count) kids[n++] = src; else { kids[n++] = b.nodes[src].left; kids[n++] = b.nodes[src].right; }
      while (n < 8) {
        int pick = -1; float big = -1;
        for (int i = 0; i < n; i++) if (!b.nodes[kids[i]].count && b.nodes[kids[i]].b.area() > big) { big = b.nodes[kids[i]].b.area(); pick = i; }
        if (pick < 0) break;
        uint32_t k = kids[pick]; kids[pick] = b.nodes[k].left; kids[n++] = b.nodes[k].right;
      }
      const Box& box = b.nodes[src].b;
      // Slot order: a child in slot s should be the first one met by rays of octant s.
      int slotOf[8], taken[8]; for (int i = 0; i < 8; i++) { slotOf[i] = -1; taken[i] = -1; }
      for (int round = 0; round < n; round++) {
        float bestCost = 1e30f; int bi = -1, bs = -1;
        for (int i = 0; i < n; i++) if (slotOf[i] < 0) for (int s = 0; s < 8; s++) if (taken[s] < 0) {
          const Box& c = b.nodes[kids[i]].b; float cost = 0;
          for (int k = 0; k < 3; k++) { float d = 0.5f * (c.lo[k] + c.hi[k]) - 0.5f * (box.lo[k] + box.hi[k]); cost += (s >> k & 1) ? -d : d; }
          if (cost < bestCost) { bestCost = cost; bi = i; bs = s; }
        }
        slotOf[bi] = bs; taken[bs] = bi;
      }
      Node8 o{}; Box in8[8]; uint32_t used = 0; for (int s = 0; s < 8; s++) if (taken[s] >= 0) { in8[s] = b.nodes[kids[taken[s]]].b; used |= 1u << s; } fit(o, box, in8, used);
      uint32_t imask = 0; uint32_t childBase = uint32_t(nodes.size()), primBase = uint32_t(prims.size()), primAt = 0;
      uint8_t meta[8] = {};
      for (int s = 0; s < 8; s++) {
        if (taken[s] < 0) continue;
        const Node2& c = b.nodes[kids[taken[s]]];
        if (c.count) {
          meta[s] = uint8_t((c.count == 1 ? 1 : c.count == 2 ? 3 : 7) << 5 | primAt);
          for (uint32_t i = 0; i < c.count; i++) prims.push_back(b.order[c.first + i]);
          primAt += c.count;
        } else {
          imask |= 1u << s; meta[s] = uint8_t(1 << 5 | (24 + s));
          queue.push_back({kids[taken[s]], uint32_t(nodes.size())}); nodes.push_back({});
        }
      }
      o.w[3] |= imask << 24;
      o.w[4] = childBase; o.w[5] = primBase;
      memcpy(o.w + 6, meta, 8);
      nodes[dst] = o;
    }
  }
};

void invert(const float* m, float* o) {
  float a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
  float A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C, r = det ? 1 / det : 0;
  float n[9] = {A * r, (c * h - b * i) * r, (b * f - c * e) * r, B * r, (a * i - c * g) * r, (c * d - a * f) * r, C * r, (b * g - a * h) * r, (a * e - b * d) * r};
  for (int k = 0; k < 3; k++) { for (int j = 0; j < 3; j++) o[k * 4 + j] = n[k * 3 + j]; o[k * 4 + 3] = -(n[k * 3] * m[3] + n[k * 3 + 1] * m[7] + n[k * 3 + 2] * m[11]); }
}
} // namespace

struct Part { std::vector<Node8> nodes; std::vector<TriPos> tris; std::vector<TriAttr> attrs; std::vector<uint32_t> prims; Box box; };
static Part buildMesh(const Scene& s, const Mesh& m) {
  Part out; std::vector<Box> boxes(m.triCount);
  for (uint32_t t = 0; t < m.triCount; t++) { for (int c = 0; c < 3; c++) boxes[t].add(s.verts[s.index[m.firstIndex + t * 3 + c]].p); out.box.add(boxes[t]); }
  if (!m.triCount) return out;
  Builder b(boxes); Wide w(b);
  out.nodes = std::move(w.nodes); out.tris.resize(w.prims.size()); out.attrs.resize(w.prims.size());
  for (size_t i = 0; i < w.prims.size(); i++) {
    uint32_t t = w.prims[i], at = m.firstIndex + t * 3;
    const Vertex *a = &s.verts[s.index[at]], *q = &s.verts[s.index[at + 1]], *r = &s.verts[s.index[at + 2]];
    TriPos& p = out.tris[i]; TriAttr& x = out.attrs[i];
    for (int k = 0; k < 3; k++) { p.v0[k] = a->p[k]; p.e1[k] = q->p[k] - a->p[k]; p.e2[k] = r->p[k] - a->p[k]; }
    x.mat = s.triMat[at / 3]; const uint32_t f = s.materials[x.mat].flags, kind = s.materials[x.mat].kind; if (f & F_CUTOUT) x.mat |= 0x10000; if (kind == M_GLASS) x.mat |= 0x20000; if (kind == M_SMOKE) x.mat |= 0x40000; // what the traversal has to know
    x.n[0] = a->n; x.n[1] = q->n; x.n[2] = r->n; x.uv[0] = a->uv; x.uv[1] = q->uv; x.uv[2] = r->uv;
    uint32_t c = 0; for (int k = 0; k < 32; k += 8) c |= ((a->color >> k & 255) + (q->color >> k & 255) + (r->color >> k & 255) + 1) / 3 << k;
    x.color = c;
  }
  out.prims = std::move(w.prims); return out;
}

/// f(0) .. f(n - 1), spread over the processor's cores; alone in the browser, which has no threads here.
template <class F> static void spread(size_t n, int threads, F&& f) {
#ifndef __EMSCRIPTEN__
  std::atomic<size_t> next{0}; std::vector<std::thread> pool; auto work = [&] { for (size_t i; (i = next++) < n;) f(i); };
  for (int t = 1; t < threads && size_t(t) < n; t++) pool.emplace_back(work);
  work(); for (auto& t : pool) t.join();
#else
  for (size_t i = 0; i < n; i++) f(i);
#endif
}

void Bvh::build(const Scene& s, int threads) {
  size_t nm = s.meshes.size(); std::vector<Part> parts(nm); places.assign(nm, {});
  std::vector<size_t> bySize(nm); for (size_t i = 0; i < nm; i++) bySize[i] = i;
  std::sort(bySize.begin(), bySize.end(), [&](size_t a, size_t b) { return s.meshes[a].triCount > s.meshes[b].triCount; });
  spread(nm, threads, [&](size_t i) { parts[bySize[i]] = buildMesh(s, s.meshes[bySize[i]]); });
  std::vector<bool> moves(nm); for (auto& a : s.actors) if (a.phases) moves[s.instances[a.instance].mesh] = true;
  order.assign(nm, {}); for (size_t i = 0; i < nm; i++) if (moves[i]) order[i] = parts[i].prims;
  for (size_t i = 0; i < nm; i++) { memcpy(places[i].lo, parts[i].box.lo, 12); memcpy(places[i].hi, parts[i].box.hi, 12); }
  topRoom = 0; top(s); topRoom = uint32_t(nodes.size()); if (!s.actors.empty()) { topRoom += topRoom / 2 + 64; nodes.resize(topRoom); }
  for (size_t i = 0; i < nm; i++) {
    Place& p = places[i]; p.node = uint32_t(nodes.size()); p.tri = uint32_t(tris.size()); p.tris = uint32_t(parts[i].tris.size()); p.nodeRoom = uint32_t(parts[i].nodes.size()); if (moves[i]) p.nodeRoom += p.nodeRoom / 3 + 16;
    for (auto& n : parts[i].nodes) { n.w[4] += p.node; n.w[5] += p.tri; nodes.push_back(n); } nodes.resize(p.node + p.nodeRoom);
    tris.insert(tris.end(), parts[i].tris.begin(), parts[i].tris.end()); attrs.insert(attrs.end(), parts[i].attrs.begin(), parts[i].attrs.end());
    parts[i] = {};
  }
  top(s);
}

static Box around(const float* m, const Bvh::Place& b) {
  Box w; for (int c = 0; c < 8; c++) { float p[3] = {c & 1 ? b.hi[0] : b.lo[0], c & 2 ? b.hi[1] : b.lo[1], c & 4 ? b.hi[2] : b.lo[2]}, q[3]; for (int k = 0; k < 3; k++) q[k] = m[k * 4] * p[0] + m[k * 4 + 1] * p[1] + m[k * 4 + 2] * p[2] + m[k * 4 + 3]; w.add(q); } return w;
}

/// The box of one node of the top level, from what is in it.
void Bvh::refit(uint32_t n) {
  Node8& o = nodes[n]; Box kid[8], all; uint32_t used = 0, next = o.w[4]; const uint8_t* meta = (const uint8_t*)(o.w + 6);
  for (int s = 0; s < 8; s++) { if (!meta[s]) continue; used |= 1u << s;
    if (o.w[3] >> (24 + s) & 1) { parent[next] = n; memcpy(kid[s].lo, &nodeBox[next * 6], 12); memcpy(kid[s].hi, &nodeBox[next * 6 + 3], 12); next++; }
    else for (uint32_t k = 0, c = meta[s] >> 5; c; c >>= 1, k++) { const uint32_t p = o.w[5] + (meta[s] & 31) + k; above[p] = n; kid[s].add(&leafBox[p * 6]); kid[s].add(&leafBox[p * 6 + 3]); }
    all.add(kid[s]); }
  fit(o, all, kid, used); memcpy(&nodeBox[n * 6], all.lo, 12); memcpy(&nodeBox[n * 6 + 3], all.hi, 12);
}

/// Everybody who walks has moved: only the branches that hold them change.
void Bvh::shift(const Scene& s) {
  std::vector<uint32_t> todo; for (size_t k = 0; k < s.actors.size(); k++) { if (s.actors[k].bend == 0) continue; const Instance& in = s.instances[s.actors[k].instance]; const uint32_t p = slots[k];
    memcpy(instances[p].fwd, in.m, 48); invert(in.m, instances[p].inv); const Box b = around(in.m, places[in.mesh]); memcpy(&leafBox[p * 6], b.lo, 12); memcpy(&leafBox[p * 6 + 3], b.hi, 12);
    for (uint32_t n = above[p];; n = parent[n]) { todo.push_back(n); if (!n) break; } }
  std::sort(todo.begin(), todo.end(), std::greater<>()); todo.erase(std::unique(todo.begin(), todo.end()), todo.end()); for (uint32_t n : todo) refit(n); // children have higher numbers than their parents
}

/// Top level over the instances. The first time, before the meshes have their places, only its size matters.
void Bvh::top(const Scene& s) {
  std::vector<Box> boxes; std::vector<uint32_t> which; std::vector<int> walks(s.instances.size(), -1); for (size_t k = 0; k < s.actors.size(); k++) if (s.actors[k].bend != 0) walks[s.actors[k].instance] = int(k);
  for (size_t i = 0; i < s.instances.size(); i++) {
    const Instance& in = s.instances[i]; const Place& b = places[in.mesh]; if (b.lo[0] > b.hi[0]) continue; Box w = around(in.m, b);
    if (walks[i] >= 0) { const Actor& a = s.actors[size_t(walks[i])]; for (int k = 0; k < 16; k++) { float o[3]; a.at(a.round() * float(k) / 16, o); for (float r : {-.6f, .6f}) { float p[3] = {o[0] + r, w.lo[1], o[1] + r}; w.add(p); } } } // sorted in with all the ground it covers
    boxes.push_back(w); which.push_back(uint32_t(i));
  }
  Builder b(boxes); Wide t(b);
  memcpy(lo, b.nodes[0].b.lo, 12); memcpy(hi, b.nodes[0].b.hi, 12);
  if (!topRoom) { nodes = std::move(t.nodes); return; }
  if (t.nodes.size() > topRoom) { fprintf(stderr, "no room for the top of the tree\n"); return; }
  std::copy(t.nodes.begin(), t.nodes.end(), nodes.begin()); instances.clear();
  for (uint32_t p : t.prims) {
    const Instance& in = s.instances[which[p]]; GpuInstance g{};
    memcpy(g.fwd, in.m, 48); invert(in.m, g.inv); g.root = places[in.mesh].node; g.tint = in.tint; g.seed = in.seed; g.actor = in.pad; instances.push_back(g);
  }
  slots.assign(s.actors.size(), 0); for (uint32_t p = 0; p < t.prims.size(); p++) if (walks[which[t.prims[p]]] >= 0) slots[size_t(walks[which[t.prims[p]]])] = p;
  leafBox.resize(t.prims.size() * 6); for (size_t p = 0; p < t.prims.size(); p++) { const Box& q = boxes[t.prims[p]]; memcpy(&leafBox[p * 6], q.lo, 12); memcpy(&leafBox[p * 6 + 3], q.hi, 12); }
  topNodes = uint32_t(t.nodes.size()); nodeBox.assign(topNodes * 6, 0); parent.assign(topNodes, 0); above.assign(t.prims.size(), 0); for (uint32_t n = topNodes; n-- > 0;) refit(n);
}

Bvh::Changes Bvh::refresh(const Scene& s, int threads) {
  Changes c; std::vector<uint32_t> which; for (auto& a : s.actors) if (a.phases) which.push_back(s.instances[a.instance].mesh);
  std::vector<Part> parts(which.size()); spread(which.size(), threads, [&](size_t i) { parts[i] = buildMesh(s, s.meshes[which[i]]); });
  for (size_t i = 0; i < which.size(); i++) {
    Place& p = places[which[i]]; Part& q = parts[i]; if (q.nodes.size() > p.nodeRoom || q.tris.size() != p.tris) { fprintf(stderr, "no room for somebody walking\n"); continue; }
    memcpy(p.lo, q.box.lo, 12); memcpy(p.hi, q.box.hi, 12); for (size_t k = 0; k < q.nodes.size(); k++) { q.nodes[k].w[4] += p.node; q.nodes[k].w[5] += p.tri; nodes[p.node + k] = q.nodes[k]; }
    std::copy(q.tris.begin(), q.tris.end(), tris.begin() + p.tri); std::copy(q.attrs.begin(), q.attrs.end(), attrs.begin() + p.tri); c.nodes.push_back({p.node, q.nodes.size()}); c.tris.push_back({p.tri, p.tris});
  }
  top(s); c.nodes.push_back({0, topRoom}); return c;
}
