"""hoc-cuoi.py <seed>: hoc DINOv2 tren MOI ngay trong y4 (khong co 28-12), cung cach lay mau va so buoc voi nhanh.py -> p/dino-<seed>-het.pt"""
import sys,os,time,numpy as np,torch
from chuoi import nap; import nhin
seed=int(sys.argv[1]); X=[];y=[];g=[]; T=sorted(f[:-4] for f in os.listdir('y4')); assert not any('1228' in t for t in T); print(T)
for ten in T:
    k,o,c=nap(ten); Y,nh=np.load(f'y4/{ten}.npy')
    for n in np.unique(nh[Y>=0]):
        for l in (0,1,2):
            I=np.where((nh==n)&(Y==l))[0]
            if len(I)<2: continue
            I=I[np.unique(np.linspace(0,len(I)-1,min(len(I),40)).astype(int))]; X+=[c[i] for i in I]; y+=[l]*len(I); g+=[f'{ten}-{n}']*len(I)
t=time.time(); print('hoc',len(y),'anh',np.bincount(y).tolist(),'nhom',len(set(g)),flush=True)
m=nhin.hoc('dino',np.array(X),y,g,300,lo=32,lr=3e-5,seed=seed,in_=True); torch.save(m.state_dict(),f'p/dino-{seed}-het.pt'); print(seed,'xong',round(time.time()-t),'s',flush=True)
