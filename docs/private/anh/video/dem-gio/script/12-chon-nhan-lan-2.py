import json,os,cv2,numpy as np
L={int(k):v for k,v in json.load(open('vlm4b.json')).items()}
TLa,TRa,BLa=L[328][0],L[328][1],L[328][2]; TLb=L[464][0]; TLc,TRc=L[616][0],L[616][1]
A=[TLa,TRa,BLa]
g=lambda i,*k:[L[i][j] for j in k]
Y={232:[BLa],240:[BLa],248:[TLa,BLa],256:A,280:g(280,0,1,2),296:A,304:g(304,0,1,2),312:[TLa,TRa,BLa],360:A,
 384:[[615,260,680,398],TRa,BLa],416:[L[416][0],TRa,BLa],432:[TLb,TRa,BLa],496:[L[496][0],TRa,BLa],520:[[297,370,377,492],TRa,BLa],
 544:[L[544][1],L[544][0],BLa],552:[TLc,BLa,L[552][1]],568:[TLc,BLa,L[568][2]],576:[TLc,BLa,[298,350,360,455]],592:[TLc,TRc,BLa],
 664:[L[664][1],L[664][0],[284,348,346,462]],672:g(672,1,0,3)}
for i in(320,328,336,344,352,368,376,392,400,424,456,464,472,480,504,528): Y[i]=g(i,0,1,2)
for i in(216,711,801,891,1185,1189,1193,1197,1201,1205,1209,1213,1221,1225,1229,1233,1237,1241): Y[i]=[]
W,H=1340,940; src='../stage/dem-gio/nhan'
for d in('ds/images','ds/labels'): os.makedirs(d,exist_ok=True)
P=[];S=[];nb=0
for f in sorted(os.listdir(src+'/images')):
    b=f[:-4]; cv2.imwrite(f'ds/images/n1_{f}',cv2.imread(f'{src}/images/{f}'),[1,95]); t=open(f'{src}/labels/{b}.txt').read(); nb+=t.count('\n'); open(f'ds/labels/n1_{b}.txt','w').write(t); P.append(f'n1_{f}')
n1=nb
for i in sorted(Y):
    im=cv2.imread(f'../n/f5/{i:04d}.jpg')
    if i<700: im[440:600,790:1000]=128          # bát giữ riêng để kiểm
    if i>1100: im[365:575,885:1090]=128         # đĩa lạ, chưa biết là gì
    f=f'n2_{i:04d}'; cv2.imwrite(f'ds/images/{f}.jpg',im,[1,95]); P.append(f+'.jpg'); nb+=len(Y[i])
    open(f'ds/labels/{f}.txt','w').write(''.join(f'0 {(a+c)/2/W:.5f} {(b+d)/2/H:.5f} {(c-a)/W:.5f} {(d-b)/H:.5f}\n' for a,b,c,d in Y[i]))
    if Y[i]:
        for a,b,c,d in Y[i]: cv2.rectangle(im,(a,b),(c,d),(255,0,255),3)
        t=cv2.resize(im[130:690,60:1060],(400,224)); cv2.putText(t,str(i),(5,24),0,.8,(0,255,255),2); S.append(t)
open('ds/train.txt','w').write('\n'.join(os.path.abspath('ds/images/'+p) for p in P)+'\n')
open('ds/d.yaml','w').write(f"path: {os.path.abspath('ds')}\ntrain: train.txt\nval: train.txt\nnames: {{0: gio}}\n")
print('khung',len(P),'| miếng giò ngày 1:',n1,'ngày 2:',nb-n1,'| khung ngày 2 không giò:',sum(not v for v in Y.values()))
while len(S)%6: S.append(np.zeros_like(S[0]))
cv2.imwrite('duyet.jpg',np.vstack([np.hstack(S[r:r+6]) for r in range(0,len(S),6)]))
