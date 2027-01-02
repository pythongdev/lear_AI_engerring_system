"""Tu s/<ten>.npz -> cac vet; moi vet la day (khung, chi so o). Dung chung cho train va cham."""
import numpy as np,cv2,sys,os
from theo import theo
from vet import iou
class Anh:
    "anh bat luu nen; giai nen khi can de khong day bo nho"
    def __init__(s,d,c): s.d,s.c=d,c
    def __len__(s): return len(s.d)-1
    def __getitem__(s,i):
        if isinstance(i,(list,np.ndarray)): return np.array([s[int(j)] for j in i])
        return cv2.imdecode(s.c[s.d[i]:s.d[i+1]],1)
def nap(ten): Z=np.load(f's/{ten}.npz'); return Z['k'],Z['o'],Anh(Z['d'],Z['c'])
def vet(ten,diem=.4,Z=None):
    k,o,c=Z or nap(ten); au=o[o[:,5]==1]; O={}
    # bat goc: theo tung khuc 60 giay vi co the bi xe dich
    for i in np.where((o[:,5]==0)&(o[:,4]>=diem))[0][np.argsort(-o[(o[:,5]==0)&(o[:,4]>=diem),4],kind='stable')]:
        t=int(k[i]); g=au_gan(k,o,t)
        if g is not None and iou(o[i],g)>.45: continue
        L=O.setdefault(t,[])
        if any(iou(o[i],b)>.5 for b in L): continue
        L.append([*o[i,:4].tolist(),int(i)])
    return [[(t,v[t][4]) for t in sorted(v)] for v in theo(O)]
_n={}
def au_gan(k,o,t):
    q=(id(o),t//300)
    if q not in _n:
        m=(o[:,5]==1)&(np.abs(k//300-t//300)<=1); _n[q]=np.median(o[m,:4],0) if m.sum()>=5 else (np.median(o[o[:,5]==1,:4],0) if (o[:,5]==1).any() else None)
    return _n[q]
def to(ten,V,c,mot=8,n=10,cho=None):
    os.makedirs('vet',exist_ok=True); H=[]
    for i,v in enumerate(V):
        C=[]
        for j in np.linspace(0,len(v)-1,n).astype(int):
            t,x=v[j]; im=c[x].copy(); s=f'{t/5+1:.1f}'+('' if cho is None else f' {cho[x]}'); cv2.putText(im,s,(3,13),0,.45,(0,0,0),3); cv2.putText(im,s,(3,13),0,.45,(0,255,255),1); C.append(im)
        h=np.full((160,46,3),255,np.uint8); cv2.putText(h,str(i),(3,90),0,.9,(0,0,200),2); H.append(np.hstack([h]+C))
    for i in range(0,len(H),mot): cv2.imwrite(f'vet/{ten}-{i//mot}.jpg',np.vstack(H[i:i+mot]),[1,85])
if __name__=='__main__':
    for ten in sys.argv[1:]:
        Z=nap(ten); V=vet(ten,Z=Z); to(ten,V,Z[2]); print(ten,len(V),'vet')
        for i,v in enumerate(V): print('  ',i,f'{v[0][0]/5+1:.1f}-{v[-1][0]/5+1:.1f}',len(v))
