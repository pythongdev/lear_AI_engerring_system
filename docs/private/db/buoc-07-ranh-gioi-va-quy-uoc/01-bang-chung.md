# P2-01 — Thống nhất bằng chứng

Một vế bất biến phải có bằng chứng đúng tầng được giao giữ nó.

**Cần đạt.** Để mọi lát hiểu cùng một nghĩa khi nói đã bảo vệ một bất biến.

**Đầu vào.** Năm tầng của pha 1 và [kế hoạch pha
2](../../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md).

**Đầu ra.** **ADR-050** trong [sổ quyết định](../../../decisions.md) quy định pha 2 phải
dựng và chứng minh gì cho từng tầng; bước này chưa dựng bảng.

**Thứ tự.** Nếu chưa thống nhất cách chấm, một người sẽ coi bình luận SQL là ràng buộc,
người khác coi hai câu ghi chạy liền nhau là một giao dịch. Cổng cuối pha không thể so
hai cách hiểu ấy.

**Ví dụ thật.** Với **I-018**, test
[i018_revision_before_after.sql](../../../../db/tests/i018_revision_before_after.sql) đọc
lại bản trước và bản sau, còn
[i018_strict_revision.sql](../../../../db/tests/i018_strict_revision.sql) thử trường hợp
thiếu khai báo lý do. Đây là bằng chứng cụ thể theo [ánh xạ người và
vết](../../../product/2-db/06-luoc-do-nguoi-va-vet.md).

**Nếu làm sai.** Một vế được giao database giữ có thể chỉ được kiểm trong ứng dụng mà
tài liệu vẫn tự nhận đã xong.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/06-luoc-do-nguoi-va-vet.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 252–278.

## Tự kiểm và gợi ý

Bằng chứng của bạn cho thấy database từ chối, giao dịch hủy trọn, hay chỉ cho thấy code có một câu `if`? Đó có đúng tầng được giao không?

**Gợi ý trả lời.** Chưa. Cần test thật ở đúng tầng; các test vết đọc bản trước, bản sau và thử thiếu lý do.
