import glob,cv2
src=open('script/7-dem-theo-vet.py').read(); exec(src[:src.index('gt={')])
fs=sorted(glob.glob('tam/full/*.jpg')); F=[]
for k in range(0,len(fs),16):
    for r in m.predict(fs[k:k+16],imgsz=800,conf=.05,device='mps',verbose=False): F.append(det(r))
for c in(.15,.2,.25,.3):
    n=[sum(s>=c for s,_ in d) for d in F]; ep=[];last=-99
    for i,v in enumerate(n):
        if v:
            if i-last>25: ep.append([i,i])      # nghỉ quá 5 giây = lượt mới
            ep[-1][1]=i; last=i
    o=[]
    for a,b in ep:
        v=n[a:b+1]; mx=max([x for x in range(1,6) if sum(y>=x for y in v)>=5] or [0]); o.append((f'{a/5:.0f}-{b/5:.0f}s',mx))
    print('ngưỡng',c,o,'TỔNG',sum(x for _,x in o))
for p in sorted(glob.glob('tam/dien-thoai/*.jpg')):
    print(p.split('/')[-1],[(round(s,2),[int(v) for v in q]) for s,q in det(m.predict(p,imgsz=800,conf=.1,device='mps',verbose=False)[0])][:3])
W=cv2.VideoWriter('tam/gio-nhan-dien.mp4',cv2.VideoWriter_fourcc(*'mp4v'),5,(1000,702))
for i in range(90,660):
    im=cv2.imread(fs[i])
    for s,q in F[i]:
        if s>=.25: cv2.rectangle(im,(int(q[0]),int(q[1])),(int(q[2]),int(q[3])),(0,220,0),4); cv2.putText(im,f'gio {s:.2f}',(int(q[0]),int(q[1])-8),0,1,(0,220,0),3)
    cv2.putText(im,f'{i/5:.1f}s  gio trong khung: {sum(s>=.25 for s,_ in F[i])}',(20,920),0,1.3,(0,255,255),3)
    W.write(cv2.resize(im,(1000,702)))
W.release()
