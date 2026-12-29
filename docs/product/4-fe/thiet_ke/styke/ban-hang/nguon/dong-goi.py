#!/usr/bin/env python3
"""Gói bản thử bốn trang soạn menu thành một file tự đứng: ../ban-hang.html. Chạy: python3 nguon/dong-goi.py

Vì sao một file: macOS chỉ cho Chrome đọc đúng file được mở, file nằm cạnh bị chặn nên trang ra trắng (F-097).
Sửa ở nguon/ rồi gói lại, đừng sửa file đã gói. Ảnh cắt từ fe/public/images/ và ../nhan-vien/nguon/anh/, chỉ để minh hoạ.
"""
import base64
import json
import re
from pathlib import Path

N = Path(__file__).resolve().parent
RA = N.parent / "ban-hang.html"


def main():
    anh = {p.stem: "data:image/webp;base64," + base64.b64encode(p.read_bytes()).decode() for p in sorted((N / "anh").glob("*.webp"))}
    chuyen = ["Hết giò giữa buổi", "Trứng tăng giá", "Thêm món ngày Tết", "Thêm nhân tôm"]
    tab = [("san-pham", "Sản phẩm"), ("combo", "Combo"), ("topping", "Topping"), ("menu-gia", "Menu &amp; giá")]
    ra = f"""<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Thực đơn · bản thử</title>
<!-- FILE SINH RA từ nguon/ bằng nguon/dong-goi.py. Đừng sửa ở đây.
     BẢN THỬ của bốn trang soạn menu (T-591): Sản phẩm, Combo, Topping, Menu & giá. Đề xuất của Claude, không phải hợp đồng, chưa phải trang thật.
     Lý do từng chỗ ở san-pham.md, combo.md, topping.md, menu-gia.md, danh-muc.md cạnh file này. Luật quán ở master_plan/shop-facts.md.
     Số là số mẫu theo §4.3; không ghi vào đâu, tải lại trang là về đầu. -->
<style>
{(N / "trang.css").read_text(encoding="utf-8")}
</style>
</head>
<body>
<header id="dau">
<img data-anh="banhcuon" alt=""><b>Thực đơn</b>
<nav id="tab" aria-label="Các trang soạn menu">{"".join(f'<a href="#{k}">{t}</a>' for k, t in tab)}</nav>
<button type="button" class="nut nho" data-a="moKhach">Xem như khách</button>
<details class="ban-thu"><summary class="nut nho"><span class="chu-dai">Bản thử</span><span class="an">, mở công cụ thử</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/></svg></summary>
<div><h2>Giờ trong quán</h2><div class="chon hai" role="group" aria-label="Giờ trong quán"><button type="button" data-a="gio|ban" data-gio="ban">9 giờ sáng</button><button type="button" data-a="gio|nghi" data-gio="nghi">2 giờ chiều</button></div>
<h2>Thử theo chuyện</h2>{"".join(f'<button type="button" class="nut" data-a="chuyen|{i}">{t}</button>' for i, t in enumerate(chuyen))}
<h2>Khác</h2><button type="button" class="nut" data-a="toi">Đổi nền sáng, tối</button><button type="button" class="nut" data-a="lamLai">Làm lại từ đầu</button></div></details>
</header>
<div id="chuyen"></div>
<main id="man"></main>
<button type="button" class="phu" data-a="dongPhu" tabindex="-1" aria-label="Đóng"></button>
<div id="ngan" role="dialog" aria-modal="true" aria-labelledby="ten-ngan"></div>
<div id="khach" role="dialog" aria-modal="true" aria-label="Menu khách đang thấy"></div>
<div id="bao" role="status"></div>
<div id="doc" class="an" role="status"></div>
<script>
const ANH = {json.dumps(anh)};
{(N / "trang.js").read_text(encoding="utf-8")}
</script>
</body>
</html>
"""
    sot = re.findall(r'(?:src|href)="(?!data:|https:|\?|\$|#)[^"]+"|url\((?!\$|#)[^)]+\)', ra)
    if sot:
        raise SystemExit(f"còn trỏ ra file ngoài: {sot[:5]}")
    RA.write_text(ra, encoding="utf-8")
    print(f"{RA.name} {len(ra.encode()) // 1024} KB")


main()
