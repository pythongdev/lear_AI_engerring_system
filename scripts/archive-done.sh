#!/usr/bin/env bash
# T-320 — chuyển cơ học việc đã xong khỏi backlog. Mặc định chỉ xem trước;
# --apply mới ghi hai file, sau khi đã tính đủ các dòng và khối cần chuyển.
#
# Chuyển gì:
#   1. Dòng đã tick ở In Progress, hoặc tick thẳng ở Ready (T-556), lên đầu Done.
#   2. Khối mô tả của việc đã xong sang work/backlog_archive.md.
#   3. T-552: Done chỉ giữ KEEP dòng trên cùng (mới nhất); phần cũ sang mục *Dòng Done đã rời sổ việc* của
#      archive, giữ nguyên thứ tự. Trạng thái của việc CHƯA xong vẫn chỉ ở work/backlog.md.
# "Đã xong" cần bằng chứng trong git: một commit mang mã ở đầu subject, hoặc dòng tick đã nằm trong HEAD (nhiều việc
# L1 chỉ sửa bản mẫu, không commit nào mang mã). Dòng tick chưa commit thì giữ lại, kèm lý do.

set -uo pipefail

KEEP=30

if [ "$#" -gt 1 ] || { [ "$#" -eq 1 ] && [ "$1" != "--apply" ]; }; then
  echo 'Cách dùng: ./scripts/archive-done.sh [--apply]' >&2
  exit 2
fi
if [ ! -f work/backlog.md ] || [ ! -f work/backlog_archive.md ]; then
  echo 'archive-done: thiếu work/backlog.md hoặc work/backlog_archive.md.' >&2
  exit 2
fi

mode=dry
out_b="" out_a=""
if [ "${1:-}" = "--apply" ]; then
  mode=apply
  out_b="$(mktemp work/.backlog.md.XXXXXX)" || exit 2
  out_a="$(mktemp work/.backlog_archive.md.XXXXXX)" || exit 2
  trap 'rm -f -- "$out_b" "$out_a"' EXIT
fi

