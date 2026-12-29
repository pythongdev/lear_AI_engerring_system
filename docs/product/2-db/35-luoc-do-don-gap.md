# Lược đồ lát dấu gấp và khoá xếp hàng

T-446 · 2026-12-13 · Codex thi công theo **ADR-158 điểm 1 · 3**. Tên, kiểu và ràng buộc thuộc
[`db/migrations/20261213120000_don_gap.up.sql`](../../../db/migrations/20261213120000_don_gap.up.sql)
(ADR-053 luật 2). File này giữ ý định, lý do và ánh xạ quyết định. Lời nền thuộc
[`master_plan/shop-facts.md`](../../../master_plan/shop-facts.md) §6.24 *lượt hai · lượt ba*; đây là
con trỏ tới lời quán, không phải phần chép lại.

## 1. Bảng và lý do

| Bảng | Ý định và ánh xạ ADR-158 |
|---|---|
| `sales_order_urgency` | Mỗi lần bấm gấp là một dòng giữ đơn, lý do, lúc và người bấm; lần bỏ ghi người và mốc bỏ trên cùng dòng. Điểm 1: giữ lịch sử, chỉ có một dấu chưa bỏ cho một đơn. |

`id` là khoá identity; `sales_order_id` trỏ `sales_order`; người bấm và người bỏ trỏ `person`. Mặc định người bấm lấy từ
`actor_person_id()`, `marked_at` lấy thời điểm database ghi dấu, còn `created_at` là lúc tạo dòng. Lý do nhận `staff` hoặc
`late_pickup`. Cặp `cleared_at` · `cleared_by_person_id` cùng có hoặc cùng trống; mốc bỏ không trước mốc bấm.

Chỉ mục duy nhất một phần `sales_order_urgency_one_live_key` giữ tối đa một dòng chưa bỏ trên mỗi đơn. Hai khoá ngoại tới
`person` có chỉ mục riêng. Dòng đã bỏ vẫn được giữ lại; trigger vết ghi nhận lần cập nhật theo QD-52.

## 2. Khoá hàng đợi và quyền

**Khoá này đã thay ở bước 83** (VDB-07, 2026-12-29): thứ tự đang chạy ở [`55-luoc-do-hang-theo-gio-khach-toi.md`](55-luoc-do-hang-theo-gio-khach-toi.md). Đoạn dưới tả
bản của bước 60.

`sales_order_queue_position` có ba phần `is_regular`, `at`, `sales_order_id`. Hàm STABLE
`sales_order_queue_key(p_sales_order_id)` trả `(false, marked_at, id)` khi đơn có dấu chưa bỏ, còn nếu không thì trả
`(true, created_at, id)`. So sánh hai giá trị ghép theo thứ tự trường cho ra thứ tự dùng chung. Theo ADR-158 điểm 3, định
nghĩa này chỉ nằm ở hàm trong migration; các nơi bày hàng hoặc đếm lượt đọc khoá ấy.

`shop_app` được SELECT, INSERT và EXECUTE hàm; UPDATE chỉ được ghi `cleared_at` cùng `cleared_by_person_id`. Vai này không
được DELETE hay TRUNCATE. Trigger từ chối INSERT nếu đơn không ở `confirmed` hoặc `in_progress`; trigger cập nhật chỉ cho
ghi cặp bỏ một lần. Quyền không cho đổi đơn, lý do, mốc bấm hay người bấm.

## 3. Tầng bảo vệ và bằng chứng

| Yêu cầu · nguồn | Nơi giữ | Bằng chứng |
|---|---|---|
| Lý do hợp lệ, cặp người/mốc bỏ, mốc bỏ sau mốc bấm — ADR-158 điểm 1 | CHECK có tên trong migration | `db/tests/t446_order_urgency_queue_key.sql`: lý do lạ, cặp thiếu và mốc trước bị từ chối đúng tên |
| Một dấu chưa bỏ mỗi đơn — ADR-158 điểm 1 | Chỉ mục duy nhất một phần | Cùng test: dấu thứ hai trên đơn còn dấu bị từ chối |
| Chỉ đơn đã xác nhận, chưa xong được đánh dấu — ADR-158 điểm 1 | Trigger INSERT với lỗi `check_violation` có tên | Cùng test: đơn chờ, đang giao, xong hoặc huỷ bị từ chối đúng tên |
| Bỏ dấu một lần, giữ lịch sử và để lại vết — ADR-158 điểm 1, QD-50 · QD-52 | Quyền UPDATE theo cột, trigger chốt cặp bỏ, trigger vết | Cùng test: bỏ dấu giữ dòng và người, sửa/bỏ lại bị từ chối, đọc được vết |
| Thứ tự đơn thường và đơn gấp — ADR-158 điểm 3 | Kiểu ghép và hàm `sales_order_queue_key` | Cùng test: đơn thường theo `created_at` rồi id; đơn gấp trước, giữa đơn gấp theo `marked_at` |

## 4. Đường lùi

Bước 60 trong [`07-thu-tu-migration.md`](07-thu-tu-migration.md). File lùi khoá bảng trước khi đếm. Có bất kỳ dòng nào,
kể cả dấu đã bỏ, thì từ chối trước khi tháo lược đồ; khi bảng rỗng, gỡ trigger, hàm, kiểu và bảng. Vì vậy đường lùi không
xoá lịch sử đã ghi; dữ liệu đã có cần một migration mới đi tới.
