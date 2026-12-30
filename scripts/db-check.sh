#!/usr/bin/env bash
# Bộ kiểm database — Gate 1 gọi qua scripts/verify.sh (P2-12,
# docs/product/2-db/10-quy-uoc-code.md QC-07). Chạy tay: ./scripts/db-check.sh
#
# Mỗi lần chạy dựng một database RIÊNG và RỖNG (project banhcuon_check_{PID}…,
# cổng ngẫu nhiên), chỉ gỡ của mình khi xong; rác của lần chạy đã chết được lần
# sau dọn. Database làm việc `banhcuon` không bị đụng. Chạy migration ở
# db/migrations/ xuôi từng bước từ số 0, lùi từng bước về
# số 0 rồi xuôi lại, so lược đồ sau mỗi lần lùi (P2-09; bảng có dòng ở
# scripts/db-check-down-order.ignore so không tính thứ tự cột từ bước ấy trở xuống — ADR-170), rồi:
#   1. mọi khối ```sql và ```sh nằm dưới một tiêu đề `### QC-XX` trong
#      docs/product/2-db/*.md — lấy thẳng từ tài liệu, không chép
#      (work/findings.md F-001). Khối sql phải ra 0 dòng, khối sh phải in rỗng. Khối sh soi cả be/ và fe/ mà
#      không cần database: `--sh-only` chỉ chạy chúng, và verify.sh gọi nó ở mọi lượt (F-093);
#   3. từng file db/tests/*.sql, mỗi file trong một transaction rồi ROLLBACK.
# Tham số `:schema`… lấy từ bảng §0 của 01-quy-uoc-du-lieu.md; múi giờ của quán
# lấy từ master_plan/shop-facts.md §1. Bước 4: dựng dữ liệu mồi (db/seed/, P2-10)
# vào database ấy rồi tính lại các ca giá §4.8. Bước 5: trên dữ liệu mồi ấy, lùi
# từng bước qua chỗ còn rỗng tới bước đầu có dữ liệu bị từ chối, gỡ dirty rồi xuôi
# lại đỉnh và so lược đồ (07-thu-tu-migration.md). Bước 6: bộ đối chiếu
# (scripts/reconcile.sh, P2-11) — nhóm I-0xx và nhóm quy ước QD-XX (các phép QD
# chạy ở đây, không ở bước 1) — ra 0 dòng trên dữ liệu mồi, 0 dòng trên ngày bán mẫu
# đúng, và mỗi lỗi cài ở db/reconcile/proof/ làm kêu ĐÚNG tập câu nó khai
# (09-doi-chieu-bat-bien.md §3). Bước 7: ba scenario nghiệm thu diễn qua lược đồ
# (db/scenario/, P2-13, 11-cong-chat-luong-pha-2.md) — mỗi bước ở quán một giao dịch
# được COMMIT; đọc lại ở kết nối khác; bộ đối chiếu chạy lại trên ngày ấy ⇒ mọi câu
# rỗng; rồi chấm hai câu cho mỗi mã YC mà 04-yeu-cau-du-lieu.md giao pha 2 (các mã
# trước §8 và ở §9, trừ danh sách YC chưa có lát của file cổng §9.3). Không có Docker, hay database
# không lên ⇒ FAIL, không bỏ qua: một bộ kiểm im lặng khi thiếu máy là một bộ
# kiểm không ai biết đã không chạy.
# F-082: chín bước CHAT12/CHAT30/CHAT35/T146/T175/T267/T270/T566/T583 dùng chung phép chấm
# dấu *_TEST_GREEN ở cuối dòng, đứng đầu dòng hoặc ngay sau dấu hai chấm.
# Output compose exec vẫn gộp stdout/stderr để kiểm lời từ chối và in khi đỏ;
# nhận cả psql:<stdin>:<dấu> khi NOTICE bị xen, không nhận đuôi của chữ khác.
set -uo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT" || exit 1

PROJECT="banhcuon_check_$$_$(date +%s)_${RANDOM}"
DOCS=docs/product/2-db
PARAMS_FILE="$DOCS/01-quy-uoc-du-lieu.md"
export DB_PORT=0
failed=0

compose() { docker compose -p "$PROJECT" "$@"; }
cleanup() { compose down -v --remove-orphans >/dev/null 2>&1; }
fail() { echo "FAIL $*"; failed=1; }
time_block() { printf '[time] db-check:%s %ss\n' "$1" "$((SECONDS - $2))"; }

db_check_test_green() {
  local marker="$1" output="$2"
  # Dấu đứng đầu dòng, ngay sau `:`, hoặc sau tiền tố NOTICE `psql:<stdin>:<số>: ` (F-082, F-085).
  grep -qE "(^|:|^psql:[^:]*:[0-9]+: )${marker}_TEST_GREEN$" <<< "$output"
}

# In <phiên><TAB><file>, theo vòng tròn; tự hạ N về số file, N sai về 1.
db_check_proof_assign() {
  local requested="${1:-}" jobs=1 count i=0 file
  shift
  count=$#
  [ "$count" -gt 0 ] || return 0
  if [[ "$requested" =~ ^[0-9]+$ ]]; then
    requested="$(printf '%s' "$requested" | sed 's/^0*//')"
    if [ -n "$requested" ]; then
      if [ "${#requested}" -gt "${#count}" ] ||
         { [ "${#requested}" -eq "${#count}" ] && [[ "$requested" > "$count" ]]; }; then
        jobs=$count
      else
        jobs=$requested
      fi
    fi
  fi
  for file in "$@"; do
    printf '%s\t%s\n' "$((i % jobs + 1))" "$file"
    i=$((i + 1))
  done
}

# Chỉ nhận tên có PID dương; tên cũ không hậu tố và project làm việc không khớp.
# PID được tái dùng, hay PID của user khác (kill -0 trả EPERM), vẫn coi là đang
# sống: hỏi `ps -p`, không hỏi `kill -0` — thà để sót rác hơn gỡ nhầm.
db_check_stale_pid() {
  local project="$1"
  [[ "$project" =~ ^banhcuon_check_([1-9][0-9]*)(_[a-z0-9_-]+)?$ ]] || return 1
  printf '%s\n' "${BASH_REMATCH[1]}"
}

db_check_kept() {
  local project="$1" kept_dir="$2"
  [ -f "$kept_dir/$project" ]
}

