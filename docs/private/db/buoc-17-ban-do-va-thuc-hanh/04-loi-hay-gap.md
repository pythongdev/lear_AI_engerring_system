# Những lỗi dễ mắc và chỗ chặn

Mỗi lỗi cần lần tới đúng owner và phép kiểm, không sửa cho hết thông báo một cách máy móc.

Bảng này đối chiếu lỗi kỹ thuật với nguồn và phép chặn thật. Nó không thay lời luật
trong các owner được dẫn.

| Lỗi khi thiết kế hoặc đọc dữ liệu | Chỗ tra và kiểm trong repo |
|---|---|
| Tính lại một dòng đơn cũ bằng giá menu hiện tại. | Luật **I-009** ở [bất biến](../../../../quality/invariants.md); bản chụp trong [migration menu](../../../../db/migrations/20260927140000_menu_gia.up.sql); test [đổi menu rồi đọc lại](../../../../db/tests/i009_snapshot_survives_menu_change.sql). Các ràng buộc không tự cấm mọi câu `SELECT` sai. |
| Dùng `created_at::date` như ngày bán trong mọi phép cộng. | Nghĩa của mốc ở [owner ngày bán](../../../product/1-system-design/02-thoi-gian-ngay-ban.md), **QD-31** và **QD-33** ở [quy ước dữ liệu](../../../product/2-db/01-quy-uoc-du-lieu.md). [Migration ngày bán](../../../../db/migrations/20261120110000_ngay_ban_khop_moc.up.sql) thêm CHECK trên bốn bảng tiền; [test ngày bán](../../../../db/tests/qd31_sale_date_matches_booked_at.sql) thử chúng. Phạm vi CHECK này không phải mọi bảng có cột ngày. |
| Xóa cứng một dòng để sửa nhầm. | **QD-50**, **QD-51** ở [quy ước dữ liệu](../../../product/2-db/01-quy-uoc-du-lieu.md), vai và quyền ở **QC-03** trong [quy ước code](../../../product/2-db/10-quy-uoc-code.md). [Test khoản chi](../../../../db/tests/t248_expense_items_soft_delete.sql) kiểm dấu xóa và quyền. Không suy rằng mọi bảng đều có `deleted_at`. |
| Sửa trực tiếp file migration đã commit. | **QC-05** trong [quy ước code](../../../product/2-db/10-quy-uoc-code.md) và [sổ migration §1](../../../product/2-db/07-thu-tu-migration.md) yêu cầu bước mới ở cuối. Review diff và lịch sử là chỗ kiểm việc này; Gate 1e một mình không chứng minh lịch sử migration không bị sửa. |
| Thấy `INSERT` thành công rồi coi dữ liệu đã hợp lệ. | Chuỗi FK hoãn trong [migration menu](../../../../db/migrations/20260927140000_menu_gia.up.sql) và [S5](../buoc-09-menu-va-ban-chup/03-giao-dich.md). [Test bản chụp](../../../../db/tests/i009_snapshot_survives_menu_change.sql) thử phần thiếu; phải xét kết quả cả giao dịch. |
| Dùng `CHECK status IN (...)` như bộ kiểm mọi chuyển trạng thái. | [Lát bán hàng §3](../../../product/2-db/02-luoc-do-ban-hang.md) nêu giới hạn; **I-016** ở [bất biến](../../../../quality/invariants.md), [test trạng thái](../../../../db/tests/i016_status_outside_lifecycle.sql) và [query i016](../../../../db/reconcile/i016.sql) là các dấu để lần tiếp. |
| Cho rằng có hai FK riêng là đã giữ quan hệ cùng chủ hoặc cùng loại. | FK ghép của [migration lõi](../../../../db/migrations/20260927120000_ban_hang_loi.up.sql), [migration khoản con](../../../../db/migrations/20261024140000_khoan_chi_chi_tiet.up.sql) và [test gộp kho](../../../../db/tests/kc02_supply_expense_link.sql) có ví dụ cụ thể. |
| Thấy đối chiếu rỗng trên bảng rỗng rồi dừng. | [Bộ đối chiếu §3](../../../product/2-db/09-doi-chieu-bat-bien.md) và [proof](../../../../db/reconcile/proof/) dùng ngày mẫu có dữ liệu và lỗi cài. Một phép kiểm cần từng biết báo lỗi đúng chỗ. |
| Ghi một tổng bằng tay bên cạnh các dòng chi tiết mà không có lý do đã duyệt. | **QD-22** ở [quy ước dữ liệu](../../../product/2-db/01-quy-uoc-du-lieu.md); ý định **I-019** ở [lát sản xuất](../../../product/2-db/05-luoc-do-san-xuat.md), **I-026** ở [lát nguyên liệu](../../../product/2-db/12-luoc-do-nguyen-lieu.md). [Test tổng nguyên liệu](../../../../db/tests/i026_supply_totals_from_day_entries.sql) kiểm phép đọc từ chi tiết. |
| Chạy `force` theo con số lỗi in ra mà không xem schema. | [Sổ migration §3](../../../product/2-db/07-thu-tu-migration.md) phân biệt lỗi `up` và lỗi `down`. Header [db-check](../../../../scripts/db-check.sh) mô tả phép thử khóa chặn và gỡ `dirty`. |

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/02-luoc-do-ban-hang.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 2475–2492.

## Tự kiểm và gợi ý

Thấy hai FK riêng hoặc CHECK trạng thái đã đủ kết luận quan hệ và luồng đúng chưa?

**Gợi ý trả lời.** Chưa. Quan hệ cùng chủ có thể cần FK ghép; CHECK chỉ giữ tập mã, còn chuyển trạng thái theo bảng vòng đời.
