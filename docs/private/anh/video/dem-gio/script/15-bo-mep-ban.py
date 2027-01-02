src=open('14-so-hai-ban.py').read(); exec(src[:src.index("for ten,w in")])
i0=src.index("def cong"); exec(src[i0:src.index("for ten,w in")])
dia=lambda d:885<d[2]<1090 and 365<d[3]<575
for ten,w in(('BAN 1','../stage/dem-gio/gio-thu-yolo26n.pt'),('BAN 2','runs/detect/runs/g2/weights/last.pt')):
    F=chay(YOLO(w),n2); G=[[d for d in x if not(i>900 and dia(d)) and d[2]<1285] for i,x in enumerate(F)]
    print(ten,'bo mep phai: 4 bat cung luc dung',sum(len(x)==4 for x in G[310:360]),'/50; cong ca video (that 4):',*cong([len(x) for x in G]))
    print('   ban trong 0-40s: khung bao nham',sum(len(x)>0 for x in G[:200]),'/200')
