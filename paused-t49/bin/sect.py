"""mean grey/colour across the bridge deck: sect.py x0 z0 x1 z1 half ; prints profile per 0.1 m along the line (averaged along)"""
import sys,math,numpy as np
sys.path.insert(0,'bin')
import subprocess
a=sys.argv[1:6]; subprocess.run(['python3','bin/along.py',*a,'20','/tmp/claude-0/s/646766523543/scratchpad/pic/_s%s.png'%sys.argv[6]],check=True)
from PIL import Image
im=np.asarray(Image.open('pic/_s%s.png'%sys.argv[6]).convert('RGB')).astype(float)[:,30:]
m=np.median(im,1); h=float(a[4])
for i in range(0,len(m),4):
    v=m[i:i+4].mean(0); print(f"{h-i/20-0.1:6.1f} {v[0]:4.0f}{v[1]:4.0f}{v[2]:4.0f} "+'#'*int((v.mean()-60)/3))
