// A camera path: moments in a text file, joined by smooth curves. "t 0 eye x,y,z at x,y,z focal 35 focus 60 roll 0 sun 216 wet 1 ..."
#pragma once
#include "options.h"

struct Flight {
  struct Key { float t; Options o; };
  std::vector<Key> keys; Options base;             // base: what the line "all ..." says for the whole flight
  bool load(const std::string& path);
  float length() const { return keys.empty() ? 0 : keys.back().t; }
  /// Every number (or list of numbers) in between, as if somebody had written it down for this moment.
  Options at(float t) const;
};
