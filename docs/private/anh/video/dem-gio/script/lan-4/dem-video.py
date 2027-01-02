"""Đếm giò trong một video đã tải từ camera, bằng bản lần 4.

    python3 script/lan-4/dem-video.py ../video/28-12-2026_0730.mp4     # đứng ở thư mục dem-gio

Chạy hoàn toàn trên máy này, không gửi hình đi đâu. In lúc từng miếng được đếm theo phút:giây trong video, rồi tổng số miếng.
Cần ffmpeg, máy Mac chip M và các gói ultralytics, torch, opencv-python, scipy.
Góc camera phải giống các buổi sáng cuối tháng 12-2026, vì vùng bàn được cắt theo toạ độ cố định."""
import os
import subprocess
import sys
import tempfile

import cv2
import numpy as np
import torch

DAY = os.path.dirname(os.path.abspath(__file__))
LAN3 = os.path.join(DAY, '..', 'lan-3')
MODEL = os.path.join(DAY, '..', '..', 'gio-lan-4-dinov2.pt')
NEN, LECH = (.485, .456, .406), (.229, .224, .225)
# Khoá 2027-01-02 21:29, trước khi chạy model trên video 28-12.
LUAT = dict(len_=2., xuong=25., he=.25, san=.02, som=0)
sys.path[:0] = [DAY, LAN3]


def may_tinh():
    return 'mps' if torch.backends.mps.is_available() else 'cpu'


def nap_model(may):
    from vit import DemMieng
    m = DemMieng()
    m.load_state_dict(torch.load(MODEL, map_location='cpu', weights_only=True))
    return m.float().eval().to(may)


@torch.no_grad()
def xem(m, anh, may):
    """Xác suất 0, 1, 2 miếng của một loạt ảnh bát: trung bình hai hướng xoay 0 và 180 độ."""
    R = []
    for i in range(0, len(anh), 96):
        x = torch.from_numpy(np.stack(anh[i:i + 96])).to(may).permute(0, 3, 1, 2).float() / 255
        x = (x - torch.tensor(NEN, device=may).view(1, 3, 1, 1)) / torch.tensor(LECH, device=may).view(1, 3, 1, 1)
        R.append(sum(torch.softmax(m(torch.rot90(x, r, (2, 3))), 1) for r in (0, 2)).cpu().numpy() / 2)
    return np.concatenate(R)


def xac_suat(V, c, n):
    """Chỉ xem các ô thuộc vệt bát. Ảnh gần như không đổi so với lần xem trước thì dùng lại kết quả, tối đa 8 khung liền."""
    may = may_tinh()
    m = nap_model(may)
    P = np.tile(np.float32([1, 0, 0]), (n, 1))
    cho, anh, lai = [], [], []

    def chay():
        if cho:
            P[np.array(cho)] = xem(m, anh, may)
            cho.clear()
            anh.clear()

    for v in V:
        truoc, dem, goc = None, 0, None
        for _, x in v:
            a = c[x]
            g = cv2.resize(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), (32, 32), interpolation=cv2.INTER_AREA).astype(np.int16)
            if truoc is not None and dem < 8:
                d = np.abs(g - truoc)
                if d.mean() < 2.5 and (d > 25).mean() < .004:
                    lai.append((x, goc))
                    dem += 1
                    continue
            cho.append(x)
            anh.append(a)
            truoc, dem, goc = g, 0, x
            if len(cho) >= 960:
                chay()
    chay()
    for x, y in lai:
        P[x] = P[y]
    return P


def main():
    if len(sys.argv) != 2 or not os.path.isfile(sys.argv[1]):
        sys.exit(__doc__)
    mp4 = os.path.abspath(sys.argv[1])
    os.chdir(tempfile.mkdtemp(prefix='dem-gio-'))
    subprocess.run([sys.executable, os.path.join(LAN3, 'soi.py'), 'v', mp4], check=True)
    from chuoi import nap
    from manh import manh
    from noi import dem_bat, noi
    k, o, c = nap('v')
    V = manh(k, o)
    P = xac_suat(V, c, len(o))
    np.save('xac-suat.npy', P)
    L = dem_bat(V, P, noi(V, P, o, lam=3.), **LUAT)
    for f in L:
        print(f'  {int(f / 5) // 60:02d}:{int(f / 5) % 60:02d} thêm 1 miếng')
    print('Tổng:', len(L), 'miếng. Số đo trung gian nằm ở', os.getcwd())


if __name__ == '__main__':
    main()
