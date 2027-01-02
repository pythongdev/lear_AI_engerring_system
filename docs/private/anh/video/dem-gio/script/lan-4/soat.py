"""soat.py <ten,..>: to soat nhan theo manh vet ngan. May dien san so mieng (lan 3), nguoi chi sua cho sai.
-> q/<ten>.npz (manh: khung, chi so o, nhan may) ; to q/<ten>-G<n>.jpg = manh co gio hoac nghi ngo ; q/<ten>-K<n>.jpg = manh chac chan khong gio"""
import sys,os,numpy as np,cv2
from chuoi import nap; from manh import manh; from dem import dem
os.makedirs('q',exist_ok=True); MO=('resnet18-1-khong','mobilenet-1-khong')
def viet(im,s,m=(0,255,255)): cv2.putText(im,s,(3,12),0,.42,(0,0,0),3); cv2.putText(im,s,(3,12),0,.42,m,1); return im
for ten in sys.argv[1].split(','):
    k,o,c=nap(ten); P=sum(np.load(f'p/{m}-{ten}.npy') for m in MO)/2; V=[v for v in manh(k,o) if len(v)>=8]; G=[];K=[]; L=[]
    for i,v in enumerate(V):
        I=np.array([x for _,x in v]); F=np.array([t for t,_ in v]); s=np.array(dem(P[I],dau=False)[0]); L.append(s)
        (K if s.max()==0 and (P[I,0]<.5).mean()<.08 and P[I,0].mean()>.7 else G).append((i,I,F,s))
    for q,(i,I,F,s) in enumerate(G): pass
    H=[]
    for i,I,F,s in G:
        # lay deu theo thoi gian, them hai khung quanh moi cho doi trang thai
        J=set(np.linspace(0,len(I)-1,10).astype(int)); D=np.where(np.diff(s))[0]
        for d in D[:3]: J|={max(d-1,0),min(d+2,len(I)-1)}
        J=sorted(J)
        while len(J)>12: 
            g=[J[z+1]-J[z-1] for z in range(1,len(J)-1)]; J.pop(1+int(np.argmin(g)))
        R=[viet(cv2.resize(c[I[j]],(128,128)),f'{F[j]/5+1:.1f} {s[j]}',(0,255,255) if s[j] else (0,255,0)) for j in J]
        while len(R)<12: R.append(np.zeros((128,128,3),np.uint8))
        h=np.full((128,54,3),255,np.uint8); cv2.putText(h,str(i),(2,70),0,.7,(0,0,200),2); H.append(np.hstack([h]+R))
    for a in range(0,len(H),13): cv2.imwrite(f'q/{ten}-G{a//13}.jpg',np.vstack(H[a:a+13]),[1,85])
    T=[viet(cv2.resize(c[I[len(I)//2]],(112,112)),f'{i}:{F[len(I)//2]/5+1:.0f}',(0,255,0)) for i,I,F,s in K]
    while len(T)%14: T.append(np.zeros((112,112,3),np.uint8))
    T=[np.hstack(T[a:a+14]) for a in range(0,len(T),14)]
    for a in range(0,len(T),14): cv2.imwrite(f'q/{ten}-K{a//14}.jpg',np.vstack(T[a:a+14]),[1,85])
    np.savez(f'q/{ten}.npz',n=np.cumsum([0]+[len(v) for v in V]),x=np.concatenate([[x for _,x in v] for v in V]),f=np.concatenate([[t for t,_ in v] for v in V]),s=np.concatenate(L)); print(ten,len(V),'manh; can soat',len(G),'; chac khong',len(K))
