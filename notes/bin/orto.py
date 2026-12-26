"""orto.py x0 z0 x1 z1 px_per_m out.png [layer] : aerial photo in game metres; draws osm/base if asked"""
import sys,math,urllib.request,io
from PIL import Image
O=(11.9668,57.7072);ML=111320.0;MX=ML*math.cos(math.radians(O[1]))
def photo(x0,z0,x1,z1,k,layer='orto_2025'):
    w,h=round((x1-x0)*k),round((z1-z0)*k)
    out=Image.new('RGB',(w,h)); S=2000
    for i in range(0,w,S):
        for j in range(0,h,S):
            a,b=min(w,i+S),min(h,j+S)
            bb=(O[0]+(x0+i/k)/MX,O[1]-(z0+b/k)/ML,O[0]+(x0+a/k)/MX,O[1]-(z0+j/k)/ML)
            u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers={layer}&styles=&crs=CRS:84&format=image/jpeg&width={a-i}&height={b-j}&bbox="+','.join(f'{v:.8f}' for v in bb)
            d=urllib.request.urlopen(u,timeout=60).read()
            out.paste(Image.open(io.BytesIO(d)).convert('RGB'),(i,j))
    return out
if __name__=='__main__':
    a=sys.argv; photo(*map(float,a[1:6]),*a[7:8]).save(a[6])
