# getparts.sh <run id>...: fetches frames not here yet
cd /tmp/claude-0/s/504850501831/scratchpad
for r in "$@"; do gh api "repos/vadi2/gothenburg-3d/actions/runs/$r/artifacts?per_page=100" --jq '.artifacts[]|select(.name|startswith("frames-"))|"\(.id) \(.name)"' | while read i n; do [ -d parts/$n ] && continue; mkdir -p parts/$n; gh api repos/vadi2/gothenburg-3d/actions/artifacts/$i/zip > dl/$n.zip && unzip -qo dl/$n.zip -d parts/$n && rm dl/$n.zip && echo "$n $(ls parts/$n | wc -l)"; done; done
