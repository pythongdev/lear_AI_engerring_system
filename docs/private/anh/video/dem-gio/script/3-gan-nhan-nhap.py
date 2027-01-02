import glob,os,json,cv2,numpy as np
from ultralytics import YOLOE
from ultralytics.models.yolo.yoloe import YOLOEVPSegPredictor
m=YOLOE('yoloe-26l-seg.pt')
vp=dict(bboxes=np.array([[826,328,898,444],[968,348,1080,405],[780,300,940,460]],float),cls=np.array([0,0,1]))
ref='tam/wide/a113.jpg'; out={}
for f in sorted(glob.glob('tam/wide/a*.jpg')):
    i=int(os.path.basename(f)[1:4]); 
    if i<44: continue
    r=m.predict(f,refer_image=ref,visual_prompts=vp,predictor=YOLOEVPSegPredictor,imgsz=1280,conf=.08,device='mps',verbose=False)[0]
    L=[]
    for b in sorted(r.boxes,key=lambda b:-float(b.conf)):
        if int(b.cls)!=0: continue
        q=[int(v) for v in b.xyxy[0]]; w,h=q[2]-q[0],q[3]-q[1]
        if not(70<max(w,h)<150 and min(w,h)>28): continue
        if any(max(abs(q[j]-p[j]) for j in range(4))<25 for p in L): continue
        L.append(q)
    out[i]=L
json.dump(out,open('ket-qua/nhan-nhap.json','w')); print(sum(map(len,out.values())),len(out))
