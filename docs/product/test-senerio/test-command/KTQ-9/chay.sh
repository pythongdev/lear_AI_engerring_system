#!/usr/bin/env bash
# KTQ-9. Mất mạng đúng lúc gửi món
# Bảng bước: ../../01-khach-tai-quan.md#ktq-9
#
#   ./chay.sh            chạy hết các bước, báo đạt hay hỏng từng bước
#   ./chay.sh --xem      mở cửa sổ trình duyệt để xem máy bấm
#   ./chay.sh --den 3    bấm tới hết bước 3 rồi để cửa sổ lại cho bạn bấm tiếp
exec "$(dirname "$0")/../chay.sh" KTQ-9 "$@"
