#!/usr/bin/env bash
# Cắt khung hình từ video vào tam/ (xoá được, chạy lại là có). Chạy từ thư mục dem-gio.
set -euo pipefail
V="$(ls ../*.MP4 | head -1)"
mkdir -p tam/frames tam/wide tam/full tam/dien-thoai
# Vùng bàn rộng 1340x940, che âu giò dự trữ bằng ô xám để model không đếm giò trong âu.
BAN="crop=1340:940:300:600,drawbox=x=580:y=600:w=255:h=240:color=gray:t=fill"
for t in 2 14 20 24 27 29 40 46 56 62 80 94 97 99 110 118 122 150 200; do
  ffmpeg -v error -y -ss "$t" -i "$V" -frames:v 1 -vf "crop=1000:800:640:700" -q:v 2 "tam/frames/t$(printf %03d "$t").jpg"
done
ffmpeg -v error -y -ss 0 -t 62.5 -i "$V" -vf "fps=2,$BAN" -q:v 2 tam/wide/a%03d.jpg   # hai bát đầu: để train
ffmpeg -v error -y -ss 90 -t 40 -i "$V" -vf "fps=2,$BAN" -q:v 2 tam/wide/b%03d.jpg    # bát thứ ba: để kiểm
ffmpeg -v error -y -i "$V" -vf "fps=5,$BAN" -q:v 3 tam/full/%04d.jpg                  # cả video: để đếm
for f in ../*.HEIC; do
  sips -s format jpeg -Z 1600 "$f" --out "tam/dien-thoai/$(basename "$f" .HEIC).jpg" >/dev/null
done
