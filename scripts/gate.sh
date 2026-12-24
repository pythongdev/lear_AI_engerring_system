#!/usr/bin/env bash
# Quality gate — runs Gate 3 (scope), Gate 1b (links), Gate 1c (doc status),
# Gate 1d (phase boundary), Gate 1e (schema names), Gate 1f (write paths), Gate 1g (API contract),
# Gate 1h (Gin imports), Gate 1i (reconcile codes), Gate 1 (verify), then Gate 7 (commit).
#
# Wired as a Stop hook in .claude/settings.json, which calls it as
#   ./scripts/gate.sh --hook
# so it runs when Claude finishes a turn. Exit 2 blocks the stop and feeds the
# failure back to Claude to fix.
# By hand: ./scripts/gate.sh — heavy checks run for the parts this tree changed.
# From CI, or after a merge: ./scripts/gate.sh --full — every heavy part whose
# exact content has no stamp yet, changed or not (scripts/gate-stamp.sh).
#
# KHÔNG IM LẶNG (T-536, ADR-178). Mọi chế độ nêu phần chưa kiểm ở dòng tổng. Ở chế
# độ hook, gate không chạy bốn bộ kiểm nặng (chúng dài hơn hạn hook, F-091): nội dung
# chưa kiểm thì chặn lượt ĐÚNG MỘT LẦN cho mỗi nội dung và nói phải chạy gì. Claude Code
# cắt hook ở giây 180 (.claude/settings.json) mà không báo ai, nên gate tự dừng ở giây
# GATE_HOOK_LIMIT (150) và nói là chưa kiểm xong.
#
# verify.sh is skipped when only documentation changed, so doc turns stay fast;
# the unchecked parts are still named.
# check-links.sh và check-doc-status.sh KHÔNG bị bỏ qua: tài liệu là thứ repo này
# sản xuất, nên lượt chỉ đổi tài liệu là lượt duy nhất trước đây không bị máy chấm
# gì cả (ADR-005) — và cũng đúng là lượt sinh ra lỗi mà Gate 1c bắt (ADR-032).
# check-phase-boundary.sh (Gate 1d, CLAUDE.md §2, ADR-039) runs right after
# doc-status for the same reason: it only reads docs/product/1-system-design/ and
# docs/product/2-db/, and would sleep through a documentation-only turn if it sat
# in verify.sh. check-schema-names.sh (Gate 1e, ADR-053 luật 2, P2-09) sits next
# to it for the same reason: a slice document can name a table the migrations
# never create in a documentation-only turn, and it needs no database to notice.
# check-write-paths.sh (Gate 1f) chạy mọi lượt vì chỉ đọc file (ADR-082 điểm 3, ADR-083).
# check-api-contract.sh (Gate 1g) cũng thế: hợp đồng nằm dưới docs/, nên lượt chỉ sửa
# hợp đồng là lượt Gate 1 bỏ qua (ADR-084).
# check-gin-imports.sh (Gate 1h) chạy mọi lượt, chỉ đọc import Go (QC-12).
# reconcile.sh --codes (Gate 1i, F-080) chạy mọi lượt sau 1h, kể cả chỉ đổi tài
# liệu; chỉ đọc mã, câu đối chiếu và dòng §2.1, không cần database. db-check
# vẫn gọi reconcile đầy đủ như cũ.
# check-commit-block.sh runs only in hook mode (it needs the transcript) and only
# after the gate is green: no point asking for a commit message for a red change.
#
# NHÃN (T-084, 2026-09-28): mọi dòng gate in ở cột 0 mở đầu bằng ĐÚNG MỘT nhãn —
#   PASS  cổng đã chạy và đạt        SKIP  cổng KHÔNG chạy (không có gì để kiểm)
#   FAIL  cổng đã chạy và đỏ         NOTE  lời nhắc không chặn — phải đọc
# Dòng thụt lề là chi tiết của dòng có nhãn ngay trên nó. Trước đây các script
# con in lẫn "OK" · "xanh" · "skipping" · "note:", nên "đã kiểm và đạt" trông
# giống hệt "không kiểm". Nhãn chỉ ĐỌC output của script con (label() bên dưới),
# không đổi điều kiện đạt/đỏ và exit code của cổng nào. Chi tiết của cổng PASS ·
# SKIP bị ẩn và đếm (chạy lại chính script đó để xem); chi tiết của FAIL · NOTE
# luôn in đủ. Test: scripts/gate.test.sh.
# Script con được gọi qua `bash file`, không chạy thẳng file: macOS soi mỗi file chạy được mới tạo ở lần chạy
# đầu, 0,2–0,4 giây một file, nên worktree mới từng trả thêm vài giây cho riêng việc ấy (đo 2026-12-23, T-536).
# T-321 (2026-11-11): đo từng lần gọi cổng và tổng; lấy dòng [time] của Gate 1
# để in thời gian các bước và ba file test chậm nhất dưới dòng tổng kết.

