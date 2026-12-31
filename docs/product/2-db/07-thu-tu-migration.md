<a id="top"></a>
# Thứ tự migration và đường lùi

Pha 2 · bước `P2-09` · viết 2026-09-29 (Claude Code). Quyết định: `docs/decisions.md` **ADR-065**.

**File này sở hữu:** thứ tự các bước migration và bước nào đứng trên bước nào · luật của **đường
lùi** (mỗi bước xuôi một bước lùi, và khoá chặn) · cách gỡ một lệnh migration hỏng · cách dựng lại
lược đồ từ số không · chỗ chứng minh từng điều ấy chạy thật.

**File này KHÔNG sở hữu:**
- **tên bảng, tên cột, kiểu, ràng buộc** — file migration thắng (**ADR-053** luật 2); file lát giữ
  ý định. Bảng ở §1 nhắc tên bảng để nói thứ tự, không chép gì khác;
- **công cụ, thư mục, khuôn tên file** — [`10-quy-uoc-code.md`](10-quy-uoc-code.md) `QC-05`;
- **sao lưu và phục hồi dữ liệu bán hàng** — yêu cầu **YC-21** ở
  [`04-yeu-cau-du-lieu.md`](../1-system-design/04-yeu-cau-du-lieu.md) §8 (**ADR-057**), cơ chế và
  nghiệm thu ở pha 5 qua **T-109** (`work/backlog.md`). §5 nói vì sao file này không thay được nó.

---

## 1. Thứ tự dựng — theo tên file

Công cụ chạy các bước theo **tên file**, tức theo mốc giờ ở đầu tên (`QC-05`). Thứ tự dưới đây là
thứ tự ấy; cột *đứng trên* nói bước nào phải có trước, vì bước sau thêm cột, khoá ngoại hay ràng
buộc vào bảng của nó. Dựng lại từ số không là chạy đủ các bước trong bảng này, từ trên xuống; lùi là đi
ngược từ dưới lên, **từng bước một**.

