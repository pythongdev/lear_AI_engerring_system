"""Model nhin mot bat: 0, 1 hay 2 mieng gio. Xoay, lat, doi sang toi, che mot phan ngay tren GPU."""
import torch,torchvision,numpy as np,math,time
import torch.nn.functional as F
D='mps'; TB=torch.tensor([.485,.456,.406]).view(1,3,1,1).to(D); DL=torch.tensor([.229,.224,.225]).view(1,3,1,1).to(D)
class Dino(torch.nn.Module):
    """DINOv2 ViT-S/14 (Apache 2.0), o bat phong len 196 diem, dau ra 3 lop tu token chung va trung binh cac o nho."""
    def __init__(s):
        super().__init__(); import sys,os
        r=os.environ.get('DINO','../dino'); sys.path.insert(0,r+'/ma')
        from dinov2.hub.backbones import dinov2_vits14
        s.than=dinov2_vits14(pretrained=False); s.than.load_state_dict(torch.load(r+'/trong-so/vits14.pth',map_location='cpu',weights_only=True)); s.dau=torch.nn.Linear(768,3)
    def forward(s,x):
        z=s.than.forward_features(F.interpolate(x,size=(196,196),mode='bilinear',align_corners=False)); return s.dau(torch.cat([z['x_norm_clstoken'],z['x_norm_patchtokens'].mean(1)],1))
def dung(ten):
    ten=ten.rstrip('+')
    tv=torchvision.models
    if ten=='mobilenet': m=tv.mobilenet_v3_small(weights='DEFAULT'); m.classifier[3]=torch.nn.Linear(m.classifier[3].in_features,3)
    if ten=='resnet18': m=tv.resnet18(weights='DEFAULT'); m.fc=torch.nn.Linear(m.fc.in_features,3)
    if ten=='resnet50': m=tv.resnet50(weights='DEFAULT'); m.fc=torch.nn.Linear(m.fc.in_features,3)
    if ten=='convnext': m=tv.convnext_tiny(weights='DEFAULT'); m.classifier[2]=torch.nn.Linear(m.classifier[2].in_features,3)
    if ten=='dino': m=Dino()
    return m.to(D)
def bien(x):
    n=len(x); g=torch.rand(n,device=D)*2*math.pi; s=.85+torch.rand(n,device=D)*.35; l=torch.where(torch.rand(n,device=D)<.5,-1.,1.)
    t=(torch.rand(n,2,device=D)-.5)*.2
    A=torch.stack([torch.stack([l*torch.cos(g)*s,-torch.sin(g)*s,t[:,0]],1),torch.stack([l*torch.sin(g)*s,torch.cos(g)*s,t[:,1]],1)],1)
    x=F.grid_sample(x,F.affine_grid(A,x.shape,align_corners=False),align_corners=False,padding_mode='reflection')
    r=lambda a,b: a+torch.rand(n,1,1,1,device=D)*(b-a)
    x=x**r(.65,1.5); m=x.mean((2,3),keepdim=True); x=(x-m)*r(.7,1.35)+m*r(.75,1.3); y=x.mean(1,keepdim=True); x=y+(x-y)*r(.5,1.4); x=x+ (torch.rand(n,3,1,1,device=D)-.5)*.08
    k=torch.rand(n,device=D)<.3; lo=F.interpolate(F.avg_pool2d(x,3),size=x.shape[-2:],mode='bilinear'); x=torch.where(k.view(-1,1,1,1),lo,x)
    H=x.shape[-1]; yy,xx=torch.meshgrid(torch.arange(H,device=D),torch.arange(H,device=D),indexing='ij')
    cx,cy,w,h=[r(0,H) for _ in range(2)]+[r(.05*H,.22*H) for _ in range(2)]; e=((xx-cx).abs()<w)&((yy-cy).abs()<h)&(r(0,1)<.35)
    return torch.where(e,r(0,1).expand_as(x),x).clamp(0,1)
def cho(X): return torch.from_numpy(X).to(D).permute(0,3,1,2).float()/255
def hoc(ten,X,y,nhom,buoc,lo=48,lr=4e-4,seed=0,in_=False):
    """Moi lop mot phan deu nhau, trong lop thi moi vet (bat) deu nhau."""
    torch.manual_seed(seed); R=np.random.default_rng(seed); m=dung(ten); m.train();
    if ten.endswith('+'):   # giu thong ke BatchNorm cua ImageNet: anh tang cuong khac anh that nen hoc lai thong ke lam lech
        for q in m.modules():
            if isinstance(q,torch.nn.BatchNorm2d): q.eval()
    y=np.asarray(y); nhom=np.asarray(nhom)
    w=np.zeros(len(y))
    for c,t in zip((0,1,2),(.5,.3,.2)):
        G=np.unique(nhom[y==c])
        for g in G: k=(y==c)&(nhom==g); w[k]=t/len(G)/k.sum()
    w/=w.sum(); G=[dict(params=m.than.parameters(),lr=lr),dict(params=m.dau.parameters(),lr=1e-3)] if ten=='dino' else m.parameters(); o=torch.optim.AdamW(G,lr=lr,weight_decay=.05); s=torch.optim.lr_scheduler.OneCycleLR(o,[lr,1e-3] if ten=='dino' else lr,total_steps=buoc,pct_start=.15); t0=time.time(); tb=0
    for i in range(buoc):
        k=R.choice(len(y),lo,p=w); x=(bien(cho(X[k]))-TB)/DL; L=F.cross_entropy(m(x),torch.from_numpy(y[k]).long().to(D),label_smoothing=.05)
        o.zero_grad(); L.backward(); o.step(); s.step(); tb=.95*tb+.05*L.item() if i else L.item()
        if in_ and i%100==99: print(ten,i+1,round(tb,3),round(time.time()-t0),'s',flush=True)
    return m.eval()
@torch.no_grad()
def doan(m,X,lo=96):
    P=[]; R=(0,2) if isinstance(m,Dino) else range(4)
    for i in range(0,len(X),lo):
        x=(cho(X[i:i+lo])-TB)/DL; P.append(sum(torch.softmax(m(torch.rot90(x,r,(2,3))),1) for r in R).cpu().numpy()/len(R))
    return np.concatenate(P) if P else np.zeros((0,3))
