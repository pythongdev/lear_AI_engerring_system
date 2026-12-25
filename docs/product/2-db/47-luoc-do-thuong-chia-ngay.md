# Lược đồ số ngày chia của khoản thưởng

T-563 · thi công theo ADR-182 điểm 6, 7, nối tiếp [14-luoc-do-khoan-cua-nguoi.md](14-luoc-do-khoan-cua-nguoi.md). Lời quán: `master_plan/shop-facts.md` §8.6 điểm 15 · 16.
Tên, kiểu và ràng buộc do [migration](../../../db/migrations/20261225130000_thuong_chia_ngay.up.sql) sở hữu.

| Bảng · cột | Ý định |
|---|---|
| `holiday_bonus.spread_days` | Khoản chia cho mấy ngày kể từ `paid_date` khi tính lãi ngày, từ 1 tới 366; mặc định 1 |

Khoản cũ chia 1 ngày, tức tính hết vào ngày trả như trước khi có cột. Cột này không đổi ngày trả hay số tiền, nên két vẫn trừ cả khoản ở ngày trả (`I-021`,
`I-028`), và cửa sửa đổi được nó cả khi ngày trả đã đối soát. Vai ghi sửa được thêm đúng cột này; trigger vết sẵn có giữ ảnh trước, ảnh sau (`QD-52`).

Bằng chứng: `db/tests/t563_bonus_spread_days.sql`; danh sách cột đã duyệt ở `db/tests/i028_advance_and_bonus_name_a_worker.sql`. Chuỗi vết của khoản có từ trước cột
mới đọc bằng `I-028` qua hàm `chuoi_vet_dut`, đã sửa ở lát [46](46-luoc-do-khoan-thang-chia-ngay.md).

Down khoá bảng, từ chối khi còn khoản chia hơn 1 ngày; không có thì gỡ ràng buộc và cột.