# QC-19 (T-423, ADR-154): so danh sách khoá ngoại thiếu chỉ mục (một tên mỗi dòng, lấy từ
# catalog) với file miễn (`<tên>  # <lý do>`). In một dòng cho mỗi chỗ lệch, rỗng khi khớp.
db_check_fk_index_compare() {
  local missing="$1" ignore="$2"
  awk '
    FNR == NR { if ($1 != "") miss[$1] = 1; next }
    /^[[:space:]]*(#|$)/ { next }
    {
      name = $1; reason = $0; sub(/^[^#]*#?/, "", reason); gsub(/^[[:space:]]+|[[:space:]]+$/, "", reason)
      if (index($0, "#") == 0 || reason == "") print "dòng miễn thiếu lý do sau #: " name
      if (name in seen) print "dòng miễn lặp: " name
      seen[name] = 1
      if (!(name in miss)) print "dòng miễn hết khớp (khoá đã có chỉ mục hay không còn) — xoá dòng: " name
    }
    END { for (n in miss) if (!(n in seen)) print "khoá ngoại thiếu chỉ mục, không có dòng miễn: " n }
  ' "$missing" "$ignore" | LC_ALL=C sort
}

# TKK-04 (ADR-170): ngoại lệ thứ tự cột của phép so sau mỗi lần lùi — file `<bước>  <bảng>  # <lý do>`.
# db_check_down_order_tables <bước> <file>: in bảng được miễn từ lần lùi bước ấy, mỗi bảng một dòng.
db_check_down_order_tables() {
  awk -v step="$1" '/^[[:space:]]*(#|$)/ { next } $1 == step && $2 != "" && $2 != "#" { print $2 }' "$2"
}
# db_check_down_order_lint <file> <thư mục migration>: in một dòng cho mỗi dòng miễn sai khuôn, rỗng khi đúng.
db_check_down_order_lint() {
  local ignore="$1" migdir="$2" line trimmed step table reason
  while IFS= read -r line || [ -n "$line" ]; do
    trimmed="${line#"${line%%[![:space:]]*}"}"
    case "$trimmed" in ''|'#'*) continue ;; esac
    step="$(printf '%s' "$line" | awk '{print $1}')"; table="$(printf '%s' "$line" | awk '{print $2}')"
    reason="${line#*#}"; [ "$reason" = "$line" ] && reason=""
    reason="$(printf '%s' "$reason" | tr -d '[:space:]')"
    if [ -z "$table" ] || [ "$table" = "#" ]; then echo "dòng miễn thiếu bảng: $step"; continue; fi
    [ -n "$reason" ] || echo "dòng miễn thiếu lý do sau #: $step $table"
    [ -f "$migdir/$step.up.sql" ] || echo "dòng miễn hết khớp (không còn bước) — xoá dòng: $step $table"
  done < "$ignore"
}
# db_check_relax_order [bảng…] < ảnh chụp: xếp lại dòng cột trong CREATE TABLE shop.<bảng> (bỏ dấu phẩy cuối) và
# mỗi loạt dòng GRANT/REVOKE liền nhau trên shop.<bảng>; dòng khác giữ nguyên chỗ. Không bảng ⇒ in nguyên văn.
db_check_relax_order() {
  awk -v ts="$*" '
    BEGIN { n = split(ts, t, " "); for (i = 1; i <= n; i++) want["shop." t[i]] = 1 }
    function acl_of(line,   m) {
      if (line !~ /^(GRANT|REVOKE) .* ON TABLE shop\.[a-z0-9_]+ (TO|FROM) /) return ""
      m = line; sub(/^.* ON TABLE /, "", m); sub(/ .*$/, "", m); return m
    }
    {
      if (intab != "") {
        if ($0 == ");") { intab = ""; printf "%08d\t%s\n", NR, $0; next }
        line = $0; sub(/,$/, "", line); printf "%08d %s\t%s\n", start, line, line; next
      }
      if ($0 ~ /^CREATE TABLE shop\.[a-z0-9_]+ \($/) {
        name = $3
        if (name in want) { intab = name; start = NR + 1 }
        printf "%08d\t%s\n", NR, $0; next
      }
      a = acl_of($0)
      if (a != "" && (a in want)) {
        if (a != run) { run = a; start = NR }
        printf "%08d %s\t%s\n", start, $0, $0; next
      }
      run = ""
      printf "%08d\t%s\n", NR, $0
    }
  ' | LC_ALL=C sort | cut -f2-
}

cleanup_stale() {
  local project pid kept_dir
  kept_dir="$(git rev-parse --git-common-dir)/lean-ai-kept-db"
  while IFS= read -r project; do
    pid="$(db_check_stale_pid "$project")" || continue
    if db_check_kept "$project" "$kept_dir"; then
      echo "NOTE db-check — bỏ qua project được giữ để điều tra: $project (xoá dấu: $kept_dir/$project)"
      continue
    fi
    ps -p "$pid" >/dev/null 2>&1 && continue
    if docker compose -p "$project" down -v --remove-orphans >/dev/null 2>&1; then
      echo "NOTE db-check — đã gỡ project rác $project (PID $pid không còn sống)"
    fi
  done < <(docker compose ls -a -q)
}

cleanup_on_exit() {
  local status=$?
  trap - EXIT
  trap '' INT TERM
  if [ -n "${proof_tmp:-}" ]; then rm -rf "$proof_tmp"; fi
  cleanup
  exit "$status"
}

# Khối ```sql và ```sh dưới mỗi `### QC-XX` của tài liệu: mã · ngôn ngữ · file · thân, cách nhau bằng \036.
qc_blocks() {
  local f
  for f in "$DOCS"/*.md; do
    awk -v file="$f" '
      /^## /                                  { code="" }
      /^### QC-[0-9]+/                        { code=$2 }
      /^### QD-[0-9]+/                        { code="" }
      code!="" && !inb && /^ *```(sql|sh) *$/ { inb=1; lang=$0; gsub(/[ `]/,"",lang); body=""; next }
      inb && /^ *``` *$/                      { printf "%s\t%s\t%s\t%s\036", code, lang, file, body; inb=0; next }
      inb                                     { body = body $0 "\n" }
    ' "$f"
  done
}
sh_block() { # sh_block <mã> <thân> — in ra gì là đỏ
  local out
  out="$(bash -c "$2" </dev/null 2>&1)"
  if [ -z "$out" ]; then echo "PASS $1 (sh) — rỗng"
  else fail "$1 (sh):"; printf '%s\n' "$out" | sed 's/^/     /'
  fi
}

if [ "${1:-}" = "--sh-only" ]; then
  n_blocks=0
  while IFS="$(printf '\t')" read -r -d $'\036' code lang file body; do
    [ "$lang" = sh ] || continue
    n_blocks=$((n_blocks + 1))
    sh_block "$code" "$body"
  done < <(qc_blocks)
  [ "$n_blocks" -gt 0 ] || fail "không tìm thấy khối sh nào trong $DOCS/*.md"
  exit "$failed"
fi

echo "NOTE db-check — compose project $PROJECT"
block_started=$SECONDS
if ! command -v docker >/dev/null 2>&1 || ! docker info >/dev/null 2>&1; then
  echo "db-check: FAIL — Docker không chạy. Bật Docker rồi chạy lại ./scripts/db-check.sh"
  time_block setup "$block_started"
  exit 1
fi

SHOP_TZ="$(grep -m1 '^| Múi giờ |' master_plan/shop-facts.md | grep -o '`[^`]*`' | head -1 | tr -d '`')"
if [ -z "$SHOP_TZ" ]; then
  echo "db-check: FAIL — không đọc được múi giờ ở master_plan/shop-facts.md §1 (dòng '| Múi giờ |')"
  time_block setup "$block_started"
  exit 1
fi

trap cleanup_on_exit EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
cleanup_stale
if ! compose up -d --wait db >/dev/null 2>&1; then
  echo "db-check: FAIL — database không lên"
  compose logs db 2>&1 | tail -20
  time_block setup "$block_started"
  exit 1
fi

# Mọi kết nối của bộ kiểm đặt múi giờ TƯỜNG MINH (QD-32), không dựa vào mặc định.
# psql_f đọc câu lệnh từ stdin; psql_q thì KHÔNG được đọc stdin — `compose exec`
# sẽ nuốt nốt phần còn lại của vòng lặp đang đọc danh sách khối kiểm.
psql_f() {
  compose exec -T -e PGTZ="$SHOP_TZ" db \
    psql -X -q -v ON_ERROR_STOP=1 -U shop_owner -d banhcuon -tA "$@"
}
psql_q() { psql_f "$@" </dev/null; }

echo "=== db-check — $(psql_q -c 'SHOW server_version' 2>&1) · múi giờ kết nối $SHOP_TZ ==="
time_block setup "$block_started"

# --- migration: xuôi · lùi · xuôi lại (P2-09, docs/product/2-db/07-thu-tu-migration.md)
# (a) xuôi TỪNG bước từ số không, chụp lược đồ sau mỗi bước; (b) lùi từng bước về số
# không — lược đồ sau khi lùi bước N phải GIỐNG HỆT ảnh chụp trước khi xuôi bước N;
# (c) xuôi lại cả dãy — giống hệt lần xuôi đầu. Ảnh chụp là pg_dump --schema-only
# của schema `shop` (gồm quyền), bỏ dòng chú thích và cặp \restrict có khoá ngẫu nhiên.
migrate() { compose run --rm migrate "$@" </dev/null 2>&1; }
schema_dump() {
  compose exec -T db pg_dump -U shop_owner -d banhcuon --schema-only --schema=shop </dev/null \
    | grep -Ev '^(--|\\(un)?restrict )' | grep -v '^$'
}
block_started=$SECONDS
snap="$(mktemp -d)"
versions="$(find db/migrations -maxdepth 1 -name '*.up.sql' 2>/dev/null | sed 's|.*/||' | sort)"
n_mig="$(printf '%s' "$versions" | grep -c .)"
if [ "$n_mig" -gt 0 ]; then
  mig_ok=1
  prev=0; schema_dump > "$snap/0"
  for f in $versions; do
    v="${f%%_*}"
    if [ "$v" = 20261013120000 ]; then
      if out="$({ echo 'BEGIN;'; cat db/tests/i015_bill_discount.sql; echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
        fail "T-175 đỏ bước 22 — test giảm giá đi qua trước bước 23"
      elif grep -q 'discount_vnd.*does not exist' <<<"$out"; then
        echo "PASS T-175 đỏ bước 22 — chưa có discount_vnd"
      else
        fail "T-175 đỏ bước 22 — lỗi khác điều cần chứng minh: $out"
      fi
    fi
    if [ "$v" = 20261012120000 ]; then
      if out="$({ echo 'BEGIN;'; cat db/tests/i021_reopened_day.sql; echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
        fail "T-146 đỏ bước 21 — test mở lại đã đi qua khi chưa có bước 22"
      elif grep -q 'previous_reconciled_day_id.*does not exist' <<<"$out"; then
        echo "PASS T-146 đỏ bước 21 — chưa có previous_reconciled_day_id"
      else
        fail "T-146 đỏ bước 21 — lỗi khác điều cần chứng minh:"
        printf '%s\n' "$out" | tail -8
      fi
    fi
    if [ "$v" = 20261027120000 ]; then
      # T-263: lên được khi đã có tài khoản kiểu cũ; đường lùi từ chối khi đã có khách. Một giao dịch, ROLLBACK.
      if out="$({ echo 'BEGIN;'; echo 'SET search_path = shop;';
                  echo "INSERT INTO account (username, email, requested_display_name) VALUES ('t263.cu', 't263.cu@gmail.com', 'T-263 cũ');";
                  cat db/migrations/20261027120000_tai_khoan_khach.up.sql;
                  echo "SELECT 'T263_UP_GREEN' FROM account WHERE username = 't263.cu' AND phone IS NULL;";
                  echo "INSERT INTO customer_account (phone, display_name) VALUES ('0912345678', 'T-263 khách');";
                  cat db/migrations/20261027120000_tai_khoan_khach.down.sql;
                  echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
        fail "T-263 đường lùi — không từ chối khi đã có khách"
      elif grep -q 'T263_UP_GREEN' <<<"$out" &&
           grep -q 'customer_account đang giữ dữ liệu' <<<"$out"; then
        echo "PASS T-263 lên được trên tài khoản cũ; đường lùi từ chối khi đã có khách"
      else
        fail "T-263 lên trên dữ liệu cũ hoặc khoá chặn — lỗi khác điều cần chứng minh:"
        printf '%s\n' "$out" | tail -12
      fi
    fi
    if [ "$v" = 20261103120000 ]; then
      # CHAT-12: test xanh rồi lùi có tin phải bị chặn; giao dịch không giữ dữ liệu.
      if out="$({ echo 'BEGIN; SET search_path = shop;';
                  cat db/migrations/20261103120000_hop_tin.up.sql;
                  cat db/tests/i038_station_message.sql;
                  echo '\echo CHAT12_TEST_GREEN';
                  cat db/migrations/20261103120000_hop_tin.down.sql;
                  echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
        fail "CHAT-12 đường lùi — không từ chối khi đã có tin"
      elif db_check_test_green CHAT12 "$out" &&
           grep -q 'đường lùi từ chối: station_message đang giữ tin đã gửi' <<<"$out"; then
        echo "PASS CHAT-12 test I-038 xanh; đường lùi từ chối tin đã gửi"
      else
        fail "CHAT-12 test I-038 hoặc khoá chặn — lỗi khác điều cần chứng minh:"
        printf '%s\n' "$out" | tail -12
      fi
    fi
    if [ "$v" = 20261104120000 ]; then
      # CHAT-30: test xanh rồi lùi có báo nghỉ phải bị chặn; giao dịch không giữ dữ liệu.
      if out="$({ echo 'BEGIN; SET search_path = shop;';
                  cat db/migrations/20261104120000_bao_nghi.up.sql;
                  cat db/tests/i039_leave_notice.sql;
                  echo '\echo CHAT30_TEST_GREEN';
                  cat db/migrations/20261104120000_bao_nghi.down.sql;
                  echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
        fail "CHAT-30 đường lùi — không từ chối khi đã có báo nghỉ"
      elif db_check_test_green CHAT30 "$out" &&
           grep -q 'đường lùi từ chối: leave_notice đang giữ báo nghỉ' <<<"$out"; then
        echo "PASS CHAT-30 test I-039 xanh; đường lùi từ chối báo nghỉ đã ghi"
      else
        fail "CHAT-30 test I-039 hoặc khoá chặn — lỗi khác điều cần chứng minh:"
        printf '%s\n' "$out" | tail -12
      fi
    fi
    if [ "$v" = 20261104180000 ]; then
      # CHAT-35: test xanh rồi lùi có lần gọi phải bị chặn; giao dịch không giữ dữ liệu.
      if out="$({ echo 'BEGIN; SET search_path = shop;';
                  cat db/migrations/20261104180000_so_goi_model.up.sql;
                  cat db/tests/i040_model_call_budget.sql;
                  echo '\echo CHAT35_TEST_GREEN';
                  cat db/migrations/20261104180000_so_goi_model.down.sql;
                  echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
        fail "CHAT-35 đường lùi — không từ chối khi đã có lần gọi"
      elif db_check_test_green CHAT35 "$out" &&
           grep -q 'đường lùi từ chối: model_call đang giữ lần gọi đã ghi' <<<"$out"; then
        echo "PASS CHAT-35 test I-040 xanh; đường lùi từ chối lần gọi đã ghi"
      else
        fail "CHAT-35 test I-040 hoặc khoá chặn — lỗi khác điều cần chứng minh:"
        printf '%s\n' "$out" | tail -12
      fi
    fi
    if [ "$v" = 20261029120000 ]; then
      for kind in pending code; do
        if out="$({ echo 'BEGIN; SET search_path = shop;';
                    cat db/migrations/20261029120000_xac_nhan_gmail.up.sql;
                    if [ "$kind" = pending ]; then
                      echo "INSERT INTO customer_account (pending_email, display_name) VALUES ('t270.pending@gmail.com', 'T-270');";
                    else
                      cat db/tests/i035_email_verification.sql;
                    fi
                    echo '\echo T270_TEST_GREEN';
                    cat db/migrations/20261029120000_xac_nhan_gmail.down.sql;
                    echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
          fail "T-270 đường lùi — không từ chối $kind"
        elif db_check_test_green T270 "$out" &&
             grep -q 'còn mã xác nhận hoặc Gmail chờ' <<<"$out"; then
          echo "PASS T-270 test $kind xanh; đường lùi từ chối dữ liệu đã ghi"
        else
          fail "T-270 test $kind hoặc khoá chặn — lỗi khác điều cần chứng minh:"
          printf '%s\n' "$out" | tail -12
        fi
      done
    fi
    if [ "$v" = 20261225140000 ]; then
      # T-566: test Google của người làm xanh rồi lùi có liên kết phải bị chặn; giao dịch không giữ dữ liệu.
      if out="$({ echo 'BEGIN; SET search_path = shop;';
                  cat db/migrations/20261225140000_google_nguoi_lam.up.sql;
                  cat db/tests/i033_staff_google_identity.sql;
                  echo '\echo T566_TEST_GREEN';
                  cat db/migrations/20261225140000_google_nguoi_lam.down.sql;
                  echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
        fail "T-566 đường lùi — không từ chối liên kết Google của người làm đã ghi"
      elif db_check_test_green T566 "$out" &&
           grep -q 'account_google_identity đang giữ dữ liệu' <<<"$out"; then
        echo "PASS T-566 test Google người làm xanh; đường lùi từ chối liên kết đã ghi"
      else
        fail "T-566 test Google người làm hoặc khoá chặn — lỗi khác điều cần chứng minh:"
        printf '%s\n' "$out" | tail -12
      fi
    fi
    if [ "$v" = 20261228130000 ]; then
      # T-583: test lý do từ chối xanh rồi lùi có lý do phải bị chặn; giao dịch không giữ dữ liệu.
      if out="$({ echo 'BEGIN; SET search_path = shop;';
                  cat db/migrations/20261228130000_ly_do_tu_choi.up.sql;
                  cat db/tests/i033_rejection_reason.sql;
                  echo 'RESET ROLE;';
                  echo '\echo T583_TEST_GREEN';
                  cat db/migrations/20261228130000_ly_do_tu_choi.down.sql;
                  echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
        fail "T-583 đường lùi — không từ chối lý do từ chối đã ghi"
      elif db_check_test_green T583 "$out" &&
           grep -q 'account đang giữ lý do từ chối' <<<"$out"; then
        echo "PASS T-583 test lý do từ chối xanh; đường lùi từ chối lý do đã ghi"
      else
        fail "T-583 test lý do từ chối hoặc khoá chặn — lỗi khác điều cần chứng minh:"
        printf '%s\n' "$out" | tail -12
      fi
    fi
    if [ "$v" = 20261028120000 ]; then
      if out="$({ echo 'BEGIN;'; echo 'SET search_path = shop;';
                  cat db/migrations/20261028120000_khach_google.up.sql;
                  cat db/tests/i035_google_identity.sql;
                  echo '\echo T267_TEST_GREEN';
                  cat db/migrations/20261028120000_khach_google.down.sql;
                  echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
        fail "T-267 đường lùi — không từ chối liên kết Google đã ghi"
      elif db_check_test_green T267 "$out" &&
           grep -q 'customer_google_identity đang giữ dữ liệu' <<<"$out"; then
        echo "PASS T-267 test Google xanh; đường lùi từ chối liên kết đã ghi"
      else
        fail "T-267 test Google hoặc khoá chặn — lỗi khác điều cần chứng minh:"
        printf '%s\n' "$out" | tail -12
      fi
    fi
    if out="$(migrate up 1)"; then
      schema_dump > "$snap/$v"; echo "PASS xuôi ${f%.up.sql}"
      printf '%s\n' "$prev" > "$snap/$v.prev"; prev="$v"
      if [ "$v" = 20261013120000 ]; then
        if out="$({ echo 'BEGIN;'; cat db/tests/i015_bill_discount.sql;
                    echo '\echo T175_TEST_GREEN';
                    cat db/migrations/20261013120000_giam_gia_ca_don.down.sql;
                    echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
          fail "T-175 đường lùi — không từ chối giảm dương"
        elif db_check_test_green T175 "$out" &&
             grep -q 'đường lùi từ chối: đang giữ giảm giá dương' <<<"$out"; then
          if d="$(diff "$snap/$v" <(schema_dump))"; then
            echo "PASS T-175 xanh bước 23; đường lùi từ chối giảm dương, lược đồ không đổi"
          else
            fail "T-175 đường lùi — lược đồ đã đổi: $d"
          fi
        else
          fail "T-175 bước 23 hoặc khoá chặn — lỗi khác điều cần chứng minh: $out"
        fi
      fi
      if [ "$v" = 20261012120000 ]; then
        if out="$({ echo 'BEGIN;'; cat db/tests/i021_reopened_day.sql;
                    echo "\\echo T146_TEST_GREEN";
                    # Chỉ còn dòng mở lại, chưa có dấu nối: riêng nó cũng phải chặn lùi.
                    echo 'DELETE FROM reconciled_day WHERE previous_reconciled_day_id IS NOT NULL;';
                    cat db/migrations/20261012120000_mo_lai_so_dem.down.sql;
                    echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
          fail "T-146 đường lùi — không từ chối lịch sử mở lại"
        elif db_check_test_green T146 "$out" &&
             grep -q 'đường lùi từ chối: đang giữ dòng mở lại' <<<"$out"; then
          if d="$(diff "$snap/$v" <(schema_dump))"; then
            echo "PASS T-146 xanh bước 22; đường lùi từ chối lịch sử mở lại, lược đồ không đổi"
          else
            fail "T-146 đường lùi — lược đồ đã đổi: $d"
          fi
        else
          fail "T-146 bước 22 hoặc khoá chặn — lỗi khác điều cần chứng minh:"
          printf '%s\n' "$out" | tail -12
        fi
      fi
    else
      fail "xuôi ${f%.up.sql}"; printf '%s\n' "$out" | tail -20 | sed 's/^/     /'; mig_ok=0; break
    fi
  done
  top="$prev"
  # F-017: pg_dump hỏng thì mọi ảnh chụp cùng rỗng, và "rỗng giống rỗng" là một PASS giả.
  if [ "$mig_ok" -eq 1 ] && [ "$(grep -c . "$snap/$top")" -le "$(grep -c . "$snap/0")" ]; then
    fail "ảnh chụp lược đồ — sau $n_mig bước không dài hơn lược đồ rỗng; pg_dump có chạy không?"
    mig_ok=0
  fi
  time_block migration-up "$block_started"
  if [ "$mig_ok" -eq 1 ]; then
    block_started=$SECONDS
    # TKK-04 (ADR-170): bảng có dòng ở scripts/db-check-down-order.ignore được so không tính thứ tự cột từ
    # lần lùi bước ấy trở xuống; dòng miễn sai khuôn hay không lệch gì thì đỏ.
    relaxed=""
    lint="$(db_check_down_order_lint scripts/db-check-down-order.ignore db/migrations)"
    if [ -n "$lint" ]; then
      fail "ngoại lệ thứ tự cột — scripts/db-check-down-order.ignore sai khuôn:"; printf '%s\n' "$lint" | sed 's/^/     /'
      mig_ok=0
    fi
    for f in $(printf '%s\n' $versions | sort -r); do
      [ "$mig_ok" -eq 1 ] || break
      v="${f%%_*}"; before="$(cat "$snap/$v.prev")"
      if ! out="$(migrate down 1)"; then
        fail "lùi ${f%.up.sql}"; printf '%s\n' "$out" | tail -20 | sed 's/^/     /'; mig_ok=0; break
      fi
      after="$(schema_dump)"
      mien="$(db_check_down_order_tables "${f%.up.sql}" scripts/db-check-down-order.ignore | tr '\n' ' ')"
      if [ -n "${mien// /}" ]; then
        if diff -q "$snap/$before" <(printf '%s\n' "$after") >/dev/null; then
          fail "lùi ${f%.up.sql} — dòng miễn hết khớp: lược đồ đã giống hệt, xoá dòng ở scripts/db-check-down-order.ignore"
          mig_ok=0; break
        fi
        relaxed="$relaxed $mien"
      fi
      if d="$(diff <(db_check_relax_order $relaxed < "$snap/$before") <(printf '%s\n' "$after" | db_check_relax_order $relaxed))"; then
        echo "PASS lùi ${f%.up.sql} — lược đồ giống hệt lúc trước bước ấy ($(grep -c . "$snap/$before") dòng)${relaxed:+; không tính thứ tự cột của:$relaxed}"
      else
        fail "lùi ${f%.up.sql} — lược đồ khác lúc trước bước ấy:"; printf '%s\n' "$d" | head -20 | sed 's/^/     /'
        mig_ok=0; break
      fi
    done
    time_block migration-down "$block_started"
  fi
  if [ "$mig_ok" -eq 1 ]; then
    block_started=$SECONDS
    if out="$(migrate up)" && d="$(diff "$snap/$top" <(schema_dump))"; then
      echo "PASS xuôi lại — $n_mig bước từ số không, lược đồ giống hệt lần xuôi đầu ($(grep -c . "$snap/$top") dòng)"
    else
      fail "xuôi lại"; printf '%s\n' "$out" "${d:-}" | head -20 | sed 's/^/     /'
    fi
    time_block migration-up-again "$block_started"
  else
    block_started=$SECONDS
    # Vòng hỏng giữa chừng để lại lược đồ dở và dấu dirty: dựng lại database sạch để
    # các phép kiểm sau chạy trên lược đồ đầy đủ, không đỏ dây chuyền.
    echo "NOTE migrate — dựng lại database rỗng và xuôi cả dãy cho các phép kiểm sau"
    cleanup; compose up -d --wait db >/dev/null 2>&1 && migrate up >/dev/null \
      || fail "migrate — không dựng lại được lược đồ đầy đủ"
    top=0   # không kiểm khoá chặn trên một vòng đã hỏng
    time_block migration-recovery "$block_started"
  fi
else
  echo "NOTE migrate — db/migrations/ chưa có file nào; kiểm trên lược đồ rỗng"
fi

# --- tham số từ bảng §0 ------------------------------------------------------
block_started=$SECONDS
# Dòng dạng: | `:ten` | nghĩa | ai điền | `giá trị SQL` |
subst_file="$(mktemp)"
grep -E '^\| `:[a-z_]+` \|' "$PARAMS_FILE" | while IFS= read -r row; do
  name="$(printf '%s' "$row" | grep -o '`:[a-z_]*`' | head -1 | tr -d '`:')"
  value="$(printf '%s' "$row" | grep -o '`[^`]*`' | tail -1 | tr -d '`')"
  printf '%s\t%s\n' "$name" "$value"
done > "$subst_file"
if [ ! -s "$subst_file" ]; then
  fail "tham số — không đọc được bảng §0 của $PARAMS_FILE"
fi
apply_params() {
  local sql="$1" name value
  while IFS="$(printf '\t')" read -r name value; do
    sql="$(NAME="$name" VALUE="$value" perl -pe 's/:\Q$ENV{NAME}\E\b/$ENV{VALUE}/g' <<<"$sql")"
  done < "$subst_file"
  printf '%s' "$sql"
}
time_block params "$block_started"

# --- 1. khối kiểm trong tài liệu --------------------------------------------
block_started=$SECONDS
blocks="$(mktemp)"
qc_blocks > "$blocks"

n_blocks=0
while IFS="$(printf '\t')" read -r -d $'\036' code lang file body; do
  n_blocks=$((n_blocks + 1))
  if [ "$lang" = "sql" ]; then
    if out="$(psql_q -c "$(apply_params "$body")" 2>&1)"; then
      if [ -z "$out" ]; then echo "PASS $code (sql) — 0 dòng"
      else fail "$code (sql) — $(printf '%s\n' "$out" | wc -l | tr -d ' ') dòng:"; printf '%s\n' "$out" | sed 's/^/     /'
      fi
    else
      fail "$code (sql) — câu kiểm không chạy được:"; printf '%s\n' "$out" | sed 's/^/     /'
    fi
  else
    sh_block "$code" "$body"
  fi
done < "$blocks"
[ "$n_blocks" -gt 0 ] || fail "không tìm thấy khối kiểm nào trong $DOCS/*.md"
rm -f "$blocks"
time_block qc-docs "$block_started"

# --- 2b. khoá ngoại có chỉ mục hoặc có lý do (QC-19, T-423) ------------------
# Khoá ngoại không có chỉ mục nào đứng đầu bằng một cột của khoá phải có một dòng
# trong scripts/db-check-fk-index.ignore; dòng miễn hết khớp cũng đỏ.
block_started=$SECONDS
fk_missing="$(mktemp)"
if psql_q -c "SELECT k.conname FROM pg_constraint k
    WHERE k.contype = 'f' AND k.connamespace = 'shop'::regnamespace
      AND NOT EXISTS (SELECT 1 FROM pg_index i WHERE i.indrelid = k.conrelid
        AND (string_to_array(i.indkey::text, ' ')::int2[])[1] = ANY (k.conkey))
    ORDER BY 1" > "$fk_missing" 2>&1; then
  out="$(db_check_fk_index_compare "$fk_missing" scripts/db-check-fk-index.ignore)"
  if [ -z "$out" ]; then
    echo "PASS QC-19 khoá ngoại — $(grep -c . "$fk_missing") khoá thiếu chỉ mục, mỗi khoá một dòng miễn có lý do"
  else
    fail "QC-19 khoá ngoại — $(printf '%s\n' "$out" | wc -l | tr -d ' ') chỗ lệch với scripts/db-check-fk-index.ignore:"
    printf '%s\n' "$out" | sed 's/^/     /'
  fi
else
  fail "QC-19 khoá ngoại — câu đọc catalog không chạy được:"; sed 's/^/     /' "$fk_missing"
fi
rm -f "$fk_missing"
time_block fk-index "$block_started"

# --- 3. db/tests/*.sql --------------------------------------------------------
block_started=$SECONDS
n_tests=0
for t in db/tests/*.sql; do
  [ -f "$t" ] || continue
  n_tests=$((n_tests + 1))
  if out="$({ echo 'BEGIN;'; cat "$t"; echo 'ROLLBACK;'; } | psql_f -f - 2>&1)"; then
    echo "PASS $t"; [ -z "$out" ] || printf '%s\n' "$out" | sed 's/^/     /'
  else
    fail "$t"; printf '%s\n' "$out" | sed 's/^/     /'
  fi
done
[ "$n_tests" -gt 0 ] || echo "NOTE db/tests/ — chưa có file test nào"
time_block sql-tests "$block_started"

# --- 4. dữ liệu mồi (P2-10, docs/product/2-db/08-du-lieu-moi.md) ----------------
block_started=$SECONDS
# Sinh từ master_plan/shop-facts.md lúc chạy, dựng vào database này (sau mọi test,
# vì các test chạy trên database rỗng), rồi tính lại các ca giá của §4.8 ⇒ khớp
# từng đồng. Owner đổi hình mà bộ dựng không đọc được ⇒ FAIL.
n_seed=0
if seed_sql="$(perl db/seed/seed.pl 2>&1)"; then
  if out="$(printf '%s\n' "$seed_sql" | psql_f -f - 2>&1)"; then
    n_seed="$(psql_q -c "SELECT format('%s bàn · %s mã QR hiện hành · %s thành phần · %s dòng menu · %s nhóm tuỳ chọn · %s trạm của thành phần · %s hàng mua vào · %s hàng chưa có đơn vị',
      (SELECT count(*) FROM dining_table), (SELECT count(*) FROM qr_code WHERE replaced_at IS NULL),
      (SELECT count(*) FROM menu_component), (SELECT count(*) FROM menu_item),
      (SELECT count(*) FROM option_group), (SELECT count(*) FROM menu_component_station),
      (SELECT count(*) FROM supply_item), (SELECT count(*) FROM supply_item WHERE purchase_unit IS NULL))")"
    echo "PASS dữ liệu mồi — $n_seed"
    if supply_names="$(perl db/seed/seed.pl --supply-names)" &&
       stored_names="$(psql_q -c 'SELECT name FROM supply_item')"; then
      d="$(comm -3 <(printf '%s\n' "$supply_names" | sort) <(printf '%s\n' "$stored_names" | sort))"
      if [ -z "$d" ]; then
        echo "PASS tên hàng mua vào — comm -3 rỗng (owner ↔ supply_item)"
      else
        fail "tên hàng mua vào — danh sách owner và database lệch:"
        printf 'owner:\n%s\ndatabase:\n%s\n' "$supply_names" "$stored_names" | sed 's/^/     /'
      fi
    else
      fail "tên hàng mua vào — không đọc được owner hoặc database"
    fi
    # T-169, ADR-094: mặc định của nhóm trong database = mặc định đọc từ §4.6 luật 8.
    if defaults="$(perl db/seed/seed.pl --defaults-tsv)" &&
       stored_defaults="$(psql_q -F "$(printf '\t')" -c 'SELECT g.name, o.name FROM menu_option o
           JOIN option_group g ON g.id = o.option_group_id WHERE o.is_default')"; then
      d="$(comm -3 <(printf '%s\n' "$defaults" | sort) <(printf '%s\n' "$stored_defaults" | sort))"
      if [ -n "$defaults" ] && [ -z "$d" ]; then
        echo "PASS mặc định của nhóm — $(printf '%s\n' "$defaults" | tr '\t' '=' | paste -sd ',' - | sed 's/,/ · /g') (§4.6 luật 8 ↔ menu_option.is_default)"
      else
        fail "mặc định của nhóm — owner và database lệch:"
        printf 'owner:\n%s\ndatabase:\n%s\n' "$defaults" "$stored_defaults" | sed 's/^/     /'
      fi
    else
      fail "mặc định của nhóm — không đọc được owner hoặc database"
    fi
    if out="$(perl db/seed/seed.pl --price-cases | psql_f -f - 2>&1)"; then
      echo "PASS §4.8 ca giá"; printf '%s\n' "$out" | sed 's/^psql:[^N]*NOTICE: */     /'
    else
      fail "§4.8 ca giá"; printf '%s\n' "$out" | sed 's/^/     /'
    fi
  else
    fail "dữ liệu mồi — không dựng được"; printf '%s\n' "$out" | sed 's/^/     /'
  fi
else
  fail "dữ liệu mồi — db/seed/seed.pl không đọc được owner:"; printf '%s\n' "$seed_sql" | sed 's/^/     /'
fi
time_block seed "$block_started"

# --- 4b. dữ liệu thử máy dev (T-236) ------------------------------------------
block_started=$SECONDS
# Kiểm trong một giao dịch rồi rollback: S5 tự gán danh mục cho món, nên không
# để fixture thử làm trùng khoá hoặc đổi các đáp số scenario phía sau.
# Chỉ bỏ BEGIN/COMMIT ngoài cùng của SQL sinh ra; mọi cửa ghi/trigger giữ nguyên.
if trial_sql="$(perl db/seed/du-lieu-thu.pl 2>&1)"; then
  trial_body="$(printf '%s\n' "$trial_sql" | sed '/^BEGIN;$/d; /^COMMIT;$/d')"
  if out="$({
    echo 'BEGIN;'
    printf '%s\n' "$trial_body"
    cat <<'SQL'
DO $check$
DECLARE t text; n bigint; counts jsonb := '{}'::jsonb;
BEGIN
  FOREACH t IN ARRAY ARRAY['menu_category', 'menu_item_category', 'menu_combo',
    'menu_combo_item', 'assigned_task', 'assigned_task_guide', 'training_record',
    'expense', 'supply_day_entry', 'attendance_day'] LOOP
    EXECUTE format('SELECT count(*) FROM %I', t) INTO n;
    IF n < 1 THEN RAISE EXCEPTION 'dữ liệu thử: % rỗng', t; END IF;
    counts := counts || jsonb_build_object(t, n);
  END LOOP;
  -- T-251: sáu món lẻ có danh mục; bảy suất ghép là combo thật của seed.
  IF (SELECT count(*) FROM menu_category) <> 1
     OR (SELECT count(*) FROM menu_item_category) <> 6
     OR (SELECT count(*) FROM menu_item_category ic JOIN menu_category c
         ON c.id = ic.menu_category_id WHERE c.name = 'Món lẻ') <> 6
     OR (SELECT count(*) FROM menu_combo) <> 7
     OR (SELECT count(*) FROM menu_combo_item) <> 17 THEN
    RAISE EXCEPTION 'dữ liệu thử: cần 6 món lẻ có danh mục, 7 combo thật với 17 dòng thành phần (§4.5 · §4.9)';
  END IF;
  -- Mức phụ thu là mỗi suất, không nhân số suất của dòng thành phần lần thứ hai.
  IF EXISTS (
    SELECT 1 FROM menu_combo_item x
    JOIN menu_item_option_group g ON g.menu_item_id = x.menu_item_id
    JOIN menu_option o ON o.option_group_id = g.option_group_id
    LEFT JOIN menu_combo_item_option_surcharge s
      ON s.menu_combo_item_id = x.id AND s.menu_option_id = o.id
    WHERE s.surcharge_vnd IS DISTINCT FROM o.surcharge_vnd) THEN
    RAISE EXCEPTION 'dữ liệu thử: combo thiếu hoặc lệch mức phụ thu mỗi suất';
  END IF;
  -- Giữ số đếm trong cài đặt giao dịch, không cần bảng tạm hay đổi vai.
  PERFORM set_config('shop.trial_counts', counts::text, true);
  IF EXISTS (SELECT 1 FROM menu_item i WHERE i.discontinued_at IS NULL
    AND (SELECT count(*) FROM menu_item_category c WHERE c.menu_item_id = i.id) <> 1) THEN
    RAISE EXCEPTION 'dữ liệu thử: món đang bán thiếu danh mục';
  END IF;
  IF EXISTS (
    SELECT 1 FROM menu_combo co WHERE co.price_vnd <> (
      SELECT sum(ci.quantity * ic.quantity * c.base_price_vnd)
      FROM menu_combo_item ci
      JOIN menu_item_component ic ON ic.menu_item_id = ci.menu_item_id
      JOIN menu_component c ON c.id = ic.menu_component_id
      WHERE ci.menu_combo_id = co.id)) THEN
    RAISE EXCEPTION 'dữ liệu thử: giá combo lệch tổng giá gốc món lẻ';
  END IF;
END $check$;
-- Ép kiểm cả trigger hoãn vì phép thử kết thúc bằng rollback.
SET CONSTRAINTS ALL IMMEDIATE;
SQL
    printf '%s\n' "$trial_body"
    cat <<'SQL'
DO $check$
DECLARE r record; n bigint;
BEGIN
  FOR r IN SELECT key AS table_name, value::bigint AS row_count
    FROM jsonb_each_text(current_setting('shop.trial_counts')::jsonb) LOOP
    EXECUTE format('SELECT count(*) FROM %I', r.table_name) INTO n;
    IF n <> r.row_count THEN RAISE EXCEPTION 'dữ liệu thử: lượt hai đổi số dòng %', r.table_name; END IF;
  END LOOP;
END $check$;
SELECT string_agg(key || '=' || value, ' · ' ORDER BY key)
FROM jsonb_each_text(current_setting('shop.trial_counts')::jsonb);
ROLLBACK;
SQL
  } | psql_f -f - 2>&1)"; then
    if grep -q 'seed-thu: đã có danh mục — bỏ qua' <<<"$out"; then
      echo "PASS dữ liệu thử — $(printf '%s\n' "$out" | grep '^assigned_task=')"
      echo "PASS dữ liệu thử lượt hai — báo bỏ qua, số dòng không đổi"
    else
      fail "dữ liệu thử — lượt hai không báo bỏ qua"
      printf '%s\n' "$out" | sed 's/^/     /'
    fi
  else
    fail "dữ liệu thử — không dựng/kiểm được (giữ nguyên mọi khoá của lược đồ)"
    printf '%s\n' "$out" | sed 's/^/     /'
  fi
else
  fail "dữ liệu thử — bộ dựng không đọc được owner"
  printf '%s\n' "$trial_sql" | sed 's/^/     /'
fi
time_block dev-fixture "$block_started"

# --- 4c. bài học gợi ý (DTN-09) -------------------------------------------------
block_started=$SECONDS
# Cùng cách với 4b: một giao dịch rồi rollback, chỉ bỏ BEGIN/COMMIT ngoài cùng của file nạp.
lesson_body="$(sed '/^BEGIN;$/d; /^COMMIT;$/d' db/seed/bai-hoc-goi-y.sql)"
if out="$({
  echo 'BEGIN;'
  printf '%s\nRESET ROLE;\n' "$lesson_body"
  cat <<'SQL'
DO $check$
DECLARE n bigint; phan text;
BEGIN
  SELECT count(*) INTO n FROM training_lesson;
  IF n <> 27 THEN RAISE EXCEPTION 'bài học gợi ý: cần 27 bài, có %', n; END IF;
  SELECT string_agg(section_code || '=' || c, ' ' ORDER BY section_code COLLATE "C") INTO phan
  FROM (SELECT section_code, count(*) AS c FROM training_lesson GROUP BY section_code) x;
  IF phan <> 'canh=3 chung=5 di_giao=1 don_ban=2 gap_banh=4 quay=6 trang_banh=6' THEN
    RAISE EXCEPTION 'bài học gợi ý: lệch số bài mỗi phần: %', phan;
  END IF;
  IF EXISTS (SELECT 1 FROM training_lesson WHERE youtube_code IS NOT NULL) THEN
    RAISE EXCEPTION 'bài học gợi ý: có bài mang video mẫu';
  END IF;
  IF EXISTS (SELECT 1 FROM training_lesson b JOIN person p ON p.id = b.person_id WHERE NOT p.is_owner) THEN
    RAISE EXCEPTION 'bài học gợi ý: người viết không phải chủ quán';
  END IF;
  -- Repo công khai: ba chỗ công thức phải còn để trống cho chủ quán điền.
  SELECT count(*) INTO n FROM training_lesson WHERE steps ~ '\(Bạn điền (tỉ lệ|công thức) vào đây\.\)';
  IF n <> 3 THEN RAISE EXCEPTION 'bài học gợi ý: cần 3 bài để trống công thức, có %', n; END IF;
END $check$;
-- Chủ quán sửa một bài, ẩn một bài, rồi chạy lại.
SELECT set_config('shop.revision_reason', 'db-check: sửa và ẩn bài gợi ý', true);
UPDATE training_lesson SET name = 'Tên chủ quán đã sửa', steps = 'Bước chủ quán đã sửa'
WHERE submission_code = 'd7090000-0000-4000-8000-000000000012';
UPDATE training_lesson SET hidden_at = now(), hidden_by_person_id = person_id
WHERE submission_code = 'd7090000-0000-4000-8000-000000000005';
CREATE TEMP TABLE lesson_before ON COMMIT DROP AS SELECT * FROM training_lesson;
SQL
  printf '%s\nRESET ROLE;\n' "$lesson_body"
  cat <<'SQL'
DO $check$
BEGIN
  IF (SELECT count(*) FROM lesson_before WHERE version = 2) <> 2 THEN
    RAISE EXCEPTION 'bài học gợi ý: phép thử không sửa được đúng hai bài';
  END IF;
  IF EXISTS ((TABLE training_lesson EXCEPT TABLE lesson_before)
             UNION ALL (TABLE lesson_before EXCEPT TABLE training_lesson)) THEN
    RAISE EXCEPTION 'bài học gợi ý: lượt hai sinh thêm bài, đè bài đã sửa hoặc dựng lại bài đã ẩn';
  END IF;
END $check$;
ROLLBACK;
SQL
} | psql_f -f - 2>&1)" && grep -q 'nạp 27 bài, bỏ qua 0 bài' <<<"$out" && grep -q 'nạp 0 bài, bỏ qua 27 bài' <<<"$out"; then
  echo "PASS bài học gợi ý — 27 bài, chưa có video; lượt hai giữ nguyên bài đã sửa và bài đã ẩn"
