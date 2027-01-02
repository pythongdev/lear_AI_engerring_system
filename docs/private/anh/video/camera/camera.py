#!/usr/bin/env python3
"""Tìm camera Imou trong mạng quán, đăng nhập, tải video cũ, thử đếm giò trực tiếp. Cách dùng: HUONG-DAN.md

  camera.py tim                              liệt kê camera trong mạng
  camera.py thu                              đăng nhập đúng một lần, chụp một khung
  camera.py tai 2026-12-30T07:30 30          tải 30 phút từ thẻ nhớ, ra file .mp4
  camera.py dem 20                           THỬ: đếm giò trên luồng trực tiếp trong 20 giây

Chỉ xem và ghi, không đổi cài đặt camera. Mật khẩu ở ~/.config/imou/gio, địa chỉ IP ở ~/.config/imou/gio-ip,
không nằm trong repo. Mật khẩu đưa cho ffmpeg qua stdin nên không hiện trong danh sách tiến trình."""
import datetime, hashlib, ipaddress, json, os, re, select, socket, struct, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote

CAU_HINH = os.path.expanduser('~/.config/imou/')
DAY = os.path.dirname(os.path.abspath(__file__))
RA = os.environ.get('CAMERA_RA') or os.path.join(DAY, '..', 'video')  # thư mục lưu ảnh và video
SONG = '/cam/realmonitor?channel=1&subtype=0'
MODEL = os.path.join(DAY, '..', 'dem-gio', 'gio-thu-2-yolo26n.pt')
VUNG_BAN = 'crop=1341:940:225:562,scale=1340:940'  # góc quay buổi sáng, khung 2880 x 1620


def doc(ten):
    try:
        with open(CAU_HINH + ten) as f:
            s = f.read().strip()
    except FileNotFoundError:
        s = ''
    return s or sys.exit(f'Chưa có ~/.config/imou/{ten}, xem HUONG-DAN.md phần Đăng nhập')


# ---------- tìm ----------
def cac_mang():
    """Mạng của máy này, và mạng của modem phía trên nếu quán có hai lớp."""
    r = subprocess.run(['traceroute', '-n', '-q1', '-w1', '-m2', '1.1.1.1'], capture_output=True, text=True).stdout
    ip = re.findall(r'^\s*\d+\s+(\d+\.\d+\.\d+\.\d+)', r, re.M)
    return [i.rsplit('.', 1)[0] for i in ip if ipaddress.ip_address(i).is_private]


def hoi_ten(mang):
    """Giao thức tìm thiết bị của Dahua/Imou (UDP 37810), không cần mật khẩu."""
    m = b'{ "method" : "DHDiscover.search", "params" : { "mac" : "", "uni" : 1 } }\n'
    goi = b'\x20\0\0\0DHIP' + b'\0' * 8 + struct.pack('<I', len(m)) + b'\0' * 4 + struct.pack('<I', len(m)) + b'\0' * 4 + m
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.setblocking(False)
    thay = {}
    for _ in range(2):
        for i in range(1, 255):
            try:
                s.sendto(goi, (f'{mang}.{i}', 37810))
            except OSError:
                pass
            if i % 25 == 0:
                time.sleep(.1)
        het = time.time() + 3
        while time.time() < het:
            if select.select([s], [], [], .3)[0]:
                try:
                    d, a = s.recvfrom(8192)
                    t = json.loads(d[32:].rstrip(b'\0\n ').decode('latin1'))['params']['deviceInfo']
                    thay[a[0]] = (t.get('DeviceType'), t.get('SerialNo'))
                except (OSError, ValueError, KeyError):
                    pass
    return thay


def cong_mo(a):
    with socket.socket() as s:
        s.settimeout(1.5)
        return a, s.connect_ex(a) == 0


def tim():
    for mang in cac_mang():
        ten = hoi_ten(mang)
        with ThreadPoolExecutor(100) as t:
            mo = {}
            for (ip, c), ok in t.map(cong_mo, [(f'{mang}.{i}', c) for c in (554, 37777, 8000) for i in range(1, 255)]):
                if ok:
                    mo.setdefault(ip, []).append(c)
        print(f'Mạng {mang}.x: {len(ten)} camera Imou/Dahua trả lời')
        for ip in sorted(set(ten) | set(mo), key=lambda x: int(x.split('.')[-1])):
            kieu, seri = ten.get(ip, ('không phải Imou, cần xem tận nơi', '-'))
            print(f'  {ip:16} {kieu:34} số seri {seri:16} cổng mở {mo.get(ip, [])}')


