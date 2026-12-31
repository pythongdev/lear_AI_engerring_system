#!/usr/bin/env bash
# QUAY-8. Người đứng quầy thử mở trang của chủ quán
# Bảng bước: ../../03-dung-quay.md#quay-8
#
#   ./chay.sh            chạy hết các bước, báo đạt hay hỏng từng bước
#   ./chay.sh --xem      mở cửa sổ trình duyệt để xem máy bấm
#   ./chay.sh --den 3    bấm tới hết bước 3 rồi để cửa sổ lại cho bạn bấm tiếp
exec "$(dirname "$0")/../chay.sh" QUAY-8 "$@"