else
  fail "bài học gợi ý (db/seed/bai-hoc-goi-y.sql)"; printf '%s\n' "$out" | sed 's/^/     /'
fi
# Chưa có chủ quán: dừng và nói rõ, không nạp bài nào.
if out="$({
  printf '%s\n' 'BEGIN;' "SELECT set_config('shop.actor_person_id', (SELECT min(id)::text FROM person), true), set_config('shop.revision_reason', 'db-check', true);" \
    'UPDATE person SET is_owner = false WHERE is_owner;' "$lesson_body" 'ROLLBACK;'
} | psql_f -f - 2>&1)"; then
  fail "bài học gợi ý — chưa có chủ quán mà vẫn nạp"
elif grep -q 'bai-hoc-goi-y: chưa có chủ quán' <<<"$out"; then
  echo "PASS bài học gợi ý — chưa có chủ quán thì dừng và nói rõ"
else
  fail "bài học gợi ý — chưa có chủ quán mà báo lỗi khác"; printf '%s\n' "$out" | sed 's/^/     /'
fi
time_block lesson-seed "$block_started"

# --- 5. khoá chặn của đường lùi biết kêu (P2-09) ------------------------------
block_started=$SECONDS
# Database có dữ liệu mồi: bước rỗng được lùi (luật 2), bước đầu có dữ liệu phải
# từ chối mà không đổi lược đồ. Gỡ dirty về bước ấy rồi xuôi lại đỉnh, so ảnh seeded.
if [ "$n_mig" -gt 0 ] && [ "${top:-0}" != 0 ]; then
  schema_dump > "$snap/seeded"
  empty_steps=0; blocked=0; guard_ok=1; standing="$top"
  relaxed=""   # ADR-170: cùng ngoại lệ thứ tự cột như vòng lùi ở trên
  for f in $(printf '%s\n' $versions | sort -r); do
    v="${f%%_*}"; before="$(cat "$snap/$v.prev")"
    if out="$(migrate down 1)"; then
      echo "NOTE khoá chặn — ${f%.up.sql} còn rỗng, lùi được (luật 2)"
      empty_steps=$((empty_steps + 1)); standing="$before"
      relaxed="$relaxed $(db_check_down_order_tables "${f%.up.sql}" scripts/db-check-down-order.ignore | tr '\n' ' ')"
      if ! d="$(diff <(db_check_relax_order $relaxed < "$snap/$before") <(schema_dump | db_check_relax_order $relaxed))"; then
        fail "khoá chặn — lùi ${f%.up.sql} nhưng lược đồ khác ảnh bước ngay dưới:"
        printf '%s\n' "$d" | head -20 | sed 's/^/     /'
        guard_ok=0; break
      fi
    elif ! grep -q 'đường lùi từ chối' <<<"$out"; then
      fail "khoá chặn — lùi hỏng vì lý do khác:"; printf '%s\n' "$out" | tail -5 | sed 's/^/     /'
      guard_ok=0; break
    elif ! d="$(diff <(db_check_relax_order $relaxed < "$snap/$v") <(schema_dump | db_check_relax_order $relaxed))"; then
      fail "khoá chặn — từ chối nhưng lược đồ đã đổi:"; printf '%s\n' "$d" | head -20 | sed 's/^/     /'
      guard_ok=0; break
    else
      blocked=1; standing="$v"
      printf '%s\n' "$out" | grep -o 'đường lùi từ chối: .* gỡ nó là xoá dữ liệu' | head -1 | sed 's/^/     /'
      echo "     sau lệnh hỏng: $(migrate version | tail -1)"
      break
    fi
  done
  if [ "$guard_ok" -eq 1 ] && [ "$blocked" -eq 0 ]; then
    fail "khoá chặn — lùi tới số không trên database có dữ liệu mồi mà KHÔNG bị từ chối"
  elif [ "$guard_ok" -eq 1 ]; then
    if migrate force "$standing" >/dev/null && [ "$(migrate version | tail -1)" = "$standing" ]; then
      if out="$(migrate up)" && d="$(diff "$snap/seeded" <(schema_dump))"; then
        echo "PASS khoá chặn — bước đầu có dữ liệu từ chối, lược đồ không đổi; đã lùi qua $empty_steps bước rỗng và xuôi lại, lược đồ giống hệt trước bước 5"
        echo "PASS force $standing — dấu dirty gỡ; đã xuôi lại $empty_steps bước rỗng, phiên bản: $(migrate version | tail -1)"
      else
        fail "khoá chặn — xuôi lại đỉnh hoặc so lược đồ seeded hỏng:"
        printf '%s\n' "$out" "${d:-}" | head -20 | sed 's/^/     /'
      fi
    else
      fail "force $standing — không gỡ được dấu dirty: $(migrate version | tail -1)"
    fi
  fi
  time_block down-guard "$block_started"
