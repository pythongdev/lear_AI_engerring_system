#!/usr/bin/env bash
# Session brief — prints the CURRENT state of the system, not the state of the
# day the documents were written.
#
# In Claude Code, wired as a SessionStart hook in .claude/settings.json: startup,
# /clear, resume and compaction, and its stdout lands in the session's context
# before the first instruction. That is the point: a session cannot forget to
# read something that arrives on its own.
# Codex runs it directly at session start and handoff. Either tool can rerun it
# whenever the state may have moved under you:
#   ./scripts/brief.sh
#
# HARD RULE — this script is a POINTER, never a COPY.
# It may print file names, IDs (T-/F-/U-/ADR-), dates and headings. It must
# never restate a business fact: no price, no rule text, no channel list. A
# brief that carried the prices would be the second copy that work/findings.md
# F-001 was written about. Owners in CLAUDE.md §2 stay the only place to read.
#
# Never blocks a session: every failure path still exits 0.

set -uo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || {
  echo "brief: not a git repository — no state to report."
  exit 0
}
cd "$ROOT" || exit 0

# Ngưỡng cắt. Cắt là quyết định ĐÚNG — brief trỏ chứ không chép (CLAUDE.md §7.1),
# và một brief dài bốn mươi dòng thì không ai đọc. Thứ từng hỏng là cắt mà KHÔNG
# NÓI đã cắt: danh sách bảy mục in ra sáu mục, trông y hệt một danh sách sáu mục,
# nên U-011 vô hình với mọi phiên mới kể từ dòng đầu tiên nó được viết ra
# (work/findings.md F-012 · T-027). Sửa bằng cách nói ra, không bằng cách nâng số:
# số nào cũng có một danh sách vượt qua nó, và lúc đó im lặng vẫn im lặng.
MAX_LIST=6        # In Progress · Ready · Open findings — ba danh sách để định hướng.

# Câu hỏi mở có ngưỡng RIÊNG, và đó là một quyết định, không phải một hằng số bị
# quên. Ba danh sách kia trả lời "làm gì tiếp"; danh sách này là thứ CLAUDE.md
# §3.5 bắt phiên phải BIẾT trước khi nó tự suy ra một câu trả lời. Nó cũng ngắn
# tự nhiên — bảy câu là đỉnh từ trước tới nay — nên ngưỡng đặt cao hơn hẳn: cắt
# nó phải là chuyện hiếm, và khi xảy ra thì nói thẳng hậu quả (F-012).
MAX_UNKNOWNS=12

# Mục scope cũng có trần (T-319, 2026-11-11). Trước đó nó cố ý không cắt ("scope bị ẩn là
# scope không ai tuân"), và chính nó làm brief dài 141 KB: hook của Claude Code bỏ gần hết,
# phiên chỉ nhận 2 KB đầu — mất luôn Ready, findings, unknowns. Một mục không trần giết cả
# brief. Cắt ở đây không đổi điều Gate 3 chấm: cổng đọc file work/scope/<MÃ>.txt thật.
MAX_SCOPE=6       # số file scope in pattern, file mới sửa trước
MAX_SCOPE_PAT=6   # số pattern in cho mỗi file
# T-324 (2026-11-12): brief tự báo khi vượt giới hạn nạp của hook.
BRIEF_MAX_BYTES="${BRIEF_MAX_BYTES:-9000}"

section() { printf '\n%s\n' "$1"; }
none()    { printf '  (none)\n'; }

# emit <max> <đọc đủ ở đâu> [dòng nói thêm khi bị cắt]   — danh sách vào từ stdin.
# In tối đa <max> mục, rồi NÓI RA phần đã cắt: in mấy trên mấy, còn mấy, đọc ở đâu.
# Người đọc phải phân biệt được "hết rồi" với "còn nữa"; im lặng thì không.
emit() {
  local max="$1" where="$2" extra="${3-}" items total
  items="$(cat)"
  if [ -z "$items" ]; then none; return 0; fi
  total="$(printf '%s\n' "$items" | grep -c .)"
  printf '%s\n' "$items" | head -n "$max" | sed 's/^/  /'
  if [ "$total" -gt "$max" ]; then
    printf '  → ĐÃ CẮT: in %s/%s mục. Còn %s mục nữa chỉ có ở %s.\n' \
      "$max" "$total" "$((total - max))" "$where"
    [ -n "$extra" ] && printf '%s\n' "$extra" | sed 's/^/    /'
  fi
  return 0   # brief không bao giờ đổi mã thoát (CLAUDE.md §7.1)
}