| # | File (`db/migrations/`, bỏ đuôi) | Lát | Dựng gì | Đứng trên |
|:--:|---|---|---|---|
| 1 | `20260927120000_ban_hang_loi` | `P2-04` | năm bảng lõi: `dining_table` · `table_session` · `table_session_member` · `sales_order` · `order_line` | — |
| 2 | `20260927140000_menu_gia` | `P2-05` | bảy bảng menu và tuỳ chọn, hai bảng ảnh chụp (`order_line_component` · `order_line_option`), cột giá và món trên dòng đơn | 1 |
| 3 | `20260928090000_lien_he_don_mang_di` | `T-111` | cột liên hệ và cách trao hàng trên đơn | 1 |
| 4 | `20260928100000_dau_lan_gui` | `T-116` | dấu lần gửi trên đơn | 1 |
| 5 | `20260928110000_ma_qr_ban` | `T-114` | `qr_code`, cửa cấp mã, mã đã mang trên lượt gọi | 1 |
| 6 | `20260928120000_duong_tien` | `P2-06` | bảy bảng tiền, từ `bill` tới `opening_float_line`; cột tự tính trên phiên và đơn để hoá đơn trỏ vào | 1 |
| 7 | `20260928130000_san_xuat_theo_me` | `P2-07` | năm bảng sản xuất, từ `menu_component_station` tới `station_job_transfer` | 1 · 2 |
| 8 | `20260928140000_nguoi_va_vet` | `P2-08` | `person` · `counter_duty` · `paper_ledger` · `record_revision`; cột *ai bấm* trên bảng của bước 5 · 6 · 7; trigger vết trên **mọi** bảng | 5 · 6 · 7 |
| 9 | `20260930100000_so_nguyen_lieu` | `P2A-02` | `supply_item` · `supply_day_entry` và trigger vết của chúng | 8 |
| 10 | `20260930110000_cham_cong` | `P2A-03` | `attendance_day` và trigger vết; vai ghi tick và huỷ được một ô, không sửa người hay ngày, không xoá | 8 |
| 11 | `20260930120000_khoan_cua_nguoi` | `P2A-04` | `staff_advance` · `holiday_bonus` và trigger vết; vai ghi chỉ sửa người nhận, số tiền và ngày | 8 |
| 12 | `20261001120000_tra_no_dan` | `T-126` | hai cột còn thiếu và chuỗi từng lần trả trên `debt_collection` (**ADR-075**, lời đóng `U-063`) | 6 · 8 |
| 13 | `20261001130000_banh_lam_sai` | `T-127` | `wrong_make_note` và trigger vết; cột tự tính `sales_order.id_if_cancelled`; khoá duy nhất `station_job_id_order_key` (**ADR-077**) | 1 · 7 · 8 |
| 14 | `20261001140000_khoang_chan_tao_don` | `T-132` | `order_intake_pause` · `shop_blind_spell` và trigger vết; vai ghi chỉ khép được một khoảng, không dời lúc bắt đầu, không xoá (**ADR-078**, `YC-34`, **F-050**) | 8 |
| 15 | `20261001150000_dem_ket_doi_soat` | `T-133` | `cash_count` · `cash_count_line` · `reconciled_day` và trigger vết; dấu đối soát xong khoá ngoại về số đếm và tiền đầu két, vai ghi không sửa, không xoá dấu (**ADR-079**, **F-048**) | 6 · 8 |
| 16 | `20261005120000_khoa_so_dem_ngay_da_ky` | `T-134` | khoá ghi số đếm và tiền đầu két của ngày đã ký với mọi vai; dấu không đứng trên dòng đầu không có dòng mệnh giá (**ADR-080**, **F-056** · **F-057**) | 6 · 15 |
| 17 | `20261005130000_vet_them_dong_con` | `T-137` | trigger `record_revision_capture_added_line` trên `order_line` · `menu_item_component` · `opening_float_line`: thêm một dòng con vào bản ghi đã có, có khai lý do, để lại vết trên bản ghi cha (**ADR-081**, **F-047**) | 1 · 2 · 6 · 8 |
| 18 | `20261006120000_ten_loi_tu_choi_trigger` | `P3-04` | thay thân `cash_day_reconciled_guard()` · `reconciled_day_nonempty_guard()`: mười lời từ chối của trigger mang tên `QC-10` qua `USING CONSTRAINT`, cùng điều kiện, cùng mã lỗi, cùng câu (**ADR-084**, **F-058**) | 16 |
| 19 | `20261009140000_no_don_le_va_doi_soat` | `T-140` | bill.debt_note và hai check; reconciled_day.gap_vnd · gap_explanation và check ngày lệch có giải thích (ADR-089 Sửa đổi) | 6 · 15 |
| 20 | `20261010120000_vet_che_do_nghiem` | `T-138` | vết cập nhật **chế độ nghiêm**: thay thân `record_revision_capture()` · `record_revision_capture_added_line()` — sửa hay thêm dòng con không khai lý do ⇒ `record_revision_reason_declared_check`, một ngoại lệ hẹp cho lượt gọi thêm của khách QR; `qr_code_issue()` tự khai lý do; cột `table_session_member.person_id` và trigger ghép bàn phải có người (**ADR-092**, **F-046**) | 1 · 5 · 8 · 17 |
| 21 | `20261011120000_mac_dinh_lua_chon` | `T-169` | cờ `menu_option.is_default` và khoá duy nhất `menu_option_one_default_per_group_key`: mặc định của nhóm tuỳ chọn thành dữ liệu, mỗi nhóm nhiều nhất một (**ADR-094**, đóng **F-059**) | 2 |
| 22 | `20261012120000_mo_lai_so_dem` | `T-146` | `reconciled_day_reopening`, chuỗi dấu và khoá số đếm theo dấu đang đứng (ADR-096) | 15 · 18 · 19 |
| 23 | `20261013120000_giam_gia_ca_don` | `T-175` | Hai cột giảm giá trên `bill`, tổng phần trả cộng giảm bằng tổng dòng (ADR-098) | 4 |
| 24 | `20261014140000_giao_viec` | `P2A-11` | `assigned_task` · `assigned_task_mark` và trigger vết; vai ghi sửa nội dung, người nhận, dấu ẩn; sự kiện chỉ thêm; lùi chặn khi một trong hai bảng có dòng, gỡ sự kiện trước | 8 · 20 |
| 25 | `20261014150000_dao_tao` | `P2A-12` | `assigned_task_guide` · `training_record` và trigger vết; vai ghi chỉ sửa nội dung và dấu ẩn; khoá chặn từ chối lùi khi một trong hai bảng có dòng, gỡ ghi nhận rồi hướng dẫn | 8 · 20 · 24 |
| 26 | `20261014160000_danh_muc_combo` | `P2A-13` | `menu_category` · `menu_item_category` · `menu_combo` · `menu_combo_item`, trigger vết và kiểm combo có món hoãn tới cuối giao dịch; khoá chặn từ chối lùi khi bất kỳ bảng nào có dòng; gỡ trigger ràng buộc và hàm, rồi thành phần combo, combo, xếp món, danh mục | 2 · 8 · 20 |
| 27 | `20261014170000_tai_khoan` | `P2A-14` | `account` · `account_password` · `login_session` · `password_reset`; trigger nghiệp vụ và vết; lùi chặn nếu một bảng có dòng, gỡ mã và phiên, mật khẩu, tài khoản rồi hàm | 8 · 20 |
| 28 | `20261014180000_khoan_chi` | `P2A-05` | `expense_category` · `expense`, nguồn trên loại bất biến với vai ghi; trigger vết nghiêm; lùi chặn khi một trong hai bảng có dòng, gỡ khoản trước loại (ADR-106) | 8 · 20 |
| 29 | `20261015120000_ban_combo` | `T-193` | `menu_combo_item_option_surcharge` và trigger vết, kiểm lựa chọn thuộc nhóm món mang; `order_line` thêm dòng combo và dòng suất con (`menu_combo_id`, `parent_order_line_id`, hai cột sinh ra, khoá ngoại về cha cùng đơn và cùng dấu đem về, trigger hoãn *ít nhất một dòng con*), `order_line_option` chặn lựa chọn trên dòng combo; lùi chặn khi có mức hay dòng combo/dòng con, trả hai NOT NULL (ADR-117) | 2 · 8 · 20 · 26 |
| 30 | `20261015130000_ti_le_nhac_nguyen_lieu` | `T-186` · `P3A-08` | `supply_item.reminder_ratio`, mặc định cho cả dòng cũ; ràng buộc tỉ phần hữu hạn. Lùi chặn khi có bất kỳ dòng danh mục nào, kể cả giá trị mặc định; bảng rỗng thì gỡ cột và ràng buộc kèm theo | 9 |
| 31 | `20261018120000_so_toi_thieu` | `T-199` | `daily_minimum`, hai số nguyên dương duy nhất theo ngày và trigger vết; vai ghi chỉ sửa hai số, không xoá; lùi chặn khi bảng có dòng, rỗng thì gỡ trigger và bảng (ADR-118 theo phiếu Claude 2026-10-18) | 8 · 20 |
| 32 | `20261019120000_so_nguoi_dang_lam` | `T-197` | `workers_present_declaration`, mỗi lần POS khai một dòng, số nguyên dương, người khai bắt buộc, trigger vết; vai ghi chỉ thêm, không sửa không xoá; lùi chặn khi bảng có dòng, rỗng thì gỡ trigger và bảng (ADR-121) | 8 · 20 |
| 33 | `20261019130000_huy_cham_cong_nghiem` | `T-141` | huỷ ô chấm công: `attendance_day_cancel_note_required_check` (có huỷ thì có ghi chú) và trigger `attendance_day_cancelled_by_owner_trg` (người huỷ là chủ quán, tên từ chối `attendance_day_cancelled_by_owner_check`) — U-071; lùi chặn khi đã có ô huỷ, rỗng thì gỡ CHECK và trigger | 10 |
| 34 | `20261019140000_an_lua_chon` | `T-210` | `menu_option.hidden_at` · `hidden_by_person_id` và ba ràng buộc ẩn — topping ẩn · bật lại (§8.9); lùi chặn khi còn lựa chọn đang ẩn, rỗng thì gỡ hai cột | 2 · 21 |
| 35 | `20261022120000_huy_viec_khi_dong_phien` | `T-227` | `station_job.status` thêm cancelled · discarded; khoá hai chiều mục mẻ giữ cả discarded; trigger từ chối lùi mẻ có phần discarded. Lùi migration chặn khi có một trong hai trạng thái mới, nếu không thì trả miền cũ và khoá cũ (ADR-125) | 7 · 13 |
| 36 | `20261024120000_han_giao_viec` | `T-246` | `assigned_task.due_at` ngày giờ có múi giờ, nullable cho lịch sử, quyền UPDATE đúng cột; lùi chặn khi có bất kỳ hạn nào đã nhập rồi gỡ quyền/cột (ADR-127) | 24 |
| 37 | `20261024140000_khoan_chi_chi_tiet` | `T-248` | Khoản con, FK ghép và dấu xoá có vết; lùi chặn khi có khoản con/liên kết/dấu xoá, giữ lịch sử | 28, 36 |
| 38 | `20261027120000_tai_khoan_khach` | `T-263` | `account.phone`, email/username tuỳ chọn; bốn bảng khách tách người làm; liên kết đơn web bất biến sau tạo. Lùi từ chối nếu account thiếu email/username, có phone, hoặc customer_account có dòng; gỡ trigger/hàm/CHECK/FK/cột liên kết đơn trước, rồi bảng con trước bảng khách, trả account về hình cũ | 27 · 8 · 20 |
| 39 | `20261028090000_vet_cua_khach` | `T-264` | `record_revision.person_id` được rỗng chỉ cho bốn bảng `customer_*` (ADR-131 sửa đổi 2026-10-28). Lùi từ chối nếu đã có vết người sửa rỗng | 38 |
| 40 | `20261028120000_khach_google` | `T-267` | `customer_google_identity`, liên kết Google chỉ thêm; lùi khoá bảng và từ chối khi đã có dòng (`customer_google_identity_rollback_check`) | 39 |
| 41 | `20261029120000_xac_nhan_gmail` | `T-270` | `customer_email_verification` và Gmail chờ; lùi khoá hai bảng, từ chối khi có mã hoặc pending_email; trả quyền và hai CHECK về bước trước | 40 |
| 42 | `20261103120000_hop_tin` | `CHAT-12` | `station_message` chỉ thêm, trigger vết; lùi khoá bảng, từ chối khi còn tin, rỗng mới gỡ trigger và bảng cùng sequence/quyền (ADR-137, I-038) | 41 |
| 43 | `20261104120000_bao_nghi` | `CHAT-30` | `leave_notice`, trigger luật/dấu/vết và chặn hai chiều với `attendance_day` dùng chung khoá người/ngày; lùi khoá bảng, từ chối khi còn báo nghỉ, rỗng mới gỡ trigger trên ô công, hàm riêng và bảng cùng sequence/quyền (ADR-138, I-039) | 10 · 20 · 33 · 42 |
| 44 | `20261104180000_so_goi_model` | `CHAT-35` | `model_call`, trigger giữ trần tháng/ngày, chốt một lần và vết; quyền ghi theo cột; lùi khoá bảng, từ chối khi còn lần gọi, rỗng mới gỡ trigger, hàm riêng và bảng cùng sequence/quyền (ADR-139, I-040) | 20 · 43 |
| 45 | `20261117120000_chi_muc_duong_doc` | `T-340` | Bảy chỉ mục không duy nhất phục vụ đường đọc trên `record_revision` · `sales_order` · `order_line` · `station_job` · `bill`; lý do và lưu ý vận hành ở file migration; lùi gỡ bảy chỉ mục theo thứ tự ngược, không cần khoá chặn vì không cất dữ liệu đã ghi | 1 · 6 · 7 · 8 |
| 46 | `20261119100000_anh_san_pham` | `T-307` | thêm `menu_item.image_code` trỏ tệp ảnh món trong kho bền vững; lùi từ chối khi còn món đã gắn ảnh, chỉ gỡ cột khi rỗng | 3 · 45 |
| 47 | `20261120100000_khoa_sua_dong_don` | `T-341` | thu quyền UPDATE của `shop_app` trên `order_line` · `order_line_option` vì hai luật I-034 chỉ xét lúc INSERT; lùi cấp lại đúng quyền UPDATE trên hai bảng, không gỡ dữ liệu | 1 · 2 · 29 |
| 48 | `20261120110000_ngay_ban_khop_moc` | `T-342` | bốn ràng buộc kiểm buộc ngày bán khớp mốc tính tiền theo múi giờ quán trên `bill` · `debt_collection` · `prepayment` · `refund` (QD-31, ADR-146); lùi gỡ bốn ràng buộc theo thứ tự ngược | 6 |
| 49 | `20261121090000_yeu_thich` | `YT-03` | `customer_favourite_set` · `customer_favourite_line` · `customer_favourite_line_option`: bộ, dòng món/combo hai tầng và lựa chọn của khách; giới hạn đếm dưới khoá khách, gỡ một lần, quyền sửa theo cột và vết người sửa rỗng (ADR-145). Lùi khoá cả ba bảng, từ chối khi có dòng kể cả đã gỡ; rỗng thì trả miền người sửa vết, gỡ trigger/hàm và bảng con trước cha | 2 · 8 · 26 · 38 · 44 · 45 |
| 50 | `20261122120000_gop_kho_khoan_chi` | `KC-02` | `expense_category` · `expense_item` · `supply_item` · `expense`: cờ theo dõi lượng trên mục, khoản con nối đúng một thứ của sổ, một tên và cùng trạng thái ngừng (trigger kiểm hoãn), khoá sổ lượng của thứ đã ngừng, ngày nhập, khoá ngoại khoản chi kiểm hoãn cho chuyển mục (ADR-147). Lùi khoá bốn bảng và từ chối khi đã có cờ bật, nối, dấu ngừng hay ngày nhập. |
| 51 | `20261123120000_khoa_ngay_so_dem` | `T-343` | hai trigger giữ số đếm và ký ngày lấy khoá tư vấn chung/riêng `(309, ngày − 2000-01-01)` theo thứ tự ngày tăng dần trước khi đọc dữ liệu (ADR-080, Sửa đổi 2026-11-23); lùi trả đúng hai thân hàm cũ, không gỡ dữ liệu | 16 · 18 · 22 |
| 52 | `20261124100000_combo_cap_nhat` | `T-315` | `menu_combo_item.retired_at`, chỉ một dòng còn dùng mỗi món, trigger hoãn giữ combo không rỗng và trigger vết thêm món vào combo đã có; lùi từ chối khi đã rút thành phần, rỗng mới trả khoá duy nhất và quyền cũ | 26 · 51 |
| 53 | `20261124110000_anh_combo` | `T-315` | thêm `menu_combo.image_code`, CHECK khoá tệp ảnh; lùi khoá bảng, từ chối khi còn ảnh đang dùng, rỗng mới gỡ cột | 52 |
| 54 | `20261201120000_so_ngay_muon_du` | `TQ-03` | thêm `supply_item.target_days`, CHECK số ngày dương, quyền UPDATE theo cột và dùng trigger vết sẵn có (ADR-149 điểm 7); lùi khoá bảng, từ chối khi còn số đã đặt, toàn NULL mới thu quyền, gỡ ràng buộc và cột | 9 · 20 · 53 |
| 55 | `20261204120000_gio_den_ngay_bat_dau` | `NV-03` | thêm giờ đến tuỳ chọn trên `attendance_day` và ngày bắt đầu trên `person` (ADR-150 điểm 1–2); giữ quyền UPDATE ba dấu huỷ của ô công, ngày bắt đầu dùng quyền UPDATE sẵn có của người; lùi khoá cả hai bảng, từ chối khi một trong hai cột còn giá trị, rỗng mới gỡ cột | 8 · 10 |
| 56 | `20261204130000_danh_gia_ghi_chu` | `NV-04` | `staff_review` · `staff_note`: đánh giá một dòng sống mỗi người mỗi kỳ, sổ ghi chú chỉ thêm/ẩn; quyền UPDATE theo cột và trigger vết (ADR-150 điểm 3–4). Lùi khoá cả hai bảng, từ chối khi có dòng kể cả đã ẩn; rỗng mới gỡ trigger và bảng cùng sequence/quyền/chỉ mục | 8 · 20 |
| 57 | `20261209120000_chi_muc_khoa_ngoai` | `T-422` | Chín chỉ mục không duy nhất cho khoá ngoại mà backend dùng để tìm dòng con: `expense` theo khoản con và theo loại, `login_session` · `customer_session` theo tài khoản (từng phần, chỉ phiên đang mở), `customer_favourite_line` · `customer_favourite_set` theo khách, `assigned_task` theo người nhận, `assigned_task_mark` · `assigned_task_guide` theo việc; lý do, câu đọc và lưu ý vận hành ở file migration; lùi gỡ chín chỉ mục theo thứ tự ngược, không cần khoá chặn vì không cất dữ liệu đã ghi | 24 · 25 · 27 · 28 · 37 · 38 · 49 |
| 58 | `20261210120000_tran_do_dai_chu` | `T-432` | 43 trần độ dài theo sáu nhóm trên chữ người gõ (ADR-155, QD-62); lùi gỡ 43 ràng buộc theo thứ tự ngược, không cần khoá chặn vì ràng buộc không cất dữ liệu | 1 · 2 · 3 · 6 · 8 · 9 · 10 · 13 · 15 · 19 · 22 · 23 · 24 · 25 · 26 · 27 · 28 · 37 · 38 · 41 · 56 |
| 59 | `20261211120000_tai_khoan_khach_doi_xoa_so_dia_chi` | `TKK-01` | `customer_account` thêm dấu đã xoá (`deleted_at` · `deleted_phone` · `deleted_email`, CHECK hình, trigger đóng băng dòng đã xoá, quyền UPDATE `phone`), lý do khép phiên `xoa_tai_khoan`, `customer_google_identity.released_at` ghi một lần với chỉ mục duy nhất `sub` chỉ trên dòng chưa nhả, bảng `deleted_customer_ack` chỉ thêm, bảng `customer_delivery_address` (trần 5 khoá-rồi-đếm, một mặc định, bỏ một lần, quyền theo cột, vết); chép bộ `delivery_*` thành địa chỉ mặc định *Nhà* (ADR-156). Lùi khoá năm bảng, từ chối khi có tài khoản đã xoá, phiên khép vì xoá, `sub` đã nhả, dòng *đã biết* hay địa chỉ nào (`customer_delivery_address_rollback_check`) — kể cả địa chỉ do chính bước xuôi chép; rỗng thì trả miền người sửa vết, `UNIQUE` thường cho `sub` và gỡ cột, bảng | 8 · 38 · 40 · 41 · 49 · 58 |
| 60 | `20261213120000_don_gap` | `T-446` | `sales_order_urgency` giữ lịch sử dấu gấp, chỉ mục một dấu sống mỗi đơn, hai chỉ mục khoá ngoại người, trigger trạng thái · bỏ một lần · vết và hàm khoá chung (ADR-158 điểm 1 · 3). Lùi khoá bảng, từ chối khi có bất kỳ dòng nào; bảng rỗng thì gỡ trigger, hàm, kiểu, bảng | 1 · 8 |
| 61 | `20261213130000_goi_lai_don_web` | `T-461` | `sales_order_callback`: một dòng mỗi đơn web bị bỏ, trigger thêm khi `sales_order` vừa vào `cancelled`, bộ ba lúc gọi chỉ ghi một lần, quyền UPDATE theo cột và trigger vết (ADR-159 điểm 1–2). Lùi khoá `sales_order` và bảng gọi lại, từ chối khi bảng có dòng; rỗng mới gỡ trigger, hàm và bảng | 1 · 8 |
| 62 | `20261214120000_tin_gio_den` | `QLN-02` | `arrival_notice` giữ mọi tin giờ đến, chỉ mục một tin hiệu lực mỗi người mỗi ngày làm, bốn chỉ mục đọc và khoá ngoại người, trigger chặn sửa xác nhận · mốc thay và xác nhận tin đã bị thay, vết (ADR-160 điểm 1 · 2). Lùi khoá bảng, từ chối khi có bất kỳ dòng nào; bảng rỗng thì gỡ trigger, hàm, bảng | 1 · 8 |
| 63 | `20261215120000_thoi_tiet` | `QLN-03` | `weather_day` giữ một dòng mỗi ngày bán: năm cột cờ thời tiết, ghi thêm, người và lúc ghi; khoá duy nhất ngày bán, khoá ngoại người, vết (ADR-162 điểm 1 · 2). Lùi khoá bảng, từ chối khi có bất kỳ dòng nào; bảng rỗng thì gỡ trigger và bảng | 1 · 8 |
| 64 | `20261216120000_nhac_nhanh` | `QLN-04` | `quick_reminder` giữ câu nhắc chủ quán soạn (sửa chữ và ẩn có vết, không xoá); `quick_reminder_send` giữ một dòng mỗi lần bấm gửi, dấu duy nhất. Lùi khi cả hai bảng rỗng. |
| 65 | `20261216140000_ghi_nhanh` | `QLN-05` | `quick_note` giữ ghi nhanh của chủ quán: chữ, ngày bán lúc ghi (buộc khớp `created_at` theo múi giờ quán), cặp xong và cặp ẩn sửa có vết, không sửa chữ, không xoá (ADR-164 điểm 1–4). Lùi khoá bảng, từ chối khi có bất kỳ dòng nào; bảng rỗng thì gỡ trigger và bảng | 1 · 8 |
| 66 | `20261217120000_tien_cong` | `QLN-06` | `person.pay_rhythm_code` (nhịp trả `theo_ngay` · `theo_thang`, chủ quán không có) và `wage_entry`: một dòng mỗi kỳ chủ quán điền tiền công, số > 0, kỳ tuần mang thứ Bảy, chỉ mục một dòng sống mỗi người mỗi kỳ, trigger người làm và dòng đã bỏ không đổi, vết (ADR-166, I-051). Lùi khoá `wage_entry` và `person`, từ chối khi còn dòng hay người có nhịp; rỗng mới gỡ trigger, bảng, hàm, ràng buộc và cột | 1 · 8 |
| 67 | `20261220100000_ghi_am` | `QLN-08` | `quick_note_recording` giữ ghi âm của ghi nhanh: một tệp mỗi ghi chú (chỉ mục duy nhất), khoá tệp đúng dạng trong kho chung, cỡ 1 byte–10 MiB, chỉ thêm, không sửa, không xoá (ADR-167 điểm 1). Lùi khoá bảng, từ chối khi có bất kỳ dòng nào; bảng rỗng thì gỡ trigger và bảng | 1 · 8 |
| 68 | `20261221100000_anh_bo_mon` | `YEUTHICHMOI-09` | `customer_favourite_set.image_code` cất khoá ảnh trình bày khách chọn cho bộ (`NULL` = ô trống), ràng buộc chỉ kiểm dạng khoá, vai ghi được UPDATE cột (ADR-168 điểm 1–3). Lùi khoá bảng, từ chối khi còn bộ đã chọn ảnh; không còn thì thu quyền, gỡ ràng buộc và cột | 49 |
| 69 | `20261221120000_bo_cot_giao_cu` | `TKK-04` | `customer_account` bỏ bốn cột `delivery_*` cũ cùng sáu CHECK của chúng; bộ giao ở sổ `customer_delivery_address` từ bước 59 (ADR-156 điểm 10, lát dọn). Lùi dựng lại bốn cột rỗng, sáu CHECK và quyền UPDATE theo cột của `shop_app`; giá trị cũ không trở lại, không khoá chặn | 1 · 8 |
| 70 | `20261221130000_nhan_xet_phien_ban` | `T-520` | `table_session.rating_ref` (32 hex ngẫu nhiên, duy nhất, điền cho mọi phiên cũ trong cùng lệnh, trigger không đổi) và hai sổ nhận xét: `table_session_rating` — sao 1…5 theo (phiên, khoá máy), chỉ mục một lượt hiện hành, mốc thay một lần; `table_session_note` — chữ 1…500 của người quán; cả hai có ba cột ẩn cùng có hoặc cùng rỗng, ẩn một lần không bỏ, quyền vai ghi theo cột, vết (ADR-173, I-052). Lùi khoá ba bảng, từ chối khi còn lượt sao hay ghi chú; rỗng mới gỡ trigger, bảng, hàm, ràng buộc và cột `rating_ref` (mã do database sinh, không ai gõ) | 1 · 8 |
| 71 | `20261222120000_vet_sao_khach` | `T-521` | `record_revision_person_check` miễn người sửa cho `table_session_rating`: khách chấm lại qua cửa công khai không đăng nhập, lần đánh `replaced_at` để lại vết người rỗng như các bảng khách (ADR-173 điểm 3 · 4; chủ repo chọn làm trong `T-521` 2026-12-22). Lùi khoá `record_revision`, từ chối khi đã có vết sao không người (`table_session_rating_revision_rollback_check`); không có thì trả danh sách cũ | 8 · 59 · 68 |
| 72 | `20261224120000_gio_ve_muc_gio` | `TQ3-18` | `arrival_notice.leave_at` — giờ quán hẹn về, sau giờ hẹn đến, vai ghi không sửa; `attendance_day.left_at` — giờ thực về, sau giờ đến, vai ghi sửa được trên ô chưa huỷ (trigger); bảng `hourly_rate` — mức mỗi giờ có ngày hiệu lực, số > 0, một dòng sống mỗi người mỗi ngày hiệu lực, không của chủ quán, quyền theo cột, vết (ADR-182 điểm 1–3, I-053). Lùi khoá ba bảng, từ chối khi còn mức, ô có giờ về hay tin có giờ hẹn về | 1 · 8 · 10 · 62 |
| 73 | `20261225120000_khoan_thang_chia_ngay` | `TQ3-20` | `expense_category.billed_monthly`; `expense.bill_month` và `spread_days` cùng ba CHECK, một chỉ mục, trigger chặn cách chia ở loại theo dõi lượng (ADR-182 điểm 5–7). Khoản cũ giữ tháng rỗng, chia 1 ngày. Lùi khoá hai bảng, từ chối khi còn cờ bật, tháng hay số ngày chia đã ghi; rỗng mới gỡ | 28 |
| 74 | `20261225130000_thuong_chia_ngay` | `T-563` | `holiday_bonus.spread_days` cùng một CHECK 1–366 và quyền sửa cột (ADR-182 điểm 6). Khoản cũ chia 1 ngày. Lùi khoá bảng, từ chối khi còn khoản chia hơn 1 ngày; không có mới gỡ | 11 |
| 75 | `20261225140000_google_nguoi_lam` | `T-566` | `account_google_identity`: liên kết Google của tài khoản người làm, mốc nhả ghi một lần, hai chỉ mục duy nhất trên dòng chưa nhả, hai trigger (chính chủ tự gắn có vết; gỡ khỏi tài khoản đã duyệt chỉ do chính chủ hoặc chủ quán, còn mật khẩu), quyền theo cột; `login_session.end_reason` thêm `go_google` (ADR-183 điểm 2, 5, 9). Lùi khoá hai bảng, từ chối khi đã có liên kết hay phiên `go_google` | 8 · 27 |
| 76 | `20261228130000_ly_do_tu_choi` | `T-583` | `account.rejection_reason` cùng ba CHECK (chỉ ở `tu_choi`, không rỗng, ≤ 500 chữ) và quyền sửa cột (ADR-183 điểm 10). Dòng từ chối cũ để rỗng. Lùi khoá bảng, từ chối khi còn lý do đã ghi; không có mới gỡ | 27 |
| 77 | `20261229100000_so_bai_hoc` | `TKY-13` | `improvement_trial` giữ sổ bài học: việc thử, ngày bắt đầu (buộc khớp `created_at`), số đo, món được đo, gợi ý đã bấm, dấu lần gửi duy nhất, cặp ẩn có vết; không sửa, không xoá (ADR-186 điểm 9). Lùi khoá bảng, từ chối khi có bất kỳ dòng nào; rỗng mới gỡ trigger và bảng | 2 · 8 · 26 |
| 78 | `20261229110000_dong_ngay_khong_dem` | `TKY-18` | `uncounted_day`: ngày đã qua chủ quán đóng mà không đếm két, một dòng mỗi ngày, có lý do và người, không sửa, không xoá; trigger từ chối ngày đã có số đếm; `cash_day_reconciled_guard()` khoá số đếm và tiền đầu két của ngày ấy như ngày đã đối soát (ADR-187 điểm 3). Lùi khoá bảng, từ chối khi còn dòng; rỗng mới trả thân hàm của bước 51 rồi gỡ bảng | 15 · 51 |
| 79 | `20261229120000_viec_dinh_ky` | `TKY-20` | `recurring_task` giữ tên việc và khoảng cách ngày, tên không trùng giữa các việc chưa ẩn; `recurring_task_completion` giữ mỗi ngày một lần làm còn tính, không nhận ngày chưa tới; ẩn và bỏ đánh dấu đều có vết (ADR-187 điểm 6). Lùi khoá hai bảng, từ chối khi còn việc nào; rỗng mới gỡ | 2 · 8 · 26 |
| 80 | `20261229130000_no_moi` | `TKY-19` | `supplier` giữ tên mối, không trùng giữa các mối chưa ẩn; `expense` thêm mối, số chứng từ và cờ mua nợ; `supplier_payment` giữ từng lần trả, dấu lần gửi không trùng, xoá mềm; `supplier_debt_guard()` giữ tổng trả không vượt tổng mua nợ và mối ẩn không còn nợ (I-055, ADR-187 điểm 5). Lùi khoá ba bảng, từ chối khi còn mối, lần trả, số chứng từ hay cờ mua nợ; rỗng mới gỡ | 2 · 8 · 13 |
| 81 | `20261229140000_tram_lam_duoc` | `TKY-22` | `station_skill` giữ dấu người này làm được trạm này, mỗi người mỗi trạm nhiều nhất một dấu còn tính, bỏ tick là ẩn dòng và có vết (ADR-187 điểm 8). Lùi khoá bảng, từ chối khi còn dấu nào; rỗng mới gỡ | 2 · 8 |
| 82 | `20261229150000_cong_chu_quan` | `TKY-23` | `expense_category` thêm cờ công của chủ quán, mặc định tắt; loại trả từ két hay theo dõi lượng không mang cờ được (ADR-187 điểm 2). Lùi khoá bảng, từ chối khi còn loại mang cờ; không còn mới gỡ cột | 2 · 8 |
| 83 | `20261229160000_hang_theo_gio_khach_toi` | `VDB-07` | Khoá xếp hàng `sales_order_queue_key` xếp đơn thường theo giờ khách tới rồi giờ gửi; `table_session_arrived_at` là giờ khách tới của cả phiên, `sales_order_arrived_at` là giờ ấy tính trong một ngày bán, dùng để xếp (ADR-188 điểm 3). Không cất dữ liệu, nên lùi không từ chối: trả lại kiểu và hàm của bước 60 | 2 · 60 |
| 84 | `20261229170000_bai_hoc` | `DTN-01` | `training_lesson` giữ bài học theo bảy phần, video là mã YouTube, số bản do trigger tăng, ẩn có vết (I-056, ADR-189). Lùi khoá bảng, từ chối khi còn bài nào; rỗng mới gỡ | 2 · 8 |
| 85 | `20261229180000_ghi_nhan_theo_bai` | `DTN-02` | `training_record` thêm bài và dấu lần gửi; `training_lesson_view` một dấu mỗi người mỗi bài; `training_section_choice` giữ phần chọn thêm, bỏ là ẩn có vết (I-031, I-057, ADR-189). Lùi khoá bảng, từ chối khi còn dữ liệu của lát; rỗng mới gỡ | 2 · 8 |
| 86 | `20261229190000_khach_tra_tu_truoc` | `VDB-10` | `bill.paid_earlier_date` giữ ngày mở bàn khi khách đã trả hôm ấy mà hôm nay mới bấm; chỉ trên hoá đơn bàn, trước ngày bán, có tiền thật, không nợ (I-015, ADR-188 điểm 6). Lùi khoá bảng, từ chối khi còn hoá đơn mang ghi chú; không còn mới gỡ cột | 2 · 23 |
| 87 | `20261230090000_vet_gan_nhom_tram` | `SMN-01` | Gắn thêm nhóm lựa chọn vào món đã có, hay trạm vào thành phần đã có, để vết trên bản ghi cha và phải khai lý do (I-018, ADR-190 điểm 2). Lùi từ chối khi đã có vết ấy; chưa có thì gỡ hai trigger, trả thân hàm cũ | 2 · 8 · 17 |
| 88 | `20261230100000_thu_tu_menu` | `SMN-12` | `menu_category` và `menu_item_category` thêm `display_order`, mặc định từ dãy chung nên dòng mới đứng cuối; điền đúng thứ tự khách đang thấy (I-032, ADR-190 điểm 6). Lùi khoá bảng, từ chối khi đã có vết đổi thứ tự; chưa có thì gỡ cột và dãy số | 2 · 8 |
| 89 | `20261230105000_viec_tro_bai` | `DTN-08` | `assigned_task` thêm bài học được trỏ tới, trống được (I-030, I-057, ADR-189 điểm 8). Lùi khoá bảng, từ chối khi còn việc trỏ tới bài; không còn mới gỡ cột | 24 · 84 |
| 90 | `20261230120000_bot_mon` | `VDB-12` | `order_line_cut` giữ từng lần bớt suất, chỉ thêm; `order_line_cut_guard()` chặn bớt quá số còn lại và bớt vào suất của combo; view `order_line_remaining` là phần còn lại; việc trạm thêm trạng thái `returned`; vai ứng dụng được sửa đúng cột `order_line.is_takeaway` (I-002, I-004, I-020, ADR-191). Lùi khoá bảng, từ chối khi còn lần bớt hay việc `returned`; không còn mới gỡ | 2 · 5 · 23 |
| 91 | `20261230130000_combo_trung_ten` | `SMN-13` | Khoá `menu_combo_active_name_key`: hai combo đang hiện không trùng tên (I-032, ADR-190 điểm 7); đang có tên trùng thì dừng và nêu tên. Lùi gỡ khoá, không cần chặn | 2 · 8 |
| 92 | `20261230140000_chua_ban` | `SMN-14` | Cột `first_sold_at` ở `menu_item`, `menu_combo`, hai ràng buộc và hai trigger giữ mốc: chưa bán lần nào thì đang ngừng, đang ẩn (I-032, ADR-190 điểm 8); thứ có sẵn nhận mốc bằng lúc tạo. Lùi bỏ cột; còn thứ chưa bán lần nào thì từ chối | 2 · 8 |
| 93 | `20261230150000_xem_gia_combo` | `SMN-15` | Bảng chỉ thêm `menu_combo_price_decision` và cột `menu_combo.price_review_started_at` (I-032, ADR-190 điểm 9); combo có sẵn nhận mốc lúc chạy migration. Lùi bỏ cả hai; sổ đã có dòng thì từ chối | 2 · 8 |
| 94 | `20261230160000_go_thu_gan_nham` | `SMN-17` | `retired_at` ở `menu_item_component`, `menu_item_option_group`, `menu_component_station`, ba khoá *một lần* chỉ tính dòng đang dùng, hai trigger giữ dòng cuối cùng; `option_group.chooses_filling` (I-004, I-010, ADR-190 điểm 11). Lùi bỏ cột; đã gỡ thứ gì thì từ chối | 2 · 8 |
| 95 | `20261231090000_vao_ban` | `VDB-13` | `sales_order_seating` nối đơn đặt trước với lượt gọi ở bàn mà nó được chuyển thành, chỉ thêm; cột tự tính `sales_order.id_if_in_session` làm đích khoá ngoại; trigger *Cần gọi lại* bỏ qua đơn đã chuyển; hai hàm giờ khách tới lấy giờ đặt của đơn cũ cùng ngày bán (I-007, I-049, ADR-192). Lùi khoá bảng, từ chối khi còn lần chuyển; không còn mới gỡ | 2 · 23 · 83 |