# ---------- đăng nhập và lấy hình ----------
def md5(s):
    return hashlib.md5(s.encode()).hexdigest()


def describe(duong):
    """Hỏi camera về một luồng, gửi mật khẩu đúng một lần. Trả (mã, nội dung)."""
    ip, mk = doc('gio-ip'), doc('gio')
    u = f'rtsp://{ip}:554{duong}'
    s = socket.create_connection((ip, 554), 5)
    s.settimeout(6)

    def gui(n, a=''):
        s.sendall(f'DESCRIBE {u} RTSP/1.0\r\nCSeq: {n}\r\nAccept: application/sdp\r\n{a}\r\n'.encode())
        d = b''
        while b'\r\n\r\n' not in d:
            x = s.recv(8192)
            if not x:
                return 0, '', ''  # camera tự ngắt: thường là không có video ở giờ đó
            d += x
        dau, _, than = d.partition(b'\r\n\r\n')
        m = re.search(rb'Content-Length:\s*(\d+)', dau, re.I)
        while m and len(than) < int(m[1]):
            than += s.recv(8192)
        return int(dau.split()[1]), dau.decode('latin1'), than.decode('latin1')

    ma, dau, than = gui(1)
    if ma == 401:
        vung, so = re.search('realm="([^"]*)"', dau)[1], re.search('nonce="([^"]*)"', dau)[1]
        dap = md5(f'{md5(f"admin:{vung}:{mk}")}:{so}:{md5("DESCRIBE:" + u)}')
        ma, dau, than = gui(2, f'Authorization: Digest username="admin", realm="{vung}", nonce="{so}", uri="{u}", response="{dap}"\r\n')
    s.close()
    return ma, than


def mo_luong(duong):
    """Kiểm đăng nhập trước, sai là dừng luôn để camera không bị khoá. Trả số hình mỗi giây."""
    ma, than = describe(duong)
    if ma != 200:
        sys.exit({401: 'Sai mật khẩu. KHÔNG chạy lại nhiều lần, camera có thể tự khoá.', 0: 'Camera không có video ở giờ này.'}.get(ma, f'Camera trả mã {ma}'))
    m = re.search(r'a=framerate:([\d.]+)', than)
    return float(m[1]) if m else 15.0


def ffmpeg(duong, *ra):
    """Lệnh ffmpeg và phần đưa vào stdin; mật khẩu chỉ nằm ở phần stdin."""
    url = f'rtsp://admin:{quote(doc("gio"), safe="")}@{doc("gio-ip")}:554{duong}'
    lenh = ['ffmpeg', '-v', 'fatal', '-y', '-f', 'concat', '-safe', '0', '-protocol_whitelist',
            'pipe,file,rtsp,rtp,udp,tcp,crypto,data', '-i', 'pipe:0', *ra]
    return lenh, f"ffconcat version 1.0\nfile '{url}'\noption rtsp_transport tcp\n".encode()


def thu():
    hz = mo_luong(SONG)
    ra = os.path.join(RA, 'khung-thu.jpg')
    lenh, vao = ffmpeg(SONG, '-frames:v', '1', '-q:v', '2', ra)
    subprocess.run(lenh, input=vao, timeout=30, check=True)
    print(f'Đăng nhập được, {hz:.0f} hình/giây. Ảnh: {os.path.normpath(ra)}')


