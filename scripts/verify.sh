#!/usr/bin/env bash
# Gate 1 — the change builds and its tests pass.
#
# gate.sh calls it after the file-only gates (1b…1i, which run on every turn). By hand:
#   ./scripts/verify.sh                  static steps, then each heavy part this tree changed against HEAD
#   ./scripts/verify.sh --full           static steps, then every heavy part, changed or not
#   ./scripts/verify.sh --only be,test   qc-sh, then only the heavy parts named: be · fe · db · test
#   ./scripts/verify.sh --hook           static steps only; says which heavy parts nobody has checked
#   ./scripts/verify.sh --stamps         qc-sh only; says which heavy parts nobody has checked
#
# Static steps, seconds, each only when its trigger exists:
#   be    — be/go.mod present: gofmt must list nothing, go vet, go build, check-sqlcgen.sh (regenerate in a
#           temporary tree and compare).
#   fe    — fe/package.json present: check-fe-rules.sh.
#   qc-sh — docs/product/2-db/ present: db-check.sh --sh-only, the code conventions (QC-XX) that read be/ and
#           fe/ and need no database. They run in every mode, clean tree included, because no stamp
#           covers them; so a change in be/ does not cost a db-check.
#   Node  — package.json at the root and npm installed: npm test / lint / build, each only if defined.
# Heavy parts, minutes (T-536, ADR-178). Each is keyed by the content of the files it reads: content that
# already passed — in any worktree, committed or not — is not run again, and a part left out without a stamp
# always says CHƯA KIỂM, so green never hides an untested tree (F-092). scripts/gate-stamp.sh owns the stamps
# and the list of files each part reads; its `audit` runs with the static steps and is red when be, fe or db
# reads a file missing from that list (F-093). Cheapest part first:
#   fe    — scripts/fe-check.sh: lint, typecheck, tests, build, generated API types; npm ci when needed.
#   test  — every scripts/*.test.sh, each file its own part, run in a copy that holds only the files listed for
#           it: reading an unlisted one fails there and then (F-093). They share nothing, so they run in
#           parallel, at most VERIFY_JOBS (4) at a time (T-535).
#   be    — scripts/be-check.sh: every Go test on a real PostgreSQL. Without Docker it FAILS, never skips.
#   db    — scripts/db-check.sh: migrations up and down, constraints, reconcile, scenarios. Without Docker it
#           FAILS too (docs/product/2-db/10-quy-uoc-code.md QC-07).
# be and db both use Docker and take turns across every worktree of this clone (F-088): run side by side they
# timed out and exhausted Docker's networks, red with nobody at fault.
#
# set -e: the first failing step stops the run and the exit code is non-zero. "Verification passed." means the
# steps that ran are green; gate.sh labels it PASS (T-084) and repeats every CHƯA KIỂM on its own total line.
# "[time] <step> <n>s" lines are for gate.sh's time report (T-321).
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"

usage() { sed -n 's/^#   \(\.\/scripts\/verify\.sh.*\)$/\1/p' "$0" >&2; exit 2; }

mode=turn
only=''
case "${1:-}" in
  '') ;;
  --full | --hook | --stamps) mode="${1#--}" ;;
  --only)
    mode=only
    only=",${2:-},"
    unknown="$only"
    for part in be fe db test; do unknown="${unknown//,$part,/,}"; done
    { [ "$unknown" = , ] && [ "$only" != ,, ]; } || usage ;;
  *) usage ;;
esac

time_step() { # time_step <tên bước> <lệnh> [đối số...]
  local name="$1" started=$SECONDS rc=0
  shift
  "$@" || rc=$?
  printf '[time] %s %ss\n' "$name" "$((SECONDS - started))"
  return "$rc"
}

# --- static ------------------------------------------------------------------
# Hai hàm này chạy dưới `||` của time_step nên set -e không có hiệu lực bên trong: mỗi bước tự thoát.
be_static() {
  local unformatted
  echo "[be] formatting"
  unformatted="$(gofmt -l be)" || return 1
  [ -z "$unformatted" ] || { printf '%s\n' "$unformatted"; return 1; }
  echo "[be] vet"
  (cd be && go vet ./...) || return 1
  echo "[be] build"
  (cd be && go build ./...) || return 1
  echo "[be] scripts/check-sqlcgen.sh"
  bash "$HERE/check-sqlcgen.sh"
}

node_scripts() {
  npm test --if-present || return 1
  npm run lint --if-present || return 1
  npm run build --if-present
}

code_rules() {
  if [ -d docs/product/2-db ] && [ -f "$HERE/db-check.sh" ]; then
    echo "[qc] scripts/db-check.sh --sh-only"
    time_step qc-sh bash "$HERE/db-check.sh" --sh-only
  fi
}

static_steps() {
  echo "[stamp] scripts/gate-stamp.sh audit"
  time_step stamp-audit bash "$HERE/gate-stamp.sh" audit
  if [ -f be/go.mod ]; then
    time_step be-static be_static
  else
    echo "[be] skipped — no be/go.mod"
  fi
  if [ -f fe/package.json ]; then
    echo "[fe] scripts/check-fe-rules.sh"
    time_step fe-rules bash "$HERE/check-fe-rules.sh"
  else
    echo "[fe] skipped — no fe/package.json"
  fi
  code_rules
  if [ -f package.json ] && command -v npm >/dev/null 2>&1; then
    echo "[Node] package scripts"
    time_step node node_scripts
  fi
}

