"""Tu o/<vid>.json -> vet tung bat, bo o trung bat goc; ghi vet/<vid>.json va to anh xem"""
import sys,json,os,cv2,numpy as np
from theo import theo,tam
def iou(a,b):
    x=max(0,min(a[2],b[2])-max(a[0],b[0]));y=max(0,min(a[3],b[3])-max(a[1],b[1]));i=x*y
    return i/((a[2]-a[0])*(a[3]-a[1])+(b[2]-b[0])*(b[3]-b[1])-i+1e-9)
def o_bat(D,diem=.4):
    """bo o nam trong bat goc (dung trung vi vi tri bat goc ca video)"""
    au=[b for v in D.values() for b in v if b[5]==1]; A=np.median(np.array([b[:4] for b in au]),0) if au else None
    O={}
    for k,v in D.items():
        g=[b for b in v if b[5]==0 and b[4]>=diem]; g.sort(key=lambda b:-b[4]); L=[]
        for b in g:
            if A is not None and iou(b,A)>.45: continue
            if any(iou(b,c)>.5 for c in L): continue
            L.append(b[:4])
        O[int(k)]=L
    return O,A
if __name__=='__main__':
    os.makedirs('vet',exist_ok=True)
    for vid in sys.argv[1:]:
        D=json.load(open(f'o/{vid}.json')); O,A=o_bat(D); V=theo(O); H=[]
        json.dump([{str(k):b for k,b in v.items()} for v in V],open(f'vet/{vid}.json','w'))
        print(vid,'bat goc',None if A is None else A.round().tolist(),'so vet',len(V))
        for n,v in enumerate(V):
            K=sorted(v); print('  vet',n,f'giay {K[0]/5+1:.1f}-{K[-1]/5+1:.1f}',len(K),'khung')
            C=[]
            for t in np.linspace(0,len(K)-1,10).astype(int):
                k=K[t]; x0,y0,x1,y1=v[k]; cx,cy=(x0+x1)/2,(y0+y1)/2; r=max(x1-x0,y1-y0)*.6
                im=cv2.imread(f'f/{vid}/{k:05d}.jpg'); im=cv2.copyMakeBorder(im,200,200,200,200,cv2.BORDER_REPLICATE)
                c=cv2.resize(im[int(cy-r+200):int(cy+r+200),int(cx-r+200):int(cx+r+200)],(190,190)); cv2.putText(c,f'{k/5+1:.1f}',(4,16),0,.5,(0,0,0),3);cv2.putText(c,f'{k/5+1:.1f}',(4,16),0,.5,(0,255,255),1); C.append(c)
            h=np.full((190,50,3),255,np.uint8); cv2.putText(h,str(n),(6,100),0,.9,(0,0,200),2); H.append(np.hstack([h]+C))
        for i in range(0,len(H),8): cv2.imwrite(f'vet/{vid}-{i//8}.jpg',np.vstack(H[i:i+8]),[1,82])