**Bước 8 gắn trigger vết lên mọi bảng của các bước 1…8** đang có lúc nó chạy. Một bước sau
thêm bảng mới thì chính bước ấy gắn trigger cho bảng của nó — phép kiểm `QD-52`
của [`01-quy-uoc-du-lieu.md`](01-quy-uoc-du-lieu.md) đỏ khi thiếu — và file lùi của nó gỡ trigger
ấy cùng bảng.

**Thêm một bước:** tên file theo `QC-05`, mốc giờ **sau** mọi bước đã có; một `.up.sql` và một
`.down.sql`; thêm một hàng vào bảng trên trong cùng thay đổi. Không chèn một bước vào **giữa** dãy
đã commit: máy nào đã chạy bước sau sẽ không bao giờ chạy bước chèn.

---

## 2. Luật đường lùi — bốn câu

1. **Mỗi bước xuôi có đúng một bước lùi, và bước lùi gỡ đúng thứ bước xuôi dựng** — không hơn,
   không kém. *Đúng* nghĩa là đo được: lược đồ sau khi lùi bước *N* giống **từng dòng** ảnh chụp
   lược đồ trước khi xuôi bước *N* (§4). Một ngoại lệ có hạn (2026-12-22, chủ repo, **ADR-170**): bước
   **bỏ cột** thì bước lùi dựng lại cột ở cuối bảng, nên bảng ấy được so không tính thứ tự cột từ lần lùi
   ấy trở xuống, qua một dòng ở `scripts/db-check-down-order.ignore`; bước lùi chỉ thêm lại cột rỗng thì
   không có gì để chặn ở câu 2 (bước 69).
