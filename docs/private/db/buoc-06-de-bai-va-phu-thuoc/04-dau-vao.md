# Đầu vào pha 1 và cách đọc ER

Pha 1 nêu điều phải đọc được và phải bảo vệ trước khi pha 2 chọn hình schema.

Nguồn thiết kế dùng bảy phần: mục tiêu, đầu vào, đầu ra, thứ tự, ví dụ, hậu quả và tự
kiểm. Các sơ đồ ER mô tả hình schema tại nền commit của bài, kể cả cột được thêm sau
bước ban đầu. Chúng không giả vờ rằng tất cả cột ấy đã xuất hiện ngay trong lần thiết kế
đầu tiên.

Cách đọc ER: `PK` là khóa chính; `FK` đánh dấu cột tham gia khóa ngoại; `UK` ở đây chỉ
đánh dấu khóa duy nhất đơn cột không có điều kiện. Các khóa ghép, unique index có điều
kiện, cột sinh và ràng buộc hoãn phải đọc thêm ở migration được dẫn. `||` là một, `o|`
là không hoặc một, `o{` là không hoặc nhiều. Nét đứt biểu diễn quan hệ không dùng khóa
cha làm khóa chính của con. Bảng được nhắc lại từ lát khác có thể chỉ hiện khóa và cột
nhận diện. Sơ đồ chỉ vẽ các quan hệ được chọn để học; một đường không thay thế toàn bộ
điều kiện của khóa ngoại ghép. Những cột sinh làm đích kiểm ngược có thể mang nhãn `FK`
dù không mang hậu tố `_id`.

### 3.1. Đầu vào pha 1: biến câu chuyện thành đề bài kiểm được

**Cần đạt.** Xác định cần giữ thông tin gì và vế nào phải được bảo vệ, trước khi chọn
bảng để cất nó.

**Đầu vào.** Dữ kiện ở [shop-facts.md](../../../../master_plan/shop-facts.md), ranh giới ở
[thiết kế hệ thống](../../../product/1-system-design/01-ranh-gioi-he-thong.md) và [kiến
trúc](../../../product/1-system-design/architecture.md).

**Đầu ra.** [Bất biến](../../../../quality/invariants.md), [yêu cầu dữ
liệu](../../../product/1-system-design/04-yeu-cau-du-lieu.md), [tầng bảo
vệ](../../../product/1-system-design/03-bao-ve-invariant.md) và [ngày
bán](../../../product/1-system-design/02-thoi-gian-ngay-ban.md) là những file thật mà pha 2
phải đọc cùng nhau.

**Thứ tự.** Tên bảng chưa thể trả lời liệu một thao tác cần lưu một mốc hay hai mốc,
hoặc ai chịu trách nhiệm khi hai người cùng sửa. Những câu đó phải có nguồn trước khi
schema chọn hình dạng.

**Ví dụ thật.** Đọc **YC-08** rồi lần sang test
[yc08_paper_backfill_two_moments.sql](../../../../db/tests/yc08_paper_backfill_two_moments.sql).
Test giữ và đọc riêng dữ liệu về thời điểm nghiệp vụ và thời điểm nhập lại. Luật của
trường hợp này vẫn ở YC-08 và owner ngày bán, không ở bài học.

**Nếu làm sai.** Nếu chỉ giữ một mốc, một câu hỏi lịch sử về sau có thể không trả lời
được dù mọi dòng đều có khóa chính hợp lệ.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/06-luoc-do-nguoi-va-vet.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 206–251.

## Tự kiểm và gợi ý

Với mỗi trường bạn muốn thêm, bạn có chỉ được câu yêu cầu cần đọc nó và trường hợp sai cần chặn không?

**Gợi ý trả lời.** Câu yêu cầu cần đọc trường đó và trạng thái sai cần chặn. Ví dụ nhập bù cần hai mốc để không mất thông tin lịch sử.
