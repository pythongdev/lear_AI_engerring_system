#!/usr/bin/env python3
"""Gói bản thử thành hai file tự đứng: ../dao-tao.html và ../nhan-vien.html. Chạy: python3 nguon/dong-goi.py

Vì sao: macOS chỉ cho Chrome đọc đúng file được mở, không cho đọc file nằm cạnh, nên trang có CSS, JS, ảnh rời hiện ra trắng (F-097).
Mỗi file chứa cả hai trang; link qua lại thành ?trang= của chính file ấy, vì file kia cũng có thể bị chặn. Sửa ở nguon/, đừng sửa file đã gói.
"""
import base64
import json
import re
from pathlib import Path

N = Path(__file__).resolve().parent
TRANG = {"dt": "dao-tao", "nv": "nhan-vien"}
doc = lambda ten: (N / ten).read_text(encoding="utf-8")


def noi(s):
    for ma, ten in TRANG.items():
        s = s.replace(f"{ten}.html?", f"?trang={ma}&").replace(f'"{ten}.html"', f'"?trang={ma}"')
    return s


def tach(ten):
    s = doc(f"{ten}.html")
    than = s[s.index("<body>") + 6 : s.index('<script src="tranh.js">')]
    return {
        "ten": re.search(r"<title>(.*?)</title>", s).group(1),
        "ghi_chu": re.search(r"<!--.*?-->", s, re.S).group(0),
        "css": re.search(r"<style>(.*?)</style>", s, re.S).group(1).strip(),
        "than": noi(re.sub(r'src="anh/(\w+)\.webp"', r'data-anh="\1"', than)).strip(),
        "js": noi(s[s.rindex("<script>") + 8 : s.rindex("</script>")]).strip(),
    }


def main():
    t = {ma: tach(ten) for ma, ten in TRANG.items()}
    anh = {p.stem: base64.b64encode(p.read_bytes()).decode() for p in sorted((N / "anh").glob("*.webp"))}
    css = doc("dung-chung.css").replace("url(anh/go.webp)", "var(--anh-go)")
    chung = doc("tranh.js") + "\n" + noi(doc("dung-chung.js"))
    for ma, ten in TRANG.items():
        ra = f"""<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{t[ma]["ten"]}</title>
<!-- FILE SINH RA từ nguon/ bằng nguon/dong-goi.py. Đừng sửa ở đây. -->
{t[ma]["ghi_chu"]}
<style>
{css}
{t["dt"]["css"]}
{t["nv"]["css"]}
</style>
</head>
<body>
""" + "".join(f'<template id="than-{m}" data-ten="{x["ten"]}">\n{x["than"]}\n</template>\n<script type="text/plain" id="js-{m}">\n{x["js"]}\n</script>\n' for m, x in t.items()) + f"""<script>
"use strict";
const ANH = Object.fromEntries(Object.entries({json.dumps(anh)}).map(([k, v]) => [k, URL.createObjectURL(new Blob([Uint8Array.from(atob(v), (c) => c.charCodeAt(0))], {{ type: "image/webp" }}))]));
document.documentElement.style.setProperty("--anh-go", `url(${{ANH.go}})`);
{chung}
</script>
<script>
{{
  const hoi = new URLSearchParams(location.search).get("trang"), trang = hoi === "dt" || hoi === "nv" ? hoi : "{ma}", than = $("#than-" + trang);
  document.title = than.dataset.ten;
  document.body.append(than.content.cloneNode(true));
  $$("[data-anh]").forEach((x) => {{ x.src = ANH[x.dataset.anh]; }});
  const js = document.createElement("script"); js.textContent = $("#js-" + trang).textContent; document.body.append(js);
}}
</script>
</body>
</html>
"""
        sot = re.findall(r'(?:src|href)="(?!data:|https:|\?|\$|#)[^"]+"|url\((?!\$|#)[^)]+\)', ra)
        if sot:
            raise SystemExit(f"{ten}: còn trỏ ra file ngoài: {sot[:5]}")
        (N.parent / f"{ten}.html").write_text(ra, encoding="utf-8")
        print(f"{ten}.html {len(ra) // 1024} KB")


main()