2. **Đường lùi chỉ gỡ chỗ cất còn rỗng.** File lùi mở đầu bằng **khoá chặn**: bảng sắp gỡ có dù
   một dòng, hay cột ghi sắp gỡ có dù một giá trị ⇒ từ chối với lời *"đường lùi từ chối: … đang giữ
   N giá trị đã ghi"*, và không gỡ gì. Cột tự tính và ràng buộc không cất dữ liệu nên không cần chặn.
   Đây là cách `QD-50` (không xoá cứng) áp lên chính lược đồ: một lệnh lùi không bao giờ là một lệnh
   xoá dữ liệu bán hàng.
3. **Lùi trên dữ liệu đã ghi là một migration mới đi tới** — bước mới, mốc giờ mới, có file lùi của
   riêng nó. Nó quyết giữ gì, chuyển gì sang đâu; đó là một quyết định có lý do, không phải một lệnh
   gỡ (`QC-05`: sửa lược đồ đã commit là một migration mới).
4. **Đường lùi chưa chạy lần nào là đường lùi chưa được chứng minh.** Bộ kiểm chạy mọi file lùi ở
   **mỗi** lần chạy (§4), không chỉ lúc viết.

**Khoá chặn bước 12** (2026-10-01, `T-126`, **ADR-075**): chỉ lùi khi hình cũ giữ nguyên
được dữ liệu. Có `remaining_before_vnd IS NOT NULL`, `remaining_vnd <> 0`, hoặc một hoá đơn
có hơn một lần trả ⇒ từ chối trước khi gỡ gì. Bảng rỗng hoặc chỉ có mỗi hoá đơn một lần trả đủ
(trước trống, sau 0) thì lùi được: hai cột bỏ đi không mang thông tin ngoài hình cũ. Đây là
trường hợp riêng của luật 2 theo quyết định trên; dữ liệu trả dần đã ghi phải đi bằng migration mới.

