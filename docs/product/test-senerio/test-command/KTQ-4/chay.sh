#!/usr/bin/env bash
# KTQ-4. Quầy vừa tính tiền thì khách gọi thêm
# Bảng bước: ../../01-khach-tai-quan.md#ktq-4
#
#   ./chay.sh            chạy hết các bước, báo đạt hay hỏng từng bước
#   ./chay.sh --xem      mở cửa sổ trình duyệt để xem máy bấm
#   ./chay.sh --den 3    bấm tới hết bước 3 rồi để cửa sổ lại cho bạn bấm tiếp
exec "$(dirname "$0")/../chay.sh" KTQ-4 "$@"
