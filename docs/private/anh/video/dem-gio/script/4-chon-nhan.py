import json,os,shutil
P=json.load(open('ket-qua/nhan-nhap.json'))
pick={48:[0],52:[0,3],56:[0,1],60:[0,2],62:[2,3],64:[0,2],66:[0,3],68:[3,6],70:[0,2],74:[0,5],76:[0,5],80:[0],84:[0,2],88:[0,1],90:[0,1],92:[0,1],94:[0,1],96:[0,3],98:[0,1],100:[0,2],102:[0,1],104:[0,1],106:[0,4],112:[0,1],114:[0,1],116:[0,2],118:[0,1],120:[0,1],122:[0,1],124:[0,1]}
extra={80:[[176,200,230,298]]}
neg=[2,6,10,14,18,22,26,30,34,38]
W,H=1340,940
for d in ('nhan/images','nhan/labels'): os.makedirs(d,exist_ok=True)
L=[];nb=0
for i in list(pick)+neg:
    f=f'a{i:03d}'; shutil.copy(f'tam/wide/{f}.jpg',f'nhan/images/{f}.jpg')
    B=[P[str(i)][j] for j in pick.get(i,[])]+extra.get(i,[]); nb+=len(B)
    open(f'nhan/labels/{f}.txt','w').write(''.join(f'0 {(a+c)/2/W:.5f} {(b+d)/2/H:.5f} {(c-a)/W:.5f} {(d-b)/H:.5f}\n' for a,b,c,d in B))
    L+= [os.path.abspath(f'nhan/images/{f}.jpg')]*4
open('nhan/train.txt','w').write('\n'.join(L)+'\n')
open('nhan/d.yaml','w').write(f"path: {os.path.abspath('nhan')}\ntrain: train.txt\nval: train.txt\nnames: {{0: gio}}\n")
print('khung hình',len(pick)+len(neg),'miếng giò gắn nhãn',nb)
