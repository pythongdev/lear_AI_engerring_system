"""xem-loi.py <ten> <tu-den,..> <ra>: cac bat (da noi) co mat trong khoang, moi bat mot hang anh + so lan 4 va lan 3"""
import sys,numpy as np,cv2; from chuoi import nap; import manh as M; from noi import noi,gm
t=sys.argv[1]; k,o,c=nap(t); V=M.manh(k,o); P=np.load(f'p/dino-41-het-{t}.npy'); Q=sum(np.load(f'p/{m}-1-khong-{t}.npy') for m in('resnet18','mobilenet'))/2; R=noi(V,P,o); H=[]
for w in sys.argv[2].split(','):
    a,b=map(float,w.split('-'))
    for i,m in enumerate(R):
        x=[(f/5+1,j) for q in m for f,j in V[q] if a<=f/5+1<=b]
        if len(x)<4: continue
        s=dict(zip([j for q in m for _,j in V[q]],gm(P[[j for q in m for _,j in V[q]]],2.,25.,.25,.02))); J=np.unique(np.linspace(0,len(x)-1,12).astype(int)); r=[]
        for u in J:
            f,j=x[u]; im=cv2.resize(c[j],(128,128)); cv2.putText(im,f'{f:.1f} {s[j]}',(3,12),0,.42,(0,0,0),3); cv2.putText(im,f'{f:.1f} {s[j]}',(3,12),0,.42,(0,255,255),1)
            z=f'{1-P[j,0]:.1f}/{P[j,2]:.1f} {1-Q[j,0]:.1f}/{Q[j,2]:.1f}'; cv2.putText(im,z,(3,124),0,.36,(0,0,0),3); cv2.putText(im,z,(3,124),0,.36,(0,255,0),1); r.append(im)
        while len(r)<12: r.append(np.zeros((128,128,3),np.uint8))
        h=np.full((128,44,3),255,np.uint8); cv2.putText(h,str(i),(2,70),0,.6,(0,0,200),2); H.append(np.hstack([h]+r))
cv2.imwrite(sys.argv[3],np.vstack(H),[1,85]); print(t,len(H),'hang')