# Lines of a "## Heading" block in a markdown file, up to the next "## ".
block() {
  local file="$1" heading="$2"
  [ -f "$file" ] || return 0
  awk -v h="$heading" '
    $0 == h { inblk = 1; next }
    inblk && /^## / { exit }
    inblk { print }
  ' "$file"
}

# Cắt theo từ: substr() trên byte có thể xẻ đôi chữ tiếng Việt (xem Unknowns).
# LC_ALL=C để length() đếm byte trên mọi awk: gawk ở locale UTF-8 đếm ký tự, awk của macOS và mawk đếm byte (T-539).
short_lines() {
  LC_ALL=C awk '{
    if (length($0) <= 200) { print; next }
    n = split($0, words, " "); line = ""
    for (i = 1; i <= n; i++) {
      nextline = (line == "" ? words[i] : line " " words[i])
      if (line != "" && length(nextline) > 200) break
      line = nextline
    }
    print line "…"
  }'
}

render_brief() {
printf '=== Lean AI Engineering — session brief (%s) ===\n' "$(date +%F)"
printf 'Read CLAUDE.md for shared rules (Codex entry: AGENTS.md). This brief points; §2 owners hold facts.\n'

# --- What is being worked on -------------------------------------------------
section "IN PROGRESS (work/backlog.md)"
# Giữ đủ danh sách để đếm checkbox; đưa việc chưa tick lên trước, giữ thứ tự
# trong từng nhóm. Chỉ cắt chiều dài từng dòng sau khi phân nhóm.
inprog="$(block work/backlog.md '## In Progress' | grep -E '^- \[[ x]\] ' || true)"
open_tasks="$(printf '%s\n' "$inprog" | grep -E '^- \[ \] ' || true)"
done_tasks="$(printf '%s\n' "$inprog" | grep -E '^- \[x\] ' || true)"
{ [ -z "$open_tasks" ] || printf '%s\n' "$open_tasks"; [ -z "$done_tasks" ] || printf '%s\n' "$done_tasks"; } \
  | short_lines | emit "$MAX_LIST" 'work/backlog.md → In Progress'
if [ -n "$done_tasks" ] && [ -x scripts/archive-done.sh ]; then
  done_count="$(printf '%s\n' "$done_tasks" | grep -c .)"
  printf '  → %s việc đã tick còn ở In Progress — việc nào đã commit thì chuyển bằng ./scripts/archive-done.sh\n' "$done_count"
fi

section "DECLARED SCOPE (work/scope/<MÃ>.txt)"
# Trạng thái chỉ do check-scope.sh phân loại (T-319, F-001). Khi script đó lỗi,
# vẫn in mọi pattern để brief không chặn và không làm mất pointer.
scope_list=""
scope_ok=0
if [ -x ./scripts/check-scope.sh ]; then
  scope_list="$(./scripts/check-scope.sh --list 2>/dev/null)" && scope_ok=1
fi
scope_files=()
while IFS= read -r sf; do
  [ -f "$sf" ] && [ -r "$sf" ] && scope_files+=("$sf")
done < <(ls -t work/scope/*.txt 2>/dev/null)
# Một lượt awk cho mọi file (T-558): gọi bốn năm chương trình cho mỗi file từng đẩy brief sát hạn 20 giây của hook.
awk -v ok="$scope_ok" -v max="$MAX_SCOPE" -v maxpat="$MAX_SCOPE_PAT" '
  function add(list, n, id) { return n > 20 ? list : list (list == "" ? "" : ", ") id }
  function finish(   id, st, i) {
    if (npat == 0) return
    id = file; sub(/^.*\//, "", id); sub(/\.txt$/, "", id)
    st = (ok && (id in state)) ? state[id] : ""
    if (st == "orphan") { orphans++; orphan_ids = add(orphan_ids, orphans, id); return }
    if (st == "stale") { stales++; stale_ids = add(stale_ids, stales, id); return }
    if (++nscope > max) { more++; more_ids = add(more_ids, more, id); return }
    printf "  %s:\n", file
    for (i = 1; i <= npat && i <= maxpat; i++) print "    " pat[i]
    if (npat > maxpat) printf "    → ĐÃ CẮT: in %s/%s pattern. Còn lại chỉ có ở %s.\n", maxpat, npat, file
    if (st == "unknown") printf "    → %s chưa có dòng trong work/backlog.md\n", id
  }
  FILENAME == ARGV[1] { if (split($0, f, "\t") > 1 && !(f[2] in state)) state[f[2]] = f[1]; next }
  FNR == 1 { finish(); file = FILENAME; npat = 0 }
  /^[[:space:]]*(#|$)/ { next }
  { pat[++npat] = $0 }
  END {
    finish()
    if (more) {
      printf "  → ĐÃ CẮT: in %s/%s file scope đang được tính (mới sửa trước). Còn %s file: %s%s\n", max, nscope, more, more_ids, (more > 20 ? " …" : "")
      print "    Pattern của chúng chỉ có ở work/scope/<MÃ>.txt; danh sách đủ: ./scripts/check-scope.sh --list"
    }
    if (orphans) {
      printf "  → CẢNH BÁO: %s file scope không ở In Progress: %s%s\n", orphans, orphan_ids, (orphans > 20 ? " → ĐÃ CẮT (xem ./scripts/check-scope.sh --list)" : "")
      print "    Đã commit: chủ repo dọn bằng ./scripts/clean-up.sh; đã Done mà chưa commit: giữ tới khi commit xong; đang làm: đưa mã về In Progress."
    }
    if (stales)
      printf "  → %s file scope quá hạn, không có dòng trong sổ nên Gate 3 không tính: %s%s\n", stales, stale_ids, (stales > 20 ? " → ĐÃ CẮT (xem ./scripts/check-scope.sh --list)" : "")
    if (!nscope && !orphans && !stales) print "  (not declared — no task in flight, or an L0 change)"
  }
' <(printf '%s\n' "$scope_list") ${scope_files[@]+"${scope_files[@]}"}
if [ -n "$open_tasks" ]; then
  printf '  → a task is open. Finish or hand it off before starting another.\n'
fi
if [ -f work/scope.txt ] && grep -qvE '^\s*(#|$)' work/scope.txt; then
  printf '  → CẢNH BÁO: work/scope.txt còn pattern nhưng không còn được đọc (T-085). Chuyển\n'
  printf '    chúng sang work/scope/<MÃ-TASK>.txt — Gate 3 đỏ tới khi file ấy chỉ còn comment.\n'
fi

# --- Cổng nào đang thật sự đứng gác -----------------------------------------
# Gate 8 (scripts/hooks/commit-msg) sống trong `.git/`, mà `.git/` không đi theo
# `git clone`: một bản clone mới có file hook trong repo nhưng KHÔNG có nó đang
# chạy, và không có gì kêu lên. Đây là chỗ kêu (docs/decisions.md ADR-010,
# work/findings.md F-011). Cảnh báo, không chặn — brief không đổi mã thoát (§7.1).
if [ -x scripts/install-hooks.sh ]; then
  if ! ./scripts/install-hooks.sh --check >/dev/null 2>&1; then
    section "GIT HOOKS (scripts/hooks/)"
    printf '  → CẢNH BÁO: Gate 8 CHƯA cài trong bản clone này. `git commit -m` gõ tay\n'
    printf '    không bị chấm gì cả — đúng lỗ hổng work/findings.md F-011.\n'
    printf '    Cài một lần:  ./scripts/install-hooks.sh\n'
  fi
fi

# Bản đang ở HEAD đã được kiểm tới đâu (T-536, ADR-178; F-092): dấu theo nội dung, không theo lượt.
checked="$(bash scripts/gate-stamp.sh summary head 2>/dev/null)" || checked=""
if [ -n "$checked" ]; then
  section "CHECKED AT HEAD (scripts/gate-stamp.sh)"
  printf '  %s\n' "$checked"
  case "$checked" in *'CHƯA KIỂM'*) printf '  → chạy ./scripts/gate.sh --full trước khi nhập hay mở lane mới từ bản này.\n' ;; esac
fi

section "NEXT READY (work/backlog.md)"
block work/backlog.md '## Ready' | grep -E '^- \[ \]' \
  | short_lines \
  | emit "$MAX_LIST" 'work/backlog.md → Ready'

# --- What is unresolved ------------------------------------------------------
# An Open finding that blocks a Ready task is done first (CLAUDE.md §3.3).
section "OPEN FINDINGS (work/findings.md)"
openf="$(awk '
  /^### F-/ { title = $0; sub(/^### /, "", title); status = "" ; next }
  /^\*\*Status:\*\*/ { getline s; gsub(/^[ \t]+|[ \t]+$/, "", s);
                       if (s == "Open" && title != "") print title; title = "" }
' work/findings.md 2>/dev/null)"
printf '%s\n' "$openf" | emit "$MAX_LIST" 'work/findings.md (mục có **Status:** Open)'

section "OPEN UNKNOWNS (docs/product/99-unknowns.md → Unknowns)"
# Đọc CẤU TRÚC, không đọc hình dạng dòng (T-021 · ADR-007 · work/findings.md F-008).
# Bản cũ grep '^\s*[-*]?\s*U-[0-9]' trên cả mục, nên hỏng hai chiều cùng lúc:
# một dấu `*` chen vào trước định danh là giấu mất câu đang mở, còn một dòng văn
# xuôi vắt đúng chỗ để bắt đầu bằng `U-004` là in một câu đã đóng như đang mở.
# Hợp đồng thay thế nó — viết ở docs/product/99-unknowns.md ngay đầu mục Unknowns
# (DOC-2 · ADR-014 chỉ đổi ĐƯỜNG DẪN; thuật toán dưới đây giữ nguyên từng dòng):
#   1. vùng đang mở = đầu mục (trước '###' đầu tiên) + mọi khối dưới '### Đang mở';
#      mọi thứ dưới một tiêu đề '###' khác đều không được đọc;
#   2. trong vùng đó, một gạch đầu dòng = một unknown đang mở;
#   3. định danh U-XXX tìm ở bất cứ đâu trong gạch đầu dòng ấy.
# Trang trí và cách vắt dòng không còn tham gia vào kết luận.
openu="$(block docs/product/99-unknowns.md '## Unknowns' \
  | awk 'BEGIN { open = 1 }
         /^### / { open = ($0 ~ /^###[ \t]+Đang mở/); next }
         open' \
  | LC_ALL=C awk '
      function flush(   id, rest, cut, n, w, i) {
        if (item == "") return
        if (match(item, /U-[0-9]+/)) {
          id   = substr(item, RSTART, RLENGTH)
          rest = substr(item, RSTART + RLENGTH)
          gsub(/[*_`~]/, "", rest)                 # in đậm/nghiêng không phải dữ liệu
          sub(/^[ \t]*([-:]|—)+[ \t]*/, "", rest)  # dấu nối ngay sau định danh; — trong [ ] là ba byte rời
          gsub(/[ \t]+/, " ", rest)                # dòng đã nối lại -> một khoảng trắng
          sub(/^ /, "", rest); sub(/ $/, "", rest)
          # Cắt theo TỪ, không theo ký tự: substr() ở đây đếm byte (LC_ALL=C), nên cắt giữa
          # một chữ tiếng Việt là để lại byte hỏng, và regex kế tiếp chết vì
          # "towc: multibyte conversion failure" — brief mất luôn mục Unknowns.
          if (length(rest) > 96) {
            n = split(rest, w, " "); cut = ""
            for (i = 1; i <= n; i++) {
              if (cut != "" && length(cut " " w[i]) > 96) break
              cut = (cut == "" ? w[i] : cut " " w[i])
            }
            if (cut != "") rest = cut "…"
          }
          print (rest == "" ? id : id " — " rest)
        }
        item = ""
      }
      /^[ \t]*[-*+][ \t]/ { flush(); sub(/^[ \t]*[-*+][ \t]+/, ""); item = $0; next }
      /^[ \t]*$/           { flush(); next }
      item != ""            { item = item " " $0 }
      END                   { flush() }
    ' \
  )"
printf '%s\n' "$openu" \
  | emit "$MAX_UNKNOWNS" 'docs/product/99-unknowns.md → Unknowns → Đang mở' \
      'Câu hỏi không có trong brief là câu hỏi phiên này không biết là mình đang
thiếu, và CLAUDE.md §3.5 chỉ dừng được phiên BIẾT mình thiếu. Đọc hết mục
đó TRƯỚC khi quyết bất cứ điều gì chạm tới nghiệp vụ.'

# --- What was decided --------------------------------------------------------
section "LATEST DECISIONS (docs/decisions.md)"
adr="$(awk '
  /^##[#]? ADR-[0-9]+/ && $0 !~ / — Title$/ {
    line = $0; sub(/^##[#]? /, "", line)
    match(line, /^ADR-[0-9]+/)
    number = substr(line, 5, RLENGTH - 4)
    print number "\t" line
  }
' docs/decisions.md 2>/dev/null | sort -n -k1,1 | tail -n 3)"
if [ -n "$adr" ]; then printf '%s\n' "$adr" | sed 's/^[^	]*\t/  /'; else none; fi

# --- What moved since last time ----------------------------------------------
section "RECENT COMMITS"
git log -n 5 --format='  %h %ad %s' --date=short 2>/dev/null || none

section "OWNER FILES — last changed (CLAUDE.md §2)"
# Re-read any owner whose date is newer than the fact you are carrying in your
# head. Dates come from git, so they cannot go stale the way a hand-typed
# "last updated" line does.
for f in \
  docs/product/ docs/product/1-system-design/ docs/decisions.md \
  quality/invariants.md work/backlog.md work/findings.md \
  master_plan/shop-facts.md CLAUDE.md
do
  # -e, không -f: owner docs/product/ là một THƯ MỤC, và [ -f ] trên thư mục là
  # false — dòng ấy sẽ biến mất im lặng, đúng kiểu hỏng mà brief không được phép.
  [ -e "$f" ] || continue
  d="$(git log -1 --format=%ad --date=short -- "$f" 2>/dev/null)"
  [ -n "$d" ] || d="uncommitted"
  printf '  %-30s %s\n' "$f" "$d"
done

section "UNCOMMITTED"
dirty="$(git -c core.quotepath=false status --porcelain --untracked-files=all 2>/dev/null | head -n 10)"
if [ -n "$dirty" ]; then
  printf '%s\n' "$dirty" | sed 's/^/  /'
  printf '  → someone was mid-change. Understand it before editing on top of it.\n'
else
  printf '  (clean)\n'
fi

printf '\n'
}

# Giữ stdout đã tạo kể cả khi một lệnh con trong render_brief lỗi: script không
# dùng set -e, và mọi phép đo/in bên dưới vẫn kết thúc bằng exit 0.
brief_output="$(render_brief)"
brief_bytes="$(printf '%s\n\n' "$brief_output" | wc -c | tr -d ' ')"
if [ "$brief_bytes" -gt "$BRIEF_MAX_BYTES" ]; then
  printf '%s\n' "${brief_output%%$'\n'*}"
  printf '→ CẢNH BÁO: brief dài %s byte, quá trần %s — hook của Claude Code sẽ cắt phần sau. Tìm mục phình: ./scripts/brief.sh | less\n' \
    "$brief_bytes" "$BRIEF_MAX_BYTES"
  printf '%s\n\n' "${brief_output#*$'\n'}"
else
  printf '%s\n\n' "$brief_output"
fi
exit 0
