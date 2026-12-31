# Lược đồ chuyển đơn đặt trước vào bàn

VDB-13 · thi công theo ADR-192 (2026-12-30, Claude Code). Lời quán: `master_plan/shop-facts.md` §2. Tên và kiểu do
[migration](../../../db/migrations/20261231090000_vao_ban.up.sql) sở hữu. Mệnh đề: `quality/invariants.md` `I-004`, `I-007`, `I-009`, `I-014`, `I-049`.

## Ý định

| Bảng | Ý định |
|---|---|
| `sales_order_seating` | Một dòng một lần quầy chuyển đơn ngoài bàn thành lượt gọi ở bàn: đơn cũ, đơn mới, ai bấm, lúc nào; chỉ thêm |

Đơn cũ không đổi chủ: nó vẫn đứng ngoài mọi phiên và sang `cancelled`. Lượt mới là một đơn quầy như mọi đơn quầy khác. Bảng nối là chỗ duy nhất biết hai đơn ấy là cùng một
lần đặt, nên câu nào cần biết điều đó thì đọc bảng này, không suy từ số điện thoại hay từ giờ.

Mỗi đơn đứng ở mỗi vế nhiều nhất một lần. Ba khoá ngoại giữ hình của hai vế, cùng cách với `id_if_standalone`: mỗi khoá trỏ tới một cột tự tính, chỉ có giá trị khi đơn đúng loại.
`sales_order.id_if_in_session` là cột mới cho vế *lượt mới thuộc một phiên*. Vế *đơn cũ đã huỷ* xét lúc COMMIT, vì dòng nối phải có trước lúc huỷ. Khoá ấy còn giữ về sau: đơn đã
chuyển thì không sống lại được.

## Ba chỗ đọc bảng nối

- Trigger `sales_order_callback_listing` bỏ qua đơn đã có dòng nối: khách đang ngồi ăn thì không phải gọi lại (`I-049`).
- `table_session_arrived_at` và `sales_order_arrived_at` lấy giờ đặt của đơn cũ làm giờ khách tới, chỉ khi đơn cũ đặt cùng ngày bán với lúc chuyển. `created_at` của lượt mới vẫn là
  lúc chuyển.
- Hai phép đếm đơn huỷ ở tổng kết bỏ qua đơn đã chuyển: quán không mất khách.

## Quyền, đường lùi

`shop_app` chỉ đọc và thêm. Lùi khoá bảng và từ chối khi còn một lần chuyển; không còn thì trả ba hàm về thân cũ, bỏ bảng và bỏ cột.

`db/tests/i007_seated_order.sql` giữ các điều trên; câu `I-004/11`, `I-007/4`, `I-009/5`, `I-014/10`, `I-049/3` đọc lại dữ liệu thật.