set -uo pipefail

# Hook input (JSON) arrives on stdin, but ONLY in hook mode. Every other caller
# leaves stdin alone: a script or CI job inherits a stdin that may never reach
# EOF, and reading it there hangs the gate forever instead of running it.
# Never re-block a turn that is already continuing because of this hook.
mode="${1:-}"
case "$mode" in
  '' | --hook | --full) ;;
  *) echo "FAIL  gate     không có lựa chọn $mode — dùng ./scripts/gate.sh hoặc ./scripts/gate.sh --full" >&2; exit 2 ;;
esac
input=""
if [ "$mode" = "--hook" ] && [ ! -t 0 ]; then
  input="$(cat)"
  if printf '%s' "$input" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
    exit 0
  fi
fi

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0
cd "$ROOT" || exit 0

# Hạn của hook: gate thật chạy ở một nhóm tiến trình riêng (set -m) để dừng được cả các script con.
if [ "$mode" = "--hook" ] && [ -z "${GATE_HOOK_CHILD:-}" ]; then
  limit="${GATE_HOOK_LIMIT:-150}"
  set -m
  GATE_HOOK_CHILD=1 bash ./scripts/gate.sh --hook <<< "$input" &
  child=$!
  set +m
  while kill -0 "$child" 2>/dev/null; do
    if [ "$SECONDS" -ge "$limit" ]; then
      kill -TERM -- "-$child" 2>/dev/null
      wait "$child" 2>/dev/null
      printf '%-4s  %-8s %s\n%s\n' FAIL gate "CHƯA KIỂM XONG — hook tự dừng ở giây $limit, trước khi bị cắt; chưa có kết luận nào cho lượt này" \
        '    Chạy ./scripts/gate.sh rồi đọc kết quả của nó. Máy đang bận hay có script treo thì nói với người dùng.' >&2
      exit 2
    fi
    sleep 0.3
  done
  wait "$child"
  exit $?
fi

