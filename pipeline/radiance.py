import numpy as np


def read(p):
    """A Radiance .hdr file as an array of light, height x width x 3."""
    b=open(p,'rb').read(); i=b.index(b'\n\n')+2; j=b.index(b'\n',i); s=b[i:j].split(); assert s[0]==b'-Y'; h,w=int(s[1]),int(s[3]); p=j+1
    a=np.frombuffer(b,np.uint8); out=np.empty((h,w,4),np.uint8)
    for y in range(h):
        assert a[p]==2 and a[p+1]==2; p+=4
        for c in range(4):
            x=0; row=out[y,:,c]
            while x<w:
                n=int(a[p])
                if n>128: n-=128; row[x:x+n]=a[p+1]; p+=2
                else: row[x:x+n]=a[p+1:p+1+n]; p+=1+n
                x+=n
    e=out[...,3:].astype(np.float32)
    return out[...,:3].astype(np.float32)*np.exp2(e-136)
