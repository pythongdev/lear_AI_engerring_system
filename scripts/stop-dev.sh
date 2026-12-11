#!/usr/bin/env bash
# Dừng server đang nghe TCP của đúng repo, kể cả make be / make fe chạy riêng.
# Chỉ đụng tiến trình có thư mục làm việc là be/ hay fe/ của repo này (server Go, next-server);
# server của repo khác hay app khác trên cùng cổng không bị dừng.
#
#   bash scripts/stop-dev.sh         dừng rồi thoát ngay (make stop-dev, make dev-stop)
#   bash scripts/stop-dev.sh --cho   dừng rồi chờ các server ấy thoát, tối đa 10 giây — make dev chạy
#                                    trước khi bật để bản cũ không giữ cổng (T-467)
# Tham số khác: in cách dùng, thoát 2, không dừng gì.
set -euo pipefail
cho=0
case "${1:-}" in
  "") ;;
  --cho) cho=1 ;;
  *) echo 'Cách dùng: bash scripts/stop-dev.sh [--cho]' >&2; exit 2 ;;
esac
repo_dir=$(cd "$(dirname "$0")/.." && pwd -P)
command -v lsof >/dev/null || { echo 'Thiếu lsof để tìm server dev.' >&2; exit 1; }
stopped=()
for pid in $(lsof -nP -tiTCP -sTCP:LISTEN | sort -u); do
  cwd=$(lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p') || continue
  case "$cwd" in
    "$repo_dir/be"|"$repo_dir/fe") ;;
    *) continue ;;
  esac
  cmd=$(ps -p "$pid" -o comm=) || continue
  case "$cwd:$cmd" in
    "$repo_dir/be:"*/server|"$repo_dir/fe:"next-server*) ;;
    *) continue ;;
  esac
  kill -TERM "$pid"
  echo "Đã gửi lệnh dừng server dev PID $pid."
  stopped+=("$pid")
done
if [ "${#stopped[@]}" = 0 ]; then
  [ "$cho" = 1 ] || echo 'Không có server dev của repo đang chạy.'
  exit 0
fi
[ "$cho" = 1 ] || exit 0
for _ in $(seq 1 50); do
  con=0
  for pid in "${stopped[@]}"; do kill -0 "$pid" 2>/dev/null && con=1; done
  [ "$con" = 0 ] && { echo 'Server dev cũ đã dừng.'; exit 0; }
  sleep 0.2
done
for pid in "${stopped[@]}"; do kill -KILL "$pid" 2>/dev/null || :; done
echo 'Server dev cũ không tự dừng sau 10 giây — đã buộc dừng.'
