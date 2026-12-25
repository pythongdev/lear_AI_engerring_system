# Lược đồ khoản trả theo tháng và khoản chia nhiều ngày

TQ3-20 · thi công theo ADR-182 điểm 5–7, nối tiếp [15-luoc-do-khoan-chi.md](15-luoc-do-khoan-chi.md). Lời quán: `master_plan/shop-facts.md` §8.6 điểm 14 · 16.
Tên, kiểu và ràng buộc do [migration](../../../db/migrations/20261225120000_khoan_thang_chia_ngay.up.sql) sở hữu.

## Chỗ cất và quyền

| Bảng · cột | Ý định |
|---|---|
| `expense_category.billed_monthly` | Loại trả theo tháng; mặc định tắt. Migration không bật cho loại nào: chủ quán bật qua cửa có lý do |
| `expense.bill_month` | Mùng 1 của tháng hoá đơn; rỗng là khoản không trả theo tháng, hoặc khoản cũ chưa ai khai tháng |
| `expense.spread_days` | Khoản chia cho mấy ngày kể từ `paid_date`, từ 1 tới 366; mặc định 1 |

Khoản cũ giữ tháng rỗng và chia 1 ngày: tháng của hoá đơn không đoán từ ngày chi. Một khoản không vừa mang tháng vừa chia ngày. Loại có theo dõi
lượng không bật được cờ tháng (CHECK), và khoản của nó không mang cách chia nào (trigger đọc `tracks_supply`, cờ không sửa được sau khi tạo). Vai ghi sửa được
đúng ba cột mới; hai bảng vẫn mang trigger vết sẵn có (`QD-52`), nên mỗi lần đổi đều có lý do và ảnh trước/sau.

Ba luật giữ ở cửa (tầng 3), không ở database, vì chúng phụ thuộc lúc ghi chứ không phải trạng thái: khoản **mới** của loại đang bật cờ phải mang tháng; loại không
bật cờ không nhận tháng mới; loại đang bật cờ không bỏ tháng đã ghi. Bật hay tắt cờ không tính lại khoản cũ, nên một khoản mang tháng ở loại đã tắt cờ là
trạng thái đúng. Tháng và số ngày chia không đổi ngày chi, nguồn tiền hay két (`I-021`), nên cửa đổi chúng không khoá ngày đã đối soát.

Số mỗi ngày và số cả tháng tính lúc đọc, không có chỗ cất (`I-025`); phép chia không mất đồng nào ở `PhanChia` của gói `khoanchi` (ADR-182 điểm 10).

## Đối chiếu và đường lùi

`db/tests/tq320_monthly_bill_and_spread_expense.sql` giữ tầng 1: mặc định, bật cờ không đụng khoản cũ, vết, từng câu sai bị từ chối đúng tên, quyền theo cột.
`I-029/3` đọc chuỗi vết qua hàm `chuoi_vet_dut` ở `db/reconcile/prelude.sql`. Hàm này sửa cùng lượt: ảnh cũ thiếu cột mới thì lấy giá trị từ ảnh trước của lần sửa kế
tiếp, để lần đầu đổi một cột thêm sau không bị đọc thành đứt chuỗi. Ngày mẫu của `db/reconcile/proof/baseline.sql` giữ ca ấy. Đổi lại, một lần đổi cách chia không vết trên khoản chỉ có vết cũ thì hàm không thấy. Mệnh đề *mỗi khoản chi vào lãi đúng một lần* cùng câu đối chiếu của nó thuộc `TQ3-21`.

Down khoá hai bảng, từ chối khi còn loại bật cờ, khoản mang tháng hay khoản chia hơn 1 ngày; không có thì gỡ trigger, hàm, chỉ mục, ràng buộc và ba cột.
