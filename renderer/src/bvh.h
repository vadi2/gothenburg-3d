// Two-level bounding volume hierarchy, eight children per node, boxes in 8 bits per plane
// (after Ylitie, Karras & Laine, "Efficient Incoherent Ray Traversal on GPUs Through Compressed Wide BVHs", 2017).
#pragma once
#include "scene.h"
#include <vector>

struct Node8 { uint32_t w[20]; };            // see shaders/trace.wgsl
struct TriPos { float v0[3]; uint32_t mat; float e1[3]; uint32_t prim; float e2[3]; uint32_t pad; };
struct TriAttr { uint32_t n[3], uv[3], color[2]; }; // color: two of the three corners' mean and the colour spread are not worth it: [mean, spare]
struct GpuInstance { float inv[12]; float fwd[12]; uint32_t root, tint, seed, pad; };

struct Bvh {
  std::vector<Node8> nodes;                  // the top level first
  std::vector<TriPos> tris;
  std::vector<TriAttr> attrs;
  std::vector<GpuInstance> instances;        // in the order of the top level's leaves
  float lo[3], hi[3];
  void build(const Scene& s, int threads);
};