**Khoá chặn bước 13** (2026-10-01, `T-127`, **ADR-077**): `wrong_make_note` có dòng, kể cả
ghi chú đã huỷ, thì từ chối trước khi gỡ gì. Khi bảng rỗng, gỡ trigger, bảng, khoá duy nhất
`station_job_id_order_key` và cột tự tính `sales_order.id_if_cancelled` (không mang thông tin ngoài
trạng thái đơn), trả lược đồ về trước bước.

**Khoá chặn bước 14** (2026-10-01, `T-132`, **ADR-078**): `order_intake_pause` hay `shop_blind_spell`
có dòng, kể cả khoảng đã khép, thì từ chối trước khi gỡ gì. Hai bảng rỗng thì gỡ hai trigger và hai
bảng, trả lược đồ về trước bước.

**Khoá chặn bước 15** (2026-10-05, `T-133`, **ADR-079**): `reconciled_day`, `cash_count_line` hay
`cash_count` có dòng thì từ chối trước khi gỡ gì. Ba bảng rỗng thì gỡ ba trigger và ba bảng, trả lược
đồ về trước bước.

**Khoá chặn bước 16** (2026-10-05, `T-134`, **ADR-080**): `reconciled_day` có dù một dòng thì
từ chối trước khi gỡ gì: gỡ khoá là mở lại sửa số đã ký. Đây là trường hợp riêng của luật 2 theo
quyết định trên, dù bước này chỉ thêm ràng buộc. Khi không có ngày đã ký, gỡ chín trigger rồi hai
hàm, trả lược đồ về trước bước; số đếm và tiền đầu két chưa ký được giữ nguyên.

