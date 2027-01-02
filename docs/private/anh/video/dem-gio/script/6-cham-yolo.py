import glob,os,cv2
from ultralytics import YOLO
m=YOLO('gio-thu-yolo26n.pt')
gt={i:int(18<=i<=72) for i in range(1,81) if i!=73}   # đếm bằng mắt; b73 bát ra khỏi khung, bỏ
R={}
os.makedirs('tam/ev',exist_ok=True)
for i in gt:
    r=m.predict(f'tam/wide/b{i:03d}.jpg',imgsz=800,conf=.1,device='mps',verbose=False)[0]
    R[i]=[(round(float(b.conf),2),[int(v) for v in b.xyxy[0]]) for b in r.boxes]
    if i in(18,20,24,30,36,42,48,54,60,66,72,76): cv2.imwrite(f'tam/ev/b{i:03d}.jpg',cv2.resize(r.plot(line_width=2)[0:600],(670,300)))
for c in (.25,.4,.5,.6):
    n={i:sum(s>=c for s,_ in R[i]) for i in gt}
    print('ngưỡng',c,'| đúng số',sum(n[i]==gt[i] for i in gt),'/',len(gt),'| có giò: đúng',sum(n[i]==1 for i in gt if gt[i]),'/',sum(gt.values()),'sót',[i for i in gt if gt[i] and n[i]==0],'thừa',[i for i in gt if n[i]>gt[i]])
