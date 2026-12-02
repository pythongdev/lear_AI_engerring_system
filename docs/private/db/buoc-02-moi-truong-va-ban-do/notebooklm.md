# Bước 02 — Môi trường và các nhóm bảng

Ở bước trước, ta đã phân biệt bảng, khóa và giao dịch. Bây giờ hãy đặt chúng vào môi trường chạy thật của repo: kết nối vào đâu, dùng vai nào và tìm bảng theo nhóm nào. Bước sau sẽ nối các nhóm ấy qua một lượt khách ăn tại bàn.

## Biết mình đang mở database nào

Máy phát triển chạy PostgreSQL 17 bằng Docker Compose. Database làm việc có tên banhcuon. Bên trong nó, schema shop chứa các bảng nghiệp vụ; shop.sales_order là cách gọi đầy đủ một bảng trong schema ấy. Cổng mặc định trên máy dev là 127.0.0.1:5433 và có thể đổi qua DB_PORT.

Hai vai kết nối có nhiệm vụ khác nhau. shop_owner sở hữu schema và dùng để chạy migration. Backend dùng shop_app để đọc, thêm và sửa; vai này không được xóa cứng dữ liệu nghiệp vụ. Đừng nhầm vai PostgreSQL với vai của người trong quán. Người được lưu bằng person, còn quyền nghiệp vụ được kiểm ở backend.

Công cụ migration giữ phiên bản và dấu dirty trong public.schema_migrations. Bảng này nằm ở schema public, khác các bảng bán hàng trong shop. Server để UTC, nhưng kết nối phải đặt múi giờ của quán tường minh theo quy ước code QC-06. Database của bộ kiểm được dựng riêng, không dùng chung database làm việc của bạn.

Hình: Hình tổng đặt hai đường kết nối cạnh nhau. shop_owner đi qua migration để dựng schema shop; shop_app đi từ backend vào các bảng nghiệp vụ của schema đó. Công cụ migration ghi phiên bản và dirty ở public.schema_migrations. Nhánh bộ kiểm dẫn tới database riêng, giúp bạn tránh nhầm nơi thử dữ liệu với nơi đang làm việc.

## Tìm nhóm dữ liệu trước, tìm bảng sau

Nếu câu hỏi liên quan khách đang ngồi đâu và đã gọi gì, bắt đầu ở dining_table, table_session và table_session_member. Sau đó đi sang sales_order, order_line và qr_code. Đây là nhóm bàn, lượt sử dụng bàn, lượt gọi và dòng món.

Nếu câu hỏi liên quan menu, bắt đầu ở menu_item và menu_component. menu_item_component nối món với thành phần của suất. option_group và menu_option giữ nhóm lựa chọn cùng lựa chọn cụ thể; menu_item_option_group và option_group_prerequisite nói nhóm nào áp cho món và điều kiện của nhóm. Khi cần biết lần đặt cũ đã chọn gì, chuyển sang order_line_component và order_line_option, vì đó là bản chụp của dòng món.

Với câu hỏi về tiền, lần theo bill, prepayment, prepayment_use, debt_collection và refund. Chúng lần lượt giữ hóa đơn, trả trước, việc dùng khoản trả trước, thu nợ và hoàn tiền. Muốn xem két theo ngày, đọc opening_float cùng opening_float_line, cash_count cùng cash_count_line và dấu đối soát reconciled_day.

Để hiểu bếp, đọc menu_component_station, station_job, production_batch và production_batch_item. Chúng nối phân trạm, việc cần làm, mẻ thực tế và phần phân bổ của mẻ. station_job_transfer giữ việc chuyển chủ; wrong_make_note giữ ghi nhận làm sai. Muốn biết phần của mẻ đã giao cho việc nào, production_batch_item là chỗ đáng bắt đầu.

Những câu hỏi về người và lịch sử dẫn tới person, counter_duty, paper_ledger và record_revision. Với nguyên liệu, đọc supply_item và supply_day_entry. Với chấm công và khoản của người, đọc attendance_day, staff_advance và holiday_bonus. Còn order_intake_pause và shop_blind_spell giữ các khoảng gián đoạn nhận đơn hoặc không nhìn được hệ thống.

Đây là bản đồ chọn bảng để đọc trước, không phải danh mục toàn schema. Bài nhập môn ngày 2026-10-11 nói mảng quản trị khi ấy còn việc chưa dựng. Hãy hiểu đó là ghi chú lịch sử; muốn biết hôm nay đã có gì, phải kiểm migration và tài liệu lược đồ tương ứng.

## Tự kiểm và gợi ý

shop_app có phải một vai nghiệp vụ của người trong quán không? Không. Đây là vai kết nối PostgreSQL của backend; person và lớp kiểm quyền mới biểu diễn người cùng quyền nghiệp vụ.

Muốn tìm một phần mẻ đang phục vụ việc bếp nào, bạn bắt đầu ở đâu? Hãy đi vào nhóm bếp và xem production_batch_item, nơi nối mẻ với việc nhận phần ấy.

## Tóm tắt năm ý cần nhớ

Thứ nhất, database dev là banhcuon, còn shop là schema chứa bảng nghiệp vụ.

Thứ hai, shop_owner chạy migration và shop_app phục vụ kết nối backend.

Thứ ba, múi giờ kết nối phải đặt rõ; bộ kiểm dùng database riêng.

Thứ tư, chọn nhóm bàn, menu, tiền, bếp hoặc người theo câu hỏi trước khi tìm bảng.

Thứ năm, bản đồ này chỉ giúp bắt đầu; migration cho biết schema thật tại thời điểm đang đọc.

## Nguồn đối chiếu

`docs/private/db/nhap-mon-database.md` (dòng 49–92), `compose.yaml`, `db/migrations/`, `docs/product/2-db/`, `docs/product/2-db/05-luoc-do-san-xuat.md`, `docs/product/2-db/10-quy-uoc-code.md`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`