fi

# --- 6. bộ đối chiếu (P2-11, docs/product/2-db/09-doi-chieu-bat-bien.md) ---------
block_started=$SECONDS
# (a) comm -3 danh sách mã và (b) cả bộ trên dữ liệu mồi: chính lệnh chạy sau khi đóng quán.
n_proof=0
if out="$(scripts/reconcile.sh --project "$PROJECT" 2>&1)"; then
  printf '%s\n' "$out" | grep -E '^(PASS mã|NOTE I-0[0-9]{2} chưa có lát|     (danh sách|owner|ràng buộc)|reconcile:)'
else
  fail "đối chiếu trên dữ liệu mồi:"; printf '%s\n' "$out" | grep -Ev '^PASS I-|^PASS QD-' | sed 's/^/     /'
fi
# (c) biết kêu (T-336, 2026-11-16): 567/726 giây trước khi chia 165 file lỗi thành
# các phiên song song. Mỗi phiên một giao dịch không COMMIT; bản sao database tránh ngày
# mẫu ở hai phiên chờ nhau trên khoá duy nhất. Mỗi file lỗi vẫn ở một savepoint: cài lỗi,
# SET CONSTRAINTS ALL IMMEDIATE như lúc COMMIT, chạy mọi câu, và so tập kêu với "-- kêu:".
# Mỗi câu phải là mã đầu của ít nhất một file lỗi.
PROOF=db/reconcile/proof
queries="$(scripts/reconcile.sh --emit-queries)"
n_q="$(printf '%s\n' "$queries" | grep -c "^.echo '@@@|")"
faults="$(grep -l '^-- kêu: ' "$PROOF"/*.sql | sort)"
refusals="$(grep -l '^-- tu-choi: ' "$PROOF"/*.sql | sort)"
fault_files=()
while IFS= read -r f; do
  [ -n "$f" ] && fault_files+=("$f")
