# Lược đồ thời tiết

QLN-03 · thi công theo ADR-162. Lời quán: `master_plan/shop-facts.md` §8.12 lượt ba. Tên, kiểu và ràng buộc do
[migration](../../../db/migrations/20261215120000_thoi_tiet.up.sql) sở hữu. Dòng đầu file migration ghi `ADR-161` — số cũ của ADR-162 trước
khi đổi (2026-12-16, T-506, vì số 161 đã thuộc ADR cửa gọi món QR); file đã vào `HEAD` nên không sửa (QC-05).

## Chỗ cất và quyền

| Bảng | Ý định |
|---|---|
| `weather_day` | Một dòng mỗi ngày bán: năm ô thời tiết chủ quán tick cho ngày mai và ghi thêm không bắt buộc |

Năm ô là năm cột cờ (`QC-04`), mặc định không tick; mã hợp đồng `nang · mua · ret · nom · gio_to` ứng với `sunny · rainy ·
cold · humid · strong_wind`. Ghi thêm là văn bản người đọc (`QD-60`), null hoặc có chữ, tối đa 200 ký tự. Khoá duy nhất
trên ngày bán: ghi lại cùng ngày sửa dòng cũ chứ không thêm dòng.

Vai ghi được SELECT, INSERT và chỉ UPDATE năm cờ, ghi thêm, người và lúc ghi; không cấp DELETE (QD-50). Trigger
`record_revision_capture` giữ vết mọi lần sửa (QD-52). Chỉ nhận ngày mai và chặn mã lạ, mã lặp là việc của cửa ghi (tầng 3).

## Đối chiếu và đường lùi

`db/tests/qln03_weather_day.sql` giữ tầng 1: ghi qua vai ghi mang người của phiên, ghi thêm rỗng hay quá dài bị từ chối,
một dòng mỗi ngày, sửa để lại đúng một vết, vai ghi không đổi được ngày hay xoá. Lát không thêm bất biến `I-0xx`: không có
tiền hay phép cộng nào dựa trên bảng này.

Down khoá bảng và từ chối khi còn dòng. Khi rỗng mới gỡ trigger vết và bảng; không gỡ hàm vết dùng chung.
