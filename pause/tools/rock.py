import struct,sys,zlib,gzip
b=open('public/data/bare-rock.bin','rb').read()
for f in (gzip.decompress,zlib.decompress,lambda q:zlib.decompress(q,-15),lambda q:q):
    try: b=f(b);break
    except Exception: pass
x0,z0,c,r=struct.unpack('<4i',b[:16]); print(x0,z0,c,r,len(b))
C=6
for a in sys.argv[1:]:
    cx,cz,w,h=map(float,a.split(',')); print(a)
    for z in range(int((cz-h-z0)//C),int((cz+h-z0)//C)):
        s=''
        for x in range(int((cx-w-x0)//C),int((cx+w-x0)//C)):
            i=z*c+x; v=(b[16+i//2]>>4*(i&1))&15 if len(b)<c*r else b[16+i]; s+='%x'%min(v,15) if v else '.'
        print('%6d'%(z*C+z0),s)
