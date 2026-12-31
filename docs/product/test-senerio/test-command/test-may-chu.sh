#!/usr/bin/env bash
# Chạy test backend của những gói nêu tên, trên PostgreSQL thật, vài chục giây thay cho cả bộ.
#
#   test-may-chu.sh                          ba gói lần đi thử 2026-12-30 đã sửa: don (phần combo, bớt món), nhandon, tongquan
#   test-may-chu.sh ./internal/phien         gói tự chọn, chạy đủ mọi ca
#   test-may-chu.sh ./internal/don:Combo     gói và mẫu tên ca, như go test -run
#
# Dùng container riêng (project banhcuon_kiemthu, cổng 55595), không đụng database làm việc. Mỗi lượt dựng database mới
# cho từng gói vì nhiều test ghi thật. Không thay ./scripts/gate.sh: nó không ghi dấu đã kiểm.
# Xong thì tắt container. Xoá hẳn: xem README.md cạnh file này, mục Dọn dẹp.
set -euo pipefail
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
export COMPOSE_PROJECT_NAME=banhcuon_kiemthu DB_PORT=55595
TZQ="$(grep -m1 '^| Múi giờ |' master_plan/shop-facts.md | grep -o '`[^`]*`' | head -1 | tr -d '`')"
export BANHCUON_SHOP_TZ="${TZQ:?không đọc được múi giờ ở master_plan/shop-facts.md}"
[ $# -gt 0 ] || set -- './internal/don:Combo|BotMon|VDB12|I034|I002' ./internal/nhandon ./internal/tongquan

docker compose up -d --wait db
trap 'docker compose stop db >/dev/null 2>&1' EXIT
LOG="$(mktemp -d)"
LUOT="k$(date +%s)"
sql() { docker compose exec -T db psql -X -q -v ON_ERROR_STOP=1 -U shop_owner "$@"; }

sql -d postgres -c "CREATE DATABASE ${LUOT}_goc" </dev/null
sed -e '/^CREATE ROLE/d;/^ALTER ROLE/d' -e "s/DATABASE banhcuon/DATABASE ${LUOT}_goc/" db/init/001-vai-va-schema.sql | sql -d "${LUOT}_goc"
docker compose run --rm --entrypoint migrate migrate -path=/migrations \
  -database "postgres://shop_owner:shop_owner_dev@db:5432/${LUOT}_goc?sslmode=disable&search_path=shop&x-migrations-table=%22public%22.%22schema_migrations%22&x-migrations-table-quoted=1" \
  up >"$LOG/migrate.log" 2>&1 || { tail -5 "$LOG/migrate.log"; exit 1; }

chay() { # chay <số thứ tự> <gói[:mẫu]>
  local db="${LUOT}_$1" goi="${2%%:*}" mau="" rc=0
  [ "$goi" = "$2" ] || mau="${2#*:}"
  export BANHCUON_TEST_APP_DSN="postgres://shop_app:shop_app_dev@127.0.0.1:$DB_PORT/$db?sslmode=disable"
  export BANHCUON_TEST_OWNER_DSN="postgres://shop_owner:shop_owner_dev@127.0.0.1:$DB_PORT/$db?sslmode=disable"
  (cd be && go test -count=1 "$goi" ${mau:+-run "$mau"}) >"$LOG/$1.log" 2>&1 || rc=$?
  if [ "$rc" = 0 ]; then echo "XANH  $2"; else echo "ĐỎ    $2 — đọc $LOG/$1.log"; grep -E -- '--- FAIL|_test.go:' "$LOG/$1.log" | head -10 || :; fi
  return "$rc"
}
i=0; pids=()
for g in "$@"; do
  i=$((i + 1))
  sql -d postgres -c "CREATE DATABASE ${LUOT}_$i TEMPLATE ${LUOT}_goc" -c "REVOKE ALL ON DATABASE ${LUOT}_$i FROM PUBLIC" \
    -c "GRANT CONNECT ON DATABASE ${LUOT}_$i TO shop_app" </dev/null
  chay "$i" "$g" & pids+=($!)
done
hong=0
for p in "${pids[@]}"; do wait "$p" || hong=1; done
exit "$hong"
