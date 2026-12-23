"""Trains the network that reads the digits drawn on the page (extra.js).

It learns from MNIST (60,000 handwritten digits) and 40,000 shaky strokes made here, then writes
the weights as whole numbers in assets/rete.json.

    pip install numpy scipy pillow torch
    python tools/rete.py mnist.npz assets/rete.json 9          (the 9 is how many times it sees everything)
"""
import sys
import numpy as np, time, json, base64
from multiprocessing import Pool
from PIL import Image, ImageDraw
from scipy.interpolate import CubicSpline
def arc(cx,cy,rx,ry,a,b,n=18): t=np.radians(np.linspace(a,b,n)); return [(cx+rx*np.cos(k),cy+ry*np.sin(k)) for k in t]
SK={0:[[arc(.5,.5,.32,.5,-90,270,26)],[arc(.5,.5,.36,.5,-60,310,26)],[arc(.5,.5,.32,.5,-90,-440,26)]],
1:[[[(.5,0),(.5,1)]],[[(.25,.28),(.55,0),(.55,1)]],[[(.3,.2),(.55,0),(.55,1)]],[[(.15,.42),(.55,0),(.55,1)]],[[(.25,.28),(.5,0),(.5,1)],[(.22,1),(.78,1)]]],
2:[[arc(.5,.28,.33,.28,-170,40)+[(.15,1),(.87,1)]],[arc(.5,.28,.33,.28,-170,60)+[(.2,.95),(.5,.9),(.88,1)]],[arc(.5,.28,.33,.28,-190,50)+[(.22,.93)]+arc(.27,.9,.09,.08,120,400,10)+[(.6,.97),(.92,.92)]]],
3:[[arc(.45,.26,.33,.26,-150,90)+arc(.45,.75,.37,.25,-90,150)],[[(.15,0),(.8,0),(.45,.4)]+arc(.45,.7,.37,.3,-80,150)],[arc(.4,.25,.38,.25,-140,70)+arc(.4,.75,.42,.27,-70,140)]],
4:[[[(.6,0),(.1,.65),(.9,.65)],[(.65,.35),(.65,1)]],[[(.2,0),(.15,.5),(.85,.5)],[(.8,0),(.8,1)]],[[(.65,1),(.65,0),(.1,.7),(.92,.7)]],[[(.25,0),(.12,.55),(.9,.55)],[(.62,.2),(.58,1)]]],
5:[[[(.8,0),(.25,0),(.2,.42)]+arc(.45,.68,.36,.32,-110,140)],[[(.25,0),(.2,.42)]+arc(.45,.68,.36,.32,-110,140),[(.25,0),(.85,0)]],[[(.8,.02),(.28,0),(.22,.45),(.5,.38)]+arc(.45,.68,.36,.3,-60,150)]],
6:[[[(.7,0),(.35,.3)]+arc(.5,.7,.33,.3,200,-160,24)],[arc(.75,.6,.6,.6,-100,-180,12)+arc(.5,.72,.33,.28,180,-180,24)]],
7:[[[(.12,0),(.87,0),(.4,1)]],[[(.12,0),(.87,0),(.4,1)],[(.3,.5),(.8,.5)]],[[(.12,.14),(.14,0),(.87,0),(.45,.5),(.4,1)]],[[(.12,0),(.87,0),(.4,1)],[(.35,.45),(.85,.42)]]],
8:[[arc(.5,.25,.27,.25,90,450,20)+arc(.5,.75,.33,.25,-90,270,20)],[arc(.5,.25,.27,.25,-60,-270,16)+arc(.5,.75,.33,.25,-90,200,18)+[(.7,.1)]],[arc(.5,.25,.27,.25,-90,270,20),arc(.5,.75,.33,.25,-90,270,20)]],
9:[[arc(.48,.28,.3,.28,0,360,22)+[(.78,.3),(.7,1)]],[arc(.48,.28,.3,.28,-30,-370,22)+[(.78,.3),(.76,1)]],[arc(.48,.28,.3,.28,0,360,22)+[(.78,.3)]+arc(.45,.72,.33,.28,0,140,12)]]}
def raster(strokes,w):                 # same steps as the page: longest side = 20 px, stroke w px, centred on its mass
    P=np.concatenate(strokes); lo,hi=P.min(0),P.max(0); k=20/max((hi-lo).max(),1e-6); c=(lo+hi)/2; q=4
    im=Image.new("L",(28*q,28*q)); d=ImageDraw.Draw(im); r=w*q/2
    for s in strokes:
        a=[tuple(((p-c)*k+14)*q) for p in s]; d.line(a,fill=255,width=max(1,int(round(w*q))))
        for x,y in a: d.ellipse([x-r,y-r,x+r,y+r],fill=255)
    m=np.asarray(im,dtype='float32').reshape(28,q,28,q).mean((1,3)); t=m.sum(); g=np.arange(28)+.5
    dx,dy=int(round(14-(m.sum(0)@g)/t)),int(round(14-(m.sum(1)@g)/t)); return np.roll(m,(dy,dx),(0,1)).astype('uint8')