def tai(bat_dau, phut):
    t, n, k = datetime.datetime.fromisoformat(bat_dau), float(phut), '%Y_%m_%d_%H_%M_%S'
    d = f'/cam/playback?channel=1&subtype=0&starttime={t.strftime(k)}&endtime={(t + datetime.timedelta(minutes=n)).strftime(k)}'
    hz = mo_luong(d)
    ten = os.path.normpath(os.path.join(RA, f'{t:%d-%m-%Y_%H%M}.mp4'))
    # Mốc thời gian camera gửi bị dồn lại, nên bỏ đi và đánh lại đều theo số hình mỗi giây.
    lenh, vao = ffmpeg(d, '-map', '0:v', '-c', 'copy', '-f', 'hevc', 'pipe:1')
    t0 = time.time()
    a = subprocess.Popen(lenh, stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    b = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-framerate', str(hz), '-f', 'hevc', '-i', 'pipe:0', '-c', 'copy',
                          '-tag:v', 'hvc1', '-movflags', '+faststart', ten + '.dang-tai.mp4'], stdin=subprocess.PIPE)
    a.stdin.write(vao)
    a.stdin.close()
    # Hết video camera không tự đóng luồng, nên 15 giây không có hình mới thì coi là xong.
    cho = 40
    while select.select([a.stdout], [], [], cho)[0]:
        cho = 15
        x = os.read(a.stdout.fileno(), 1 << 20)
        if not x:
            break
        b.stdin.write(x)
    a.terminate()
    b.stdin.close()
    b.wait()
    if b.returncode:
        sys.exit('Tải lỗi')
    os.replace(ten + '.dang-tai.mp4', ten)
    dai = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', ten],
                               capture_output=True, text=True).stdout or 0) / 60
    print(f'{ten}: được {dai:.1f}/{n:g} phút, {os.path.getsize(ten) / 1e6:.0f} MB, tải trong {time.time() - t0:.0f} giây')
    if dai < n * .9:
        print('Thiếu hơn 10%: camera không ghi lúc không có chuyển động, hoặc mạng đứt giữa chừng. So đồng hồ trên hình.')


# ---------- thử đếm trực tiếp ----------
def bo_trung(o):
    giu = []
    for x in sorted(o, key=lambda x: -x[4]):
        def chong(y):
            w, h = min(x[2], y[2]) - max(x[0], y[0]), min(x[3], y[3]) - max(x[1], y[1])
            g = max(w, 0) * max(h, 0)
            return g / ((x[2] - x[0]) * (x[3] - x[1]) + (y[2] - y[0]) * (y[3] - y[1]) - g)
        if all(chong(y) < .4 for y in giu):
            giu.append(x)
    return giu


def dem(giay):
    import numpy as np
    from ultralytics import YOLO
    m = YOLO(MODEL)
    m.predict(np.zeros((940, 1340, 3), np.uint8), imgsz=800, device='mps', verbose=False)  # lần đầu chậm vì nạp model
    mo_luong(SONG)
    lenh, vao = ffmpeg(SONG, '-vf', f'fps=5,{VUNG_BAN}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', 'pipe:1')
    p = subprocess.Popen(lenh, stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    p.stdin.write(vao)
    p.stdin.close()
    xu_ly, thay, t0 = [], [], None
    while t0 is None or time.time() - t0 < float(giay):
        b = p.stdout.read(1340 * 940 * 3)
        if len(b) < 1340 * 940 * 3:
            break
        t0 = t0 or time.time()
        t = time.time()
        o = m.predict(np.frombuffer(b, np.uint8).reshape(940, 1340, 3), imgsz=800, conf=.25, device='mps', verbose=False)[0]
        thay.append(len(bo_trung(o.boxes.data.cpu().tolist())))
        xu_ly.append(time.time() - t)
        if len(thay) % 5 == 0:
            print(f'{time.strftime("%H:%M:%S")} đang thấy {thay[-1]} miếng giò', flush=True)
    p.terminate()
    s = sorted(xu_ly)
    print(f'{len(s)} khung trong {time.time() - t0:.1f} giây; mỗi khung tính mất {s[len(s) // 2] * 1000:.0f} ms (giữa), '
          f'{s[int(len(s) * .95)] * 1000:.0f} ms (chậm nhất 5%); cần dưới 200 ms để theo kịp 5 khung/giây')


if __name__ == '__main__':
    viec = {'tim': tim, 'thu': thu, 'tai': tai, 'dem': dem}
    if len(sys.argv) < 2 or sys.argv[1] not in viec:
        sys.exit(__doc__)
    os.makedirs(RA, exist_ok=True)
    viec[sys.argv[1]](*sys.argv[2:])
