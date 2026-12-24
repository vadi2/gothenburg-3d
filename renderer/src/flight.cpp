#include "flight.h"
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <sstream>

bool Flight::load(const std::string& path) {
  std::ifstream f(path); std::string line, k, v; if (!f) return false;
  while (std::getline(f, line)) {
    if (line.empty() || line[0] == '#') continue; std::istringstream in(line); Options o; if (line.rfind("all ", 0) == 0) { in >> k; while (in >> k >> v) base[k] = v; continue; }
    while (in >> k >> v) o[k] = v; if (o.count("t")) keys.push_back({o.num("t", 0), o});
  }
  // What a moment does not mention stays as it was.
  for (size_t i = 1; i < keys.size(); i++) for (auto& [a, b] : keys[i - 1].o) keys[i].o.try_emplace(a, b);
  return !keys.empty();
}

static std::vector<float> list(const std::string& s) { std::vector<float> v; const char* p = s.c_str(); while (*p) { char* e; float x = strtof(p, &e); if (e == p) return {}; v.push_back(x); p = *e == ',' ? e + 1 : e; if (*e && *e != ',') return {}; } return v; }

Options Flight::at(float t) const {
  Options o = base; if (keys.empty()) return o; size_t i = 0; while (i + 2 < keys.size() && keys[i + 1].t <= t) i++;
  size_t j = std::min(i + 1, keys.size() - 1); const Key &a = keys[i], &b = keys[j]; float span = std::max(b.t - a.t, 1e-3f), x = i == j ? 0 : std::clamp((t - a.t) / span, 0.f, 1.f);
  for (auto& [k, v] : a.o) {
    o[k] = v; auto n = b.o.find(k); if (k == "t" || n == b.o.end()) continue; auto p1 = list(v), p2 = list(n->second); if (p1.empty() || p1.size() != p2.size()) continue;
    // Hermite curve; the slope at each moment comes from its neighbours, also when they are unevenly spaced.
    auto slope = [&, &k = k](size_t m, size_t c, float here) { if (m == 0 || m + 1 == keys.size()) return 0.f; auto l = list(keys[m - 1].o.at(k)), r = list(keys[m + 1].o.at(k)); float dl = keys[m].t - keys[m - 1].t, dr = keys[m + 1].t - keys[m].t; if (l.size() <= c || r.size() <= c) return 0.f; float sl = (here - l[c]) / dl, sr = (r[c] - here) / dr; return (sl * dr + sr * dl) / (dl + dr); };
    std::string s; float x2 = x * x, x3 = x2 * x; for (size_t c = 0; c < p1.size(); c++) {
      float y = (2 * x3 - 3 * x2 + 1) * p1[c] + (x3 - 2 * x2 + x) * span * slope(i, c, p1[c]) + (3 * x2 - 2 * x3) * p2[c] + (x3 - x2) * span * slope(j, c, p2[c]); char q[40]; snprintf(q, sizeof q, "%s%.5f", c ? "," : "", y); s += q; }
    o[k] = s;
  }
  return o;
}
