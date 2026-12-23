#include "options.h"
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <sstream>

float Options::num(const char* k, float d) const { auto i = find(k); return i == end() ? d : strtof(i->second.c_str(), nullptr); }
std::string Options::str(const char* k, const char* d) const { auto i = find(k); return i == end() ? d : i->second; }

Options commandLine(int argc, char** argv) {
  Options o; for (int i = 1; i < argc; i++) if (!strncmp(argv[i], "--", 2)) { bool v = i + 1 < argc && strncmp(argv[i + 1], "--", 2); o[argv[i] + 2] = v ? argv[i + 1] : "1"; if (v) i++; }
  return o;
}

std::vector<Options> readShots(const Options& base) {
  if (!base.count("shots")) return {base};
  std::vector<Options> all; std::ifstream f(base.at("shots")); if (!f) fprintf(stderr, "cannot read %s\n", base.at("shots").c_str());
  std::string line; std::stringstream only(base.str("only")); std::vector<std::string> pick; for (std::string p; std::getline(only, p, ',');) pick.push_back(p);
  while (std::getline(f, line)) {
    if (line.empty() || line[0] == '#') continue; std::istringstream in(line); std::string name, k, v; in >> name; if (!pick.empty() && std::find(pick.begin(), pick.end(), name) == pick.end()) continue;
    Options o; o["name"] = name; while (in >> k >> v) o[k] = v; for (auto& [a, b] : base) if (a != "out" && a != "keep") o[a] = b;
    o["out"] = (base.count("out") ? base.at("out") + "/" : "") + name + ".png"; if (base.count("keep")) o["keep"] = base.at("keep") + "/" + name + ".light"; all.push_back(o);
  }
  return all;
}

void applyCamera(const Options& o, Camera& c) {
  c = Camera{}; c.at[2] = -20; c.at[1] = 1;
  if (o.count("eye")) sscanf(o.at("eye").c_str(), "%f,%f,%f", c.eye, c.eye + 1, c.eye + 2);
  if (o.count("at")) sscanf(o.at("at").c_str(), "%f,%f,%f", c.at, c.at + 1, c.at + 2);
  c.focal = o.num("focal", 40); c.stop = o.num("stop", 2.8f); c.focus = o.num("focus", 0); c.roll = o.num("roll", 0) * float(M_PI) / 180;
}

void applyLook(const Options& o, const Env& e, Look& k) {
  memcpy(k.sunDir, e.sunDir, 12); memcpy(k.sunRad, e.sunRad, 12);
  k.wet = o.num("wet", 0); k.night = o.num("night", 0); k.lightScale = o.num("lights", 1); k.fog = o.num("fog", 0.00025f); k.fogHeight = o.num("fogheight", 0.012f); k.envScale = o.num("envscale", 1);
  k.snow = o.num("snow", 0); k.flakes = o.num("flakes", 0); if (o.count("trod")) sscanf(o.at("trod").c_str(), "%f,%f,%f,%f,%f", k.trod, k.trod + 1, k.trod + 2, k.trod + 3, k.trod + 4);
  // Turn the sky so that the sun comes from the bearing `sun` (degrees, 0 = north), as high as in the photo.
  float az = atan2f(k.sunDir[0], -k.sunDir[2]); k.envTurn = o.count("sun") ? az - o.num("sun", 0) * float(M_PI) / 180 : 0;
  float c = cosf(k.envTurn), q = sinf(k.envTurn), x = k.sunDir[0], z = k.sunDir[2]; k.sunDir[0] = x * c + z * q; k.sunDir[2] = -x * q + z * c;
  for (float& v : k.sunRad) v *= k.envScale * o.num("sunscale", 1);
  // A sun that has as good as set only costs rays.
  if (k.sunRad[1] * 2 * float(M_PI) * (1 - k.sunCos) < .1f) for (float& v : k.sunRad) v = 0;
}

void applyFilm(const Options& o, FilmLook& l) {
  FilmLook d; l.bloom = o.num("bloom", d.bloom); l.streak = o.num("streak", d.streak); l.ghosts = o.num("ghosts", d.ghosts); l.halation = o.num("halation", d.halation); l.fringe = o.num("fringe", d.fringe); l.soft = o.num("soft", d.soft);
  l.grain = o.num("grain", d.grain); l.vignette = o.num("vignette", d.vignette); l.contrast = o.num("contrast", d.contrast); l.saturation = o.num("saturation", d.saturation); l.warmth = o.num("warmth", d.warmth); l.seed = o.num("seed", 1);
}
