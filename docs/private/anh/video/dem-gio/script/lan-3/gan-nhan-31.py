"""Nhan 31-12 doc bang mat tu to anh vet/1231*.jpg, khop voi bang dem da khoa. Ghi vao y31/ (chua gop vao tap hoc)."""
import numpy as np
from chuoi import nap,vet
Z9=9999; K=[(0,Z9,0)]; M=[(0,Z9,1)]
N={
'1231a':{**{i:K for i in (0,1,3,6,7,8,9,10,12,13,14,16,17,18,20,21,23,25,28,29,30,31,37)},
 2:[(0,28.3,0)],5:[(52,78,1),(100,Z9,0)],11:[(0,628.5,0),(631,Z9,1)],15:[(0,395.5,0),(398,Z9,1)],19:[(0,752.5,0),(755,Z9,1)],22:[(0,886,1)],
 24:[(0,903.5,0),(908.5,Z9,1)],26:M,27:[(0,938.3,0),(940.6,949,1),(961,Z9,0)],32:[(0,1008,0),(1011,Z9,1)],33:M,34:[(0,1064,0),(1071.5,Z9,2)],35:[(0,1097.5,0),(1100,1128,1)],
 38:[(0,1448.5,0),(1455,Z9,2)],39:[(0,1513.5,0),(1516.5,Z9,1)],40:[(0,1512.5,0),(1516.5,Z9,1)]},
'1231b':{**{i:K for i in (0,1,2)},3:[(0,404,0),(413,Z9,1)],4:[(0,398.5,0),(401.5,Z9,1)],5:M,6:[(0,615.5,0),(619.5,Z9,2)],7:[(0,907.5,0),(910.5,Z9,1)],8:[(0,907.5,0),(910.5,Z9,1)],
 9:[(0,904,0),(912.5,Z9,1)],10:M,11:M,12:[(0,1068.5,0),(1072,Z9,1)],13:[(0,1292.5,0),(1296,Z9,1)],14:[(0,1296.5,0),(1300,Z9,1)]}}
for ten,T in N.items():
    Z=nap(ten); V=vet(ten,Z=Z); y=np.full(len(Z[1]),-1); nh=y.copy()
    for i,L in T.items():
        for t,x in V[i]:
            for a,b,c in L:
                if a<=t/5+1<=b: y[x]=c; nh[x]=i
    np.save(f'y31/{ten}.npy',np.stack([y,nh])); print(ten,len(V),'vet',np.bincount(y[y>=0],minlength=3))
    # to kiem: 6 anh dau tien va 6 anh cuoi moi doan co gio, de soat moc thoi gian
    import cv2; H=[]
    for i in sorted(T):
        for l in (1,2):
            I=np.where((nh==i)&(y==l))[0]
            if len(I)<2: continue
            J=list(I[:5])+list(I[np.linspace(5,len(I)-1,7).astype(int)] if len(I)>12 else I[-7:]); R=[]
            for x in J[:12]:
                im=Z[2][x].copy(); s=f'{i}:{l} {Z[0][x]/5+1:.1f}'; cv2.putText(im,s,(3,13),0,.45,(0,0,0),3); cv2.putText(im,s,(3,13),0,.45,(0,255,255),1); R.append(cv2.resize(im,(120,120)))
            while len(R)<12: R.append(np.zeros((120,120,3),np.uint8))
            H.append(np.hstack(R))
    cv2.imwrite(f'vet/kiem-{ten}.jpg',np.vstack(H),[1,85])