**Khoá chặn bước 17** (2026-10-05, `T-137`, **ADR-081**): `record_revision` có dù một vết thêm dòng
con (vết trên `sales_order` · `menu_item` · `opening_float` mang khoá tên bảng con) thì từ chối trước
khi gỡ gì: gỡ trigger lúc ấy là để lần thêm sau đi qua không vết trong khi lần thêm trước có vết. Bước
này không dựng bảng và vết đã ghi không bị gỡ; đây là trường hợp riêng của luật 2, cùng lối bước 16.
Chưa có vết nào thì gỡ ba trigger rồi hàm, trả lược đồ về trước bước.

**Bước 18 không có khoá chặn** (2026-10-06, `P3-04`, **ADR-084**): bước này chỉ thay thân hai hàm, không
dựng bảng, cột hay dòng nào — luật 2 không có gì để chặn. File lùi trả thân hàm về **đúng chữ** của
bước 16 (so được từng dòng bằng ảnh chụp §4) và ghi lý do ngay ở đầu file; phép kiểm `QC-05` đọc câu ấy.
Hệ quả của việc lùi: backend nhận lại lời từ chối không tên và dịch nó thành `internal_error`.

---

**Khoá chặn bước 19** (2026-10-09, T-140): không lùi khi bill.debt_note khác NULL hoặc reconciled_day có gap_vnd khác 0 hay gap_explanation khác NULL; đường lùi gỡ đúng ba cột và ba check đã thêm.