done <<< "$faults"
requested_jobs="${DB_CHECK_PROOF_JOBS-4}"
if [[ ! "$requested_jobs" =~ ^0*[1-9][0-9]*$ ]]; then
  printf -v rejected_jobs '%q' "$requested_jobs"
  echo "NOTE db-check — DB_CHECK_PROOF_JOBS=$rejected_jobs không hợp lệ; bỏ giá trị, chạy 1 phiên"
  requested_jobs=1
fi
assignments="$(db_check_proof_assign "$requested_jobs" "${fault_files[@]}")"
proof_jobs="$(printf '%s\n' "$assignments" | awk -F '\t' '$1 > n {n = $1} END {print n+0}')"
[ "$proof_jobs" -gt 0 ] || proof_jobs=1
proof_started=$SECONDS
proof_tmp="$(mktemp -d)" || { fail "không tạo được thư mục tạm cho phiên chứng minh"; exit 1; }
declare -a proof_pids copy_ok
# TEMPLATE chỉ nhận khi database mẫu chưa có phiên chứng minh nào nối vào.
for ((job=2; job<=proof_jobs; job++)); do
  if copy_out="$(compose exec -T db psql -U shop_owner -d postgres -v ON_ERROR_STOP=1 \
      -c "CREATE DATABASE banhcuon_proof_$job TEMPLATE banhcuon" </dev/null 2>&1)"; then
    copy_ok[$job]=1
  else
    copy_ok[$job]=0
    fail "bản sao phiên $job — ${copy_out:-không có thông báo lỗi}"
  fi
