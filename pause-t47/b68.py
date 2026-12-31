import numpy as np
from scipy.optimize import least_squares
W,H=3840,2160
def cam(p):
  cx,cy,cz,yaw,pit,rol,f,k=p[:8]
  fw=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-np.cos(yaw)*np.cos(pit)])
  r=np.array([np.cos(yaw),0,np.sin(yaw)]);u=np.cross(r,fw)
  c,s=np.cos(rol),np.sin(rol);return np.array([cx,cy,cz]),fw,r*c+u*s,u*c-r*s,f*3000,k
def und(p,q): # pixel (crop) -> normalized undistorted
  f,k=p[6]*3000,p[7];x=(q[0]+300-W/2)/f;y=-(q[1]-H/2)/f;r2=x*x+y*y;s=1+k*r2;return np.array([x*s,y*s])
def prj(p,P):
  C,fw,r,u,f,k=cam(p);d=np.array(P)-C;z=d@fw;return np.array([d@r/z,d@u/z])
def ray(p,q):
  C,fw,r,u,f,k=cam(p);x,y=und(p,q);return C,fw+r*x+u*y
SW=(-862.2,1344.1);SE=(-850,1341.5);PN=(-863,1340.1);IN=(-863.8,1340.3);NN=(-877.4,1274.3)
def res(p):
  o=[];f=p[6]*3000
  def line(q,A,B,w=1):
    a,b=prj(p,A),prj(p,B);d=(b-a)/np.linalg.norm(b-a);v=und(p,q)-a;o.append(w*f*(v[0]*d[1]-v[1]*d[0]))
  for xy,qs in [(SW,[(1545,0),(1512,380),(1484,735)]),(PN,[(1332,0),(1292,390),(1253,775)]),(SE,[(1960,190),(1938,560),(1908,930)]),(IN,[(1274,40),(1236,400),(1197,790)])]:
    for q in qs: line(q,(xy[0],15,xy[1]),(xy[0],28,xy[1]))
  # sills on the pier: 2.7 apart
  for k,q in enumerate([(1360,762),(1378,567),(1398,377),(1418,190)]):
    y=p[8]+p[10]*k; line(q,(PN[0],y,PN[1]),(SW[0],y,SW[1]))
  for q in [(1940,120),(1962,160)]: line(q,(SW[0],30.8,SW[1]+.16),(SE[0],30.8,SE[1]+.16))
  for q in [(805,70),(650,190),(500,308),(330,440),(200,548)]: line(q,(IN[0]-.16,30.8,IN[1]),(NN[0]-.16,30.8,NN[1]))
  for q in [(1300,797),(1000,843),(600,908),(200,975)]: line(q,(IN[0]-1.1,p[9],IN[1]),(NN[0]-1.1,p[9],NN[1]))
  o+= [(p[10]-2.67)*20,(p[7])*30,(p[1]-9.4)*2]
  return np.array(o)
best=None
for x0,z0 in [(-873,1363),(-878,1360),(-870,1368),(-880,1366)]:
  for f in (.7,1,1.3):
    p0=np.array([x0,9.4,z0,np.radians(35),.1,0,f,0,15.5,14.2,2.7]);r=least_squares(res,p0,loss='soft_l1',f_scale=4)
    if best is None or r.cost<best.cost:best=r
p=best.x
if __name__=='__main__':
  print(best.cost,np.round(p,3),np.degrees(p[3:6]).round(1));print(np.round(best.fun,1))
np.save('p68.npy',p)
