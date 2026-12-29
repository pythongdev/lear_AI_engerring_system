# Lược đồ ai làm được trạm nào

TKY-22 · thi công theo ADR-187 điểm 8 (2026-12-28, Claude Code). Lời quán: `master_plan/shop-facts.md` §8.7 (`C34`). Tên, kiểu và ràng buộc do
[migration](../../../db/migrations/20261229140000_tram_lam_duoc.up.sql) sở hữu.

## Chỗ cất

| Bảng | Ý định |
|---|---|
| `station_skill` | Một dấu chủ quán tick *người này làm được trạm này*: người làm, mã trạm, ai tick lúc nào, cặp ẩn |

Năm mã trạm là đúng năm mã của `station_job` (`05-luoc-do-san-xuat.md`), không mở danh sách thứ hai.

**Mỗi người mỗi trạm nhiều nhất một dấu còn tính** (chỉ mục duy nhất trên dòng chưa ẩn), nên đếm dấu của một trạm là đếm người. Bỏ tick là ẩn dòng; tick lại là một dòng mới, nên biết được ai từng làm được
việc gì từ lúc nào.

Dấu nói về khả năng, không nói hôm nay ai đứng trạm nào: việc ấy là phân công của phiên trạm. Không có mức giỏi hay kém, vì chủ quán chỉ cần biết có người thay hay không.

## Ai đọc, ai ghi

Chỉ chủ quán. Trang Nhân viên đọc dấu của từng người để tick; trang Tổng kết chỉ nhận **số người** của mỗi trạm, không tên, không mã người (ADR-187 điểm 8).

## Quyền, vết, đường lùi

Vai ghi có SELECT, INSERT, và UPDATE đúng cặp ẩn. `record_revision_capture` giữ vết lần ẩn (`QD-52`); lần tick có người và lúc ngay trên dòng.
Down khoá bảng, từ chối khi còn dấu nào kể cả dấu đã ẩn; rỗng mới gỡ.

`db/tests/tky22_station_skill.sql` giữ dấu không trùng, mã trạm, cặp ẩn và quyền ghi.
