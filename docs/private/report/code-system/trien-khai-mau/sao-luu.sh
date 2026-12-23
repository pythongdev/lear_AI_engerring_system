#!/usr/bin/env bash
# MẪU: chụp database và kho tệp vào một thư mục theo mốc giờ. Chạy ở thư mục chứa compose.prod.yaml.
# Chưa chép ra ngoài máy chủ, chưa dọn bản cũ — hai việc ấy pha 5 phải chốt.
set -euo pipefail
dc="docker compose -f compose.prod.yaml"
d="${1:-./ban-sao}/$(date -u +%Y%m%dT%H%M%SZ)"; mkdir -p "$d"
$dc exec -T db pg_dump -U shop_owner -d banhcuon -Fc > "$d/db.dump.tam"
$dc exec -T db pg_restore --list < "$d/db.dump.tam" >/dev/null   # bản hỏng thì dừng ở đây
mv "$d/db.dump.tam" "$d/db.dump"
$dc run --rm --no-deps -T -v "$(cd "$d" && pwd):/ra" --entrypoint tar caddy_tep -C /files -czf /ra/tep.tgz .
echo "$d"
