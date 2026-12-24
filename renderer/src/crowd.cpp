// People who walk while somebody watches. The processor only says where each of them is; the graphics card does the rest (shaders/crowd.wgsl).
#include "renderer.h"
#include <algorithm>
#include <cmath>
#include <cstring>

void Renderer::setCrowd(const Scene& s) {
  crowd = {}; if (s.actors.empty() || s.actors[0].bend == 0) { moves = g.buffer("moves", (s.actors.size() + 1) * 16, WGPUBufferUsage_Storage); return; }
  std::vector<uint32_t> corners, list, box; std::vector<std::vector<uint32_t>> levels; uint32_t boxes = 0;
  for (uint32_t k = 0; k < s.actors.size(); k++) {
    const Actor& a = s.actors[k]; if (!a.phases) continue; const uint32_t mesh = s.instances[a.instance].mesh; Bvh::Place& p = bvh.places[mesh]; const uint32_t me = uint32_t(crowd.walkers.size());
    crowd.walkers.push_back({0, 0, 0, uint32_t(corners.size() / 4), p.tri, p.node, boxes, 0}); crowd.actor.push_back(k);
    for (uint32_t t : bvh.order[mesh]) { for (uint32_t c = 0; c < 3; c++) corners.push_back(s.index[s.meshes[mesh].firstIndex + t * 3 + c] - a.firstVert); corners.push_back(me); }
    // Level by level, as the tree was built.
    std::vector<uint32_t> now{p.node}; for (size_t deep = 0; !now.empty(); deep++) { if (levels.size() <= deep) levels.emplace_back(); std::vector<uint32_t> next;
      for (uint32_t n : now) { levels[deep].insert(levels[deep].end(), {n, me}); boxes = std::max(boxes, crowd.walkers[me].box + n - p.node + 1); const uint32_t* w = bvh.nodes[n].w; uint32_t c = w[4]; for (int b = 0; b < 8; b++) if (w[3] >> (24 + b) & 1) next.push_back(c++); } now = next; }
    // The box for the top level holds every moment of the step.
    for (int c = 0; c < 3; c++) { p.lo[c] = 1e30f; p.hi[c] = -1e30f; } for (size_t v = 0; v < size_t(a.phases) * a.vertCount; v++) for (int c = 0; c < 3; c++) { p.lo[c] = std::min(p.lo[c], s.morph[a.firstMorph + v].p[c]); p.hi[c] = std::max(p.hi[c], s.morph[a.firstMorph + v].p[c]); }
  }
  const auto ST = WGPUBufferUsage_Storage; moves = g.buffer("moves", (s.actors.size() + 1) * 16, ST); if (crowd.walkers.empty()) return;
  auto part = [&](size_t first, size_t count) { uint32_t groups = uint32_t((count + 63) / 64), x = std::min(groups, 256u), u[4] = {uint32_t(first), uint32_t(count), x * 64, 0}; crowd.parts.push_back({g.buffer("part", 16, WGPUBufferUsage_Uniform, u), x, (groups + x - 1) / x}); };
  part(0, corners.size() / 4); for (size_t l = levels.size(); l-- > 0;) { part(list.size() / 2, levels[l].size() / 2); list.insert(list.end(), levels[l].begin(), levels[l].end()); }
  auto full = [&](const char* name, const void* d, size_t bytes) { return g.buffer(name, bytes, ST, d); };
  WGPUBuffer bWalkers = crowd.where = g.buffer("walkers", crowd.walkers.size() * sizeof(Crowd::Walker), ST), bMoments = full("moments", s.morph.data(), s.morph.size() * sizeof(Moment)), bCorners = full("corners", corners.data(), corners.size() * 4), bBoxes = g.buffer("boxes", uint64_t(boxes) * 32, ST), bList = full("nodes to fit", list.data(), list.size() * 4);
  auto m = g.shader("crowd", shaderSource("crowd.wgsl")); crowd.bend = g.compute("bend", m, "bend"); crowd.refit = g.compute("refit", m, "refit");
  for (size_t i = 0; i < crowd.parts.size(); i++) { auto& p = crowd.parts[i]; auto lay = wgpuComputePipelineGetBindGroupLayout(i ? crowd.refit : crowd.bend, 0);
    p.group = i ? bindGroup(g, lay, {{0, p.size}, {1, bWalkers}, {4, bTris}, {6, bNodes}, {7, bBoxes}, {8, bList}}) : bindGroup(g, lay, {{0, p.size}, {1, bWalkers}, {2, bMoments}, {3, bCorners}, {4, bTris}, {5, bAttrs}}); wgpuBindGroupLayoutRelease(lay); }
}

void Renderer::walk(Scene& s, float t) {
  if (s.actors.empty() || s.actors[0].bend == 0) return; std::vector<float> d((s.actors.size() + 1) * 4); auto at = [&](size_t k, int c) { return s.instances[s.actors[k].instance].m[c * 4 + 3]; };
  for (size_t k = 0; k < s.actors.size(); k++) for (int c = 0; c < 3; c++) d[(k + 1) * 4 + size_t(c)] = -at(k, c);
  s.move(t, home, false); drive(s); for (size_t k = 0; k < s.actors.size(); k++) for (int c = 0; c < 3; c++) d[(k + 1) * 4 + size_t(c)] += at(k, c);
  g.write(moves, d.data(), d.size() * 4); bvh.shift(s); g.write(bNodes, bvh.nodes.data(), bvh.topNodes * sizeof(Node8)); for (uint32_t p : bvh.slots) g.write(bInst, &bvh.instances[p], sizeof(GpuInstance), p * sizeof(GpuInstance));
  if (crowd.walkers.empty()) return;
  for (size_t i = 0; i < crowd.walkers.size(); i++) { const Actor& a = s.actors[crowd.actor[i]]; auto& w = crowd.walkers[i]; float c = a.start + a.speed * t / a.metres; c = (c - floorf(c)) * float(a.phases); uint32_t p = std::min(uint32_t(c), a.phases - 1); w.a = a.firstMorph + p * a.vertCount; w.b = a.firstMorph + (p + 1) % a.phases * a.vertCount; w.u = c - float(p); }
  g.write(crowd.where, crowd.walkers.data(), crowd.walkers.size() * sizeof(Crowd::Walker));
  WGPUCommandEncoder e = wgpuDeviceCreateCommandEncoder(g.device, nullptr); auto p = wgpuCommandEncoderBeginComputePass(e, nullptr);
  for (size_t i = 0; i < crowd.parts.size(); i++) { if (i < 2) wgpuComputePassEncoderSetPipeline(p, i ? crowd.refit : crowd.bend); wgpuComputePassEncoderSetBindGroup(p, 0, crowd.parts[i].group, 0, nullptr); wgpuComputePassEncoderDispatchWorkgroups(p, crowd.parts[i].x, crowd.parts[i].y, 1); }
  wgpuComputePassEncoderEnd(p); auto c = wgpuCommandEncoderFinish(e, nullptr); wgpuQueueSubmit(g.queue, 1, &c); wgpuCommandBufferRelease(c); wgpuComputePassEncoderRelease(p); wgpuCommandEncoderRelease(e);
}
