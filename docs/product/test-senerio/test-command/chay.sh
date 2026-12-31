#!/usr/bin/env bash
# Tự bấm các kịch bản đi thử trên trình duyệt thật, đối chiếu từng bước với cột "Phải thấy gì" (T-609).
#
#   chay.sh KTQ-1                một kịch bản; gõ được nhiều mã một lần
#   chay.sh KTQ                  cả một nhóm: KTQ, KOL, QUAY hay CHU
#   chay.sh tat-ca               đủ bốn mươi kịch bản
#   chay.sh KTQ-1 --xem          mở cửa sổ trình duyệt và bấm chậm lại để xem
#   chay.sh KTQ-1 --den 4        bấm tới hết bước 4 rồi dừng, cửa sổ để lại cho bạn bấm tiếp
#
# Đang có máy của bat-may.sh thì chạy trên máy ấy, không thì tự dựng một máy sạch (khoảng một phút) rồi tự dọn. Không bao giờ
# đụng database của make dev. Mã thoát: 0 không cái nào hỏng · 1 có cái hỏng · 2 gõ sai lệnh.
set -euo pipefail
O_DAY="$(cd "$(dirname "$0")" && pwd)"
cd "$(git -C "$O_DAY" rev-parse --show-toplevel)"
CHAY=docs/product/test-senerio/test-command/chung/chay.mjs
MAY=e2e/ket-qua/may-dang-bat.env

cach_go() { sed -n '3,8s/^# \{0,1\}//p' "$O_DAY/chay.sh"; }
sai() { echo "chay.sh: $1" >&2; cach_go >&2; exit 2; }

ma=''
while [ $# -gt 0 ]; do
  case "$1" in
    --xem) export E2E_XEM=1 ;;
    --den)
      [[ "${2:-}" =~ ^[1-9][0-9]*$ ]] || sai "--den cần số bước, ví dụ --den 4"
      export E2E_XEM=1 E2E_DEN="$2"
      shift ;;
    -h | --help) cach_go; exit 0 ;;
    -*) sai "không có lựa chọn $1" ;;
    tat-ca) for n in KTQ KOL QUAY CHU; do ma="$ma $(cd "$O_DAY" && ls -d "$n"-* | sort -t- -k2n | tr '\n' ' ')"; done ;;
    KTQ | KOL | QUAY | CHU) ma="$ma $(cd "$O_DAY" && ls -d "$1"-* | sort -t- -k2n | tr '\n' ' ')" ;;
    *) [ -f "$O_DAY/$1/buoc.mjs" ] || sai "không có kịch bản $1"; ma="$ma $1" ;;
  esac
  shift
done
# shellcheck disable=SC2086 # mã kịch bản không có dấu cách, tách từ là chủ ý
set -- $ma
[ $# -gt 0 ] || sai "chưa nói chạy kịch bản nào"
[ -z "${E2E_DEN:-}" ] || [ $# = 1 ] || sai "--den chỉ đi với một kịch bản"

# File ở lại sau khi máy tắt, nên phải hỏi máy còn trả lời không.
if [ -f "$MAY" ] && curl -fsS -o /dev/null --max-time 5 "$(sed -n 's/^declare -x E2E_URL="\(.*\)"$/\1/p' "$MAY")/nhan-vien/dang-nhap" 2>/dev/null; then
  # shellcheck disable=SC1090
  . "$MAY"
  echo "Dùng máy đang bật ở $E2E_URL"
  exec node "$CHAY" "$@"
fi
exec ./scripts/e2e.sh "$CHAY" "$@"
