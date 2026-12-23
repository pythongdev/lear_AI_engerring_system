#!/bin/sh
# Chạy sau 001: thay mật khẩu máy dev của shop_app bằng bí mật thật.
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v mk="$SHOP_APP_PASSWORD" <<'SQL'
ALTER ROLE shop_app PASSWORD :'mk';
SQL