# label <cổng> <tên dòng trạng thái> <script> <exit> <output>
# In output của một script con thành các dòng có nhãn. Dòng trạng thái là dòng
# ở cột 0 mở đầu bằng "<tên>: " (tên có thể là "a|b"), dòng "[x] skipped — …",
# dòng "Verification passed." hoặc dòng đã mang sẵn nhãn NOTE/FAIL (thêm PASS
# cho phép so mã của Gate 1i); mọi dòng
# khác là chi tiết. Exit khác 0 mà script không in dòng đỏ nào ⇒ thêm một dòng
# FAIL ở đầu, để cổng đỏ không bao giờ trông như đạt.
# Gate 1 gồm nhiều phần chung một mã thoát (T-559): khi có phần tự báo đỏ, phần tự báo đạt giữ PASS, để người
# đọc không đi tìm lỗi ở phần không hỏng. Không phần nào tự báo đỏ mà vẫn thoát lỗi ⇒ chữ "đạt" không được tin,
# dòng ấy là FAIL như ở mọi cổng khác.
label() {
  printf '%s\n' "$5" | awk -v gate="$1" -v names="$2" -v script="$3" -v rc="$4" '
    function add(lab, name, text) {
      n++; lab_[n] = lab; name_[n] = name; text_[n] = text
      cur = n; if (lab == "FAIL") hadfail = 1
      if (lab == "PASS" || lab == "SKIP") last = n
    }
    # dòng tự báo đạt: exit 0 là PASS; Gate 1 đỏ thì chờ tới END mới biết có phần nào khác báo đỏ không
    function passed(name, text) { add(rc == 0 ? "PASS" : (gate == "Gate 1" ? "CHO" : "FAIL"), name, text) }
    BEGIN { cur = 0 }   # chi tiết trước dòng trạng thái đầu nằm ở det[0]
    function strip(t) { sub(/^[[:space:]]*(—|-|:)[[:space:]]*/, "", t); return t }
    /^[[:space:]]*$/ { next }
    /^Verification passed\.?$/ {
      add("PASS", "verify", tests ? tests " file scripts/*.test.sh chạy, đều qua" : "các bước đã chạy đều qua")
      next
    }
    /^\[test\] \// { tests++ }   # dòng verify.sh in (đường dẫn tuyệt đối), không dòng test tự in
    /^\[[A-Za-z0-9._-]+\] skipped/ {
      nm = $0; sub(/^\[/, "", nm); sub(/\].*/, "", nm)
      t = $0; sub(/^\[[^]]*\] skipped[[:space:]]*/, "", t); add("SKIP", nm, strip(t)); next
    }
    gate == "Gate 1" && /^\[[A-Za-z0-9._-]+\] FAIL/ {
      nm = $0; sub(/^\[/, "", nm); sub(/\].*/, "", nm)
      t = $0; sub(/^\[[^]]*\] FAIL/, "", t); red = 1; add("FAIL", nm, strip(t)); next
    }
    /^\[[A-Za-z0-9._-]+\] (đã kiểm|CHƯA KIỂM)/ {
      nm = $0; sub(/^\[/, "", nm); sub(/\].*/, "", nm)
      t = $0; sub(/^\[[^]]*\] /, "", t); add(t ~ /^đã kiểm/ ? "PASS" : "NOTE", nm, t); next
    }
    /^(NOTE|FAIL) / { if (/^FAIL/) red = 1; add(substr($0, 1, 4), "", substr($0, 6)); next }
    /^PASS / && gate == "Gate 1i" { add("PASS", "", substr($0, 6)); next }
    match($0, "^(" names "): ") {
      nm = substr($0, 1, RLENGTH - 2); t = substr($0, RLENGTH + 1)
      if (t ~ /^(FAIL|ĐỎ)([[:space:]]|$)/)       { sub(/^(FAIL|ĐỎ)/, "", t); red = 1; add("FAIL", nm, strip(t)) }
      else if (t ~ /^note([[:space:]]|:|$)/)     { sub(/^note/, "", t); add("NOTE", nm, strip(t)) }
      else if (t ~ /skipping\.?$/)               { sub(/,?[[:space:]]*skipping\.?$/, "", t); add("SKIP", nm, t) }
      else if (t ~ /^(OK|xanh|PASS)([[:space:]]|$)/) { sub(/^(OK|xanh|PASS)/, "", t); passed(nm, strip(t)) }
      else if (t ~ /(^| )PASS( |$)|đều qua\.?$/) passed(nm, t)   # "apigen PASS — …", "tất cả ca đều qua."
      else add(rc == 0 ? "PASS" : "FAIL", nm, t)
      next
    }
    {
      # chi tiết: hiện dưới FAIL · NOTE, hoặc khi cả cổng đỏ; còn lại ẩn và đếm
      if (rc != 0 || (cur && (lab_[cur] == "FAIL" || lab_[cur] == "NOTE"))) {
        det[cur] = det[cur] "    " $0 "\n"
      } else hidden++
    }
    END {
      for (i = 1; i <= n; i++) if (lab_[i] == "CHO") { lab_[i] = red ? "PASS" : "FAIL"; if (!red) hadfail = 1 }
      if (rc != 0 && !hadfail) {
        printf "%-4s  %-8s %s — thoát mã %s\n", "FAIL", gate, script, rc
        printf "%s", det[0]; det[0] = ""
      }
      if (n == 0 && rc == 0) { add("PASS", script, ""); last = n }
      if (hidden > 0) {
        if (!last) { add("PASS", script, ""); last = n }
        text_[last] = text_[last] (text_[last] == "" ? "" : " ") "(" hidden " dòng chi tiết ẩn — chạy ./scripts/" script " để xem)"
      }
      for (i = 1; i <= n; i++) {
        nm = (name_[i] == "" ? "" : name_[i] (text_[i] == "" ? "" : " — "))
        printf "%-4s  %-8s %s%s\n", lab_[i], gate, nm, text_[i]
        if (i == 1) printf "%s", det[0]   # chi tiết in trước dòng trạng thái đầu
        printf "%s", det[i]
      }
    }'
}

