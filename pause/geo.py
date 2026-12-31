import math,sys,subprocess
def tm(lat,lon,lon0=12.0,fe=150000):
    a=6378137.0;f=1/298.257222101;k=1.0;e2=f*(2-f);n=f/(2-f);p=math.radians(lat);l=math.radians(lon-lon0)
    A=a/(1+n)*(1+n*n/4+n**4/64)
    s=math.sin(p);t=math.sinh(math.atanh(s)-math.sqrt(e2)*math.atanh(math.sqrt(e2)*s))
    xi=math.atan2(t,math.cos(l));et=math.atanh(math.sin(l)/math.sqrt(1+t*t))
    d=[n/2-2/3*n*n+5/16*n**3,13/48*n*n-3/5*n**3,61/240*n**3]
    E=et+sum(d[j]*math.cos(2*(j+1)*xi)*math.sinh(2*(j+1)*et) for j in range(3));N=xi+sum(d[j]*math.sin(2*(j+1)*xi)*math.cosh(2*(j+1)*et) for j in range(3))
    return fe+k*A*E,k*A*N
LAT=57.7072;LON=11.9668
def toll(e,n):
    return LAT+n/111320, LON+e/(111320*math.cos(math.radians(LAT)))
def tosw(e,n): return tm(*toll(e,n))
if __name__=='__main__':
    e,n,h,px,out=float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]),sys.argv[4],sys.argv[5]
    layer=sys.argv[6] if len(sys.argv)>6 else 'orto_2025'
    E,N=tosw(e,n)
    u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v2?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS={layer}&STYLES=&SRS=EPSG:3007&BBOX={E-h},{N-h},{E+h},{N+h}&WIDTH={px}&HEIGHT={px}&FORMAT=image/jpeg"
    subprocess.run(['curl','-sS','-A','reference-check/1.0','-o',out,u]); print(E,N)
