"""gap.py: hoc dong tac gap MOT mieng gio khoi ro tu day anh vung ro (ro/<ten>.npz), chi biet gio mieng vao bat (sai so vai giay).
   gap.py hoc <ten luu> <video hoc,..> <buoc> [seed] ; gap.py doan <ten luu> <video,..> -> g/<ten luu>-<video>.npy (diem moi khung)"""
import sys,os,time,json,math,numpy as np,cv2,torch,torchvision; import torch.nn.functional as F
from concurrent.futures import ThreadPoolExecutor
D='mps'; TB=torch.tensor([.485,.456,.406],device=D).view(1,3,1,1); DL=torch.tensor([.229,.224,.225],device=D).view(1,3,1,1); S=160; T=32
def su(ten):
    """-> [[khung dau, khung cuoi, so mieng]] khoang co dong tac gap, gop khoang chong nhau"""
    from thu_quytac import that
    X=json.load(open('gap-them.json')) if os.path.exists('gap-them.json') else {}; L=X[ten] if ten in X else [[a,1] for a,b in that(ten)]
    R=[]
    for a,n in sorted(L):
        u,v=int((a-1-3.4)*5),int((a-1+1.2)*5)
        if R and u<=R[-1][1]: R[-1][1]=max(v,R[-1][1]); R[-1][2]+=n
        else: R.append([u,v,n])
    return R
class Phim:
    def __init__(s,ten): Z=np.load(f'ro/{ten}.npz'); s.d,s.c,s.dong=Z['d'],Z['c'],Z['dong']; s.n=len(s.d)-1
    def lay(s,i): i=min(max(i,0),s.n-1); return cv2.imdecode(s.c[s.d[i]:s.d[i+1]],1)
class Mang(torch.nn.Module):
    def __init__(s):
        super().__init__(); m=torchvision.models.resnet18(weights='DEFAULT'); m.fc=torch.nn.Identity(); s.anh=m; s.tg=torch.nn.Sequential(torch.nn.Conv1d(1024,128,5,padding=2),torch.nn.GELU(),torch.nn.Dropout(.2),torch.nn.Conv1d(128,128,5,padding=4,dilation=2),torch.nn.GELU(),torch.nn.Conv1d(128,1,1)); torch.nn.init.constant_(s.tg[-1].bias,-3.)
    def dac(s,x): return s.anh(x)
    def diem(s,z): # z: (B,T,512) ; them hieu so voi khung truoc 2 nhip
        d=z-torch.cat([z[:,:1],z[:,:1],z[:,:-2]],1); return s.tg(torch.cat([z,d],2).transpose(1,2))[:,0]
    def train(s,c=True):
        super().train(c)
        for m in s.anh.modules():
            if isinstance(m,torch.nn.BatchNorm2d): m.eval()
        return s
def bien(x,B):
    n=len(x)//B; r=lambda a,b: (a+torch.rand(B,1,1,1,1,device=D)*(b-a)).expand(B,n,1,1,1).reshape(-1,1,1,1)
    g=r(-.35,.35)[:,0,0,0]; s=r(.75,.95)[:,0,0,0]; l=torch.where(r(0,1)[:,0,0,0]<.5,-1.,1.); tx,ty=r(-.12,.12)[:,0,0,0],r(-.12,.12)[:,0,0,0]
    A=torch.stack([torch.stack([l*torch.cos(g)*s,-torch.sin(g)*s,tx],1),torch.stack([l*torch.sin(g)*s,torch.cos(g)*s,ty],1)],1)
    x=F.grid_sample(x,F.affine_grid(A,(len(x),3,S,S),align_corners=False),align_corners=False,padding_mode='reflection')
    x=x**r(.7,1.4); m=x.mean((1,2,3),keepdim=True); x=(x-m)*r(.75,1.3)+m*r(.8,1.25); y=x.mean(1,keepdim=True); return (y+(x-y)*r(.6,1.3)).clamp(0,1)
