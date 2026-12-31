#!/usr/bin/env bash
# Bật một máy sạch rồi để đó tới khi Ctrl+C: để tự bấm tay, hoặc để chay.sh chạy nhiều lần mà không phải dựng lại (T-609).
#
#   bat-may.sh        chưa có máy thì dựng; đang có máy rồi thì đưa máy ấy về sạch như mới
#
# Máy có database, máy chủ và trang web riêng, không đụng make dev. Sửa mã rồi thì tắt đi bật lại, vì máy chạy bản lúc bật.
set -euo pipefail
O_DAY="$(cd "$(dirname "$0")" && pwd)"
cd "$(git -C "$O_DAY" rev-parse --show-toplevel)"
CHAY=docs/product/test-senerio/test-command/chung/chay.mjs
MAY=e2e/ket-qua/may-dang-bat.env
if [ -f "$MAY" ] && curl -fsS -o /dev/null --max-time 5 "$(sed -n 's/^declare -x E2E_URL="\(.*\)"$/\1/p' "$MAY")/nhan-vien/dang-nhap" 2>/dev/null; then
  # shellcheck disable=SC1090
  . "$MAY"
  exec node "$CHAY" --chi-ve-sach
fi
E2E_GIU=1 exec ./scripts/e2e.sh "$CHAY" --chi-ve-sach
