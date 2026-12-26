import sys, pathlib
sys.path.insert(0, "/home/user/gothenburg-3d/pipeline")
import house_floors as F
F.AREAS = {k: v for k, v in F.AREAS.items() if k == "hisingen-west"}
F.main("/tmp/claude-0/s/774981112403/scratchpad/city", "public/data")
