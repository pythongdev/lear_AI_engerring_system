# Ý định lược đồ danh sách *Cần gọi lại*

T-461 · 2026-12-13 · thi công theo **ADR-159 điểm 1–2**. Tên, kiểu và ràng buộc thuộc
[`db/migrations/20261213130000_goi_lai_don_web.up.sql`](../../../db/migrations/20261213130000_goi_lai_don_web.up.sql)
(ADR-053 luật 2). Lời quán và phạm vi danh sách: [`master_plan/shop-facts.md` §6.24 lượt hai · lượt bốn](../../../master_plan/shop-facts.md).

## 1. Bảng và lý do

| Bảng | Ý định và ánh xạ ADR-159 |
|---|---|
| `sales_order_callback` | Một dòng cho mỗi đơn web bị quán bỏ cần gọi lại (điểm 1); giữ loại bỏ, lúc vào danh sách và bộ ba lúc gọi · người gọi · kết quả trên cùng dòng. `id` là khoá chính riêng để trigger vết chung chụp đúng dòng; `sales_order_id` có khoá ngoại và khoá duy nhất để mỗi đơn chỉ có một dòng. |

| Cột | Kiểu và ý nghĩa |
|---|---|
| `id` | `bigint` identity, khoá chính riêng theo sửa đổi ADR-159 2026-12-12. |
| `sales_order_id` | `bigint NOT NULL`, khoá ngoại và khoá duy nhất tới đơn. |
| `cancel_kind_code` | `text NOT NULL`, loại bỏ `rejected` hoặc `cancelled`; là mã máy đọc nên mang hậu tố `_code` (QD-61). |
| `listed_at` | `timestamptz NOT NULL DEFAULT now()`, lúc vào danh sách. |
| `called_at` | `timestamptz`, lúc gọi; ban đầu `NULL`. |
| `called_by_person_id` | `bigint`, khoá ngoại tới `person`; ban đầu `NULL`. |
| `call_outcome_code` | `text`, kết quả `reached` hoặc `no_answer`; ban đầu `NULL`. |
| `created_at` | `timestamptz NOT NULL DEFAULT now()`, mốc database ghi dòng (QD-34); cùng giá trị với `listed_at` lúc trigger chèn. |

Hai khoá ngoại không dây chuyền. Các ràng buộc của bảng:

- `sales_order_callback_pkey`, `sales_order_callback_sales_order_fkey`, `sales_order_callback_sales_order_key` và `sales_order_callback_called_by_person_fkey` giữ định danh, quan hệ và một dòng mỗi đơn.
- `sales_order_callback_cancel_kind_code_check` giới hạn loại bỏ; `sales_order_callback_call_outcome_code_check` giới hạn kết quả.
- `sales_order_callback_call_all_or_none_check` buộc ba cột gọi cùng rỗng hoặc cùng có; `sales_order_callback_called_after_listed_check` buộc lúc gọi không trước lúc vào danh sách.

Chỉ mục `sales_order_callback_pending_idx` phục vụ danh sách chưa gọi; chỉ mục `sales_order_callback_called_by_person_idx` phục vụ khoá ngoại tới người gọi.

## 2. Trigger, quyền và vết

`sales_order_callback_listing_trg` chạy sau khi `status` trên `sales_order` đổi. Hàm `SECURITY DEFINER` chỉ thêm dòng khi đơn `delivery` hoặc `pickup` vừa vào `cancelled`; loại bỏ dựa trên trạng thái cũ. `ON CONFLICT (sales_order_id) DO NOTHING` giữ một dòng mỗi đơn. Không tạo dòng ngược cho đơn đã huỷ trước migration.

`sales_order_callback_called_once_trg` chặn đổi bộ ba lúc gọi sau lần gọi đầu tiên, bằng `check_violation` mang tên `sales_order_callback_called_once_check`. Quyền `shop_app` chỉ đọc toàn bảng và cập nhật ba cột gọi; không thêm, xoá hay xoá toàn bảng. `sales_order_callback_record_revision_trg` gọi hàm vết chung theo QD-52 để lần ghi *Đã gọi* giữ người sửa và ảnh trước/sau.

## 3. Đường lùi

Đường lùi khoá `sales_order` và `sales_order_callback` trước khi đếm. Có bất kỳ dòng nào thì từ chối trước khi gỡ trigger hay bảng; bảng rỗng mới gỡ các trigger, hàm riêng và bảng. Bước này không dựng dữ liệu lịch sử cho các đơn đã bị huỷ trước khi migration chạy.
