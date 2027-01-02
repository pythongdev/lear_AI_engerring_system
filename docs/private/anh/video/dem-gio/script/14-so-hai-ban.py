# So bản 1 và bản 2 trên cùng bài kiểm. Ngưỡng 0,25 và luật cộng giữ nguyên từ trước khi train bản 2.
import glob,sys
from ultralytics import YOLO
s=open('../stage/dem-gio/script/7-dem-theo-vet.py').read(); a=s.index('def iou'); exec(s[a:s.index('gt={')])
C=.25; gt={i:int(18<=i<=72) for i in range(1,81) if i!=73}
n2=sorted(glob.glob('../n/f5/*.jpg')); n1=sorted(glob.glob('../trial/full/*.jpg'))
def chay(m,fs):
    o=[]
    for k in range(0,len(fs),16): o+=[[(c,q,(q[0]+q[2])/2,(q[1]+q[3])/2) for c,q in det(r) if c>=C] for r in m.predict(fs[k:k+16],imgsz=800,conf=.05,device='mps',verbose=False)]
    return o
def cong(n):
    ep=[];last=-99
    for i,v in enumerate(n):
        if v:
            if i-last>25: ep.append([i,i])
            ep[-1][1]=i; last=i
    o=[(f'{a/5:.0f}-{b/5:.0f}s',max([x for x in range(1,6) if sum(y>=x for y in n[a:b+1])>=5] or [0])) for a,b in ep]
    return sum(x for _,x in o),o
for ten,w in(('BẢN 1','../stage/dem-gio/gio-thu-yolo26n.pt'),('BẢN 2','runs/detect/runs/g2/weights/last.pt')):
    m=YOLO(w); print('==',ten)
    F=chay(m,[f'../trial/wide/b{i:03d}.jpg' for i in gt]); n={i:len(f) for i,f in zip(gt,F)}
    print('1. bát thứ ba, ngày 2/1: đúng',sum(n[i]==gt[i] for i in gt),'/79; sót',sum(n[i]<gt[i] for i in gt),'thừa',sum(n[i]>gt[i] for i in gt))
    F=chay(m,n2); dia=lambda d:885<d[2]<1090 and 365<d[3]<575
    f=lambda a,b,y0:[sum(790<d[2]<1010 and y0<d[3]<600 for d in x) for x in F[int(a*5):int(b*5)]]
    v=f(54,116,440); print('2. bát giữ riêng, ngày 1/1, rau phủ giò: thấy đúng 1 miếng',sum(x==1 for x in v),'/',len(v),'sót',sum(x==0 for x in v))
    v=f(129.5,137,425); print('   bát giữ riêng, đã chan canh:',sum(x==1 for x in v),'/',len(v))
    G=[[d for d in x if not(i>900 and dia(d))] for i,x in enumerate(F)]
    print('3. bát không giò giữ riêng (giây 251,5-257): khung báo nhầm',sum(len(x)>0 for x in G[1258:1286]),'/',len(G[1258:1286]))
    print('   4 bát cùng lúc (giây 62-72): đúng 4 miếng',sum(len(x)==4 for x in G[310:360]),'/ 50')
    print('4. cộng video ngày 1/1 (thật 4, đã bỏ vùng đĩa lạ):',*cong([len(x) for x in G]))
    print('   số khung có ô ở vùng đĩa lạ:',sum(any(dia(d) for d in x) for x in F[910:]),'/',len(F[910:]))
    print('5. cộng video ngày 2/1 (thật 3):',*cong([len(x) for x in chay(m,n1)]))
