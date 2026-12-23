// Tiny lamps, such as strings of lights in a tree: smaller than a pixel, they would twinkle and need thousands of rays. Each is drawn as the
// lens images it (a point, or an oval disc when out of focus), if one ray from the eye finds it.
#pragma once
#include "renderer.h"
#include <vector>

/// Adds the sparks to a picture (w * h * 3), as seen by the renderer's camera now, times `weight`.
void addSparks(Renderer& r, const std::vector<Spark>& sparks, std::vector<float>& rgb, float weight);
/// For the live picture: lamps that look smaller than a few pixels, as sparks. Its smoothing of edges would swallow them.
std::vector<Spark> beacons(const Globals& u, const std::vector<Light>& lights, uint32_t width);
