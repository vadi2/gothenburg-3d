// Two-level bounding volume hierarchy, eight children per node, boxes in 8 bits per plane
// (after Ylitie, Karras & Laine, "Efficient Incoherent Ray Traversal on GPUs Through Compressed Wide BVHs", 2017).
#pragma once
#include "scene.h"
#include <vector>

struct Node8 { uint32_t w[20]; };            // see shaders/trace.wgsl
struct TriPos { float v0[3], e1[3], e2[3]; uint32_t mat; };
struct TriAttr { uint32_t n[3], uv[3], color; }; // color: the mean of the three corners
struct GpuInstance { float inv[12]; float fwd[12]; uint32_t root, tint, seed, pad; };

struct Bvh {
  std::vector<Node8> nodes;                  // the top level first
  std::vector<TriPos> tris;
  std::vector<TriAttr> attrs;
  std::vector<GpuInstance> instances;        // in the order of the top level's leaves
  float lo[3], hi[3];
  struct Place { uint32_t node = 0, nodeRoom = 0, tri = 0, tris = 0; float lo[3], hi[3]; }; std::vector<Place> places; uint32_t topRoom = 0; // where each mesh went
  /// After Scene::move: builds the meshes of walking people and the top level again, in place. Whatever changed is reported as ranges.
  struct Range { size_t first, count; }; struct Changes { std::vector<Range> nodes, tris; };
  Changes refresh(const Scene& s, int threads);
  void build(const Scene& s, int threads);
private:
  void top(const Scene& s);
};
