#!/bin/bash
# Builds the Linux programs for the download, inside a container with Ubuntu 22.04: build-linux.sh <wgpu> <glfw source> <out>
# They then start on every Linux from 2022 on. The last lines check that, and fail if something newer slipped in.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -qy --no-install-recommends clang-15 cmake ninja-build nlohmann-json3-dev libstb-dev zlib1g-dev \
  xorg-dev libwayland-dev libwayland-bin libxkbcommon-dev wayland-protocols pkg-config >/dev/null
cmake -S renderer -B "$3" -G Ninja -DCMAKE_C_COMPILER=clang-15 -DCMAKE_CXX_COMPILER=clang++-15 -DWGPU_DIR="$PWD/$1" -DGLFW_SOURCE="$PWD/$2"
ninja -C "$3"
for p in gbg-view gbg-render gbg-compile; do
  newest=$(objdump -T "$3/$p" | grep -oE 'GLIBC_[0-9.]+' | sort -Vu | tail -1)
  echo "$p needs $newest"
  [ "$(printf '%s\nGLIBC_2.35\n' "$newest" | sort -V | tail -1)" = GLIBC_2.35 ]
done
chmod -R a+rwX "$3"
