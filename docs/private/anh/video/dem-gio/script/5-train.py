import time; from ultralytics import YOLO
t=time.time(); m=YOLO('yolo26n.pt')
m.train(data='nhan/d.yaml',imgsz=800,epochs=18,batch=8,device='mps',degrees=180,flipud=.5,fliplr=.5,scale=.3,mosaic=.7,close_mosaic=4,val=False,workers=2,plots=False,project='runs',name='g1',exist_ok=True,seed=0,verbose=False)
print('XONG giây',round(time.time()-t))