done
for ((job=1; job<=proof_jobs; job++)); do
  : > "$proof_tmp/$job.out"
  [ "${copy_ok[$job]:-1}" -eq 1 ] || continue
  proof_db=banhcuon
  [ "$job" -eq 1 ] || proof_db="banhcuon_proof_$job"
  (
    { echo 'BEGIN;'
      scripts/reconcile.sh --emit-prelude
      cat "$PROOF/baseline.sql" </dev/null
      if [ "$job" -eq 1 ]; then
        echo "\\echo '@@@@|ngày mẫu'"; printf '%s\n' "$queries"
        for f in $refusals; do
          echo 'SAVEPOINT loi;'; echo "\\echo '@@@@|$(basename "$f" .sql </dev/null)'"
          cat "$f" </dev/null
          echo 'ROLLBACK TO SAVEPOINT loi;'
        done
      fi
      while IFS= read -r f <&3; do
        echo 'SAVEPOINT loi;'
        echo "\\echo '@@@@|$(basename "$f" .sql </dev/null)'"
        cat "$f" </dev/null
        echo 'SET CONSTRAINTS ALL IMMEDIATE;'
        printf '%s\n' "$queries"
        echo 'ROLLBACK TO SAVEPOINT loi;'
        echo 'SET CONSTRAINTS ALL DEFERRED;'
      done 3< <(printf '%s\n' "$assignments" | awk -F '\t' -v job="$job" '$1 == job {print $2}')
      echo 'ROLLBACK;'
    } | compose exec -T -e PGTZ="$SHOP_TZ" db psql -X -q -U shop_owner -d "$proof_db" -tA
  ) > "$proof_tmp/$job.out" 2>&1 &
  proof_pids[$job]=$!
