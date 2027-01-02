import glob,os,cv2,sys,numpy as np
from ultralytics import YOLOE
from ultralytics.models.yolo.yoloe import YOLOEVPSegPredictor
# giò nhìn thấy trong bát, đếm bằng mắt
gt=dict(t002=0,t014=0,t020=0,t024=1,t027=2,t029=2,t040=2,t046=1,t056=2,t062=2,t080=0,t094=0,t097=0,t099=1,t110=0,t118=0,t122=1,t150=0,t200=0)
sz=int(sys.argv[1]); m=YOLOE('yoloe-26l-seg.pt')
vp=dict(bboxes=np.array([[486,228,558,344],[628,248,740,305],[250,510,485,732],[440,200,600,360]],float),cls=np.array([0,0,1,2]))
os.makedirs(f'tam/vp_{sz}',exist_ok=True)
for conf in (0.1,):
    for f in sorted(glob.glob('tam/frames/*.jpg')):
        k=os.path.basename(f)[:4]
        r=m.predict(f,refer_image='tam/frames/t056.jpg',visual_prompts=vp,predictor=YOLOEVPSegPredictor,imgsz=sz,conf=conf,device='mps',verbose=False)[0]
        g=[];stock=0
        for b in r.boxes:
            if int(b.cls)!=0: continue
            x1,y1,x2,y2=[int(v) for v in b.xyxy[0]]; cx,cy=(x1+x2)/2,(y1+y2)/2
            if 245<cx<490 and 500<cy<740: stock+=1
            else: g.append((round(float(b.conf),2),[x1,y1,x2,y2]))
        g.sort(reverse=True)
        print(sz,k,'thật',gt[k],'| >=.5:',sum(c>=.5 for c,_ in g),'>=.25:',sum(c>=.25 for c,_ in g),'>=.1:',len(g),'| âu:',stock,g[:4])
        cv2.imwrite(f'tam/vp_{sz}/{k}.jpg',r.plot(masks=False,line_width=2))
