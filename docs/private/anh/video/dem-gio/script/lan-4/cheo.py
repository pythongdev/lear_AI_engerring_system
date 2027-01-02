"""cheo.py <model> <seed> <bo cat di: a+b | khong> <ten cham,...> [buoc]
Hoc tren y/<vid>.npy cua moi bo tru bo cat di, doan xac suat 0/1/2 mieng cho moi o cua bo cham -> p/<model>-<seed>-<bo>-<ten>.npy"""
import sys,os,time,numpy as np,torch
from chuoi import nap; import nhin
ar,seed,bo,cham=sys.argv[1],int(sys.argv[2]),sys.argv[3].split('+'),sys.argv[4].split(','); buoc=int(sys.argv[5]) if len(sys.argv)>5 else 300
YD=os.environ.get('Y','y'); X=[];y=[];g=[]
for f in sorted(os.listdir(YD)):
    ten=f[:-4]
    if ten in bo: continue
    k,o,c=nap(ten); Y,nh=np.load(f'{YD}/{f}')
    for n in np.unique(nh[Y>=0]):
        for l in (0,1,2):
            I=np.where((nh==n)&(Y==l))[0]
            if len(I)<2: continue
            I=I[np.unique(np.linspace(0,len(I)-1,min(len(I),90)).astype(int))]; X+=[c[i] for i in I]; y+=[l]*len(I); g+=[f'{ten}-{n}']*len(I)
X=np.array(X); t=time.time(); ten_='-'.join([ar,str(seed),sys.argv[3]])
m=nhin.hoc(ar,X,y,g,buoc,lo=32 if ar in('convnext','resnet50','dino') else 48,lr=3e-5 if ar=='dino' else 2e-4 if ar=='convnext' else 4e-4,seed=seed)
torch.save(m.state_dict(),f'p/{ten_}.pt'); print(ten_,'hoc',len(y),'anh',np.bincount(y,minlength=3).tolist(),round(time.time()-t),'s',end=' | ',flush=True)
for ten in cham:
    k,o,c=nap(ten); q=np.where(np.diff(c.d)>0)[0]; t=time.time(); P=np.tile(np.float32([1,0,0]),(len(o),1))
    for i in range(0,len(q),960): P[q[i:i+960]]=nhin.doan(m,c[q[i:i+960]])
    np.save(f'p/{ten_}-{ten}.npy',P); print(ten,len(q),f'{(time.time()-t)*1000/max(len(q),1):.1f} ms/bat',end=' ')
    if os.path.exists(f'{YD}/{ten}.npy'):
        Y=np.load(f'{YD}/{ten}.npy')[0]; print('dung tung anh',[f'{(P[Y==l].argmax(1)==l).mean():.3f}' for l in (0,1,2) if (Y==l).any()],end=' ')
print(flush=True)
