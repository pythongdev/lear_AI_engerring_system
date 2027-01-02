import glob
from ultralytics import YOLO
m=YOLO('gio-thu-yolo26n.pt')
def iou(a,b):
    w=min(a[2],b[2])-max(a[0],b[0]);h=min(a[3],b[3])-max(a[1],b[1])
    if w<=0 or h<=0: return 0
    i=w*h; return i/((a[2]-a[0])*(a[3]-a[1])+(b[2]-b[0])*(b[3]-b[1])-i)
def det(r):
    o=[]
    for s,q in sorted(((float(b.conf),b.xyxy[0].tolist()) for b in r.boxes),reverse=True):
        if all(iou(q,p)<.4 for _,p in o): o.append((s,q))
    return o
gt={i:int(18<=i<=72) for i in range(1,81) if i!=73}
D={i:det(m.predict(f'tam/wide/b{i:03d}.jpg',imgsz=800,conf=.05,device='mps',verbose=False)[0]) for i in gt}
for c in(.15,.2,.25,.3,.4):
    n={i:sum(s>=c for s,_ in D[i]) for i in gt}
    print('đã bỏ ô trùng, ngưỡng',c,'đúng',sum(n[i]==gt[i] for i in gt),'/79 sót',[i for i in gt if n[i]<gt[i]],'thừa',[i for i in gt if n[i]>gt[i]])
fs=sorted(glob.glob('tam/full/*.jpg')); F=[]
for k in range(0,len(fs),16):
    for r in m.predict(fs[k:k+16],imgsz=800,conf=.05,device='mps',verbose=False): F.append(det(r))
for c in(.2,.25,.3):
    T=[]
    for n,ds in enumerate(F):
        for s,q in ds:
            if s<c: continue
            x,y=(q[0]+q[2])/2,(q[1]+q[3])/2
            o=[t for t in T if n-t['l']<=15 and t['l']<n and ((t['x']-x)**2+(t['y']-y)**2)**.5<120+45*(n-t['l'])]
            if o: t=min(o,key=lambda t:(t['x']-x)**2+(t['y']-y)**2); t.update(l=n,x=x,y=y); t['h']+=1
            else: T.append(dict(a=n,l=n,x=x,y=y,h=1))
    print('đếm cả video, ngưỡng',c,[(f"{t['a']/5:.0f}-{t['l']/5:.0f}s",t['h']) for t in T if t['h']>=5],'bị loại vì quá ngắn:',sum(t['h']<5 for t in T))