report=""
failed=0
gate_started=$SECONDS
gate_times=()
gate1_ran=0
gate1_steps=""
test_times=()
test_seconds=0
test_count=0
tests_wall=""

join_times() {
  local item result=""
  for item in "$@"; do
    [ -z "$result" ] || result="$result · "
    result="$result$item"
  done
  printf '%s' "$result"
}

read_gate1_times() {
  local line name seconds
  while IFS= read -r line; do
    [[ "$line" =~ ^\[time\]\ (.+)\ ([0-9]+)s$ ]] || continue
    name="${BASH_REMATCH[1]}"
    seconds="${BASH_REMATCH[2]}"
    case "$name" in
      test:*)
        test_times+=("$seconds ${name#test:}")
        test_seconds=$((test_seconds + seconds))
        test_count=$((test_count + 1)) ;;
      tests) tests_wall="$seconds" ;;   # chạy song song nên ngắn hơn tổng của từng file
      *)
        [ -z "$gate1_steps" ] || gate1_steps="$gate1_steps · "
        gate1_steps="$gate1_steps$name ${seconds}s" ;;
    esac
  done <<< "$1"
}

time_report() {
  local entry name seconds top=() count=0 steps="$gate1_steps"
  printf '    thời gian %ss — %s\n' "$((SECONDS - gate_started))" "$(join_times "${gate_times[@]}")"
  [ "$gate1_ran" -eq 1 ] || return 0
  if [ "$test_count" -gt 0 ]; then
    [ -z "$steps" ] || steps="$steps · "
    if [ -n "$tests_wall" ]; then steps="${steps}test ${tests_wall}s (${test_count} file song song, cộng lại ${test_seconds}s)"
    else steps="${steps}test ${test_seconds}s (${test_count} file)"; fi
  fi
  printf '    Gate 1: %s\n' "$steps"
  [ "$test_count" -gt 0 ] || return 0
  while IFS= read -r entry; do
    [ "$count" -lt 3 ] || break
    seconds="${entry%% *}"
    name="${entry#* }"
    top+=("$name ${seconds}s")
    count=$((count + 1))
  done < <(printf '%s\n' "${test_times[@]}" | sort -k1,1nr)
  printf '    test chậm nhất: %s\n' "$(join_times "${top[@]}")"
}

unchecked=""         # "be (đang đổi so với HEAD) · db (bản ở HEAD)"
unchecked_parts=()   # be db
unchecked_count=0
read_unchecked() { # đọc các dòng "[be] CHƯA KIỂM — lý do" của verify.sh
  local line
  while IFS= read -r line; do
    [[ "$line" =~ ^\[([a-z]+)\]\ CHƯA\ KIỂM\ —\ ([^,]*) ]] || continue
    [ -z "$unchecked" ] || unchecked="$unchecked · "
    unchecked="$unchecked${BASH_REMATCH[1]} (${BASH_REMATCH[2]})"
    unchecked_parts[unchecked_count]="${BASH_REMATCH[1]}"
    unchecked_count=$((unchecked_count + 1))
  done <<< "$1"
}

join_parts() { # lệnh chạy đúng các phần còn thiếu
  local IFS=,
  printf './scripts/verify.sh --only %s' "${unchecked_parts[*]}"
}

step() { # step <cổng> <tên dòng trạng thái> <script> [tham số...] — gom output có nhãn
  local out rc started=$SECONDS
  out="$(bash "./scripts/$3" "${@:4}" 2>&1)"
  rc=$?
  gate_times+=("$1 $((SECONDS - started))s")
  if [ "$1" = "Gate 1" ]; then
    gate1_ran=1
    read_gate1_times "$out"
    read_unchecked "$out"
  fi
  [ "$rc" -ne 0 ] && failed=1
  report="$report$(label "$1" "$2" "$3" "$rc" "$out")"$'\n'
}

