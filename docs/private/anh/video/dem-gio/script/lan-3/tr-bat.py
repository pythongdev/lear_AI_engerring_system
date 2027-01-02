import time; from ultralytics import YOLO
t=time.time(); m=YOLO('yolo26n.pt')
m.train(data='bat/d.yaml',imgsz=640,epochs=40,batch=16,device='mps',degrees=180,flipud=.5,fliplr=.5,scale=.35,translate=.15,mosaic=.6,close_mosaic=8,val=False,workers=2,plots=False,project='runs',name='bat',exist_ok=True,seed=0,verbose=False)
print('XONG giây',round(time.time()-t))
