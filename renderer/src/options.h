// Settings by name, from the command line or a file of shots ("name key value key value"), and what they do.
#pragma once
#include "film.h"
#include "renderer.h"
#include <map>
#include <string>
#include <vector>

struct Options : std::map<std::string, std::string> {
  float num(const char* key, float fallback) const;
  std::string str(const char* key, const char* fallback = "") const;
};
Options commandLine(int argc, char** argv);
/// Every line of the file --shots, or the options themselves. What a line leaves out comes from `base`, which also wins where both speak.
std::vector<Options> readShots(const Options& base);
/// Camera, weather and the direction of the sun. `e` is the sky the renderer has.
void applyCamera(const Options& o, Camera& c);
void applyLook(const Options& o, const Env& e, Look& k);
void applyFilm(const Options& o, FilmLook& l);          // all but the exposure