done
for ((job=1; job<=proof_jobs; job++)); do
  [ -n "${proof_pids[$job]:-}" ] || continue
  if wait "${proof_pids[$job]}"; then
    :
  else
    proof_status=$?
    fail "phiên $job — psql thoát $proof_status: $(tail -n 1 "$proof_tmp/$job.out" </dev/null)"
  fi
done
proof_out="$(for ((job=1; job<=proof_jobs; job++)); do cat "$proof_tmp/$job.out" </dev/null; done)"
time_block reconcile-proof "$proof_started"
# Mỗi đoạn: tên · số câu đã chạy · tập câu kêu (sắp xếp) · lỗi đầu tiên (nếu có).
sections="$(printf '%s\n' "$proof_out" | awk '
  function flush() { if (name != "") printf "%s\t%d\t%s\t%s\n", name, ran, fired, err }
  /^@@@@\|/        { flush(); name = substr($0, 6); ran = 0; fired = ""; err = ""; next }
  /^@@\|/          { split($0, a, "|"); ran++; if (a[3] > 0) fired = fired (fired == "" ? "" : " ") a[2]; next }
  /ERROR:/ && err == "" { e = $0; sub(/^.*ERROR: */, "", e); err = e }
  END { flush() }')"
IFS="$(printf '\t')" read -r _ ran fired err <<<"$(printf '%s\n' "$sections" | grep -m1 "^ngày mẫu$(printf '\t')")"
if [ "${ran:-0}" -eq "$n_q" ] && [ -z "$fired" ] && [ -z "$err" ]; then
  echo "PASS ngày bán mẫu đúng ($PROOF/baseline.sql) — $n_q câu chạy, mọi tập rỗng"
else
  fail "ngày bán mẫu — ${ran:-0}/$n_q câu chạy, câu kêu: ${fired:-không}${err:+, lỗi: $err}"
fi
# Lời từ chối (QC-07) chạy một lần trên ngày mẫu: không lỗi nào, và in dòng NOTICE của nó.
for f in $refusals; do
  name="$(basename "$f" .sql)"
  IFS="$(printf '\t')" read -r _ ran fired err <<<"$(printf '%s\n' "$sections" | grep -m1 "^$name$(printf '\t')")"
  note="$(grep "NOTICE: *$(sed -n '1s/^-- tu-choi: //p' "$f")" <<< "$proof_out" | sed -n '1s/^.*NOTICE: *//p')"
  if [ -z "$err" ] && [ -n "$note" ]; then echo "PASS từ chối $name — $note"
  else fail "từ chối $name — ${err:-không in dòng NOTICE nào}"
  fi
done
targets=""
for f in $faults; do
  name="$(basename "$f" .sql)"
  want="$(sed -n '1s/^-- kêu: //p' "$f" | tr ' ' '\n' | grep . | sort | tr '\n' ' ' | sed 's/ $//')"
  targets="$targets $(sed -n '1s/^-- kêu: //p' "$f" | awk '{print $1}')"
  IFS="$(printf '\t')" read -r _ ran fired err <<<"$(printf '%s\n' "$sections" | grep -m1 "^$name$(printf '\t')")"
  got="$(printf '%s\n' $fired | grep . | sort | tr '\n' ' ' | sed 's/ $//')"
  n_proof=$((n_proof + 1))
  if [ -z "$want" ]; then
    fail "kêu $name — dòng đầu không khai '-- kêu: <mã> …'"
  elif [ -n "$err" ]; then
    fail "kêu $name — lỗi cài không đứng được, hoặc một câu không chạy: $err"
  elif [ "${ran:-0}" -ne "$n_q" ]; then
    fail "kêu $name — chỉ ${ran:-0}/$n_q câu chạy"
  elif [ "$got" = "$want" ]; then
    echo "PASS kêu $name — $got"
  else
    fail "kêu $name — khai: $want · kêu: ${got:-không câu nào}"
  fi
