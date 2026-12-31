#!/usr/bin/env bash
# Lùi bữa đang mở của một bàn về hôm qua, để thử CHU-10 (bàn bỏ quên) mà không phải chờ một đêm.
#
#   ban-bo-quen.sh 13        13 là số bàn; mặc định 13
#
# CHỈ chạy trên database riêng của mục "Máy sạch" trong README.md (project dithu). Nó sửa thẳng giờ trong dữ liệu, nên script
# từ chối mọi project khác, kể cả database làm việc của make dev.
set -euo pipefail
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
BAN="${1:-13}"
[[ "$BAN" =~ ^[0-9]+$ ]] || { echo "Số bàn phải là số, ví dụ: ban-bo-quen.sh 13" >&2; exit 2; }
if [ "${COMPOSE_PROJECT_NAME:-}" != dithu ]; then
  echo "Script này chỉ chạy trên máy sạch. Chạy trước: export COMPOSE_PROJECT_NAME=dithu DB_PORT=55594" >&2
  exit 2
fi
docker compose exec -T db psql -X -q -v ON_ERROR_STOP=1 -v ban="$BAN" -U shop_owner -d banhcuon <<'S'
SET client_min_messages = notice;
BEGIN;
SET LOCAL session_replication_role = replica;
CREATE TEMP TABLE bua ON COMMIT DROP AS
  SELECT s.id FROM table_session s JOIN table_session_member m ON m.table_session_id = s.id
  JOIN qr_code q ON q.dining_table_id = m.dining_table_id WHERE q.code = :'ban' AND s.status <> 'closed';
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM bua) THEN RAISE EXCEPTION 'bàn này chưa có khách nào đang ngồi'; END IF; END $$;
UPDATE table_session SET created_at = created_at - interval '1 day' WHERE id IN (SELECT id FROM bua);
UPDATE table_session_member SET created_at = created_at - interval '1 day' WHERE table_session_id IN (SELECT id FROM bua);
UPDATE station_job SET created_at = created_at - interval '1 day'
  WHERE sales_order_id IN (SELECT id FROM sales_order WHERE table_session_id IN (SELECT id FROM bua));
UPDATE order_line SET created_at = created_at - interval '1 day', priced_at = priced_at - interval '1 day'
  WHERE sales_order_id IN (SELECT id FROM sales_order WHERE table_session_id IN (SELECT id FROM bua));
UPDATE sales_order SET created_at = created_at - interval '1 day' WHERE table_session_id IN (SELECT id FROM bua);
COMMIT;
S
echo "Đã lùi bữa ở bàn $BAN về hôm qua. Tải lại trang Vận hành để xem."