step "Gate 3"  "check-scope"          check-scope.sh
step "Gate 1b" "check-links"          check-links.sh
step "Gate 1c" "check-doc-status"     check-doc-status.sh
step "Gate 1d" "check-phase-boundary" check-phase-boundary.sh
step "Gate 1e" "check-schema-names"   check-schema-names.sh
step "Gate 1f" "check-write-paths"    check-write-paths.sh
step "Gate 1g" "check-api-contract"   check-api-contract.sh
step "Gate 1h" "check-gin-imports"    check-gin-imports.sh
step "Gate 1i" "reconcile"            reconcile.sh --codes

code_changed=0
while IFS= read -r line; do
  [ -n "$line" ] || continue
  path="${line:3}"
  case "$path" in *" -> "*) path="${path##* -> }" ;; esac
  path="${path%\"}"; path="${path#\"}"   # git bọc ngoặc kép tên file có dấu cách (T-535)
  case "$path" in
    docs/*|work/*|quality/*|*.md) ;;
    *) code_changed=1; break ;;
  esac
done < <(git -c core.quotepath=false status --porcelain --untracked-files=all)

if [ "$code_changed" -eq 1 ] || [ "$mode" = "--full" ]; then
  step "Gate 1" "db-check|be-check|fe-check" verify.sh ${mode:+"$mode"}
else
  report="$report$(printf '%-4s  %-8s %s' SKIP "Gate 1" "verify — chỉ tài liệu đổi hoặc cây sạch, không chạy gofmt, vet, build, luật FE")"$'\n'
  stamps="$(bash ./scripts/verify.sh --stamps 2>&1)"
  rc=$?
  [ "$rc" -eq 0 ] || failed=1
  stamps="$(printf '%s\n' "$stamps" | grep -v '^===')"
  read_unchecked "$stamps"
  [ -z "$stamps" ] || report="$report$(label "Gate 1" "verify" verify.sh "$rc" "$stamps")"$'\n'
fi

if [ "$failed" -ne 0 ]; then
  printf '%-4s  %-8s %s\n%s' FAIL gate "có cổng đỏ — sửa trước khi kết thúc:" "$report" >&2
  time_report >&2
  exit 2
fi

printf '%s' "$report"
if [ -n "$unchecked" ]; then
  printf '%-4s  %-8s %s\n' PASS gate "không cổng nào đỏ, nhưng CHƯA KIỂM: $unchecked — ./scripts/gate.sh --full chạy nốt"
else
  printf '%-4s  %-8s %s\n' PASS gate "không cổng nào đỏ (SKIP ở trên là cổng không chạy, không phải cổng đạt)"
fi
time_report
[ "$mode" = "--hook" ] || exit 0

# Chỉ một lần chặn mỗi lượt (stop_hook_active ở trên), nên Gate 7 và lời báo chưa kiểm nói cùng lúc.
blocked=0
# Gate 7 — CLAUDE.md §6.1: the turn hands over the commit content.
if [ -n "$input" ]; then
  out="$(printf '%s' "$input" | bash ./scripts/check-commit-block.sh --hook 2>&1)"
  rc=$?
  if [ "$rc" -ne 0 ]; then
    label "Gate 7" "commit-block" check-commit-block.sh "$rc" "$out" >&2
    blocked="$rc"
  elif [ -n "$out" ]; then
    label "Gate 7" "commit-block" check-commit-block.sh 0 "$out"
  fi
fi
if [ "$unchecked_count" -gt 0 ] && bash ./scripts/gate-stamp.sh remind "${unchecked_parts[@]}"; then
  {
    printf '%-4s  %-8s %s\n' FAIL gate "nội dung ở $ROOT chưa được kiểm: $unchecked"
    echo "    Hook không chạy các bộ kiểm này vì chúng dài hơn hạn của hook (ADR-178)."
    echo "    Lượt này sửa hoặc vừa nhập phần ấy: chạy $(join_parts) rồi đọc kết quả."
    echo "    Không phải việc của lượt này: không cần chạy, chỉ nói với người dùng một câu là phần nào chưa kiểm."
    echo "    Lời này hiện một lần cho mỗi nội dung."
  } >&2
  blocked=2
fi
exit "$blocked"