# Đọc bốn nguồn theo thứ tự: subject của lịch sử tới được từ HEAD, sổ việc ở HEAD, archive, backlog.
# awk giữ từng dòng trong bộ nhớ, quyết định hết rồi mới ghi vào file tạm.
result="$(awk -v mode="$mode" -v keep="$KEEP" -v out_b="$out_b" -v out_a="$out_a" '
function add_id(id) {
  if (!(id in seen)) { seen[id] = 1; order[++nids] = id }
}
function reason(id, why) {
  if (index("|" reasons[id] "|", "|" why "|") == 0)
    reasons[id] = reasons[id] (reasons[id] == "" ? "" : "; ") why
}
function anchor_of(s, a) {
  a = s
  if (a !~ /^<a id="[^"]+"><\/a>$/) return ""
  sub(/^<a id="/, "", a)
  sub(/"><\/a>$/, "", a)
  return a
}
function task_header(s, parts, id) {
  if (s !~ /^### [A-Z][A-Z0-9]*-[0-9]+ —/) return ""
  split(s, parts, " ")
  return parts[2]
}
function row_id(s, parts) {
  if (s !~ /^- \[[ x]\] [A-Z][A-Z0-9]*-[0-9]+([[:space:]]|$)/) return ""
  # Cắt sau "- [x] " chứ không đếm từ: "- [ ]" có dấu cách ở giữa nên lệch một từ (T-556).
  split(substr(s, 7), parts, /[[:space:]]/)
  return parts[1]
}
function replace_literal(s, old, new, p, result) {
  result = ""
  while ((p = index(s, old)) > 0) {
    result = result substr(s, 1, p - 1) new
    s = substr(s, p + length(old))
  }
  return result s
}
function rewrite_remaining(s, k) {
  for (k = 1; k <= nblocks; k++)
    if (move_block[k])
      s = replace_literal(s, "](#" block_anchor[k] ")", "](backlog_archive.md#" block_anchor[k] ")")
  return s
}
# Dòng cũ của archive còn trỏ về sổ việc: khối vừa sang đây thì trỏ tại chỗ.
function rewrite_archive(s, k) {
  if (index(s, "](backlog.md#") == 0) return s
  for (k = 1; k <= nblocks; k++)
    if (move_block[k])
      s = replace_literal(s, "](backlog.md#" block_anchor[k] ")", "](#" block_anchor[k] ")")
  return s
}
function committed(i, id) {
  return (id != "" && ((id in commits) || (id in head_done))) || (b[i] in head_line)
}
function print_old_rows(i) {
  for (i = 1; i <= nold; i++) print rewrite_block(old_line[i]) > out_a
}
# Một dòng của Done, theo thứ tự sẽ đứng: trong mức giữ thì ở lại, quá mức thì sang archive cùng các dòng nối của nó.
function place_done_row(i, j, id) {
  if (++nranked <= keep) return
  # Mã còn một dòng tick bị giữ ở Ready hay In Progress: rời sổ một nửa thì lượt sau hết lý do giữ và tự chuyển nốt.
  id = row_id(b[i])
  if (id != "" && candidate[id] && !moved_line[id]) return
  if (!committed(i, id)) { uncommitted_old++; return }
  leave[i] = 1
  nold_rows++
  old_line[++nold] = b[i]
  for (j = i + 1; j <= nb && b[j] ~ /^[ \t]+[^ \t]/; j++) { leave[j] = 1; old_line[++nold] = b[j] }
}
function rewrite_block(s, p, q, prefix, tail, target, id) {
  tail = s; s = ""
  while ((p = index(tail, "](")) > 0) {
    q = index(substr(tail, p + 2), ")")
    if (!q) break
    s = s substr(tail, 1, p - 1) "](" 
    target = substr(tail, p + 2, q - 1)
    if (substr(target, 1, 19) == "backlog_archive.md#")
      target = "#" substr(target, 20)
    if (substr(target, 1, 1) == "#" && !(substr(target, 2) in archive_anchor))
      target = "backlog.md" target
    s = s target ")"
    tail = substr(tail, p + 2 + q)
  }
  return s tail
}
FILENAME == ARGV[1] {
  if ($0 ~ /^[A-Z][A-Z0-9]*-[0-9]+:/) {
    split($0, x, ":")
    commits[x[1]] = 1
  }
  next
}
FILENAME == ARGV[2] {
  if ($0 ~ /^- \[x\] /) {
    head_line[$0] = 1
    id = row_id($0)
    if (id != "") head_done[id] = 1
  }
  next
}
FILENAME == ARGV[3] {
  a[++na] = $0
  if ($0 ~ /^- \[x\] / && (id = row_id($0)) != "") archived[id]++
  if ($0 == "<a id=\"done-roi-so\"></a>") old_at = na
  anchor = anchor_of($0)
  if (anchor != "") archive_anchor[anchor] = 1
  if ($0 == "<a id=\"chi-tiet-da-xong\"></a>") archive_at = na
  next
}
FILENAME == ARGV[4] { b[++nb] = $0; next }
END {
  if (mode == "apply" && (out_b == "" || out_a == "")) exit 2
  section = ""
  for (i = 1; i <= nb; i++) {
    if (b[i] ~ /^## /) section = b[i]
    section_at[i] = section
    if (b[i] == "## In Progress") in_at = i
    if (b[i] == "## Done") done_at = i
    id = row_id(b[i])
    if (id == "") continue
    add_id(id)
    if (section == "## Ready" || section == "## In Progress") {
      open_at[id]++
      if (b[i] ~ /^- \[x\] /) {
        if (committed(i, id)) candidate[id]++
        else reason(id, "chưa có commit mang mã, dòng tick cũng chưa commit")
      }
    }
    if (section == "## Done" && b[i] ~ /^- \[x\] /) done[id]++
  }
  if (!in_at || !done_at || !archive_at) {
    print "archive-done: thiếu mục ## In Progress, ## Done hoặc neo chi-tiet-da-xong." > "/dev/stderr"
    exit 2
  }
  for (i = 1; i <= nb; i++) {
    anchor = anchor_of(b[i])
    id = (anchor != "" && i < nb) ? task_header(b[i + 1]) : ""
    if (id == "") continue
    add_id(id)
    starts[++nblocks] = i
    block_id[nblocks] = id
    block_anchor[nblocks] = anchor
    block_count[id]++
  }
  for (k = 1; k <= nblocks; k++) {
    stop = nb + 1
    for (j = starts[k] + 1; j <= nb; j++) {
      # Dừng trước mục kế, trước mọi neo, và trước tiêu đề của một task khác dù nó
      # thiếu neo (backlog thật: `### T-259` không neo đứng ngay sau khối T-260).
      if (b[j] ~ /^## / || anchor_of(b[j]) != "" || (j > starts[k] + 1 && task_header(b[j]) != "")) {
        stop = j; break
      }
    }
    ends[k] = stop - 1
  }
  for (p = 1; p <= nids; p++) {
    id = order[p]
    if (candidate[id] && done[id] + candidate[id] > 1) reason(id, "mã có hai dòng Done")
    if (block_count[id] > 1) reason(id, "mã có hai khối mô tả")
  }
  for (k = 1; k <= nblocks; k++) {
    id = block_id[k]
    if (block_anchor[k] in archive_anchor) reason(id, "neo đã tồn tại trong archive")
    # Neo đặt lệch mã (backlog thật: neo t-259 đứng trước `### T-260`) ⇒ không đoán
    # khối này của ai; người sửa neo trước rồi mới chuyển.
    if (block_anchor[k] != tolower(id)) reason(id, "neo " block_anchor[k] " không khớp mã")
  }
  for (i = 1; i <= nb; i++) {
    id = row_id(b[i])
    if (id != "" && b[i] ~ /^- \[x\] / && (section_at[i] == "## Ready" || section_at[i] == "## In Progress") &&
        committed(i, id) && reasons[id] == "") {
      move_row[i] = 1
      moved_line[id]++
      rows++
    }
  }
  for (k = 1; k <= nblocks; k++) {
    id = block_id[k]
    if (reasons[id] != "") continue
    if (done[id] + moved_line[id] + archived[id] == 0) reason(id, "khối không có dòng của mã ở Done")
    else if (open_at[id] > moved_line[id]) reason(id, "mã còn dòng ở Ready hoặc In Progress")
    else {
      move_block[k] = 1
      moved_block[id] = k
      archive_anchor[block_anchor[k]] = 1
      blocks++
    }
  }
  # Dòng vừa rời Ready, In Progress đứng đầu Done, nên được xếp hạng trước.
  for (i = 1; i < done_at; i++) if (move_row[i]) place_done_row(i)
  for (i = done_at + 1; i <= nb && b[i] !~ /^## /; i++) if (b[i] ~ /^- \[x\] /) place_done_row(i)
  # Hai danh sách dùng chung kết quả tính, không đụng hai file ở chế độ thử.
  if (mode == "dry") {
    print "Sẽ chuyển:"
    any = 0
    for (p = 1; p <= nids; p++) {
      id = order[p]
      if (moved_line[id] || moved_block[id]) {
        print "  " id " — " (moved_line[id] ? "dòng" : "") (moved_line[id] && moved_block[id] ? ", " : "") (moved_block[id] ? "khối mô tả" : "")
        any = 1
      }
    }
    if (!any) print "  (không có)"
    print "Dòng Done cũ sang archive: " (nold_rows + 0) " dòng, giữ " keep " dòng mới nhất" \
      (uncommitted_old ? "; " uncommitted_old " dòng quá mức nhưng chưa commit nên ở lại" : "")
    print "Bị giữ:"
    any = 0
    for (p = 1; p <= nids; p++) {
      id = order[p]
      if (reasons[id] != "") { print "  " id " — " reasons[id]; any = 1 }
    }
    if (!any) print "  (không có)"
    exit 0
  }
  insert_done_at = done_at + (b[done_at + 1] == "" ? 1 : 0)
  for (i = 1; i <= nb; i++) {
    skip = 0
    for (k = 1; k <= nblocks; k++)
      if (move_block[k] && i >= starts[k] && i <= ends[k]) { skip = 1; break }
    if (move_row[i] || leave[i]) skip = 1
    # Dòng rời Done để lại các dòng trống liền nhau: gộp còn một.
    if (nold && section_at[i] == "## Done" && b[i] == "" && last_blank) skip = 1
    if (!skip) {
      print rewrite_remaining(b[i]) > out_b
      last_blank = (b[i] == "")
    }
    if (i == insert_done_at) {
      for (j = 1; j < done_at; j++) {
        if (!move_row[j] || leave[j]) continue
        last_blank = 0
        print rewrite_remaining(b[j]) > out_b
      }
    }
  }
  for (i = 1; i <= na; i++) {
    if (nold && !old_at && i == archive_at) {
      print "<a id=\"done-roi-so\"></a>" > out_a
      print "## Dòng *Done* đã rời sổ việc, từ 2026-12-24" > out_a
      print "" > out_a
      print_old_rows()
      print "" > out_a
    }
    print rewrite_archive(a[i]) > out_a
    # Sau neo là tiêu đề và một dòng trống; dòng mới nhất đứng trên cùng.
    if (nold && old_at && i == old_at + 2) print_old_rows()
    if (i == archive_at) {
      for (k = 1; k <= nblocks; k++) {
        if (!move_block[k]) continue
        for (j = starts[k]; j <= ends[k]; j++) print rewrite_block(b[j]) > out_a
      }
    }
  }
  print rows + 0, blocks + 0, nold_rows + 0
}
' <(git log --format=%s HEAD 2>/dev/null) <(git show HEAD:work/backlog.md 2>/dev/null) work/backlog_archive.md work/backlog.md)" || exit $?

if [ "$mode" = dry ]; then
  printf '%s\n' "$result"
  exit 0
fi
before="$(wc -c < work/backlog.md | tr -d ' ')"
after="$(wc -c < "$out_b" | tr -d ' ')"
mv -- "$out_b" work/backlog.md || exit 2
mv -- "$out_a" work/backlog_archive.md || exit 2
set -- $result
printf 'archive-done: %s dòng, %s khối đã chuyển; work/backlog.md: %s → %s byte; %s dòng Done cũ sang archive.\n' "$1" "$2" "$before" "$after" "$3"
