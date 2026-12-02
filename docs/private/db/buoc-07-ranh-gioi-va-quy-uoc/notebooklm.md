# Bước 07 — Ranh giới, quy ước và DBMS

Bước sáu đã đặt câu hỏi trước hình bảng. Bây giờ ta thống nhất cách chấm, phạm vi tài liệu, từ vựng dữ liệu và nền chạy thật. Những việc chuẩn bị này giúp bước tám dựng bán hàng lõi mà không phải tự đoán thế nào là một ràng buộc đã được bảo vệ.

## Cùng hiểu một nghĩa của bằng chứng

P2-01 lấy năm tầng bảo vệ của pha một và kế hoạch pha hai để thống nhất nghĩa vụ dựng cùng chứng minh. Kết quả nằm trong ADR-050; bước này chưa tạo bảng. Nếu chưa thống nhất, người này có thể coi bình luận SQL là ràng buộc, người khác coi hai câu ghi chạy liền nhau là giao dịch. Cổng cuối pha sẽ không có thước chung để chấm.

Lấy I-018 về vết cập nhật làm ví dụ. Một test đọc lại bản trước và bản sau của lần sửa. Test chế độ nghiêm thử trường hợp thiếu khai báo lý do. Chúng cung cấp bằng chứng cụ thể cho các vế được giao giữ, thay vì chỉ cho thấy code có một câu điều kiện. Một vế giao database giữ mà chỉ kiểm trong ứng dụng thì chưa hoàn thành nghĩa vụ ở tầng ấy.

## Cho cổng hiểu đúng vùng tài liệu

P2-02 dùng ranh giới vừa thống nhất để cập nhật cổng kiểm pha và test của cổng. Cổng cần nhận SQL hợp lệ của pha hai, đồng thời phát hiện nội dung hợp đồng thuộc pha sau lọt vào tài liệu database. Nếu làm lệch, nó có thể báo đỏ với SQL đúng hoặc cho thiết kế API chưa được quyết đi qua.

Theo bảng kế hoạch, P2-02 cần P2-01. Nó không phải lát tạo bảng và cũng không phải phụ thuộc trực tiếp của P2-03. Bằng chứng cho cổng cần cả mẫu sai làm cổng đỏ lẫn mẫu SQL hợp lệ đi qua. Chỉ thấy bộ lọc in rỗng chưa đủ biết nó phân biệt được hai loại đó.

Hình: Hình tổng tách hai nhánh từ P2-01. Một nhánh đến P2-02 để kiểm ranh giới pha. Nhánh kia đến P2-03 để thống nhất dữ liệu, rồi tới P2-12 để chốt DBMS và công cụ. Quy ước dữ liệu cùng nền chạy thật dẫn vào các lát schema. Các mũi tên giữ đúng phụ thuộc của kế hoạch, không đặt cổng P2-02 làm điều kiện mới cho P2-03.

## Cùng một nghĩa cho tiền, thời gian và lịch sử

P2-03 đọc yêu cầu pha một, định nghĩa ngày bán và ranh giới đã chốt. Nó tạo bộ quy ước dữ liệu, mỗi quy ước có mã QD cùng phép kiểm. Các lát cần dùng thống nhất tiền, thời gian, khóa, trạng thái, văn bản và dấu lịch sử trước khi tự chọn cột.

Ví dụ, QD-20 và QD-22 được thể hiện ở dòng món trong migration menu. unit_price_vnd dùng bigint để giữ tiền nguyên đồng. line_total_vnd là cột sinh từ đơn giá và số lượng, không phải ô thành tiền để ứng dụng ghi tay. Cơ chế này giữ quan hệ số học trong cùng một dòng; đừng mở rộng nó thành lời hứa về mọi phép cộng qua nhiều dòng.

Nếu hai nơi dùng hai đơn vị tiền khác nhau hoặc cùng giữ một bản thành tiền có thể sửa độc lập, phép cộng vẫn chạy nhưng kết quả có thể mâu thuẫn. Vì vậy, chọn kiểu phải có quy ước và bằng chứng, không chỉ dựa vào thói quen của bài tập trước.

## Chốt nền mà ràng buộc sẽ chạy

P2-12 đi từ quy ước dữ liệu sang DBMS, phiên bản, công cụ, tên migration và khung kiểm dùng chung. Các quy ước QC-01, QC-04, QC-05, QC-07 và QC-10 giữ những phần này. Theo ADR-053, phải biết hệ quản trị và phiên bản trước khi hứa ràng buộc thi hành được.

ADR-055 chọn PostgreSQL 17 cho repo. Các cơ chế được dùng gồm unique index có điều kiện, DDL trong giao dịch và timestamptz. Đây là lựa chọn của repo, không phải lời nói về phiên bản mới nhất trên thị trường.

Ví dụ, chỉ mục table_session_member_one_unpaid_session_key dùng điều kiện NOT session_closed. Cần thử nó trên đúng DBMS đã chọn. SELECT version() giúp xác nhận phiên bản đang chạy; script db-check dựng database riêng và kiểm migration. Một sơ đồ có vẻ hợp lý chưa đủ nếu cú pháp hoặc tính năng trên nền chạy thật không hỗ trợ nó.

## Tự kiểm và gợi ý

Bằng chứng của bạn cho thấy điều gì: database từ chối, giao dịch hủy trọn hay chỉ có câu kiểm trong code? Hãy đối chiếu với tầng được giao; test đọc bản trước, bản sau và test thiếu lý do là ví dụ cụ thể.

Bộ lọc không in gì có đủ chứng minh cổng đúng không? Chưa. Cần thấy mẫu sai bị chặn và mẫu SQL hợp lệ được nhận.

Lựa chọn kiểu có nguồn ở đâu? Trong quy ước dữ liệu cùng phép kiểm; ví dụ đơn giá và thành tiền lần lượt gắn QD-20, QD-22.

Biết tên Docker image đã đủ biết đang thử trên nền đúng chưa? Chưa. Xem phiên bản thực chạy và dùng bộ kiểm database riêng.

## Tóm tắt năm ý cần nhớ

Thứ nhất, thống nhất nghĩa của bằng chứng trước khi dựng từng lát.

Thứ hai, cổng ranh giới phải phân biệt SQL hợp lệ với nội dung thuộc pha sau.

Thứ ba, các lát dùng chung quy ước về dữ liệu và lịch sử.

Thứ tư, cột sinh giữ phép tính trong cùng dòng và tránh thêm chỗ ghi tay.

Thứ năm, ràng buộc phải được thử trên DBMS cùng phiên bản mà repo đã chọn.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 252–356), `master_plan/DB_master_plan_banh_cuon_ba_thanh.md`, `docs/decisions.md`, `docs/product/2-db/01-quy-uoc-du-lieu.md`, `docs/product/2-db/06-luoc-do-nguoi-va-vet.md`, `docs/product/2-db/10-quy-uoc-code.md`, `docs/product/2-db/11-cong-chat-luong-pha-2.md`.

`db/migrations/`, `db/migrations/20260927120000_ban_hang_loi.up.sql`, `db/migrations/20260927140000_menu_gia.up.sql`, `db/tests/i018_revision_before_after.sql`, `db/tests/i018_strict_revision.sql`, `scripts/check-phase-boundary.sh`, `scripts/check-phase-boundary.test.sh`, `scripts/db-check.sh`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`
