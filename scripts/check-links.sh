#!/usr/bin/env bash
# Gate 1b — mọi đường dẫn mà một tài liệu **chỉ đường** nêu ra phải mở được.
#
# Chạy tay:  ./scripts/check-links.sh
# gate.sh gọi nó ở MỌI lượt, kể cả lượt chỉ đổi tài liệu — vì tài liệu chính là
# thứ repo này sản xuất, và verify.sh (Gate 1) bỏ qua đúng loại thay đổi đó.
#
# VÌ SAO CÓ GATE NÀY (work/findings.md F-007, bổ sung cho F-005 · F-006):
# F-005 và F-006 rà **dữ kiện** đã đổi. F-007 là loại thứ ba: pointer chết. Bản
# xuất khẩu master_plan/prompt-fullstack.md khẳng định "nhà thật của schema là
# design/data_base/01" trong khi thư mục design/ không tồn tại — người đọc nó
# đứng NGOÀI repo, không `ls` được, nên hoặc dừng, hoặc tự bịa nội dung bảy file
# đó rồi coi là đã có nguồn. Luật rút ra: mọi đường dẫn nêu ra phải `ls` được tại
# thời điểm xuất khẩu. Luật đó bây giờ do máy chấm.
#
# CHẤM FILE NÀO
#   Chấm  — tài liệu chỉ đường: AGENTS.md · CLAUDE.md · README.md · docs/ · quality/ ·
#           master_plan/ · prompt/BA/ · prompt/SD/ · prompt/AD/ · prompt/DB/ ·
#           .claude/
#           (prompt/SD/ = lane prompt của pha 1, mã bước P1-XX; thêm 2026-09-04
#            bởi P1-01, lượt tạo ra lane ấy. prompt/AD/ = lane prompt của mảng
#            admin, mã việc ADM-XX; thêm 2026-09-04 bởi T-058, lượt tạo ra lane
#            ấy. prompt/DB/ = lane prompt của pha 2, mã bước P2-XX; thêm
#            2026-09-22 bởi P2-01, lượt tạo ra lane ấy. Một lane prompt không
#            nằm trong danh sách này là một lane pointer không cổng nào chấm —
#            đúng thứ F-007 dựng gate này để bắt.)
#   Đỏ   — chỉ file git ĐANG THEO DÕI. File .md chưa track có đường chết chỉ được
#          in thành một dòng `note:` và không chặn gate — cùng lý do ADR-003:
#          gate đỏ vì một bản nháp nằm sẵn trong cây dạy người ta bỏ qua gate.
#   Không — sổ ghi chép lịch sử: work/ · prompt/maintenance/
#           Ở đó một đường đã chết được **trích dẫn làm bằng chứng** (F-007 kể
#           tên đủ bảy đường chết). Chấm chúng thì mỗi finding viết ra lại phải
#           xin một dòng ignore — thuế đánh vào đúng việc ta muốn người ta làm.
#
# NHẬN DIỆN ĐƯỜNG DẪN
#   - Khối code ``` bị cắt bỏ trước khi rà: trong đó là ví dụ, không phải pointer.
#   - Chỉ nhận hai hình thức: link markdown ](đường/dẫn) và `đường/dẫn` trong dấu
#     nháy ngược. Phải có "/" và phải có đuôi biết trước (md sh go ts js json txt
#     yml yaml sql). Bỏ neo #..., bỏ http(s)/mailto, bỏ chuỗi có ... * < > $ {.
#   - Mở được = tồn tại so với gốc repo, HOẶC so với thư mục của file đang chấm.
#
# TRẦN CỦA CLAUDE.md (T-537, docs/decisions.md ADR-179)
#   CLAUDE.md nạp vào mọi phiên, nên mỗi câu thừa của nó trả tiền ở mọi lượt. Nó đã được rút gọn một lần (ADR-064) rồi
#   dài hơn trước sau 85 ngày, vì mỗi luật mới được viết thêm cạnh luật cũ. Quá CLAUDE_MAX byte thì đỏ: thay câu cũ, hoặc
#   chuyển nội dung sang owner của nó. Đừng nâng số này để cho qua; nâng trần là sửa ADR-179.
#
# IGNORE CÓ HẠN — scripts/check-links.ignore
#   Mỗi dòng "<file> :: <đường dẫn>" kèm lý do. Dòng nào không còn khớp lỗi nào
#   thì gate ĐỎ: ignore hết hạn phải gỡ, không được nằm lại làm nợ vô hình.

set -uo pipefail

ROOT="${1:-}"
if [ -z "$ROOT" ]; then
  ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || {
    echo "check-links: not a git repository, skipping"
    exit 0
  }
fi
cd "$ROOT" || exit 0

IGNORE_FILE="${CHECK_LINKS_IGNORE:-scripts/check-links.ignore}"
CLAUDE_MAX=20000

