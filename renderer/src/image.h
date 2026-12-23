#pragma once
#include "renderer.h"
bool loadEnv(const std::string& path, Env& out, const std::string& tint = ""); // tint "r,g,b": a filter before the sky
bool loadTextureSets(const std::string& dir, const std::vector<std::string>& names, std::vector<TextureSet>& out);
/// The two drawings of a scene (see Scene::atlas), ready for Renderer::setAtlas.
bool decodeAtlas(const std::vector<uint8_t>& png, Drawing& out);
/// Hangs the photographs of rooms below the drawn ones, as wide as those.
void addRooms(const std::vector<uint8_t>& jpeg, Drawing& rooms);
bool writePng(const std::string& path, int w, int h, const uint8_t* rgb);
