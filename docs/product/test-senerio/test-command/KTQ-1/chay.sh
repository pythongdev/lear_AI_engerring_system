#!/usr/bin/env bash
# KTQ-1. Đi ăn một mình, từ lúc quét mã tới lúc bàn dọn xong
# Bảng bước: ../../01-khach-tai-quan.md#ktq-1
#
#   ./chay.sh            chạy hết các bước, báo đạt hay hỏng từng bước
#   ./chay.sh --xem      mở cửa sổ trình duyệt để xem máy bấm
#   ./chay.sh --den 3    bấm tới hết bước 3 rồi để cửa sổ lại cho bạn bấm tiếp
exec "$(dirname "$0")/../chay.sh" KTQ-1 "$@"