# --- heavy -------------------------------------------------------------------
wanted() { # wanted <be|fe|db|test> <changed|same> — chế độ này có chạy phần ấy không
  case "$mode" in
    full) return 0 ;;
    only) [[ "$only" == *",$1,"* ]] ;;
    turn) [ "$2" = changed ] ;;
    *) return 1 ;;
  esac
}

why() { if [ "$1" = changed ]; then printf 'đang đổi so với HEAD'; else printf 'bản ở HEAD'; fi; }

# Một bộ kiểm chạy hàng phút, và có người hay phiên khác sửa cây trong lúc ấy. Vì vậy: phần chạy sau băm lại cây
# trước khi nói gì (look), và cuối lượt so lại mọi điều đã nói với cây đang có (still_true).
states='' stale=1 told=''
look() { # đọc lại trạng thái khi vừa có bộ kiểm chạy hay vừa phải chờ lượt
  if [ "$stale" -eq 1 ]; then states="$(bash "$HERE/gate-stamp.sh" state worktree)"; stale=0; fi
}
tell() { told="$told$1"$'\t'"$2"$'\n'; }   # tell <phần> <mã băm> — vừa nói phần này đã kiểm
still_true() {
  local part hash group said=' '
  look
  while IFS=$'\t' read -r part hash; do
    group="${part%%:*}"
    if [ -z "$part" ] || [[ "$said" == *" $group "* ]] || [ "$(state_of "$part" | cut -f2)" = "$hash" ]; then continue; fi
    said="$said$group "
    echo "[$group] CHƯA KIỂM — nội dung đổi trong lúc chạy, kết quả không tính cho bản đang có"
  done <<< "$told"
}
# stdin: "phần · mã băm · giây" của các phần vừa xanh. Cây đổi trong lúc chạy thì `put` không đóng dấu, và
# still_true nói ra. Không ghi được dấu thì gate-stamp đã nói; phần này vẫn xanh.
stamp() { bash "$HERE/gate-stamp.sh" put > /dev/null || true; }

# Khoá flock nằm trên fd 9, bộ kiểm con thừa hưởng fd ấy: lượt là của nó tới khi mọi tiến trình của nó kết
# thúc, kể cả khi verify.sh bị giết trước (lúc đó Docker vẫn đang bận). Xong hết thì nhân tự nhả, không có
# khoá cũ nào phải dọn.
waited=0
take_turn() { # take_turn <phần> — chờ tới lượt; đặt waited=1 nếu đã phải chờ
  local dir
  waited=0
  dir="$(git rev-parse --path-format=absolute --git-common-dir)/gate-stamps"
  if ! mkdir -p "$dir" 2>/dev/null || ! [ -w "$dir" ]; then return 0; fi   # không ghi được .git: chạy luôn như trước
  exec 9>> "$dir/turn"
  if ! perl -MFcntl=:flock -e 'open my $f, ">>&=", 9 or exit 0; exit !flock $f, LOCK_EX | LOCK_NB'; then
    waited=1
    sleep 0.3   # phiên kia có thể vừa nhận lượt, chưa kịp ghi tên
    echo "[$1] chờ bộ kiểm khác xong — $(cat "$dir/turn.owner" 2>/dev/null)"
    perl -MFcntl=:flock -e '$SIG{ALRM} = sub { exit 1 }; alarm shift; open my $f, ">>&=", 9 or exit 0; flock $f, LOCK_EX' \
      "${GATE_LOCK_WAIT:-2400}" || echo "NOTE verify — chờ quá ${GATE_LOCK_WAIT:-2400} giây, chạy luôn"
  fi
  printf '%s · %s · từ %s\n' "$1" "$PWD" "$(date '+%H:%M')" > "$dir/turn.owner"
}

state_of() { printf '%s\n' "$states" | awk -F'\t' -v p="$1" '$1 == p'; }

heavy() { # heavy <be|fe|db> <script>
  local part="$1" script="$2" hash='' at='' seconds='' changed='' started
  look
  IFS=$'\t' read -r _ hash at seconds changed <<< "$(state_of "$part")" || true
  [ -n "$hash" ] || return 0   # cây này không có phần ấy
  if [ "$mode" = only ] && ! wanted "$part" "$changed"; then return 0; fi
  if [ "$at" = - ] && wanted "$part" "$changed" && [ "$part" != fe ]; then
    take_turn "$part"
    if [ "$waited" -eq 1 ]; then   # trong lúc chờ, phiên kia có thể vừa kiểm đúng nội dung này
      stale=1; look
      IFS=$'\t' read -r _ hash at seconds changed <<< "$(state_of "$part")" || true
    fi
  fi
  if [ "$at" != - ]; then
    tell "$part" "$hash"
    echo "[$part] đã kiểm — $script xanh lúc $at (${seconds} giây) trên đúng nội dung này"
  elif wanted "$part" "$changed"; then
    echo "[$part] scripts/$script"
    started=$SECONDS stale=1
    # Biến thu hẹp phép kiểm mà lọt vào đây thì dấu sẽ nói quá: luôn chạy bản đầy đủ.
    time_step "${script%.sh}" env -u FE_CHECK_ONLY -u FE_CHECK_DIR -u FE_CHECK_OPENAPI bash "$HERE/$script"
    tell "$part" "$hash"
    printf '%s\t%s\t%s\n' "$part" "$hash" "$((SECONDS - started))" | stamp
  else
    echo "[$part] CHƯA KIỂM — $(why "$changed")"
  fi
  exec 9>&-
}

