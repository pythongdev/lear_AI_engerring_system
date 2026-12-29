# Mục lục sổ việc

Mô tả dài của mỗi việc nằm ở file nào, và kế hoạch nào giữ thứ tự, mức, cổng của lane ấy. Tách khỏi `CLAUDE.md` §2
ngày 2026-12-23 (T-537, ADR-179), vì danh sách này dài thêm theo từng lane còn `CLAUDE.md` thì nạp vào mọi phiên.

**Trạng thái không nằm ở đây.** Trạng thái của mọi việc (*Ready* · *In Progress* · *Done*) chỉ ở `work/backlog.md`;
file của lane chỉ giữ mô tả, Acceptance và ghi chú bàn giao. Mở một lane mới có file riêng thì thêm một dòng vào bảng
này trong cùng thay đổi. Lane đã xong thì file chuyển vào `work/backlog_done/` và dòng ở đây đổi theo.

| Mã | Lane | File mô tả | Kế hoạch, hoặc nơi mở lane |
|---|---|---|---|
| `T` · `BA` · `DOC` · `TKK` | việc lẻ, không có file riêng | `work/backlog.md`, xong thì `work/backlog_archive.md` | T-086 |
| `P1-01`…`P1-14` | pha 1, thiết kế hệ thống | `work/backlog_done/backlog_SD.md` | ADR-034 |
| `P2-01`…`P2-14` | pha 2, database | `work/backlog_done/backlog_DB.md` | `master_plan/DB_master_plan_banh_cuon_ba_thanh.md` (ADR-049) |
| `P2A-01`…`P2A-16` | lược đồ admin | `work/backlog_done/backlog_AD_DB.md` | `master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md` (ADR-068) |
| `P3-01`…`P3-14` | pha 3, backend | `work/backlog_done/backlog_BE.md` | `master_plan/BE_master_plan_banh_cuon_ba_thanh.md` (ADR-076) |
| `P3A-01`…`P3A-11` | backend admin | `work/backlog_done/backlog_AD_BE.md` | `master_plan/AD_BE_master_plan_banh_cuon_ba_thanh.md` (ADR-110) |
| `P4-01`…`P4-12` | pha 4, frontend | `work/backlog_FE.md` | `master_plan/FE_master_plan_banh_cuon_ba_thanh.md` (ADR-101) |
| `P4A-01`…`P4A-11` | FE admin | `work/backlog_done/backlog_FE_AD.md` | ADR-103 |
| `ADM-01`…`ADM-53` | mảng admin, nghiệp vụ | `work/backlog_done/backlog_AD.md`; câu hỏi và lời chủ quán: `work/backlog_done/admin-questions.md` | ADR-036 |
| `CHAT-01`…`CHAT-35` | chat với app | `work/backlog_CHAT.md` | `master_plan/CHAT_master_plan_banh_cuon_ba_thanh.md` (T-283, ADR-136) |
| `YT-01`…`YT-07` | trang Yêu thích, bản đầu | `work/backlog_done/backlog_YT.md` | T-348 |
| `YEUTHICH-01`…`YEUTHICH-10` | sửa trang Món yêu thích theo bản thiết kế | `work/backlog_mon_yeu_thich.md` | T-426 |
| `YEUTHICHMOI-01`…`YEUTHICHMOI-14` | trang Yêu thích làm lại, `/khach/yeu-thich` | `work/backlog_done/backlog-yeu-thich-moi.md` | T-513 |
| `KC-01`…`KC-19` | trang Khoản chi | `work/backlog_done/backlog_KC.md` | T-363 |
| `TQ-01`…`TQ-14` | trang Tổng quan theo kỳ | `work/backlog_done/backlog_TQ.md` | T-389 |
| `TQG-01`…`TQG-10` | trang Tổng quan `/chu-quan`, bản thiết kế đầu | `work/backlog_done/backlog-tong-quan.md` | T-492 |
| `TQ3-01`…`TQ3-23` | trang Quản lý hôm nay làm lại theo bản thử Tổng quan v3 (đổi đích 2026-12-24, T-551) | `work/backlog_done/backlog-quan-ly-hom-nay-v3.md` (đóng 2026-12-25) | T-531 |
| `HNG-01`…`HNG-10` | trang Quản lý hôm nay gom còn sáu khối có Ẩn/Hiện | `work/backlog_done/backlog-quan-ly-hom-nay-gon.md` (đóng 2026-12-26) | T-571 (ADR-184) |
| `TKY-01`…`TKY-25` | trang Tổng kết theo Ngày, Tuần, Tháng, Năm, nhìn từ sáu góc | `work/backlog_done/backlog-tong-ket-ky.md` (đóng 2026-12-29) | T-575, T-578 (ADR-186, ADR-187) |
| `VDB-01`…`VDB-20` | vòng đời một bàn: trang Vận hành theo năm bước, hàng chờ, trang gọi món QR | `work/backlog-vong-doi-ban.md` | T-584 (ADR-188) |
| `DTN-01`…`DTN-10` | bài học theo vị trí, trang Đào tạo và trang Nhân viên làm lại | `work/backlog-dao-tao.md` | T-587 (ADR-189) |
| `SMN-01`…`SMN-19` | bốn trang soạn menu của chủ quán: Sản phẩm, Combo, Topping, Menu & giá | `work/backlog-soan-menu.md` | T-593 (ADR-190) |
| `NV-01`…`NV-16` | trang Nhân viên | `work/backlog_done/backlog_NV.md` | T-394 |
| `NV2-01`…`NV2-09` | trang Nhân viên làm lại theo bản thử v2 | `work/backlog_done/backlog-nhan-vien-v2.md` | T-527 |
| `QR-01`…`QR-17` | trang gọi món QR `/ban/[ma]` | `work/backlog_done/backlog-qr.md` | T-427 |
| `VH-01`…`VH-24` | trang Vận hành `/chu-quan/van-hanh` | `work/backlog_done/backlog-van-hanh.md` | T-429, đợt hai T-443 |
| `VH3-01`…`VH3-11` | trang Vận hành làm lại theo bản thử v3 | `work/backlog_done/backlog-van-hanh-v3.md` | T-526 |
| `DKL-01`…`DKL-10` | trang theo dõi đơn khách `/khach/don` | `work/backlog_done/backlog-don-khach-luot.md` | T-440 |
| `QLN-01`…`QLN-17` | trang *Quản lý hôm nay* của chủ quán | `work/backlog_done/backlog-quan-ly-ngay.md` | T-460 |
