#!/usr/bin/env bash
# QUAY-2. Một bàn đi hết năm bước
# Bảng bước: ../../03-dung-quay.md#quay-2
#
#   ./chay.sh            chạy hết các bước, báo đạt hay hỏng từng bước
#   ./chay.sh --xem      mở cửa sổ trình duyệt để xem máy bấm
#   ./chay.sh --den 3    bấm tới hết bước 3 rồi để cửa sổ lại cho bạn bấm tiếp
exec "$(dirname "$0")/../chay.sh" QUAY-2 "$@"
