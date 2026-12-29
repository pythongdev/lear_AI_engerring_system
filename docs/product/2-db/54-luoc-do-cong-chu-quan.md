# Lược đồ cờ công của chủ quán

TKY-23 · thi công theo ADR-187 điểm 2 (2026-12-28, Claude Code). Lời quán: `master_plan/shop-facts.md` §8.10. Tên, kiểu và ràng buộc do
[migration](../../../db/migrations/20261229150000_cong_chu_quan.up.sql) sở hữu.

## Chỗ cất

| Bảng | Ý định |
|---|---|
| `expense_category` | Thêm một cờ: loại chi này là công của chủ quán, một khoản trừ trên sổ mà tiền không rời tay chủ quán |

Mọi khoản chi của loại mang cờ vẫn trừ vào lãi như loại khác. Cờ chỉ đổi hai câu trả lời: lãi có thành tiền trong tay không, và tiền đã chi ra trong kỳ.

Loại mang cờ không được trả từ két và không theo dõi lượng nhập. Khoản của loại ấy không ghi là mua nợ: chủ quán không nợ chính mình *(chọn của Claude)*. Loại còn khoản mua nợ chưa xoá thì chưa bật được cờ (cửa kiểm, 2026-12-28).
Bật hay tắt cờ đổi câu trả lời của cả các kỳ đã qua, vì cờ nói bản chất của loại chi chứ không nói một thời điểm.

## Quyền, vết, đường lùi

Cờ có cửa ghi riêng, chỉ chủ quán, bắt buộc lý do; vai ghi có thêm UPDATE đúng cột ấy, vết do trigger sẵn có của bảng giữ (`QD-52`).
Down khoá bảng, từ chối khi còn loại nào mang cờ; không còn mới gỡ cột.

`db/tests/tky23_owner_wage.sql` giữ mặc định tắt, vết của lần bật và hai ràng buộc.
