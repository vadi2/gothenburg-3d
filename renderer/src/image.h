#pragma once
#include "renderer.h"
bool loadEnv(const std::string& path, Env& out);
bool loadTextureSets(const std::string& dir, const std::vector<std::string>& names, std::vector<TextureSet>& out);
bool writePng(const std::string& path, int w, int h, const uint8_t* rgb);
