#!/usr/bin/env bash
# Fetches the characters and clips that people.mjs poses, from Microsoft Rocketbox (MIT licence), and makes assets/people and their pictures.
#   renderer/tools/fetch-people.sh <new folder, about 1.3 GB>
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; dir="$1"
if [ ! -d "$dir/.git" ]; then
  git clone --filter=blob:none --no-checkout --depth 1 https://github.com/microsoft/Microsoft-Rocketbox "$dir"
fi
node -e '
  const s = require("fs").readFileSync(process.argv[1], "utf8");
  const people = [...s.matchAll(/\[\x27((?:Adults|Professions)\/\w+)\x27/g)].map((m) => m[1]), clips = [...new Set(s.match(/[fm]_(?:walk|idle|gestic|cell)_[\w-]+/g))];
  console.log("/LICENSE*");
  for (const p of people) { const n = p.split("/")[1]; console.log(`/Assets/Avatars/${p}/Export/${n}.fbx\n/Assets/Avatars/${p}/Textures/*.tga`); }
  for (const c of clips) console.log(`/Assets/Animations/all_animations_max_motextr_${/walk/.test(c) ? "xy" : "static"}/${c}.max.fbx`);
' "$here/people.mjs" > "$dir/.git/wanted"
git -C "$dir" sparse-checkout set --no-cone --stdin < "$dir/.git/wanted"
git -C "$dir" checkout
cd "$here/../.."
node renderer/tools/people.mjs "$dir/Assets" renderer/assets/people
python3 -I renderer/tools/people-textures.py "$dir/Assets" renderer/assets