# --- đọc mọi tài liệu trong một lượt ------------------------------------------
# Một tiến trình Perl đọc hết các file (T-557): vòng lặp bash trên từng dòng mất gần 5 giây ở mọi lượt.
# In ra mỗi dòng một kết quả, theo thứ tự gặp: "D <file> :: <đường>" file git đang theo dõi, làm gate đỏ ·
# "N …" file chưa track, chỉ ghi chú (ADR-003) · "S …" dòng ignore không khớp lỗi nào.
scan() {
  perl - "$IGNORE_FILE" <<'PERL'
use strict;
use warnings;

my ($ignore_file) = @ARGV;

sub git_files {
  open(my $g, "-|", "git", "ls-files", @_) or die "không chạy được git: $!\n";
  chomp(my @f = <$g>);
  close($g) or die "git ls-files thoát lỗi\n";
  return @f;
}

# Hai dòng ignore giống hệt nhau: chỉ dòng đầu được tính là khớp, dòng sau là thừa.
my (@ign, @hit, %ign_at);
if (-f $ignore_file) {
  open(my $i, "<", $ignore_file) or die "$ignore_file: $!\n";
  while (my $line = <$i>) {
    $line =~ s/#.*//s;
    $line =~ s/^\s+|\s+$//g;
    next if $line eq "";
    $ign_at{$line} = @ign unless exists $ign_at{$line};
    push @ign, $line;
    push @hit, 0;
  }
}

my %tracked = map { $_ => 1 } git_files("*.md");
my %seen;    # một file nêu cùng một đường chết nhiều lần → báo một lần

for my $f (git_files("--cached", "--others", "--exclude-standard", "*.md")) {
  # tập file được chấm — "CHẤM FILE NÀO" ở đầu file
  next unless $f =~ m{^(?:(?:AGENTS|CLAUDE|README)\.md\z|(?:docs|quality|master_plan|prompt/(?:BA|SD|AD|DB)|\.claude)/)};
  next unless -f $f;
  my $dir = $f =~ m{^(.*)/} ? $1 : ".";

  open(my $h, "<", $f) or die "$f: $!\n";
  my $infence = 0;
  while (my $line = <$h>) {
    if ($line =~ /^\s*```/) { $infence = !$infence; next }
    next if $infence;
    chomp $line;
    for my $p ($line =~ /\]\(([^)]+)\)/g, $line =~ /`([^`]+)`/g) {
      $p =~ s/#.*//s;                                         # bỏ neo
      next if $p =~ m{^(?:https?://|mailto:)};
      next if $p =~ /\.\.\.|[*<>\$\{ ]/;
      next unless $p =~ m{/};                                 # không có "/" → không coi là đường dẫn
      next unless $p =~ /\.(?:md|sh|go|ts|js|json|txt|yml|yaml|sql)\z/;
      next if -e $p || -e "$dir/$p";

      my $entry = "$f :: $p";
      if (exists $ign_at{$entry}) { $hit[$ign_at{$entry}] = 1; next }
      next if $seen{$entry}++;
      print $tracked{$f} ? "D " : "N ", $entry, "\n";
    }
  }
  close $h;
}

for my $i (0 .. $#ign) { print "S $ign[$i]\n" unless $hit[$i] }
PERL
}

# Không đọc được thì phải đỏ: im lặng ở đây là gate xanh mà chưa chấm gì.
found="$(scan)" || {
  echo "check-links: FAIL — không đọc hết được tài liệu, chưa chấm đường dẫn nào (lỗi in ở trên)."
  exit 1
}

dead=()
notes=()
stale=()
while IFS= read -r line; do
  case "$line" in
    "D "*) dead+=("${line#D }") ;;
    "N "*) notes+=("${line#N }") ;;
    "S "*) stale+=("${line#S }") ;;
  esac
done <<< "$found"

rc=0
if [ ${#notes[@]} -gt 0 ]; then
  echo "check-links: note — file chưa được git theo dõi, có đường dẫn không mở được (không chặn gate):"
  printf '  ? %s\n' "${notes[@]}"
fi

if [ ${#dead[@]} -gt 0 ]; then
  echo "check-links: FAIL — tài liệu chỉ đường trỏ tới đường dẫn không tồn tại:"
  printf '  - %s\n' "${dead[@]}"
  echo "  Sửa đường dẫn, gỡ nó đi, hoặc — nếu chưa quyết được — ghi vào $IGNORE_FILE kèm số task."
  rc=1
fi

if [ ${#stale[@]} -gt 0 ]; then
  echo "check-links: FAIL — dòng ignore đã hết hạn (đường dẫn nay mở được hoặc câu chữ đã đổi):"
  printf '  - %s\n' "${stale[@]}"
  echo "  Gỡ những dòng đó khỏi $IGNORE_FILE."
  rc=1
fi

if [ -f CLAUDE.md ]; then
  size="$(wc -c < CLAUDE.md | tr -d ' ')"
  if [ "$size" -gt "$CLAUDE_MAX" ]; then
    echo "check-links: FAIL — CLAUDE.md dài $size byte, trần là $CLAUDE_MAX (docs/decisions.md ADR-179):"
    echo "  Thay câu cũ thay vì viết thêm câu sửa bên cạnh, hoặc chuyển nội dung sang owner của nó."
    rc=1
  fi
fi

[ "$rc" -eq 0 ] && echo "check-links: OK — mọi đường dẫn trong tài liệu chỉ đường đều mở được."
exit "$rc"