def giua(x): return x[:,:,16:176,16:176]
def hoc(luu,V,buoc,seed=0):
    R=np.random.default_rng(seed); torch.manual_seed(seed); P={v:Phim(v) for v in V}; E={v:su(v) for v in V}; co=[(v,*e) for v in V for e in E[v]]
    dong={}
    for v in V:
        q=np.convolve(P[v].dong,np.ones(T)/T,'same'); q=q.copy()
        for u,w,_ in E[v]: q[max(0,u-T//2):w+T//2]=0
        q[:T]=0;q[-T:]=0; dong[v]=(q>.01).nonzero()[0],(q>0).nonzero()[0]
    m=Mang().to(D).train(); G=[dict(params=[p for a,p in m.anh.named_parameters() if not a.startswith(('conv1','bn1','layer1'))],lr=1e-4),dict(params=m.tg.parameters(),lr=1e-3)]
    for a,p in m.anh.named_parameters(): p.requires_grad_(not a.startswith(('conv1','bn1','layer1')))
    o=torch.optim.AdamW(G,weight_decay=.05); s=torch.optim.lr_scheduler.OneCycleLR(o,[1e-4,1e-3],total_steps=buoc,pct_start=.15); ex=ThreadPoolExecutor(4); t0=time.time(); tb=None
    for i in range(buoc):
        K=[]
        for _ in range(3):
            v,u,w,n=co[R.integers(len(co))]; L=w-u
            a=int(R.integers(min(u-4,w-T+4),max(u-4,w-T+4)+1)) if L<T else int(R.integers(u-4,w-T+5)); K.append((v,a))
        for _ in range(3): v=V[R.integers(len(V))]; q=dong[v][0 if R.random()<.8 and len(dong[v][0]) else 1]; K.append((v,int(q[R.integers(len(q))])-T//2))
        X=np.stack(list(ex.map(lambda z: P[z[0]].lay(z[1]),[(v,a+j) for v,a in K for j in range(T)]))); x=torch.from_numpy(X).to(D).permute(0,3,1,2).float()/255
        y=m.diem(m.dac((bien(x,len(K))-TB)/DL).view(len(K),T,-1)); L=0; yd=y.detach().cpu().numpy()
        for b,(v,a) in enumerate(K):
            am=np.ones(T,bool); du=[]
            for u,w,n in E[v]:
                z0,z1=max(u-a,0),min(w-a+1,T)
                if z0>=T or z1<=0: continue
                am[z0:z1]=False
                if u>=a and w<a+T or (w-u>=T):   # khoang nam tron trong cua so: biet so mieng
                    if w-u>=T: continue
                    q=yd[b,z0:z1].copy(); ch=[]
                    for _ in range(n):
                        j=int(q.argmax())
                        if q[j]<-50: break
                        ch.append(z0+j); q[max(j-4,0):j+5]=-99
                    du+=ch
                    if i>buoc*.4: # da biet tuong doi cho nao: phan con lai trong khoang la am
                        for z in range(z0,z1): am[z]=all(abs(z-c)>3 for c in ch)
            if am.any(): L=L+F.softplus(y[b][torch.from_numpy(am).to(D)]).mean()*2+F.softplus(y[b][torch.from_numpy(am).to(D)]).topk(min(4,int(am.sum())))[0].mean()*.5
            if du: L=L+F.softplus(-y[b][torch.tensor(du,device=D)]).mean()
        L=L/len(K); o.zero_grad(); L.backward(); torch.nn.utils.clip_grad_norm_(m.parameters(),5.); o.step(); s.step(); tb=L.item() if tb is None else .95*tb+.05*L.item()
        if i%50==49: print(luu,i+1,round(tb,3),round(time.time()-t0),'s',flush=True)
    os.makedirs('g',exist_ok=True); torch.save(m.state_dict(),f'g/{luu}.pt'); return m.eval()
@torch.no_grad()
def doan(m,v,luu):
    p=Phim(v); Z=[]; ex=ThreadPoolExecutor(4)
    for i in range(0,p.n,256): x=torch.from_numpy(np.stack(list(ex.map(p.lay,range(i,min(i+256,p.n)))))).to(D).permute(0,3,1,2).float()/255; Z.append(m.dac((giua(x)-TB)/DL))
    y=m.diem(torch.cat(Z)[None])[0].sigmoid().cpu().numpy(); np.save(f'g/{luu}-{v}.npy',y); return y
def dinh(y,ng=.5,xa=4):
    q=y.copy(); K=[]
    while True:
        j=int(q.argmax())
        if q[j]<ng: break
        K.append(j); q[max(j-xa,0):j+xa+1]=0
    return sorted(K)
if __name__=='__main__':
    if sys.argv[1]=='hoc': hoc(sys.argv[2],sys.argv[3].split(','),int(sys.argv[4]),int(sys.argv[5]) if len(sys.argv)>5 else 0)
    else:
        m=Mang().to(D); m.load_state_dict(torch.load(f'g/{sys.argv[2]}.pt')); m.eval()
        for v in sys.argv[3].split(','): t=time.time(); y=doan(m,v,sys.argv[2]); print(v,len(y),'khung',round(time.time()-t),'s, dinh',len(dinh(y)),flush=True)
