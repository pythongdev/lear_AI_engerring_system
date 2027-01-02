"""nhanh.py <model> <seed> <ngay giau> <buoc>: hoc nhu cheo.py, chi cham toi da 12 anh moi manh da co nhan cua ngay giau. Luu p/<model>-<seed>-<bo>.pt va nh/<...>.npz"""
import sys,os,time,numpy as np,torch
from chuoi import nap; import nhin
ar,seed,d,buoc=sys.argv[1],int(sys.argv[2]),sys.argv[3],int(sys.argv[4]); bo=[d+'a',d+'b']; X=[];y=[];g=[]
for f in sorted(os.listdir('y4')):
    ten=f[:-4]
    if ten in bo: continue
    k,o,c=nap(ten); Y,nh=np.load(f'y4/{f}')
    for n in np.unique(nh[Y>=0]):
        for l in (0,1,2):
            I=np.where((nh==n)&(Y==l))[0]
            if len(I)<2: continue
            I=I[np.unique(np.linspace(0,len(I)-1,min(len(I),40)).astype(int))]; X+=[c[i] for i in I]; y+=[l]*len(I); g+=[f'{ten}-{n}']*len(I)
t=time.time(); m=nhin.hoc(ar,np.array(X),y,g,buoc,lo=32 if ar in('convnext','resnet50','dino') else 48,lr={'dino':3e-5,'convnext':2e-4}.get(ar,4e-4),seed=seed); ten_=f'{ar}-{seed}-{d}a+{d}b'; torch.save(m.state_dict(),f'p/{ten_}.pt'); th=time.time()-t
R=[]; t=time.time(); n0=0
for ten in bo:
    k,o,c=nap(ten); Z=np.load(f'q/{ten}.npz'); Y=np.load(f'y4/{ten}.npy')[0]; I=[];M=[]
    for i in range(len(Z['n'])-1):
        J=Z['x'][Z['n'][i]:Z['n'][i+1]]
        for l in (0,1,2):
            q=J[Y[J]==l]
            if len(q)>=3: q=q[np.unique(np.linspace(0,len(q)-1,12).astype(int))]; I+=list(q); M+=[(int(ten[-1]=='b'),i,l)]*len(q)
    o_=np.argsort(I); P=np.zeros((len(I),3)); P[o_]=nhin.doan(m,c[np.array(I)[o_]]); R.append(np.c_[np.array(M),P]); n0+=len(I)
R=np.concatenate(R); os.makedirs('nh',exist_ok=True); np.savez(f'nh/{ten_}-{buoc}.npz',R=R)
U,v=np.unique(R[:,:3],axis=0,return_inverse=True); v=v.ravel(); Q=np.stack([R[v==i,3:].mean(0) for i in range(len(U))]); L=U[:,2]
auc=lambda s,a,b: float((s[a][:,None]>s[b][None]).mean()+.5*(s[a][:,None]==s[b][None]).mean())
print(ten_,buoc,'buoc, hoc',round(th),'s, cham',n0,'anh',round(time.time()-t),'s | so manh',[int((L==l).sum()) for l in (0,1,2)],'| dung theo manh',[round(float((Q[L==l].argmax(1)==l).mean()),3) for l in (0,1,2)],'| AUC 2/1',round(auc(Q[:,2]/(Q[:,1]+Q[:,2]),L==2,L==1),3),'AUC co/khong',round(auc(1-Q[:,0],L>0,L==0),3),flush=True)
