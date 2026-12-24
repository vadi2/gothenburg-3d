# flow.py <out.png> <frame> <frame> <frame>: how far the middle one is from what its neighbours, moved along, say it should be
import sys,numpy as np,cv2
out,*fs=sys.argv[1:]; I=[cv2.imread(f) for f in fs]; g=[cv2.cvtColor(i,cv2.COLOR_BGR2GRAY) for i in I]; H,W=g[0].shape
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); D=cv2.DISOpticalFlow_create(2); R=[]
for k in range(1,len(I)-1):
    w=[]
    for j in(k-1,k+1):
        f=D.calc(g[k],g[j],None); w.append(cv2.remap(I[j].astype(np.float32),xx+f[...,0],yy+f[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE))
    b=I[k].astype(np.float32); d=np.abs(b-(w[0]+w[1])/2).mean(2); d=np.minimum(d,np.minimum(np.abs(b-w[0]).mean(2),np.abs(b-w[1]).mean(2))+99); R.append(d)
d=np.mean(R,0); lap=np.mean([np.abs(cv2.Laplacian(x,cv2.CV_32F)).mean() for x in g])
print(out,'mean %.2f p99 %.1f'%(d.mean(),np.percentile(d,99)),'detail %.2f'%lap)
q=d[:H//8*8,:W//12*12].reshape(8,H//8,12,W//12).mean((1,3)); print(np.round(q,1)); cv2.imwrite(out,np.clip(d*6,0,255).astype(np.uint8))
