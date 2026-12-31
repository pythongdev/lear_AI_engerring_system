#!/usr/bin/env bash
# KOL-3. Khách đổi ý khi quán chưa duyệt
# Bảng bước: ../../02-khach-online.md#kol-3
#
#   ./chay.sh            chạy hết các bước, báo đạt hay hỏng từng bước
#   ./chay.sh --xem      mở cửa sổ trình duyệt để xem máy bấm
#   ./chay.sh --den 3    bấm tới hết bước 3 rồi để cửa sổ lại cho bạn bấm tiếp
exec "$(dirname "$0")/../chay.sh" KOL-3 "$@"