done
all_codes="$(printf '%s\n' "$queries" | grep "^.echo '@@@|" | sed "s/^.*@@@|//; s/'$//" | sort -u)"
d="$(comm -3 <(printf '%s\n' "$all_codes") <(printf '%s\n' $targets | sort -u))"
if [ -z "$d" ]; then
  echo "PASS mọi câu có lỗi cài nhắm vào nó — comm -3 rỗng ($n_q câu, $n_proof file lỗi)"
else
  fail "câu không có lỗi cài nào nhắm vào (cột trái) / lỗi cài nhắm vào câu không có (cột phải):"
  printf '%s\n' "$d" | sed 's/^/     /'
fi
time_block reconcile "$block_started"

# --- 7. ba scenario nghiệm thu diễn qua lược đồ (P2-13, docs/product/2-db/11-cong-chat-luong-pha-2.md)
block_started=$SECONDS
# Database lúc này chỉ có dữ liệu mồi: bước 6 không COMMIT gì. (a) diễn: prelude + mở ngày + s1 · s2 ·
# s3 · s4 trong MỘT phiên, mỗi khối DO một giao dịch được COMMIT; (b) đọc lại ở một kết nối KHÁC; (c) bộ
# đối chiếu chạy lại trên ngày ấy ⇒ mọi câu rỗng; (d) chấm YC trong một giao dịch ROLLBACK — mỗi mã
# YC trước §8 và ở §9 của 04-yeu-cau-du-lieu.md (trừ §9.3 danh sách chưa có lát
# của file cổng) phải có một dòng "đọc" và một dòng "sai", và mỗi
# "GỌI TÊN: <mã> (proof/<file>)" phải trỏ tới một file lỗi cài còn đó, khai đúng mã ấy.
SC=db/scenario
YC_OWNER=docs/product/1-system-design/04-yeu-cau-du-lieu.md
YC_GATE_DOC=docs/product/2-db/11-cong-chat-luong-pha-2.md
n_yc=0
notices() { sed -n 's/^psql:[^N]*NOTICE: */     /p'; }
if out="$(cat "$SC/prelude.sql" "$SC/mo_ngay.sql" $(ls "$SC"/s[0-9]_*.sql | sort) | psql_f -f - 2>&1)"; then
  echo "PASS ba scenario + ngày quản trị diễn qua lược đồ — $(printf '%s\n' "$out" | grep -c 'NOTICE: *S[0-9]') dòng bước, mỗi bước một giao dịch COMMIT"
  printf '%s\n' "$out" | notices
else
  fail "scenario — một bước không ghi được:"; printf '%s\n' "$out" | tail -15 | sed 's/^/     /'
fi
if out="$(psql_f -f - < "$SC/doc_lai.sql" 2>&1)"; then
  echo "PASS đọc lại ba scenario + ngày quản trị ở kết nối khác — mọi dòng Kết quả mong đợi đúng"
  printf '%s\n' "$out" | notices; printf '%s\n' "$out" | grep '^TIỀN' | sed 's/^/     /'
else
  fail "đọc lại ba scenario + ngày quản trị:"; printf '%s\n' "$out" | grep -E 'ERROR|SAI' | head -5 | sed 's/^/     /'
fi
if out="$(scripts/reconcile.sh --project "$PROJECT" 2>&1)"; then
  echo "PASS đối chiếu trên ngày vừa diễn — $(printf '%s\n' "$out" | grep '^reconcile:' | sed 's/^reconcile: PASS — //')"
else
  fail "đối chiếu trên ngày vừa diễn:"; printf '%s\n' "$out" | grep -Ev '^PASS' | sed 's/^/     /'
fi
yc_want="$(awk '/^## 8[.]/ {skip=1} /^## 9[.]/ {skip=0} !skip' "$YC_OWNER" | grep -oE '\*\*YC-[0-9]{2}' | tr -d '*' | sort -u)"
if out="$(cat "$SC/prelude.sql" "$SC/yc.sql" | psql_f -f - 2>&1)"; then
  lines="$(printf '%s\n' "$out" | notices | sed 's/^ *//')"
  both="$(comm -12 <(printf '%s\n' "$lines" | grep -oE '^YC-[0-9]{2} đọc' | cut -c1-5 | sort -u) \
                   <(printf '%s\n' "$lines" | grep -oE '^YC-[0-9]{2} sai' | cut -c1-5 | sort -u))"
  n_yc="$(printf '%s\n' "$both" | grep -c .)"
  # Danh sách có tên, tự hết hạn như ADR-070: không bỏ qua mã bằng hằng số trong script.
  yc_codes_ok=1
  codes_out="$(perl -CSDA -e '
    use utf8;
    my ($want, $both, $doc) = @ARGV;
    my %w = map { $_ => 1 } grep { length } split /\n/, $want;
    my %g = map { $_ => 1 } grep { length } split /\n/, $both;
    my (%pending, $on, $seen); my $bad = 0;
    sub fail { print "FAIL chấm YC — $_[0]\n"; $bad = 1 }
    open my $fh, "<:encoding(UTF-8)", $doc or die "$doc: $!";
    while (<$fh>) {
      if (/^### 9\.3 YC chưa có lát\s*$/) { $on = 1; $seen++; next }
      last if $on && /^#{1,3}\s/;
      next unless $on && /^- /;
      unless (/^- (YC-[0-9]{2}) — (\S.*\S)\s*$/) {
        fail("dòng YC chưa có lát sai hình ở $doc §9.3"); next;
      }
      my ($code, $why) = ($1, $2);
      fail("$code lặp trong danh sách ở $doc §9.3") if exists $pending{$code};
      $pending{$code} = $why;
    }
    fail("không có mục YC chưa có lát ở $doc §9.3") unless $seen;
    for my $code (sort keys %pending) {
      fail("$code không có ở owner — gỡ dòng ở $doc §9.3") unless $w{$code};
      fail("$code đã có đọc + sai, dòng hết hạn — gỡ dòng ở $doc §9.3") if $g{$code};
      print "NOTE $code chưa có lát — $pending{$code} — $doc §9.3\n" if $w{$code} && !$g{$code};
    }
    for my $code (sort keys %w) {
      fail("$code thiếu đọc/sai và không có trong danh sách chưa có lát") unless $g{$code} || exists $pending{$code};
    }
    for my $code (sort keys %g) { fail("$code có đọc + sai nhưng không có ở owner") unless $w{$code} }
    exit $bad;
  ' "$yc_want" "$both" "$YC_GATE_DOC")" || yc_codes_ok=0
  [ -z "$codes_out" ] || printf '%s\n' "$codes_out"
  bad_ref=""
  while read -r code file; do
    [ -n "$code" ] || continue
    grep -q "^-- kêu: .*${code}" "$PROOF/$file.sql" 2>/dev/null || bad_ref="$bad_ref $code→proof/$file"
  done < <(printf '%s\n' "$lines" | grep -oE 'GỌI TÊN: [^ ]+ \(proof/[a-z0-9_]+\)' \
             | sed -E 's/GỌI TÊN: ([^ ]+) \(proof\/([a-z0-9_]+)\)/\1 \2/')
  if [ -z "$yc_want" ]; then
    fail "chấm YC — không đọc được mã YC nào ở $YC_OWNER"
  elif [ "$yc_codes_ok" -ne 1 ]; then
    fail "chấm YC — đối chiếu mã owner / đọc + sai / danh sách chưa có lát không khớp"
  elif [ -n "$bad_ref" ]; then
    fail "chấm YC — GỌI TÊN trỏ tới lỗi cài không có hoặc không khai mã ấy:$bad_ref"
  else
    echo "PASS chấm YC — $n_yc mã, mỗi mã đọc + sai; đối chiếu $YC_OWNER và danh sách chưa có lát khớp · $(printf '%s\n' "$lines" | grep -c '⇒ TỪ CHỐI') TỪ CHỐI · $(printf '%s\n' "$lines" | grep -c '⇒ KHÔNG CHỖ') KHÔNG CHỖ · $(printf '%s\n' "$lines" | grep -c '⇒ ĐI QUA') ĐI QUA · $(printf '%s\n' "$lines" | grep -c '⇒ GỌI TÊN') GỌI TÊN · $(printf '%s\n' "$lines" | grep -c '⇒ DỰNG ĐƯỢC') DỰNG ĐƯỢC · $(printf '%s\n' "$lines" | grep -c '⇒ CHƯA TRẢ LỜI ĐƯỢC') CHƯA TRẢ LỜI ĐƯỢC"
    printf '%s\n' "$lines" | sed 's/^/     /'
  fi
else
  fail "chấm YC — một kết cục không còn đúng:"; printf '%s\n' "$out" | grep -E 'ERROR' | head -5 | sed 's/^/     /'
fi
time_block scenarios "$block_started"

rm -rf "$snap"
rm -f "$subst_file"
if [ "$failed" -ne 0 ]; then
  echo "db-check: FAIL"
  exit 1
fi
echo "db-check: PASS — $n_mig bước xuôi · lùi · xuôi lại, $n_blocks khối kiểm QC, $n_tests file test, dữ liệu mồi + §4.8, khoá chặn, đối chiếu: $n_q câu trên dữ liệu mồi và ngày mẫu, $n_proof lỗi cài, ba scenario + ngày quản trị + đối chiếu trên ngày diễn, $n_yc mã YC"
