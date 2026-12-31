#!/usr/bin/env bash
# CHU-1. Mở máy đầu ngày, xem hôm nay phải làm gì
# Bảng bước: ../../04-chu-quan.md#chu-1
#
#   ./chay.sh            chạy hết các bước, báo đạt hay hỏng từng bước
#   ./chay.sh --xem      mở cửa sổ trình duyệt để xem máy bấm
#   ./chay.sh --den 3    bấm tới hết bước 3 rồi để cửa sổ lại cho bạn bấm tiếp
exec "$(dirname "$0")/../chay.sh" CHU-1 "$@"
