# Bo nhan bat/coc da soat bang mat: lop 0 = bat hoac coc, lop 1 = au gio du tru
import json,cv2,os,shutil
L=list(json.load(open('loc.json')).items()); AU={'0101':(1005,516,1256,745),'0102':(586,603,826,828),'1230a':(631,589,868,812),'1230b':(631,589,868,812)}
XO={'0101':(268,495,603,830),'0102':(134,560,470,870),'1230a':(268,500,603,830),'1230b':(268,500,603,830)}
s=lambda *q:[round(v*3.35) for v in q]
THEM={3:[s(188,97,233,142)],4:[s(190,97,235,142)],11:[s(78,105,122,150)],25:[s(230,98,278,143)],58:[s(210,111,257,156)],61:[s(210,111,257,156)],66:[s(120,48,165,90)],
 111:[s(198,104,245,149)],115:[s(83,99,126,145)],137:[s(218,113,265,158)],139:[s(10,105,40,145)],143:[s(141,117,179,153)]}
BO={81,131,132}; XOA={(140,1),(141,1)}
W,H=1340,940; shutil.rmtree('bat',ignore_errors=True) if False else None
for d in ('bat/images','bat/labels'): os.makedirs(d,exist_ok=True)
P=[];n=0
for i,(k,B) in enumerate(L):
    if i in BO: continue
    v,t=k.split('/'); im=cv2.imread(f'f/{k}.jpg'); che=v=='0101' and int(t)>=895
    if che: im[365:575,885:1090]=128
    Q=[]
    for j,b in enumerate(B):
        cx,cy=(b[0]+b[2])/2,(b[1]+b[3])/2; x=XO[v]
        if (i,j) in XOA or (x[0]<cx<x[2] and x[1]<cy<x[3]) or (che and 885<cx<1090 and 365<cy<575): continue
        Q.append((0,b))
    Q+=[(0,b) for b in THEM.get(i,[])]+[(1,AU[v])]; n+=len(Q)-1
    f=f'{v}_{t}'; cv2.imwrite(f'bat/images/{f}.jpg',im,[1,93]); P.append(os.path.abspath(f'bat/images/{f}.jpg'))
    open(f'bat/labels/{f}.txt','w').write(''.join(f'{c} {(a+x)/2/W:.5f} {(b+y)/2/H:.5f} {(x-a)/W:.5f} {(y-b)/H:.5f}\n' for c,(a,b,x,y) in Q))
open('bat/train.txt','w').write('\n'.join(P)+'\n'); open('bat/d.yaml','w').write(f"path: {os.path.abspath('bat')}\ntrain: train.txt\nval: train.txt\nnames: {{0: bat, 1: au}}\n"); print(len(P),'khung',n,'bat/coc')
