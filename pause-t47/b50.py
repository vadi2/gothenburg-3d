import numpy as np
from scipy.optimize import least_squares
from b44 import ray,prj,und
u=np.array([10.7,46.9]);u/=np.linalg.norm(u)
pt=lambda t,y:(-853.1+u[0]*t,y,1389.3+u[1]*t)
def run(O,ye,f,show=1):
  mk=lambda p:np.array([p[0],ye,p[1],p[2],.03,.003,f,0])
  def res(p):
    q=mk(p);o=[]
    for px,t in O:o.append((prj(q,pt(t,12))[0]-und(q,px)[0])*f*3000)
    return np.array(o+[(p[0]+865)*3,(p[1]-1420)*.5])
  r=min((least_squares(res,[-865,z,-.2]) for z in(1414,1420,1427)),key=lambda r:r.cost);q=mk(r.x)
  print('eye',ye,'f',f,r.x.round(2),'cost',round(r.cost,1),r.fun.round(1));return q
O=[((3362,1040),17.42),((3532,1040),19.28),((3165,950),14.35),((2645,700),0)]
S=[(-860.6,1393.5),(-859.4,1398.8),(-859.4,1400.5),(-857.3,1410.7),(-857,1412.8),(-855.8,1418.5)]
def onl(q,px,a,b):
  C,d=ray(q,px);a=np.array(a);w=np.array(b)-a;w=w/np.linalg.norm(w);m=np.array([w[1],-w[0]]);s=((a-C[[0,2]])@m)/(d[[0,2]]@m);return (C+d*s).round(2)
for ye in(10.2,):
 for f in(.53,.55):
  q=run(O,ye,f)
  F=f*3000
  for s in S:
    v=prj(q,(s[0],8.85,s[1]));print('  survey',s,'px',round(v[0]*F+1920),round(-v[1]*F+1080))
  for n,px in [('near pier L',(3080,1295)),('near pier R',(3215,1300)),('gap N pier R',(2925,1268)),('L',(2850,1262)),('pier2590 L',(2560,1218)),('R',(2625,1225)),('2430 L',(2415,1200)),('R',(2475,1207)),('2320',(2340,1200)),('2250',(2262,1190)),('near wall end',(3838,1382))]:print('  ',n,onl(q,px,(-859.4,1400.5),(-857.3,1410.7)))
