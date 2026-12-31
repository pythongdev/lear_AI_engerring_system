#!/usr/bin/env bash
# KOL-8. Đặt trên web rồi tới quán ngồi ăn
# Bảng bước: ../../02-khach-online.md#kol-8
#
#   ./chay.sh            chạy hết các bước, báo đạt hay hỏng từng bước
#   ./chay.sh --xem      mở cửa sổ trình duyệt để xem máy bấm
#   ./chay.sh --den 3    bấm tới hết bước 3 rồi để cửa sổ lại cho bạn bấm tiếp
exec "$(dirname "$0")/../chay.sh" KOL-8 "$@"
