#!/usr/bin/env bash
# VÌ SAO CÓ: cong-tien giữ số tiền ở backend (ADR-102 điểm 3);
#   bo-ui-ngoai theo ADR-100; cache-next theo ADR-102 điểm 3;
#   ghi-tay-cache theo ADR-102 điểm 2 · 3; CSS module hỏng với cấu hình Turbopack
#   hiện hành (F-075); ma-mau theo ADR-102 điểm 5 · ADR-152 điểm 4 (T-450).
#   Phép chặn tĩnh của Gate 1.
# ĐỌC GÌ: FE_RULES_DIR (mặc định fe, tương đối gốc repo), mọi TS/JS và
#   package.json và tên *.module.css; bỏ node_modules/, .next/,
#   src/lib/api/schema.ts sinh tự động.
#   Che chú thích, giữ dòng; cong-tien bỏ literal và thẻ đóng JSX.
#   ma-mau đọc thêm *.css dưới src/, trừ src/app/globals.css (nơi token sống)
#   và file *.test.*; danh sách miễn: FE_RULES_IGNORE (mặc định
#   scripts/check-fe-rules.ignore), mỗi dòng một đường tương đối gốc FE kèm
#   `# <MÃ-TASK> — lý do`. Dòng mở đầu bằng `cong-tien:` miễn luật cong-tien cho
#   đúng một file (TKY-23, ADR-187 điểm 2); dòng không có chữ ấy chỉ miễn ma-mau.
# ĐỎ KHI NÀO: mẫu số học với tên tiền, UI ngoài shadcn, cache Next,
#   gọi setQueryData/setQueriesData, hoặc có file *.module.css (dùng CSS thường
#   có lớp gốc). Mỗi lỗi ghi đường tương đối; lỗi nội dung ghi thêm dòng.
#   ma-mau: file dưới src/ có mã màu viết thẳng — hex #rgb/#rgba/#rrggbb/
#   #rrggbbaa; rgb()/rgba()/hsl()/hsla()/hwb()/lab()/lch()/oklab()/oklch() với
#   số; tên màu CSS thường gặp (white, black, red…) trong file .css; lớp Tailwind
#   màu cứng (bg-white, text-orange-600, border-black/10…) — mà file không có
#   dòng miễn. Dòng miễn trỏ file không còn vi phạm (hay không còn) cũng đỏ.
# KHÔNG BẮT: đây là mẫu chữ, không phân tích kiểu hay AST. Tên tiền không rõ,
#   Math.*, hàm cộng tự viết, alias, import tính động, biểu thức trong template
#   literal và cú pháp JS phức tạp có thể lọt; regex literal có thể báo nhầm.
#   Tên tiền khớp theo đoạn camelCase/snake_case (feedbackCount không phải tiền), nên
#   tên ghép không tách đoạn (unitprice) lọt; tên có đoạn total mà không phải tiền
#   (totalPages) bị báo — đổi tên biến.
#   ma-mau: color-mix() chỉ trộn var(--…) và transparent/currentColor là màu suy
#   từ token, không bị bắt; tên màu CSS trong chuỗi TS/TSX (fill="white") và màu
#   dựng từ biến JS lọt; neo href="#fade" có thể bị báo nhầm là hex. Cỡ chữ, lề,
#   bo góc, bóng, thời gian chuyển động viết thẳng chưa bị chặn (T-450).
#   Phần còn lại do mắt người ở Gate 4 (quality/review-gate.md).
# EXIT: 0 = đạt (kể cả thiếu gốc); 1 = vi phạm hoặc lỗi đọc. Không cần Node.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
perl - "${FE_RULES_DIR:-fe}" "${FE_RULES_IGNORE:-scripts/check-fe-rules.ignore}" <<'PERL'
use strict;
use warnings;
use utf8;
use File::Find;
binmode STDOUT, ':encoding(UTF-8)';
my $root = shift; $root =~ s{/+$}{};
my $ignore_file = shift;
my (@files, $failed);
# Danh sách miễn của ma-mau: đường tương đối gốc FE → số lần dùng.
my (%ignore, @ignore_order);
if (-f $ignore_file) {
    open my $ih, '<:encoding(UTF-8)', $ignore_file or die "$ignore_file: $!\n";
    while (my $l = <$ih>) {
        $l =~ s/#.*//; $l =~ s/^\s+|\s+$//g;
        next if $l eq '';
        push @ignore_order, $l unless exists $ignore{$l};
        $ignore{$l} = 0;
    }
}
find({ no_chdir => 1, wanted => sub {
    if (-d $_ && m{(?:^|/)(?:node_modules|\.next)$}) { $File::Find::prune = 1; return; }
    return unless -f $_ && /(?:\.(?:ts|tsx|js|jsx|mjs|cjs|css)|(?:^|\/)package\.json)$/;
    return if substr($_, length($root) + 1) eq 'src/lib/api/schema.ts';
    push @files, $File::Find::name;
}}, $root) if -d $root;
my $ui = qr{^(?:\@(?:mui|material-ui|ant-design|chakra-ui|mantine|headlessui|nextui-org|heroui|blueprintjs|fluentui)/|(?:antd|react-bootstrap|bootstrap|semantic-ui-react|primereact|flowbite-react|\@radix-ui/themes|daisyui|rsuite|grommet|evergreen-ui)(?:/|$))};
my $literal = qr/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/s;
for my $f (sort @files) {
    if ($f =~ /\.module\.css$/) {
        my $rel = substr($f, length($root) + 1);
        print "$rel: F-075 — dùng file CSS thường có lớp gốc\n";
        $failed = 1;
        next;
    }
    # Đọc theo byte, không giải mã UTF-8 (T-535): mọi mẫu dưới đây là ASCII, còn vị trí `$-[0]` trên chuỗi
    # đã giải mã phải đếm lại từ đầu file mỗi lần, nên fe/ thật mất 39 giây thay vì 2.
    open my $h, '<:raw', $f or die "$f: $!\n";
    my $s = do { local $/; <$h> } // '';
    my $rel = substr($f, length($root) + 1);
    my $is_css = $f =~ /\.css$/;
    if ($is_css) {
        # CSS chỉ có chú thích /* */; // có thể nằm trong url().
        $s =~ s{/\*.*?\*/}{my $t = $&; $t =~ s/[^\n]/ /g; $t}gse;
    } else {
        $s =~ s{$literal|//[^\n]*|/\*.*?\*/}{
            my $t = $&; $t =~ s/[^\n]/ /g if $t =~ m{^/}; $t;
        }gse;
    }
    my %seen;
    my $report = sub {
        my ($offset, $rule, $desc) = @_;
        my $line = 1 + (substr($s, 0, $offset) =~ tr/\n/\n/);
        return if $seen{"$line:$rule"}++;
        print "$rel:$line: $rule: $desc\n"; $failed = 1;
    };
    # ma-mau (T-450): mã màu viết thẳng dưới src/, trừ nơi token sống và test.
    if ($rel =~ m{^src/} && $rel ne 'src/app/globals.css' && $rel !~ /\.test\.[^\/]+$/) {
        my @hits;
        while ($s =~ /(?<![\w&#])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g) { push @hits, [$-[0], $&]; }
        while ($s =~ /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[-+.\d]/g) { push @hits, [$-[0], $&]; }
        my $palette = qr/slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose/;
        while ($s =~ /(?<![\w-])(?:bg|text|border(?:-[trblxyse])?|ring|ring-offset|fill|stroke|from|via|to|outline|decoration|divide|shadow|accent|caret|placeholder)-(?:white|black|(?:$palette)-\d{2,3})(?:\/\d+)?(?![\w-])/g) {
            push @hits, [$-[0], $&];
        }
        if ($is_css) {
            while ($s =~ /(?<![\w.#\$-])(?:white|black|red|green|blue|orange|yellow|gray|grey|silver|purple|pink|brown|navy|maroon|teal|olive|lime|aqua|fuchsia|gold|beige|ivory)(?![\w-])/gi) {
                push @hits, [$-[0], $&];
            }
        }
        if (@hits) {
            if (exists $ignore{$rel}) { $ignore{$rel}++; }
            else { $report->($_->[0], 'ma-mau', "mã màu viết thẳng $_->[1] — dùng token ở src/app/globals.css") for sort { $a->[0] <=> $b->[0] } @hits; }
        }
    }
    next if $is_css;
    # Token giữ vị trí gốc; literal không thể mở import giả.
    my @tokens;
    while ($s =~ /$literal|[\w\$]+|[^\s]/g) { push @tokens, [$&, $-[0]]; }
    if ($rel =~ m{(?:^|/)package\.json$}) {
        my @stack;
        for (my $i = 0; $i < @tokens; $i++) {
            my $v = $tokens[$i][0];
            if ($v eq '{') {
                my $key = $i >= 2 && $tokens[$i-1][0] eq ':' ? $tokens[$i-2][0] : '';
                push @stack, $key;
            } elsif ($v eq '}') { pop @stack; }
            elsif (@stack && $stack[-1] =~ /^"(?:dependencies|devDependencies|peerDependencies)"$/
                && $v =~ /^"(.*)"$/ && $i+1 < @tokens && $tokens[$i+1][0] eq ':') {
                my $package = $1;
                $report->($tokens[$i][1], 'bo-ui-ngoai', "gói $package") if $package =~ $ui;
            }
        }
        next;
    }
    for (my $i = 0; $i < @tokens; $i++) {
        next unless $tokens[$i][0] =~ /^(?:import|require)$/;
        my $j = $i + 1;
        next if $j >= @tokens;
        if ($tokens[$j][0] eq '(') { $j++; }
        elsif ($tokens[$j][0] !~ /^["']/) {
            next if $tokens[$i][0] eq 'require';
            $j++ while $j < @tokens && $tokens[$j][0] !~ /^(?:from|;|import)$/;
            next unless $j < @tokens && $tokens[$j][0] eq 'from';
            $j++;
        }
        if ($j < @tokens && $tokens[$j][0] =~ /^["'](.*)["']$/s) {
            my $package = $1;
            $report->($tokens[$j][1], 'bo-ui-ngoai', "gói $package") if $package =~ $ui;
        }
    }
    while ($s =~ /["']use cache(?:\s*:[^"']*)?["']|\b(?:unstable_cache|cacheLife|cacheTag)\b|\bexport\s+const\s+revalidate\b|\bforce-(?:static|cache)\b|\bnext\s*:\s*\{\s*revalidate\b/g) {
        $report->($-[0], 'cache-next', 'cú pháp cache của Next');
    }
    my $code = $s;
    $code =~ s/$literal/my $t = $&; $t =~ s\/[^\n]\/ \/g; $t/gse;
    $code =~ s{</[\w.:-]+\s*>}{' ' x length($&)}ge;
    while ($code =~ /\bsetQuer(?:y|ies)Data\s*(?:\?\.)?\s*\(/g) {
        $report->($-[0], 'ghi-tay-cache', 'ghi trực tiếp cache dữ liệu server');
    }
    # Tên tiền khớp theo ĐOẠN của tên cuối trong chuỗi truy cập (camelCase · snake_case),
    # không theo chuỗi con: feedbackCount, patientIndex, giaiDoan không phải tiền.
    my %money = map { $_ => 1 } qw(price prices amount amounts total totals subtotal surcharge surcharges
        discount discounts vnd cost costs fee fees tien gia);
    my $is_money = sub {
        my ($last) = $_[0] =~ /([\w\$]+)\s*$/;
        (my $t = $last) =~ s/([a-z0-9])([A-Z])/$1_$2/g;
        return grep { $money{lc $_} } split /[_\$]+/, $t;
    };
    my $id = qr/[a-zA-Z_\$][\w\$]*(?:\s*(?:\?\.)?\.\s*[a-zA-Z_\$][\w\$]*)*/;
    while ($code =~ /(?=(?<![\w\$])($id)\s*([+*\/-]=?)(?![+*\/=\-])|(?<![+*\/<>=\-])([+*\/-]=?)\s*($id))/g) {
        my $offset = $-[0];
        my $name = defined $1 ? $1 : $4;
        next unless $is_money->($name);
        if (exists $ignore{"cong-tien:$rel"}) { $ignore{"cong-tien:$rel"}++; next; }
        $report->($offset, 'cong-tien', "số học với $name");
    }
}
for my $rel (@ignore_order) {
    next if $ignore{$rel};
    if ($rel =~ s/^cong-tien://) { print "$rel: cong-tien — dòng miễn hết khớp (file không còn tính tiền hoặc không còn): gỡ khỏi $ignore_file\n"; }
    else { print "$rel: ma-mau — dòng miễn hết khớp (file không còn mã màu viết thẳng hoặc không còn): gỡ khỏi $ignore_file\n"; }
    $failed = 1;
}
print $failed ? "check-fe-rules: FAIL — vi phạm luật frontend\n" : "check-fe-rules: PASS\n";
exit($failed ? 1 : 0);
PERL
