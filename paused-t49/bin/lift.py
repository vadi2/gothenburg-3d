"""lift.py out half px layer x,z... : photo with shadows lifted, no drawing"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
from PIL import Image
h,k=float(sys.argv[2]),float(sys.argv[3]); ims=[]
for a in sys.argv[5:]:
    x,z=map(float,a.split(',')); im=photo(x-h,z-h,x+h,z+h,k,sys.argv[4])
    import numpy as np
    from PIL import ImageFilter
    a=np.asarray(im).astype(float); g=a.mean(2,keepdims=True)
    L=np.asarray(Image.fromarray(g[...,0].astype('uint8')).filter(ImageFilter.MedianFilter(41)).filter(ImageFilter.GaussianBlur(5))).astype(float)[...,None]
    ims.append(Image.fromarray(np.clip(128+(a-L)*110/(L+12),0,255).astype('uint8')))
n=min(3,len(ims)); w=ims[0].width+4; o=Image.new('RGB',(w*n,w*((len(ims)+n-1)//n)))
for i,q in enumerate(ims): o.paste(q,(i%n*w,i//n*w))
o.save(sys.argv[1])