**Khoá chặn bước 20** (2026-10-09, `T-138`, **ADR-092**): `table_session_member` có dù một dòng mang người
(`person_id` khác trống) thì từ chối trước khi gỡ gì — gỡ cột lúc ấy là xoá *ai mở phiên, ai ghép bàn* đã
ghi (luật 2). Khi không dòng nào mang người, gỡ trigger, hàm và cột, rồi trả thân ba hàm về **đúng chữ**
của bước 5 · 8 · 17; hệ quả của việc lùi là chế độ mềm trở lại (**F-046**). Từ bước này, mọi bước sau
sửa dữ liệu phải khai `shop.revision_reason` và `shop.actor_person_id` như một cửa.

**Khoá chặn bước 21** (2026-10-11, `T-169`, **ADR-094**): có dù một lựa chọn mang cờ mặc định
(`menu_option.is_default` bật) thì từ chối trước khi gỡ gì — gỡ cột lúc ấy là xoá mặc định đã ghi (luật 2).
Database có dữ liệu mồi luôn có cờ bật, nên trên database ấy bước 21 là bước đầu từ chối. Khi không cờ
nào bật, gỡ khoá duy nhất rồi cột, trả lược đồ về trước bước. Thêm cột với giá trị mặc định không chạm
dòng nào, nên bước xuôi không cần khai lý do cho vết.


**Khoá chặn bước 22** (2026-10-12, T-146, ADR-096): có dù một dòng mở lại hoặc dấu có
previous_reconciled_day_id thì từ chối trước khi gỡ gì. Khi chưa có lịch sử ấy, gỡ bảng mở lại,
cột nối và các khoá mới; khôi phục khoá một dấu mỗi ngày và đúng thân hàm khoá của bước 18.
Gỡ trigger thêm xấp của cash_count_line và trả hàm vết thêm dòng con về đúng thân bước 20.
Bộ kiểm chạy test mở lại trước bước 22 (đỏ), sau bước 22 (xanh), rồi thử đường lùi trên lịch sử
trong giao dịch không giữ dữ liệu; lời từ chối phải xuất hiện và lược đồ phải giữ nguyên.


**Khoá chặn bước 23** (2026-10-13, T-175, ADR-098): có hoá đơn giảm dương thì từ chối lùi trước mọi thay đổi. Khi mọi giảm bằng 0, gỡ hai cột và trả `bill_parts_equal_due_check` về công thức cũ. `scripts/db-check.sh` chạy `i015_bill_discount.sql` đỏ trước bước 23, xanh sau bước 23, rồi thử lùi trên giảm dương trong giao dịch lùi lại; lược đồ phải không đổi.

**Khoá chặn bước 30** (2026-10-16, phiếu T-186/P3A-08): một giá trị tỉ lệ, kể cả mặc định,
là dữ liệu đã cất theo luật 2; không tự coi mặc định là dữ liệu được phép xoá. Còn dòng trong
`supply_item` thì từ chối trước khi gỡ gì. Bảng rỗng thì gỡ `reminder_ratio` cùng ràng buộc miền.
Bước xuôi dùng `ADD COLUMN ... DEFAULT` cấp 20% cho dòng cũ, không giả một người nhập hay sửa con số ngày.
Test cột và miền: `db/tests/i025_reminder_ratio.sql`; xuôi · lùi · xuôi lại do `scripts/db-check.sh` chấm.

**Bước 47 không có khoá chặn** (2026-11-20, phiếu Claude `T-341`): bước này chỉ thu quyền UPDATE
của `shop_app` trên `order_line` · `order_line_option`, không dựng hay gỡ chỗ cất dữ liệu. File lùi
cấp lại đúng quyền UPDATE trên hai bảng, trả quyền về trước bước. Hệ quả của việc lùi: vai ứng dụng
lại sửa được dòng đơn và lựa chọn mà hai trigger chỉ xét lúc INSERT không kiểm lại hai luật I-034.

