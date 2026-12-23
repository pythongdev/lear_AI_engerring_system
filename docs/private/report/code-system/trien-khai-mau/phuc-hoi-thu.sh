#!/usr/bin/env bash
# MẪU: phục hồi một bản sao vào database TẠM trong container dùng một lần, rồi đếm dòng. Không đụng bản đang chạy.
set -euo pipefail
f="$1/db.dump"; ten="banhcuon-phuchoi-$$"
cd "$(dirname "$0")"
docker run --rm -d --name "$ten" -e POSTGRES_DB=banhcuon -e POSTGRES_USER=shop_owner -e POSTGRES_PASSWORD=tam \
  -e POSTGRES_INITDB_ARGS="--encoding=UTF8 --locale=C" postgres:17 >/dev/null
trap 'docker stop "$ten" >/dev/null' EXIT
until docker exec "$ten" pg_isready -q -h 127.0.0.1 -U shop_owner -d banhcuon; do sleep 0.5; done
docker exec "$ten" psql -qU shop_owner -d banhcuon -c "CREATE ROLE shop_app LOGIN"
docker exec -i "$ten" pg_restore -U shop_owner -d banhcuon --exit-on-error < "$f"
docker exec "$ten" psql -AtU shop_owner -d banhcuon -c \
 "SELECT 'migration '||version||' dirty='||dirty FROM public.schema_migrations" -c \
 "SELECT 'bảng '||count(*) FROM pg_tables WHERE schemaname='shop'" -c "SELECT 'người '||count(*) FROM shop.person"