script_tests() {
  local part hash at seconds changed total=0 left=0 left_changed=same latest='' todo='' todo_count=0
  look
  while IFS=$'\t' read -r part hash at seconds changed; do
    [[ "$part" == test:* ]] || continue
    total=$((total + 1))
    if [ "$at" != - ]; then
      tell "$part" "$hash"
      if [[ "$at" > "$latest" ]]; then latest="$at"; fi
    elif wanted test "$changed"; then
      todo="$todo${part#test:}"$'\t'"$hash"$'\n'; todo_count=$((todo_count + 1))
    else
      left=$((left + 1))
      if [ "$changed" = changed ]; then left_changed=changed; fi
    fi
  done <<< "$states"
  if [ "$total" -eq 0 ] || { [ "$mode" = only ] && ! wanted test same; }; then return 0; fi
  if [ "$left" -gt 0 ]; then
    echo "[test] CHƯA KIỂM — $(why "$left_changed"), $left/$total file scripts/*.test.sh"
  elif [ "$todo_count" -lt "$total" ]; then
    echo "[test] đã kiểm — $((total - todo_count))/$total file scripts/*.test.sh, mới nhất $latest, trên đúng nội dung này"
  fi
  if [ "$todo_count" -gt 0 ]; then run_tests "$todo"; fi
}

# Output gom theo từng file. Có file đỏ thì các file khác vẫn chạy hết, và chỉ output của file đỏ được in.
run_tests() { # run_tests <"file · mã băm", mỗi dòng một file>
  local name hash rc seconds red='' red_count=0 count=0 started=$SECONDS
  stale=1
  logs="$(mktemp -d)"
  trap 'rm -rf "$logs"' EXIT
  # File to nhất chạy trước: đó cũng là các bộ test dài nhất, để cuối thì mọi luồng khác phải chờ nó.
  printf '%s' "$1" | while IFS=$'\t' read -r name hash; do printf '%s %s\n' "$(wc -c < "$HERE/$name")" "$name"; done |
    sort -rn | sed 's/^ *[0-9]* *//' | tr '\n' '\0' |
    HERE="$HERE" LOGS="$logs" xargs -0 -n 1 -P "${VERIFY_JOBS:-4}" bash -c '
      started=$SECONDS; rc=0
      { bash "$HERE/gate-stamp.sh" export "test:$0" "$LOGS/$0.d" && cd "$LOGS/$0.d" && bash "scripts/$0"; } \
        > "$LOGS/$0.out" 2>&1 < /dev/null || rc=$?
      printf "%s\t%s\n" "$rc" "$((SECONDS - started))" > "$LOGS/$0.result"'
  while IFS=$'\t' read -r name hash; do
    [ -n "$name" ] || continue
    count=$((count + 1))
    rc='' seconds=0
    IFS=$'\t' read -r rc seconds 2>/dev/null < "$logs/$name.result" || true
    if [ "$rc" = 0 ]; then
      tell "test:$name" "$hash"
      printf 'test:%s\t%s\t%s\n' "$name" "$hash" "$seconds" >> "$logs/green"
    else
      red="$red $name"; red_count=$((red_count + 1))
    fi
  done <<< "$1"
  while IFS=$'\t' read -r name hash; do
    [ -n "$name" ] || continue
    echo "[test] $HERE/$name"
    if [ "$red_count" -eq 0 ] || [[ "$red " == *" $name "* ]]; then cat "$logs/$name.out"; fi
    seconds=0
    IFS=$'\t' read -r rc seconds 2>/dev/null < "$logs/$name.result" || true
    printf '[time] test:%s %ss\n' "$name" "$seconds"
  done <<< "$1"
  printf '[time] tests %ss\n' "$((SECONDS - started))"
  if [ -s "$logs/green" ]; then stamp < "$logs/green"; fi
  if [ "$red_count" -gt 0 ]; then
    echo "[test] FAIL — $red_count/$count file đỏ:$red"
    return 1
  fi
}

# --- run ---------------------------------------------------------------------
echo "=== Lean AI Engineering Verification ==="
case "$mode" in
  turn | full | hook) static_steps ;;
  only | stamps) code_rules ;;   # không dấu nào giữ kết quả này, nên cây sạch hay --only cũng phải chấm
esac
heavy fe fe-check.sh
script_tests
heavy be be-check.sh
heavy db db-check.sh
still_true
[ "$mode" = stamps ] || echo "Verification passed."