**Bước 48 không có khoá chặn** (2026-11-20, `T-342`, thiết kế Claude Code, **ADR-146**):
chỉ thêm bốn ràng buộc kiểm trên `bill` · `debt_collection` · `prepayment` · `refund`, không thêm
chỗ cất dữ liệu nên luật 2 không có gì để chặn. File lùi gỡ theo thứ tự `refund` · `prepayment` ·
`debt_collection` · `bill`, giữ nguyên dữ liệu đã ghi. Sau khi lùi, ngày bán lệch mốc tính tiền
không còn bị bốn ràng buộc này từ chối lúc ghi; câu `QD-31/b` của bộ đối chiếu vẫn giữ lớp kiểm sau.

**Bước 51 không có khoá chặn** (2026-11-23, `T-343`, **ADR-080 Sửa đổi 2026-11-23**):
chỉ thay thân hai hàm trigger, không thêm chỗ cất dữ liệu. File lùi trả nguyên văn hai thân trước
bước 51; sau khi lùi, lệnh SQL thẳng ghi số đếm chạy đồng thời với lần ký không còn được khoá ngày
ở tầng database. Quyền hàm và trigger giữ nguyên qua `CREATE OR REPLACE FUNCTION`.

## 3. Khi một lệnh migration hỏng giữa chừng

Mỗi file là **một giao dịch** (`QC-05`). Thí nghiệm 2026-09-29 trên database riêng: một bước xuôi
tạo một bảng, thêm một cột vào `bill`, rồi hỏng ở câu thứ ba ⇒

```text
error: migration failed: division by zero …
phiên bản:            20260929000000|t        ← dirty
bảng và cột mới:      không có | 0            ← hai câu trước đã được gỡ cùng lúc
up lần nữa:           error: Dirty database version 20260929000000. Fix and force version.
```

Nghĩa là: **lược đồ không bao giờ đứng ở nửa bước**, nhưng công cụ đánh dấu *dirty* và từ chối mọi
lệnh sau cho tới khi có người gỡ dấu. Cách gỡ — ba bước:

1. Đọc lỗi; sửa nguyên nhân (một bước xuôi chưa commit thì sửa file; đã commit thì viết bước mới).
2. `docker compose run --rm migrate force <số>` với **số của bước lược đồ đang đứng trước lệnh
   hỏng** — **không** phải số `version` đang in. Sau một lệnh xuôi hỏng, `version` in số của bước
   vừa hỏng; sau một lệnh **lùi** hỏng (ví dụ bị khoá chặn), `version` in số của bước **dưới** nó
   kèm *dirty*, trong khi lược đồ vẫn nguyên ở bước trên — `db-check` in đúng cảnh ấy
   (`sau lệnh hỏng: 20260928130000 (dirty)`, rồi `force 20260928140000`).
3. `docker compose run --rm migrate version` ⇒ đúng số ấy, không còn *dirty*; chạy lại lệnh.

**Lỗi đã biết sẽ gặp trên dữ liệu thật** *(phiên suy ra từ review độc lập 2026-09-29, chưa chạy)*:
bước 8 thêm các cột *ai bấm* `NOT NULL` với mặc định lấy từ người của giao dịch. Chạy bước ấy trên
bảng **đã có dòng** thì mặc định ra trống và lệnh hỏng — an toàn nhờ giao dịch, nhưng bị chặn.
Không lỗi hôm nay vì mọi database dựng từ số không. Bước **mới** nào thêm cột bắt buộc vào bảng đã
có dòng phải tự cấp giá trị cho dòng cũ trong chính bước ấy.

---

## 4. Dựng lại từ số không — và chỗ chứng minh

**Dựng lại** database làm việc trên máy: `docker compose down -v`, `docker compose up -d --wait db`,
`docker compose run --rm migrate` (lệnh tắt: `make reset` ở `Makefile`, nạp cả dữ liệu mồi). Database
mất sạch — chỉ dùng cho máy phát triển.

**Chứng minh** nằm trong `./scripts/db-check.sh` (`QC-07`), chạy mỗi khi `db/`, `compose.yaml`,
script ấy hay `docs/product/2-db/` đổi, trên một database **riêng và rỗng**:

| Đòi hỏi | Dòng `db-check` in |
|---|---|
| **(a)** xuôi từ số không, từng bước | `PASS xuôi <file>` — một dòng mỗi bước |
| **(b)** lùi từng bước về số không, lược đồ sau mỗi lần lùi giống hệt ảnh chụp trước bước ấy | `PASS lùi <file> — lược đồ giống hệt lúc trước bước ấy (N dòng)` — một dòng mỗi bước |
| **(c)** xuôi lại cả dãy, giống hệt lần xuôi đầu | `PASS xuôi lại — N bước từ số không, …` |
| khoá chặn biết kêu | sau dữ liệu mồi: bước rỗng lùi được (`NOTE khoá chặn`), bước đầu có dữ liệu từ chối và lược đồ không đổi; gỡ dirty rồi xuôi lại đỉnh, giống hệt trước bước 5 (`PASS khoá chặn — …` · `PASS force …`, kèm số bước rỗng) |

Ảnh chụp là `pg_dump --schema-only` của schema `shop` — gồm bảng, cột, ràng buộc, chỉ mục, hàm,
trigger **và quyền** — bỏ dòng chú thích và cặp dòng `\restrict` có khoá ngẫu nhiên mỗi lần chạy.

**Tên bảng giữa tài liệu và migration** (**ADR-053** luật 2): `./scripts/check-schema-names.sh`
(Gate 1e), chạy **mọi** lượt trong `./scripts/gate.sh`, kể cả lượt chỉ đổi tài liệu. Nó in cả hai
danh sách đầy đủ rồi kết quả `comm -3` (**F-017**); đọc cái gì và không bắt cái gì: header của
script. Lệch ⇒ một dòng `F-XXX`, không sửa migration cho khớp chữ.

---

## 5. Đường lùi của lược đồ không phải phục hồi dữ liệu

Đường lùi ở đây trả **lược đồ** về bước trước, và chỉ khi chỗ bị gỡ còn rỗng. Nó **không** đưa lại
một bản ghi nào đã mất: dựng lại từ số không cho ra một database **rỗng**, và **YC-21** nói thẳng
*dựng lại một cơ sở dữ liệu rỗng hoặc nhập dữ liệu mồi không đáp ứng yêu cầu này*. Chặn `RR-9` (mất
hẳn bản ghi đã ghi, [`06-so-rui-ro.md`](../1-system-design/06-so-rui-ro.md)) là sao lưu và phục
hồi thử, thiết kế và nghiệm thu ở pha 5 qua **T-109** (**ADR-057**). `P2-09` xanh không làm dòng
`RR-9` bớt ⛔.

---

## 6. Bước sau đọc gì ở đây

| Bước | Lấy gì |
|---|---|
| mọi lượt thêm migration | §1 *Thêm một bước* · §2 bốn câu · §3 lỗi đã biết |
| `P2-11` · `P2-13` | §4 — database nền dựng từ số không, cùng lệnh |
| pha 5 (**T-109**) | §3 cách gỡ lệnh hỏng khi triển khai một bước lên máy thật · §5 ranh giới với YC-21 |

[↑ đầu file](#top)