def dense(s):
    s=np.array(s,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(s,axis=0).T)+1e-9)]; n=max(6,int(d[-1]*14)); t=np.linspace(0,d[-1],n); return np.stack([np.interp(t,d,s[:,i]) for i in(0,1)],1)
def one(rng,j,rot,sh):
    y=int(rng.integers(10)); v=SK[y][rng.integers(len(SK[y]))]; a=np.radians(rng.normal(0,rot)); M=np.array([[np.cos(a)*rng.uniform(.55,1.5),-np.sin(a)+rng.normal(0,sh)],[np.sin(a),np.cos(a)]]); S=[]
    for st in v:
        p=dense(st); t=np.linspace(0,4,len(p)); q=CubicSpline(range(5),rng.normal(0,j,(5,2)))(t); S.append((p+q+rng.normal(0,j,2)*.6+rng.normal(0,j*.12,p.shape))@M.T)
    return raster(S,rng.uniform(1.6,3.4)),y
def chunk(a):
    seed,n,lv=a; rng=np.random.default_rng(seed); o=[one(rng,*lv[rng.integers(len(lv))]) for _ in range(n)]; return np.array([i for i,_ in o]),np.array([y for _,y in o])
L=[(.02,5,.1),(.05,10,.25),(.08,14,.33)]
if __name__=="__main__":
    t0=time.time(); jobs=[(100+i,5000,L) for i in range(8)]+[(900+i,1500,[L[i]]) for i in range(3)]
    with Pool(8) as p: R=p.map(chunk,jobs)
    Xs=np.concatenate([r[0] for r in R[:8]]); Ys=np.concatenate([r[1] for r in R[:8]]); print("strokes",len(Xs),round(time.time()-t0,1),"s",flush=True)
    import torch,torch.nn as nn,torch.nn.functional as F
    torch.manual_seed(1); torch.set_num_threads(8)
    D=np.load(sys.argv[1],allow_pickle=False); T=lambda a:torch.tensor(np.asarray(a)).float().div(255).unsqueeze(1)
    X=torch.cat([T(D['x_train']),T(Xs)]); Y=torch.cat([torch.tensor(D['y_train'].astype('int64')),torch.tensor(Ys).long()]); Xt,Yt=T(D['x_test']),torch.tensor(D['y_test'].astype('int64'))
    print("ink: MNIST",round(float(X[:60000].mean()),3),"strokes",round(float(X[60000:].mean()),3))
    net=nn.Sequential(nn.Conv2d(1,12,5,2,2),nn.ReLU(),nn.Conv2d(12,24,3,2,1),nn.ReLU(),nn.Flatten(),nn.Dropout(.15),nn.Linear(24*49,32),nn.ReLU(),nn.Linear(32,10))
    E=int(sys.argv[3]); B=256; n=len(X); opt=torch.optim.AdamW(net.parameters(),1e-3,weight_decay=1e-2); sch=torch.optim.lr_scheduler.OneCycleLR(opt,6e-3,total_steps=E*(n//B+1))
    def aug(b):
        m=len(b); a=torch.randn(m)*.13; s=1+torch.randn(m)*.09; A=torch.zeros(m,2,3); A[:,0,0]=torch.cos(a)*s;A[:,0,1]=-torch.sin(a)+torch.randn(m)*.12;A[:,1,0]=torch.sin(a);A[:,1,1]=torch.cos(a)*(1+torch.randn(m)*.07);A[:,:,2]=torch.randn(m,2)*.05
        g=F.affine_grid(A,(m,1,28,28),align_corners=False); e=F.interpolate(torch.randn(m,2,4,4)*.05,size=28,mode='bicubic',align_corners=False).permute(0,2,3,1); return F.grid_sample(b,g+e,align_corners=False)
    def acc(x,y):
        net.eval()
        with torch.no_grad(): return float((net(x).argmax(1)==y).float().mean())
    for e in range(E):
        net.train(); p=torch.randperm(n)
        for i in range(0,n,B):
            j=p[i:i+B]; l=F.cross_entropy(net(aug(X[j])),Y[j],label_smoothing=.04); opt.zero_grad(); l.backward(); opt.step(); sch.step()
        if e%3==2 or e==E-1: print(e+1,"MNIST %.4f"%acc(Xt,Yt),round(time.time()-t0),"s",flush=True)
    for (x,y),nm in zip(R[8:],("clean","shaky","very shaky")): print(nm,"%.3f"%acc(T(x),torch.tensor(y).long()))
    W={}
    with torch.no_grad():
        for nm,k in (("c1",0),("c2",2),("h",6),("o",8)):
            m=net[k]; s=float(m.weight.abs().max())/127; q=(m.weight/s).round().clamp(-127,127); m.weight.copy_(q*s)
            W[nm]=dict(s=s,w=base64.b64encode(q.numpy().astype('int8').tobytes()).decode(),b=[round(float(v),4) for v in m.bias])
    print("as whole numbers: MNIST %.4f"%acc(Xt,Yt)); json.dump(W,open(sys.argv[2],"w"),separators=(",",":"))
