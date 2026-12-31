<a id="top"></a>
# Vai và quyền — mỗi cửa ghi một lớp quyền, đọc tại mốc bấm

Pha 3 · bước `P3-05` · viết 2026-10-06 (Claude Code). Vì sao thiết kế thế này và cái bị loại:
`docs/decisions.md` **ADR-085**.

**File này sở hữu:** luật đọc quyền của backend, danh sách lớp quyền, và **ma trận cửa × lớp** — mỗi
cửa ghi đúng một dòng. Cột *Lớp* ở đây và khai báo `authz.Door` trong code là hai bản của một sự thật;
**file này thắng** (cùng lý lẽ hợp đồng thắng code, **ADR-084**), Gate 1g so hai bản mọi lượt.

**File này KHÔNG sở hữu:**
- **luật nghiệp vụ** ai được làm gì — `master_plan/shop-facts.md` (§3 vai, §6 quy tắc) và
  `docs/product/1-system-design/architecture.md` §4. Mỗi dòng ma trận trỏ nguồn của nó; dòng không có
  nguồn là dòng bịa;
- **ai đứng quầy lúc nào** — dữ liệu ở bảng `counter_duty`
  ([`../2-db/06-luoc-do-nguoi-va-vet.md`](../2-db/06-luoc-do-nguoi-va-vet.md) §1); cửa mở · khép khoảng
  trực đã có ở `T-143`: `nguoi/vao_quay` · `nguoi/roi_quay`;
- **cách đăng nhập** — ADR-109: tài khoản và cookie phiên, qua `authz.Authenticator`;
- **đường gọi, mã lỗi** — [`openapi.yaml`](openapi.yaml), khuôn ở [`01-hop-dong-api.md`](01-hop-dong-api.md).

---

## 1. Luật đọc — năm câu

1. **Quyền là của cửa, không của người.** Mỗi cửa ghi khai **đúng một** lớp. Người không mang vai nào
   mở được cửa: chức vụ trả lời *người này là ai*, còn quyền hỏi *người này đang đứng đâu, lúc này*
   (`architecture.md` §4).
2. **Mốc kiểm là mốc ghi.** Lớp được kiểm **trong giao dịch của chính cửa**, tại `now()` của giao dịch
   ấy — cùng mốc mà thao tác được ghi
   ([`../1-system-design/02-thoi-gian-ngay-ban.md`](../1-system-design/02-thoi-gian-ngay-ban.md)). Người
   vừa rời quầy trước mốc ấy không qua được lớp của quầy.
3. **Hai lớp đọc độc lập, nên cộng vào nhau.** Chủ quán đứng quầy qua được cả lớp của quầy lẫn lớp của
   chủ quán; chủ quán không đứng quầy **không** qua được lớp của quầy (`YC-16`, `shop-facts.md` §6.13).
4. **Người bấm là người đã được kiểm.** Cửa khai người thao tác của giao dịch bằng **chính** người vừa
   qua lớp, rồi mới chạy thân cửa — cột *ai bấm* của mọi thao tác chạm tiền lấy đúng người ấy (`I-012`
   tầng 1). Không xác định được người ở cửa cần người ⇒ `unauthenticated`, thân cửa không chạy; nhánh khách ở câu 5 không khai người.
5. **Khách QR và khách web không phải một người của quán.** Đường QR mang **mã**, không mang bàn;
   bàn tra từ mã đang hiện hành (`I-023`). Khách web tự gửi `delivery` / `pickup`, không đọc người
   kể cả có header. Khách gửi kèm một định danh bàn ⇒ `invalid_request`, không dùng; đơn web còn
   cấm mã phiên (`I-007`). Cả hai nhánh khách không khai người thao tác (ADR-088).

Lời từ chối của quyền mang mã riêng (`01-hop-dong-api.md` §3): `unauthenticated` · `not_on_counter_duty` ·
`owner_only`; status ở hợp đồng.

Danh tính lấy từ phiên đăng nhập còn hiệu lực; `authz.RunAs` kiểm người và lớp quyền
trong giao dịch. Vai trên tài khoản chỉ chọn khung màn, không mở quyền (ADR-109).

## 2. Lớp quyền

| Lớp | Qua khi | Nguồn |
|---|---|---|
| `khach` | phiên banhcuon_khach còn hiệu lực, kiểm trong giao dịch; không khai person | ADR-131; T-264 |
| `cong_khai` | không đòi phiên; chính cửa kiểm mật khẩu hoặc mã khi cần | ADR-109; phiếu T-190 |
| `quay` | người bấm có một khoảng `counter_duty` chứa mốc giao dịch của cửa | `architecture.md` §4 điều 1; `shop-facts.md` §3 · §6.13 · §8.8 (`C36`) |
| `quay_hoac_chu_quan` | người có thật mang cờ chủ quán hoặc đang đứng quầy; thiếu người trả unauthenticated, người thường ngoài quầy trả not_on_counter_duty | `shop-facts.md` §6.27 (*POS hoặc chủ quán*); ADR-079; khai tiền đầu két là **suy luận, ADR-089 điểm 8** |
| `chu_quan` | người bấm mang cờ chủ quán (`person.is_owner`), đứng đâu cũng được | `shop-facts.md` §3 (chủ quán là vai riêng, ngoài năm trạm); `YC-16` |
| `quay_hoac_khach` | người có thật đang đứng quầy; hoặc không có người và mang mã QR hiện hành, bàn tra từ mã trong giao dịch; hoặc khách web không người gửi delivery / pickup; khách không khai người thao tác. Đường QR và đường web không đọc người của phiên — trình duyệt đăng nhập tài khoản quán vẫn gửi như khách (2026-12-16, chủ repo, T-498, ADR-161) | `02-kenh-ban.md` bảng kênh — Delivery/Pickup khách tự bấm trên web; §1 câu 5; `I-023`; ADR-087; ADR-088 |
| `nguoi_quan` | người bấm là một `person` có thật, không cần đứng đâu | `05-vong-doi.md` §5.3 dòng dọn bàn; `U-055` — **suy luận của phiên, ADR-087 điểm 7** (2026-10-06) |
| `theo_cua_goi` | không có lối vào; `authz.Run` từ chối, hàm nhận giao dịch đã kiểm quyền của cửa gọi | ADR-087 điểm 3 |

**Lớp mới** — ví dụ *quầy hoặc chủ quán* cho người nhập lại sổ giấy (`shop-facts.md` §6.11) — do lát cần
nó thêm, **cùng lượt**: một dòng ở bảng này kèm nguồn, một hằng ở `be/internal/authz/`, test từ chối qua
`authz.Run`. Không thêm lớp *cho đủ* trước khi có cửa dùng nó.

**Cửa đọc tổng kết (P3A-10, 2026-10-19):** `GET /sale-days/{sale_date}/summary` thuộc lớp `chu_quan`; không phiên trả unauthenticated, người khác kể cả đang đứng quầy trả owner_only (phiếu Claude, ADR-120).

**Cửa đọc tổng kết theo kỳ (TQ-04, 2026-12-01, phiếu Claude):** `GET /owner-period-summary`
thuộc lớp `chu_quan` theo ADR-149 điểm 1; `authz.Read` với `authz.NeedOwner` kiểm trước khi đọc.
Không phiên trả unauthenticated; người khác, kể cả đang đứng quầy, trả owner_only.
Thiếu hoặc sai `period` trả invalid_request, field period trước quyền và database.

**Cửa đọc tổng quan (P3A-09, 2026-10-15):** `GET /owner-overview` thuộc lớp
`chu_quan`, theo `master_plan/shop-facts.md` §8.6 và phiếu P3A-09.
`authz.Read` kiểm trước khi đọc các nguồn; POS không phải chủ quán bị `owner_only`,
không phiên bị `unauthenticated`. Miền `tongquan` không có cửa ghi.

**Cửa đọc trang Vận hành (T-225, 2026-10-21, phiếu Claude):**
`GET /service-board` thuộc lớp `quay_hoac_chu_quan` theo ADR-124.
`authz.Read` kiểm trước mọi nguồn: chủ quán hoặc người đang đứng quầy được đọc;
người ngoài quầy không phải chủ quán bị `not_on_counter_duty`, không phiên bị `unauthenticated`.

**Sửa đổi T-308 (2026-11-06, chủ repo):** `GET /counter/events` và `GET /counter/queue`
thuộc lớp `quay_hoac_chu_quan`. Chủ quán mở trang Vận hành giữ chính luồng nhận đơn;
người ngoài quầy không phải chủ quán vẫn bị từ chối. `don/duyet`, `don/tu_choi`
và `sanxuat/ra_ban` cũng dùng lớp này. Huỷ đơn đã xác nhận và các cửa tiền của
quầy không đổi lớp. Xem ADR-097 *Sửa đổi 2026-11-06*.
**Sửa đổi T-515 (2026-12-21, chủ repo):** `sanxuat/bam_me` và cửa đọc `GET /counter/station-jobs`
cũng thuộc lớp này — chủ quán bấm mẻ không cần nhận ca. Lùi mẻ, chuyển, ghi và huỷ ghi bánh làm sai,
huỷ đơn và các cửa tiền giữ lớp `quay`. Xem ADR-090 *Sửa đổi 2026-12-21*.
**Sửa đổi T-525 (2026-12-22, chủ repo chọn trong câu hỏi có sẵn phương án):** `sanxuat/lui_me`, `sanxuat/chuyen`,
`sanxuat/ghi_lam_sai`, `sanxuat/huy_ghi_lam_sai`, `phien/tinh_tien` và `hoadon/dong` cũng thuộc lớp này. Còn giữ `quay`:
`don/huy`, tạo đơn hộ tại bàn và các cửa tiền khác của quầy (trao tại quầy, hoàn, thu nợ, trả lại…). Xem ADR-090 *Sửa đổi 2026-12-22*.
Trả từng phiên bàn, tiền đơn, tiền đã ra, bàn trống và lịch sử đem ra; không thêm cửa ghi.

**Cửa đọc nhắc kiểm tra nguyên liệu (T-201, 2026-10-19, phiếu Claude):**
`GET /supply-check-reminders` thuộc lớp `quay_hoac_chu_quan` theo ADR-119.
`authz.Read` kiểm trước khi đọc: chủ quán hoặc người đang đứng quầy được đọc;
người thường ngoài quầy bị `not_on_counter_duty`, không phiên bị `unauthenticated`.
Chỉ trả tên và đơn vị của thứ cần kiểm, kèm định danh và mốc đọc; không mở quyền đọc
`GET /supply-stock` cho POS, không thêm cửa ghi.

**Cửa đọc số người đang làm (T-197, 2026-10-19, Claude Code):** `GET /workers-present`
thuộc lớp `quay_hoac_chu_quan` theo ADR-121 điểm 3 — màn quầy đọc lại con số mình vừa khai;
người thường ngoài quầy bị `not_on_counter_duty`, không phiên bị `unauthenticated`.

**Cửa đọc việc trạm của quầy (T-217, 2026-10-20, phiếu Claude):**
`GET /counter/station-jobs` thuộc lớp `quay`; `authz.Read` với `authz.NeedCounter`
kiểm trước khi đọc. Không phiên trả `unauthenticated`; người ngoài quầy, kể cả
chủ quán không đứng quầy, trả `not_on_counter_duty`. Chỉ đọc việc trạm và mẻ,
không ghi dữ liệu; bảng trạm công khai giữ nguyên.
**Sửa đổi T-515 (2026-12-21, chủ repo):** cửa đọc này sang `quay_hoac_chu_quan`
(`authz.NeedCounterOrOwner`) để chủ quán không nhận ca bấm mẻ ở trang Vận hành;
người ngoài quầy không phải chủ quán vẫn bị `not_on_counter_duty`.

**Cửa đọc hộp tin (CHAT-13, 2026-11-04, phiếu Claude):** `GET /station-messages/mine` thuộc lớp
`nguoi_quan`, chỉ tin mình gửi hoặc nhận, người lấy từ phiên. `GET /station-messages/counter` thuộc lớp
`quay_hoac_chu_quan`, đọc mọi tin. Theo ADR-137 điểm 5; cả hai từ chối không phiên hoặc chỉ cookie khách
bằng `unauthenticated`; người ngoài quầy không phải chủ quán đọc hộp quầy nhận `not_on_counter_duty`.

**Cửa đọc số tối thiểu một ngày (TQ3-06, 2026-12-24, Claude Code):** `GET /daily-minimums/{sale_date}` thuộc lớp
`chu_quan`, cùng lớp với cửa ghi `tongquan/dat_toi_thieu` của chính số ấy; người khác, kể cả đang đứng quầy, nhận `owner_only`.

**Cửa đọc món nên chuẩn bị (TQ3-10, 2026-12-24, Claude Code):** `GET /next-day-prep` thuộc lớp `chu_quan` như tổng kết kỳ, vì cùng
số bán; người khác, kể cả đang đứng quầy, nhận `owner_only`.

**Cửa đọc đề xuất theo ngày (TQ3-11, 2026-12-24, Claude Code):** `GET /owner-day-proposals` thuộc lớp `chu_quan` như tổng quan, vì N1 mang
tên người báo nghỉ và N3 đọc sổ đối soát; người khác, kể cả đang đứng quầy, nhận `owner_only`.

## 3. Ma trận cửa × lớp

Mỗi cửa ghi của backend — thư mục `be/internal/<gói>/sql/<cửa>/` (`QC-13`) — có **đúng một** dòng, và
mỗi dòng là một cửa có thật. Gate 1g đọc khuôn dòng ``| `<gói>/<cửa>` | `<lớp>` | <nguồn> |``.

| Cửa | Lớp | Nguồn |
|---|---|---|
| `taikhoan/dang_ky` | `cong_khai` | Phiếu T-190, ADR-109; cửa dang_ky |
| `taikhoan/dang_nhap` | `cong_khai` | Phiếu T-190, ADR-109; cửa dang_nhap |
| `taikhoan/dang_xuat` | `nguoi_quan` | Phiếu T-190, ADR-109; cửa dang_xuat |
| `taikhoan/dat_lai` | `cong_khai` | Phiếu T-190, ADR-109; cửa dat_lai |
| `taikhoan/doi_mat_khau` | `nguoi_quan` | Phiếu T-190, ADR-109; cửa doi_mat_khau |
| `taikhoan/doi_trang_thai` | `theo_cua_goi` | Phiếu T-190, ADR-109; cửa doi_trang_thai |
| `taikhoan/duyet` | `chu_quan` | Phiếu T-190, ADR-109; cửa duyet; nhận cả tài khoản đã bị từ chối (ADR-183 điểm 10, T-583) |
| `taikhoan/google` | `cong_khai` | ADR-183 điểm 3, 4; T-567; kiểm ID token trước giao dịch, tài khoản hoạt động mới có phiên |
| `taikhoan/gan_google` | `nguoi_quan` | ADR-183 điểm 5; T-567; gõ lại mật khẩu, chỉ tài khoản của phiên đang mở |
| `taikhoan/go_google` | `nguoi_quan` | ADR-183 điểm 9, `U-157`; T-567; gõ lại mật khẩu |
| `taikhoan/go_google_ho` | `chu_quan` | ADR-183 điểm 9, `U-157`; T-567; tài khoản người khác, hoạt động hay đang khoá |
| `taikhoan/ghi_google` | `theo_cua_goi` | ADR-183 điểm 2; T-567; giữ ô thêm và mốc nhả của `account_google_identity` |
| `taikhoan/ghi_mat_khau` | `theo_cua_goi` | Phiếu T-190, ADR-109; cửa ghi_mat_khau |
| `taikhoan/ket_thuc_phien` | `theo_cua_goi` | Phiếu T-190, ADR-109; cửa ket_thuc_phien |
| `taikhoan/khoa` | `chu_quan` | Phiếu T-190, ADR-109; cửa khoa |
| `taikhoan/khoi_tao` | `cong_khai` | Phiếu T-190, ADR-109; cửa khoi_tao |
| `taikhoan/mo_khoa` | `chu_quan` | Phiếu T-190, ADR-109; cửa mo_khoa |
| `taikhoan/tu_choi` | `chu_quan` | Phiếu T-190, ADR-109; cửa tu_choi; lý do bắt buộc, chỉ `GET /accounts` trả ra (ADR-183 điểm 10, T-583) |
| `taikhoan/yeu_cau_dat_lai` | `cong_khai` | Phiếu T-190, ADR-109; cửa yeu_cau_dat_lai |
| `nguoi/tao_nguoi` | `theo_cua_goi` | ADR-109 — duyệt hoặc khởi tạo gọi trong giao dịch |
| `baonghi/bao` | `nguoi_quan` | ADR-138 điểm 3 · 6; CHAT-31; chỉ báo cho người của phiên |
| `baonghi/huy` | `nguoi_quan` | ADR-138 điểm 3 · 6; CHAT-31; chủ quán hoặc chính người nghỉ trước ngày nghỉ |
| `baonghi/da_biet` | `chu_quan` | ADR-138 điểm 3 · 6; CHAT-31; dấu đã xem, không phê duyệt |
| `tingioden/gui` | `chu_quan` | ADR-160 điểm 2 · 3; QLN-02; gửi giờ đến cho một người, tin mới thay tin cũ cùng ngày |
| `tingioden/xac_nhan` | `nguoi_quan` | ADR-160 điểm 2 · 3; QLN-02; chỉ chính người nhận xác nhận tin đang hiệu lực |
| `thoitiet/ghi` | `chu_quan` | ADR-162 điểm 2 · 3; QLN-03; tick thời tiết ngày mai, ghi lại là sửa có vết |
| `nhacnhanh/them` | `chu_quan` | ADR-163 điểm 1 · 3; QLN-04; chủ quán soạn câu nhắc, máy không sinh câu |
| `nhacnhanh/sua` | `chu_quan` | ADR-163 điểm 1 · 3; QLN-04; sửa chữ câu chưa ẩn, có vết lý do mã cửa |
| `nhacnhanh/an` | `chu_quan` | ADR-163 điểm 1 · 3; QLN-04; ẩn câu, có vết, không xoá |
| `nhacnhanh/gui` | `chu_quan` | ADR-163 điểm 2 · 4; QLN-04; một lượt gửi, mỗi người làm một tin qua `hoptin/ghi` |
| `ghinhanh/them` | `chu_quan` | ADR-164 điểm 1 · 2 · 6; QLN-05; chủ quán ghi nhanh, ngày bán lúc ghi do database quyết |
| `ghinhanh/danh_dau` | `chu_quan` | ADR-164 điểm 3; QLN-05; đánh dấu xong hoặc bỏ đánh dấu, một cửa cho ô `done_at`, có vết |
| `ghinhanh/an` | `chu_quan` | ADR-164 điểm 4; QLN-05; ẩn ghi chú, có vết, không xoá |
| `ghinhanh/ghi_am` | `chu_quan` | ADR-167 điểm 2; QLN-08; gắn một tệp ghi âm vào ghi chú chưa xong, chưa ẩn; chỉ thêm, tệp trong kho chung |
| `baihoc/them` | `chu_quan` | ADR-186 điểm 9; TKY-13; chủ quán ghi việc đem thử, ngày bắt đầu do database quyết, có dấu lần gửi |
| `baihoc/an` | `chu_quan` | ADR-186 điểm 9; TKY-13; ẩn một việc, có vết, không xoá |
| `nomoi/them_moi` | `chu_quan` | `shop-facts.md` §8.6 điểm 30; ADR-187 điểm 5; TKY-19; thêm mối hàng |
| `nomoi/sua_moi` | `chu_quan` | `shop-facts.md` §8.6 điểm 30; ADR-187 điểm 5; TKY-19; đổi tên mối, có vết |
| `nomoi/an_moi` | `chu_quan` | `shop-facts.md` §8.6 điểm 30; ADR-187 điểm 5; TKY-19; ẩn mối đã hết nợ và mở lại mối đã ẩn, có vết |
| `nomoi/tra_no` | `chu_quan` | `shop-facts.md` §8.6 điểm 30; ADR-187 điểm 5; TKY-19; ghi một lần trả nợ, từ két hay tiền riêng |
| `nomoi/xoa_tra_no` | `chu_quan` | `shop-facts.md` §8.6 điểm 30; ADR-187 điểm 5; TKY-19; xoá mềm một lần trả ghi sai, có vết |
| `dinhky/them` | `chu_quan` | ADR-187 điểm 6; TKY-20; tên việc và khoảng cách ngày, không có việc nào có sẵn |
| `dinhky/sua` | `chu_quan` | ADR-187 điểm 6; TKY-20; đổi tên, đổi khoảng cách, có vết |
| `dinhky/an` | `chu_quan` | ADR-187 điểm 6; TKY-20; ẩn có vết, không xoá |
| `dinhky/da_lam` | `chu_quan` | ADR-187 điểm 6; TKY-20; một ngày một lần làm, không nhận ngày chưa tới |
| `dinhky/bo_da_lam` | `chu_quan` | ADR-187 điểm 6; TKY-20; bỏ một lần đánh dấu nhầm, có vết |
| `nhanxet/cham_sao` | `cong_khai` | ADR-173 điểm 3 · 4 · 5; T-521; khách chấm sao bằng `rating_ref` và khoá máy, không đăng nhập; chấm lại đánh `replaced_at` lượt cũ rồi thêm lượt mới; hạn hết ngày bán của phiên |
| `nhanxet/ghi_chu` | `nguoi_quan` | ADR-173 điểm 5 · 6; T-521; người của quán ghi chú cho phiên bàn, người viết là người đăng nhập; cùng hàm hạn với cửa chấm sao |
| `nhanxet/an_sao` | `chu_quan` | ADR-173 điểm 8; T-521; ẩn một lượt sao có lý do, một lần, có vết, không hạn ngày |
| `nhanxet/an_ghi_chu` | `chu_quan` | ADR-173 điểm 8; T-521; ẩn một ghi chú phiên bàn có lý do, một lần, có vết, không hạn ngày |
| `tiencong/dat_nhip_tra` | `chu_quan` | ADR-166 điểm 1; QLN-06; đặt hay bỏ nhịp trả của một người làm, có vết |
| `tiencong/ghi` | `chu_quan` | ADR-166 điểm 2 · 4; QLN-06; ghi một dòng tiền công theo nhịp trả lúc ghi, một dòng sống mỗi kỳ |
| `tiencong/sua` | `chu_quan` | ADR-166 điểm 5; QLN-06; sửa số tiền một dòng còn sống, có lý do vào vết |
| `tiencong/bo` | `chu_quan` | ADR-166 điểm 5; QLN-06; đánh dấu bỏ một dòng còn sống, có lý do vào vết, không xoá |
| `tiencong/dat_muc` | `chu_quan` | ADR-182 điểm 3; TQ3-19; đặt mức mỗi giờ của một người từ một ngày hiệu lực |
| `tiencong/sua_muc` | `chu_quan` | ADR-182 điểm 3; TQ3-19; sửa số tiền một mức chưa bỏ, có lý do vào vết |
| `tiencong/bo_muc` | `chu_quan` | ADR-182 điểm 3; TQ3-19; bỏ một mức, có lý do vào vết, không xoá |
| `GET /hourly-rates` · `GET /day-wages/{work_date}` | `chu_quan` | ADR-182 điểm 3 · 4; TQ3-19; chỉ đọc, `authz.Read` với `authz.NeedOwner` |
| `GET /sale-days/{sale_date}/profit` | `chu_quan` | ADR-182 điểm 8–13; TQ3-21; chỉ đọc, `authz.Read` với `authz.NeedOwner`; đọc giá mua, tiền công từng người nên quầy không xem được |
| `GET /owner-periods/overview` | `chu_quan` | ADR-186 điểm 2; TKY-01; chỉ đọc, `authz.Read` với `authz.NeedOwner`; tiền bán của mọi kỳ |
| `GET /owner-periods/dishes` | `chu_quan` | ADR-186 điểm 2, 8; TKY-05; chỉ đọc, `authz.Read` với `authz.NeedOwner`; chỉ con số, không mang khách |
| `GET /owner-periods/rhythm` | `chu_quan` | ADR-186 điểm 2, 6; TKY-06; chỉ đọc, `authz.Read` với `authz.NeedOwner` |
| `GET /owner-periods/supplies` | `chu_quan` | ADR-186 điểm 2, 3; TKY-07; chỉ đọc, `authz.Read` với `authz.NeedOwner`; mang giá mua nên quầy không xem được |
| `GET /owner-periods/customers` | `chu_quan` | ADR-186 điểm 2, 8; TKY-08; chỉ đọc, `authz.Read` với `authz.NeedOwner`; đọc số máy để gộp người, chỉ trả con số |
| `GET /owner-periods/operations` | `chu_quan` | ADR-186 điểm 5; TKY-11; chỉ đọc, `authz.Read` với `authz.NeedOwner`; không mang tên người |
| `GET /owner-periods/fixes` | `chu_quan` | ADR-186 điểm 7; TKY-13; chỉ đọc, `authz.Read` với `authz.NeedOwner`; không mang tên người |
| `GET /owner-periods/expansion` | `chu_quan` | ADR-186 điểm 6, 7; TKY-15; chỉ đọc, `authz.Read` với `authz.NeedOwner`; đọc mức mỗi giờ, chỉ trả mức cao nhất, không tên người |
| `GET /price-changes` | `chu_quan` | ADR-190 điểm 10; SMN-16; chỉ đọc, `authz.Read` với `authz.NeedOwner`; mang tên người đổi giá và lý do |
| `GET /owner-periods/people` | `chu_quan` | ADR-187 điểm 8; TKY-22; chỉ đọc, `authz.Read` với `authz.NeedOwner`; đọc giờ công, tiền công, đánh giá, việc giao, chỉ trả con số, không tên, không mã người |
| `GET /owner-periods/accounting` | `chu_quan` | ADR-187 điểm 3, 5, 9; TKY-24; chỉ đọc, `authz.Read` với `authz.NeedOwner`; đọc hoá đơn, sổ két, tiền chi và các khoản còn nợ, không trả tên ai |
| `GET /owner-periods/finance` | `chu_quan` | ADR-187 điểm 1, 2; TKY-23; chỉ đọc, `authz.Read` với `authz.NeedOwner`; đọc lãi, tiền thu và tiền chi của kỳ |
| `GET /improvement-trials` | `chu_quan` | ADR-186 điểm 9; TKY-13; chỉ đọc, `authz.Read` với `authz.NeedOwner` |
| `GET /suppliers` | `chu_quan` | `shop-facts.md` §8.6 điểm 30; ADR-187 điểm 5; TKY-19; chỉ đọc, `authz.Read` với `authz.NeedOwner` |
| `GET /suppliers/{supplier_id}/ledger` | `chu_quan` | `shop-facts.md` §8.6 điểm 30; ADR-187 điểm 5; TKY-19; chỉ đọc, `authz.Read` với `authz.NeedOwner` |
| `GET /recurring-tasks` | `chu_quan` | ADR-187 điểm 6; TKY-20; chỉ đọc, `authz.Read` với `authz.NeedOwner` |
| `hoptin/quay_gui` | `quay` | ADR-137 điểm 4 · 5; CHAT-13; gọi cửa ghi nội bộ theo khuôn ADR-097 |
| `hoptin/gui_ve_quay` | `nguoi_quan` | ADR-137 điểm 4 · 5; CHAT-13; gọi cửa ghi nội bộ theo khuôn ADR-097 |
| `troly/giu_cho` | `cong_khai` | ADR-139 điểm 5 · 6; CHAT-03; cửa nội bộ không có đường gọi, chỉ gói troly gọi; lượt khách không có phiên |
| `troly/chot` | `cong_khai` | ADR-139 điểm 5 · 6; CHAT-03; cửa nội bộ không có đường gọi, chỉ gói troly gọi; lượt khách không có phiên |
| `hoptin/ghi` | `theo_cua_goi` | ADR-137 điểm 4 · 5; Claude chốt CHAT-13 ngày 2026-11-04 theo khuôn ADR-097; chủ duy nhất của INSERT tin |
| `nhandon/tam_dung` | `chu_quan` | ADR-097, phiếu P3-12 (Claude, 2026-10-12) — tạm dừng cả năm kênh |
| `nhandon/tiep_tuc` | `chu_quan` | ADR-097, phiếu P3-12 (Claude, 2026-10-12) — khép khoảng tạm dừng |
| `nhandon/bao_mu` | `quay_hoac_chu_quan` | ADR-097, phiếu P3-12 (Claude, 2026-10-12) — người khai quán mù; gọi cửa ghi_mu |
| `nhandon/mo_lai` | `quay_hoac_chu_quan` | ADR-097, phiếu P3-12 (Claude, 2026-10-12) — người mở lại, kể cả khi chưa có luồng quầy |
| `nhandon/ghi_mu` | `theo_cua_goi` | ADR-097, phiếu P3-12 (Claude, 2026-10-12) — một cửa INSERT khoảng mù cho máy và người; máy gọi sau khi giao dịch đơn đã lùi |
| `nguoi/vao_quay` | `theo_cua_goi` | ADR-109 điểm 7 — đăng nhập gọi cùng giao dịch |
| `nguoi/roi_quay` | `quay` | `shop-facts.md` §8.8 (C36 · U-056); ADR-085 *Sửa đổi 2026-10-10*, phiếu T-143 — người đang đứng rời quầy |
| `nguoi/khep_quay` | `theo_cua_goi` | ADR-085 *Sửa đổi 2026-10-10*; ADR-087 điểm 3 — chủ duy nhất của ô `counter_duty.ended_at`, chạy trong giao dịch đã kiểm quyền của cửa gọi |
| `qr/doi_ma` | `chu_quan` | `shop-facts.md` §6 quy tắc 2 — **U-062** đã đóng: chỉ chủ quán đổi mã, đổi khi quán bị hack |
| `don/tao_luot_goi` | `quay_hoac_khach` | `shop-facts.md` §2 — Staff POS; §1 câu 5 và `I-023` — khách QR; `02-kenh-ban.md` bảng kênh — khách web và người nhập hotline; ADR-087; ADR-088 |
| `menu/them_mon` | `chu_quan` | Phiếu P3A-07; `shop-facts.md` §8.9, chủ quán tự thêm món; cũng là cửa gắn thêm trạm, nhóm lựa chọn cho thứ đã có (`SMN-01`, ADR-190 điểm 2); món mới sinh ra chưa bán (`SMN-14`) |
| `menu/doi_ten` | `chu_quan` | Phiếu P3A-07; `shop-facts.md` §8.9, chủ quán sửa thông tin món |
| `menu/cap_nhat_anh` | `chu_quan` | Chủ repo giao T-307 ngày 2026-11-20; chủ quán cập nhật ảnh sản phẩm món lẻ |
| `menu/doi_gia_thanh_phan` | `chu_quan` | `architecture.md` §6.1 · `I-012` (chủ quán đổi giá) |
| `menu/doi_ten_lua_chon` | `chu_quan` | `I-009` · ADR-190 điểm 12, `SMN-18` — chỉ cột tên của lựa chọn |
| `menu/doi_phu_thu` | `chu_quan` | `architecture.md` §6.1 · `I-012` |
| `menu/them_lua_chon` | `chu_quan` | chủ quán quản lý topping (`master_plan/shop-facts.md` §8.9, 2026-10-19, T-210) · `I-012` |
| `menu/an_lua_chon` | `chu_quan` | chủ quán quản lý topping — ẩn và bật lại, một cửa hai đường gọi (`master_plan/shop-facts.md` §8.9, 2026-10-19, T-210) · `I-012` |
| `menu/sua_thanh_phan` | `chu_quan` | `architecture.md` §6.1 · `I-011` · `I-012` |
| `menu/go_thanh_phan` | `chu_quan` | `I-010` · ADR-190 điểm 11, `SMN-17` — chỉ đặt mốc rút trên thành phần của món; đổi số lượng và gắn đi cùng lần lưu qua cửa của chúng |
| `menu/go_nhom` | `chu_quan` | `I-010` · ADR-190 điểm 11, `SMN-17` — chỉ đặt mốc rút trên nhóm lựa chọn của món |
| `menu/go_tram` | `chu_quan` | `I-004` · ADR-190 điểm 11, `SMN-17` — chỉ đặt mốc rút trên trạm của thành phần |
| `menu/ngung_ban` | `chu_quan` | `architecture.md` §6.1 · `03-lat-cat.md` §3.3.4 |
| `menu/ban_lai` | `chu_quan` | ADR-126 *Sửa đổi 2026-11-04*; cũng là *Bắt đầu bán* của món chưa bán lần nào, cửa tự khai lý do (`SMN-14`, ADR-190 điểm 8) |
| `menu/moc_ngung_ban` | `theo_cua_goi` | ADR-126 *Sửa đổi 2026-11-04* |
| `don/duyet` | `quay_hoac_chu_quan` | `05-vong-doi.md` §5.2; T-308 — quầy hoặc chủ quán duyệt đơn chờ xác nhận |
| `don/needed_at` | `quay_hoac_chu_quan` | ADR-158 điểm 4 và *Sửa đổi 2026-12-11* — quầy hoặc chủ quán đổi giờ hẹn đơn chưa có việc trạm |
| `don/danh_dau_gap` | `quay_hoac_chu_quan` | ADR-158 điểm 2 — quầy hoặc chủ quán đánh dấu đơn gấp |
| `don/bo_gap` | `quay_hoac_chu_quan` | ADR-158 điểm 2 — quầy hoặc chủ quán bỏ dấu gấp |
| `don/doc_goi_lai` | `quay_hoac_chu_quan` | ADR-159 điểm 4 — quầy hoặc chủ quán đọc mọi đơn web chưa gọi lại |
| `don/da_goi` | `quay_hoac_chu_quan` | ADR-159 điểm 3 — quầy hoặc chủ quán ghi nhận lần gọi đầu |
| `don/nha_hen` | `quay_hoac_chu_quan` | VDB-06 (2026-12-29, Claude chọn, chủ repo đồng ý cùng ngày, ADR-091 *Sửa đổi*): máy chạy thay một đơn đã duyệt, chủ quán chưa nhận ca vẫn để máy nhả được; trước đó `quay`. Phiếu T-142 (thiết kế ADR-091, Claude, 2026-10-09); `shop-facts.md` §5.2 điểm 5 — máy POS nhả đơn điện thoại tới giờ nhắc |
| `don/roi_quan` | `quay` | `05-vong-doi.md` §5.2 dòng *Đang thực hiện → Đang giao*; `shop-facts.md` §6.7 (U-023) |
| `don/tu_choi` | `quay_hoac_chu_quan` | `05-vong-doi.md` §5.2; T-308 — quầy hoặc chủ quán từ chối đơn chờ xác nhận |
| `phien/tinh_tien` | `quay_hoac_chu_quan` | `05-vong-doi.md` §5.3 — quầy tính tổng phiên · T-525 (chủ repo chọn 2026-12-22): chủ quán không cần nhận ca |
| `hoadon/nhap_bu` | `quay_hoac_chu_quan` | ADR-099 và sửa đổi 2026-10-13; nhập bù sổ giấy |
| `hoadon/dong` | `quay_hoac_chu_quan` | `05-vong-doi.md` §5.3 — đóng phiên đã thu hoặc cho nợ · T-525 (chủ repo chọn 2026-12-22): chủ quán không cần nhận ca |
| `ban/da_don` | `nguoi_quan` | `05-vong-doi.md` §5.3; `U-055`; suy luận của phiên, ADR-087 điểm 7 |
| `vongdoi/chuyen_don` | `theo_cua_goi` | `I-016`; ADR-087 điểm 3 |
| `vongdoi/chuyen_phien` | `theo_cua_goi` | `I-016`; ADR-087 điểm 3 |
| `hoadon/trao_tai_quay` | `quay` | ADR-089 điểm 1–2; trao hàng tại quầy |
| `hoadon/giao_xong` | `nguoi_quan` | shop-facts.md §6.7; ADR-089 điểm 1–2 — người đi giao bấm |
| `hoadon/hoan` | `quay` | shop-facts.md §6.4; ADR-089 điểm 1 |
| `hoadon/thu_no` | `quay` | shop-facts.md §6.14; ADR-075; ADR-089 điểm 1 |
| `tratruoc/nhan` | `quay` | shop-facts.md §6.3; ADR-089 điểm 1 |
| `hoadon/tra_lai` | `quay` | shop-facts.md §6.4; ADR-059; ADR-089 điểm 1 |
| `ket/khai_dau_ket` | `quay_hoac_chu_quan` | ADR-089 điểm 8 — suy luận từ shop-facts.md §8.5 |
| `ket/khai_so_giay` | `quay_hoac_chu_quan` | shop-facts.md §6 quy tắc 11 và 27; ADR-037; ADR-095 điểm 3 |
| `ket/sua_dem` | `chu_quan` | ADR-096, shop-facts.md §6.10 U-074 · U-078; sửa số đếm ngày từng ký có lý do |
| `ket/ghi_dong_dem` | `theo_cua_goi` | Claude duyệt 2026-10-12 bổ sung ADR-096: sở hữu INSERT cash_count_line, đếm và sửa gọi trong cùng giao dịch |
| `ket/dem` | `quay_hoac_chu_quan` | shop-facts.md §6.27; ADR-079; ADR-089 điểm 8 |
| `ket/dong_khong_dem` | `chu_quan` | ADR-187 điểm 3; TKY-18; đóng ngày đã qua, chưa có số đếm, có lý do; chỉ thêm, không sửa, không xoá |
| `ket/doi_soat_xong` | `chu_quan` | shop-facts.md U-073; ADR-089 Sửa đổi |
| `hoadon/ghi` | `theo_cua_goi` | ADR-089 điểm 1; ADR-087 điểm 3 |
| `hoadon/ghi_hoan` | `theo_cua_goi` | ADR-089 điểm 1; ADR-087 điểm 3 |
| `tratruoc/dung` | `theo_cua_goi` | ADR-089 điểm 1; ADR-087 điểm 3 |
| `sanxuat/no_don` | `theo_cua_goi` | `05-vong-doi.md` §5.2 · §5.4; ADR-090 — nổ cùng giao dịch duyệt hoặc tạo đơn đã xác nhận |
| `sanxuat/bam_me` | `quay_hoac_chu_quan` | `shop-facts.md` §5.4 (sửa đổi 2026-12-21); `05-vong-doi.md` §5.4; ADR-090 *Sửa đổi 2026-12-21* (T-515) — người đứng quầy hoặc chủ quán bấm mẻ, bếp chỉ đọc |
| `sanxuat/lui_me` | `quay_hoac_chu_quan` | `shop-facts.md` §5.4; `05-vong-doi.md` §5.4; ADR-090 — quầy lùi mẻ · T-525 (chủ repo chọn 2026-12-22): chủ quán không cần nhận ca |
| `sanxuat/ra_ban` | `quay_hoac_chu_quan` | `05-vong-doi.md` §5.4; `shop-facts.md` §5.4 (S-5, sửa đổi 2026-11-06); ADR-090 điểm 4 — số cái từng thứ cho một bàn, một lượt của bàn (`VDB-08`) hay một đơn không bàn |
| `sanxuat/chuyen` | `quay_hoac_chu_quan` | `shop-facts.md` §5.4; ADR-090 điểm 7 — quầy chọn đích; gồm đơn lẻ là suy luận của phiên · T-525 (chủ repo chọn 2026-12-22): chủ quán không cần nhận ca |
| `sanxuat/ghi_lam_sai` | `quay_hoac_chu_quan` | `shop-facts.md` §5.4; ADR-077; ADR-090 — quầy quyết không có nơi nhận · T-525 (chủ repo chọn 2026-12-22): chủ quán không cần nhận ca |
| `sanxuat/huy_ghi_lam_sai` | `quay_hoac_chu_quan` | ADR-077; ADR-090 điểm 6 — quầy huỷ ghi chú là suy luận của phiên · T-525 (chủ repo chọn 2026-12-22): chủ quán không cần nhận ca |
| `don/huy` | `quay` | `05-vong-doi.md` §5.2; ADR-090 — huỷ đơn đã xác nhận hoặc đang thực hiện |
| `don/bot_mon` | `quay` | `shop-facts.md` §6.19, §6.22; ADR-191 điểm 5 (VDB-12) — bớt suất đã gọi, cùng lớp với huỷ đơn |
| `don/mang_ve` | `quay` | `shop-facts.md` §6.15; ADR-191 điểm 9 (VDB-12) — đổi dấu gói mang về sau khi gọi |
| `don/vao_ban` | `quay` | `shop-facts.md` §2; ADR-192 điểm 1 (VDB-13) — chuyển đơn đặt trước vào bàn, cùng lớp với huỷ đơn |
| `vongdoi/chuyen_viec` | `theo_cua_goi` | `05-vong-doi.md` §5.4; `I-016`; ADR-090 — một cửa sở hữu trạng thái việc |
| `nguyenlieu/them_thu` | `chu_quan` | `shop-facts.md` §8.4 — chủ quán tự nhập số liệu (2026-09-04); kế hoạch AD_BE §4; phiếu P3A-02 |
| `nguyenlieu/dat_don_vi` | `chu_quan` | `shop-facts.md` §8.4 — chủ quán tự nhập số liệu (2026-09-04); kế hoạch AD_BE §4; phiếu P3A-02 |
| `nguyenlieu/ghi_so` | `chu_quan` | `shop-facts.md` §8.4 — chủ quán tự nhập số liệu (2026-09-04); kế hoạch AD_BE §4; phiếu P3A-02 |
| `nguyenlieu/dat_ti_le` | `chu_quan` | `shop-facts.md` §8.4 — chủ quán đặt tỉ lệ theo từng thứ (T-185, T-192); phiếu P3A-08 |
| `nguyenlieu/dat_so_ngay` | `chu_quan` | `shop-facts.md` §8.6 *Lượt 2026-12-01*, bổ sung TQ-01, U-127 — chủ quán đặt số ngày muốn đủ theo từng thứ, mặc định 3; ADR-149 điểm 7; phiếu TQ-07 |
| `nguyenlieu/sua_so` | `chu_quan` | `shop-facts.md` §8.4 — chủ quán tự nhập số liệu (2026-09-04); kế hoạch AD_BE §4; phiếu P3A-02 |
| `nguyenlieu/doi_ten_thu` | `theo_cua_goi` | `shop-facts.md` §8.10, lượt 2026-11-22; ADR-147 điểm 3: khoản con nối và thứ cùng tên. |
| `nguyenlieu/ngung_thu` | `theo_cua_goi` | `shop-facts.md` §8.10, lượt 2026-11-22; ADR-147 điểm 4: ngừng và mở lại thứ cùng khoản con. |
| `khoanchi/them_loai` | `chu_quan` | `shop-facts.md` §8.10 — lời đóng U-095 (2026-10-15): chỉ chủ quán ghi khoản chi; phiếu P3A-01 |
| `tongquan/dat_toi_thieu` | `chu_quan` | ADR-118 điểm 1 theo phiếu T-199 (2026-10-18): chủ quán nhập hai số tối thiểu của ngày |
| `tongquan/khai_nguoi` | `quay` | `shop-facts.md` §8.6 hàng 6 — POS khai và cập nhật số người thực tế đang làm (lời đóng U-060); ADR-121 điểm 2 (T-197, 2026-10-19) |
| `khoanchi/ghi` | `chu_quan` | `shop-facts.md` §8.10 — lời đóng U-095 (2026-10-15): chỉ chủ quán ghi khoản chi; phiếu P3A-01 |
| `khoanchi/sua` | `chu_quan` | `shop-facts.md` §8.10 — lời đóng U-095 (2026-10-15): chỉ chủ quán ghi khoản chi; phiếu P3A-01; gồm cả tháng hoá đơn và số ngày chia, đổi được sau đối soát (ADR-182 điểm 7) |
| `khoanchi/sua_mua_hang` | `chu_quan` | `shop-facts.md` §8.6 điểm 30; ADR-187 điểm 5; TKY-19; đổi mối, số chứng từ, cờ mua nợ, có vết |
| `khoanchi/sua_loai` | `chu_quan` | Chủ repo 2026-10-24, T-248: danh mục khoản con, đổi tên và xoá mềm có lý do. |
| `khoanchi/xoa_danh_muc` | `chu_quan` | Chủ repo 2026-10-24, T-248: danh mục khoản con, đổi tên và xoá mềm có lý do. |
| `khoanchi/them_khoan_con` | `chu_quan` | Chủ repo 2026-10-24, T-248: danh mục khoản con, đổi tên và xoá mềm có lý do. |
| `khoanchi/sua_khoan_con` | `chu_quan` | Chủ repo 2026-10-24, T-248: danh mục khoản con, đổi tên và xoá mềm có lý do. |
| `khoanchi/xoa` | `chu_quan` | Chủ repo 2026-10-24, T-248: danh mục khoản con, đổi tên và xoá mềm có lý do. |
| `khoanchi/chuyen_muc` | `chu_quan` | `shop-facts.md` §8.10, lượt 2026-11-22; ADR-147 điểm 12: chuyển mục cùng nguồn và cùng cờ theo dõi. |
| `khoanchi/dat_tra_thang` | `chu_quan` | `shop-facts.md` §8.6 điểm 14; ADR-182 điểm 5: chủ quán bật cờ trả theo tháng cho loại chi, có lý do. |
| `khoanchi/dat_cong_chu_quan` | `chu_quan` | ADR-187 điểm 2; TKY-23: chủ quán bật cờ công của chính mình trên loại chi trả bằng tiền riêng, có lý do. |
| `daotao/them_bai` | `chu_quan` | `shop-facts.md` §8.7 lượt 2026-12-29 điểm 3 (lời đóng `U-173`); ADR-189 điểm 3; DTN-01; thêm bài học, có dấu lần gửi |
| `daotao/sua_bai` | `chu_quan` | `shop-facts.md` §8.7 lượt 2026-12-29 điểm 3 (lời đóng `U-173`); ADR-189 điểm 3, 7; DTN-01; thay cả bài, có vết, không đè bản mới hơn |
| `daotao/an_bai` | `chu_quan` | `shop-facts.md` §8.7 lượt 2026-12-29 điểm 3 (lời đóng `U-173`); ADR-189 điểm 3, 7; DTN-01; ẩn có lý do, có vết |
| `GET /training-lessons` | `quay_hoac_chu_quan` | ADR-189 điểm 3; DTN-01; chỉ đọc, `authz.Read` với `authz.NeedCounterOrOwner`; người làm đọc bài của mình là cửa khác, `DTN-02` |
| `daotao/da_xem` | `nguoi_quan` | ADR-189 điểm 5; DTN-02; chỉ bài trong lộ trình của chính người của phiên, bấm lại không ghi thêm |
| `daotao/chon_phan` | `chu_quan` | ADR-189 điểm 6; DTN-02; chọn thêm hoặc bỏ một phần học, bỏ là ẩn có vết |
| `POST /people/{person_id}/training-sections/{section}/quick-pass` | `chu_quan` | ADR-189 điểm 6; DTN-02; dùng câu ghi của cửa `daotao/ghi_nhan` nhưng hẹp hơn về vai; ghi làm được cho mọi bài chưa ghi của một phần, trong một giao dịch |
| `GET /training-progress` | `quay_hoac_chu_quan` | ADR-189 điểm 4, 5; DTN-02; chỉ đọc, `authz.Read` với `authz.NeedCounterOrOwner` |
| `GET /training-progress/current` | `nguoi_quan` | `shop-facts.md` §8.7 lượt 2026-12-29 (lời đóng `U-172`); ADR-189 điểm 9; DTN-02; chỉ đọc, `authz.Read` với `authz.NeedPerson`, chỉ của mình |
| `daotao/gan_huong_dan` | `quay_hoac_chu_quan` | `I-031` — chủ quán hoặc POS ghi nhận xét (lời đóng `U-086` · `U-090` · `U-091`, 2026-10-14); ADR-105 điểm 1; ADR-107; phiếu P3A-04 |
| `daotao/sua_huong_dan` | `quay_hoac_chu_quan` | `I-031` — chủ quán hoặc POS ghi nhận xét (lời đóng `U-086` · `U-090` · `U-091`, 2026-10-14); ADR-105 điểm 1; ADR-107; phiếu P3A-04 |
| `daotao/an_huong_dan` | `quay_hoac_chu_quan` | `I-031` — chủ quán hoặc POS ghi nhận xét (lời đóng `U-086` · `U-090` · `U-091`, 2026-10-14); ADR-105 điểm 1; ADR-107; phiếu P3A-04 |
| `daotao/ghi_nhan` | `quay_hoac_chu_quan` | `I-031` — chủ quán hoặc POS ghi nhận xét (lời đóng `U-086` · `U-090` · `U-091`, 2026-10-14); ADR-105 điểm 1; ADR-107; phiếu P3A-04 |
| `daotao/sua_ghi_nhan` | `quay_hoac_chu_quan` | `I-031` — chủ quán hoặc POS ghi nhận xét (lời đóng `U-086` · `U-090` · `U-091`, 2026-10-14); ADR-105 điểm 1; ADR-107; phiếu P3A-04 |
| `daotao/an_ghi_nhan` | `quay_hoac_chu_quan` | `I-031` — chủ quán hoặc POS ghi nhận xét (lời đóng `U-086` · `U-090` · `U-091`, 2026-10-14); ADR-105 điểm 1; ADR-107; phiếu P3A-04 |
| `combo/them` | `chu_quan` | `I-032` — chủ quán tự quản lý menu (lời đóng `U-082`, 2026-10-14); giá riêng: lời đóng `U-092`; không đổi giá giữa buổi: lời T-188; ADR-116; phiếu P3A-06; từ `SMN-04` ghi luôn mức phụ thu của combo trong cùng giao dịch, `I-034` |
| `combo/doi_gia` | `chu_quan` | `I-032` — chủ quán tự quản lý combo (lời đóng `U-082`); giá riêng theo `U-092`; T-315 ghép T-309, dùng cùng cửa ghi này để cập nhật tên, giá và thành phần trong một giao dịch, giữ lịch sử dòng rút đi; chỉ ngoài giờ bán theo ADR-142 (menu_combo_update_in_sales_hours); cửa /price giữ mã cũ |
| `combo/cap_nhat_anh` | `chu_quan` | Chủ repo chọn tải ảnh combo từ máy 2026-11-10, T-315, ADR-142 điểm 3; combo ẩn bị từ chối, ảnh không khoá giờ bán; lý do và vết theo `I-018` |
| `combo/an` | `chu_quan` | `I-032` — chủ quán tự quản lý menu (lời đóng `U-082`, 2026-10-14); giá riêng: lời đóng `U-092`; không đổi giá giữa buổi: lời T-188; ADR-116; phiếu P3A-06; ẩn và hiện lại là một cửa hai đường gọi (ADR-190 điểm 7, `SMN-13`); *Bắt đầu bán* của combo cũng đi đường hiện lại (`SMN-14`) |
| `combo/giu_gia` | `chu_quan` | ADR-190 điểm 9, `SMN-15` — sổ quyết giá combo: giữ giá cũ và hoàn tác, chỉ thêm dòng; giá combo do chủ quán đặt, máy chỉ nhắc (`shop-facts.md` §8.9); không khoá giờ bán vì không giá nào đổi |
| `combo/dat_muc` | `chu_quan` | `I-034` — phụ thu trong combo chủ quán đặt theo từng món (lượt bảy, `master_plan/shop-facts.md` §8.9); khoá như giá combo, chỉ ngoài giờ bán (lượt tám, đóng `U-096`); ADR-117 điểm 6; T-194 |
| `danhmuc/them` | `chu_quan` | `I-032` — chủ quán tự quản lý menu (lời đóng `U-082`, 2026-10-14); ADR-105 điểm 1; ADR-115; phiếu P3A-05 |
| `danhmuc/doi_ten` | `chu_quan` | `I-032` — chủ quán tự quản lý menu (lời đóng `U-082`, 2026-10-14); ADR-105 điểm 1; ADR-115; phiếu P3A-05 |
| `danhmuc/an` | `chu_quan` | `I-032` — chủ quán tự quản lý menu (lời đóng `U-082`, 2026-10-14); ADR-105 điểm 1; ADR-115; phiếu P3A-05; ẩn và hiện lại là một cửa hai đường gọi (ADR-190 điểm 7, `SMN-13`) |
| `danhmuc/xep_mon` | `chu_quan` | `I-032` — chủ quán tự quản lý menu (lời đóng `U-082`, 2026-10-14); ADR-105 điểm 1; ADR-115; phiếu P3A-05 |
| `danhmuc/xep_thu_tu` | `chu_quan` | `I-032` — chủ quán tự xếp thứ tự menu (lời đóng `U-176`, 2026-12-29); ADR-190 điểm 6; `SMN-12` |
| `giaoviec/tao` | `quay_hoac_chu_quan` | `I-030` — chủ quán và POS tạo, sửa, xoá, đánh dấu (lời đóng `U-084` · `U-089`, 2026-10-14); ADR-105 điểm 1; phiếu P3A-03 |
| `giaoviec/sua` | `quay_hoac_chu_quan` | `I-030` — chủ quán và POS tạo, sửa, xoá, đánh dấu (lời đóng `U-084` · `U-089`, 2026-10-14); ADR-105 điểm 1; phiếu P3A-03 |
| `giaoviec/an` | `quay_hoac_chu_quan` | `I-030` — chủ quán và POS tạo, sửa, xoá, đánh dấu (lời đóng `U-084` · `U-089`, 2026-10-14); ADR-105 điểm 1; phiếu P3A-03 |
| `giaoviec/danh_dau` | `quay_hoac_chu_quan` | `I-030` — chủ quán và POS tạo, sửa, xoá, đánh dấu (lời đóng `U-084` · `U-089`, 2026-10-14); ADR-105 điểm 1; phiếu P3A-03 |

**Lát sau thêm dòng thế nào:** cùng lượt dựng cửa — thư mục cửa, khai báo `authz.Door{Code, Need}` ngoài
file test, và một dòng ở đây trỏ nguồn nghiệp vụ. Thiếu một trong ba thì Gate 1g đỏ.

`nguoi/khep_quay` giữ câu SQL duy nhất sửa `counter_duty.ended_at`, không có lối vào HTTP.
Đăng nhập gọi `nguoi/vao_quay` cùng giao dịch; `nguoi/roi_quay` kiểm lớp của mình, khoá khoảng rồi gọi thân cửa khép
trong chính giao dịch ấy. Cửa khép dùng `vongdoi.CoVet` với lý do mang mã cửa gọi;
khi bấm rời, chỉ khoảng mở của chính người gọi được khép.

## 4. Chỗ trống có tên

| Chỗ trống | Hôm nay | Ai gỡ |
|---|---|---|
| **Cách đăng nhập** của nhân viên và chủ quán | Tài khoản mật khẩu riêng, cookie phiên, duyệt và đặt lại qua thư | ADR-109; T-190 |
| **Cửa lớp `quay` đầu tiên** | đã có đường gọi ở `P3-07`: duyệt, từ chối, tính tiền, đóng; tạo lượt gọi đổi sang `quay_hoac_khach` | [Luồng tại bàn](04-luong-tai-ban.md) |
| **Mở · khép khoảng trực quầy** | đăng nhập `at_counter` mở trực; `POST /counter-duty/end` rời quầy; danh sách tên cần đăng nhập | T-143; [`openapi.yaml`](openapi.yaml) |
| **Hai người dùng chung một danh tính** | máy không phân biệt được (`I-012` tầng 4) | không gỡ ở máy — đối chiếu `I-012/3` |

[↑ đầu file](#top)

P3A-08 (2026-10-15, phiếu Claude): `GET /supply-stock` chỉ lớp `chu_quan`; cờ nhắc dành cho POS kiểm tra không tự cấp quyền đọc kho cho POS.

| `khach/xac_nhan` | `cong_khai` | ADR-133; T-270; mã thư dùng một lần, không cần phiên |
| `khach/gui_xac_nhan` | `khach` | ADR-133; T-270; tạo mã cho Gmail chờ của chính phiên |
| `khach/dang_ky` | `cong_khai` | ADR-131; T-264 |
| `khach/google` | `cong_khai` | ADR-132; T-267; kiểm ID token trước giao dịch, tái dùng cửa tạo tài khoản và mở phiên |
| `khach/dang_nhap` | `cong_khai` | ADR-131; T-264 |
| `khach/dang_xuat` | `khach` | ADR-131; T-264 |
| `khach/doi_mat_khau` | `khach` | ADR-131; T-264 |
| `khach/dat_lai` | `cong_khai` | ADR-131; T-264 |
| `khach/yeu_cau_dat_lai` | `cong_khai` | ADR-131; T-264 |
| `khach/mo_phien` | `theo_cua_goi` | ADR-131; T-264 |
| `khach/ghi_mat_khau` | `theo_cua_goi` | ADR-131; T-264 |
| `khach/ket_thuc_phien` | `theo_cua_goi` | ADR-131; T-264 |
| `khach/doi_ten` | `khach` | ADR-156; TKK-02; không cần mật khẩu |
| `khach/doi_so` | `khach` | ADR-156; TKK-02; xác thực lại bằng đúng một trong mật khẩu · ID token Google |
| `khach/doi_gmail` | `khach` | ADR-156; TKK-02; Gmail mới vào `pending_email`, xác thực lại như đổi số |
| `khach/xoa_tai_khoan` | `khach` | ADR-156; TKK-02; xác thực lại như đổi số; một giao dịch dời số · Gmail, nhả sub, khép mọi phiên |
| `khach/them_dia_chi` | `khach` | ADR-156; TKK-02; I-048; trần 5 ở database |
| `khach/sua_dia_chi` | `khach` | ADR-156; TKK-02; I-048 |
| `khach/bo_dia_chi` | `khach` | ADR-156; TKK-02; I-048; bỏ mặc định thì trao cho địa chỉ sớm nhất còn lại |
| `khach/dat_mac_dinh` | `khach` | ADR-156; TKK-02; I-048 |
| `khach/ghi_lien_he` | `theo_cua_goi` | ADR-156; TKK-02; giữ mọi ô số · Gmail · dấu đã xoá của `customer_account` cho đổi số, đổi Gmail, xác nhận và xoá |
| `khach/da_biet_xoa` | `chu_quan` | ADR-156 Sửa đổi 2026-12-10 (U-134); TKK-02; dấu đã biết tài khoản khách đã xoá |

Hai cửa đọc `GET /customer-sessions/current` và `GET /customer-accounts/current/orders` thuộc lớp `khach`, chỉ đọc phiên khách.

| Cửa | Lớp | Nguồn |
|---|---|---|
| `POST /online-orders/lookup` | `cong_khai` | ADR-151; 2026-12-05, theo phiếu Claude, T-403; chỉ đọc đơn delivery · pickup theo mã gửi, không đọc cookie hay phiên, không ghi hay tạo vết |

Đường đọc `GET /order-intake/status` là **công khai**, không vào ma trận cửa × lớp: không đọc cookie hay phiên, không
ghi, chỉ gọi phép xét nhận đơn của cửa `don/tao_luot_goi` với kênh `qr_table` để trang QR biết quán đang nhận lượt gọi
hay không (ADR-153 điểm 2 · 4; 2026-12-09, Claude, QR-03).

CHAT-31 (2026-11-04, phiếu Claude): `GET /leave-notices/mine` thuộc lớp `nguoi_quan`,
chỉ người của phiên, kể cả đã huỷ; không nhận định danh người từ tham số.
`GET /leave-notices` thuộc lớp `chu_quan`, đọc mọi báo nghỉ trong khoảng ngày, kể cả đã huỷ.
Theo ADR-138 điểm 3 · 6; kiểm hình trước quyền, cả hai trả unauthenticated khi không phiên hoặc chỉ cookie khách.

YT-04 (2026-11-20, phiếu Claude): cửa đọc `GET /customer-accounts/current/favourites` dùng lớp `khach`;
chỉ tài khoản của phiên khách được đọc và ghi dữ liệu của mình (ADR-145).

| Cửa | Lớp | Nguồn |
|---|---|---|
| `yeuthich/tha_tim` | `khach` | ADR-145; YT-04 |
| `yeuthich/sua_tim` | `khach` | ADR-145; YT-04 |
| `yeuthich/bo_tim` | `khach` | ADR-145; YT-04 |
| `yeuthich/tao_bo` | `khach` | ADR-145; YT-04 |
| `yeuthich/sua_bo` | `khach` | ADR-145; YT-04 |
| `yeuthich/xoa_bo` | `khach` | ADR-145; YT-04 |

NV-05 (2026-12-04, phiếu Claude; ADR-150 điểm 5 · 9): mọi cửa chấm công chỉ chủ quán.
Kiểm hình trước quyền và database; không phiên trả `unauthenticated`, người không phải chủ quán,
kể cả đang đứng quầy, trả `owner_only`. Cửa đọc dùng `authz.Read` với `authz.NeedOwner`.

| Cửa | Lớp | Nguồn |
|---|---|---|
| `GET /attendance-days` | `chu_quan` | NV-05; đọc khoảng ngày, gồm ô đã huỷ |
| `chamcong/ghi` | `chu_quan` | NV-05; `POST /attendance-days`, người tick là người gọi |
| `chamcong/huy` | `chu_quan` | NV-05; `POST /attendance-days/{attendance_day_id}/cancellation`, người huỷ là người gọi |
| `chamcong/ghi_gio_ve` | `chu_quan` | TQ3-19, ADR-182 điểm 2; `PUT /attendance-days/{attendance_day_id}/left-at`, sửa hay bỏ giờ đã ghi cần lý do |

NV-06 (2026-12-04, phiếu Claude; ADR-150 điểm 2 · 6 · 9): hồ sơ nhân viên và ngày bắt đầu chỉ chủ quán.
Kiểm hình trước quyền và database; cửa đọc dùng `authz.Read` với `authz.NeedOwner`. `Person` và
`GET /people` giữ nguyên lớp cũ.

| Cửa | Lớp | Nguồn |
|---|---|---|
| `GET /staff-profiles` | `chu_quan` | NV-06; mọi người không phải chủ quán, kèm `start_date` |
| `nhanvien/sua_ngay_bat_dau` | `chu_quan` | NV-06; `PUT /people/{person_id}/start-date`, có vết, lý do do backend đặt |

NV-07 (2026-12-05, theo phiếu Claude; ADR-150 điểm 3 · 4 · 7 · 9): đánh giá và ghi chú chỉ chủ quán,
kể cả đọc. Kiểm hình trước quyền và database; không phiên trả `unauthenticated`, người không phải chủ quán
trả `owner_only`. Hai cửa đọc dùng `authz.Read` với `authz.NeedOwner`; sửa/ẩn đặt lý do cố định để ghi vết QD-52.

| Cửa | Lớp | Nguồn |
|---|---|---|
| `GET /staff-reviews` | `chu_quan` | NV-07; đọc đánh giá theo người, loại kỳ, mặc định bỏ dòng ẩn |
| `nhanvien/them_danh_gia` | `chu_quan` | NV-07; `POST /staff-reviews`, người viết lấy từ phiên |
| `nhanvien/sua_danh_gia` | `chu_quan` | NV-07; `PUT /staff-reviews/{staff_review_id}`, sửa mức và nhận xét có vết |
| `nhanvien/an_danh_gia` | `chu_quan` | NV-07; `POST /staff-reviews/{staff_review_id}/hiding`, ẩn có vết |
| `GET /staff-notes` | `chu_quan` | NV-07; đọc ghi chú theo người, mới nhất trước, mặc định bỏ dòng ẩn |
| `nhanvien/them_ghi_chu` | `chu_quan` | NV-07; `POST /staff-notes`, người viết lấy từ phiên |
| `nhanvien/an_ghi_chu` | `chu_quan` | NV-07; `POST /staff-notes/{staff_note_id}/hiding`, ẩn có vết |
| `GET /staff-stations` | `chu_quan` | ADR-187 điểm 8; TKY-22; chỉ đọc, ai làm được trạm nào |
| `nhanvien/danh_dau_tram` | `chu_quan` | ADR-187 điểm 8; TKY-22; tick hay bỏ tick một người ở một trạm, bỏ là ẩn có vết |
| `nhanvien/ghi_thuong` | `chu_quan` | T-563; `shop-facts.md` §8.6 điểm 15, 16; `POST /holiday-bonuses`, trừ két ngày trả cả khoản |
| `nhanvien/sua_thuong` | `chu_quan` | T-563; `PUT /holiday-bonuses/{holiday_bonus_id}`, có lý do và vết; số ngày chia đổi được sau đối soát (ADR-182 điểm 7) |
| `GET /staff-payments` | `chu_quan` | NV-08 (2026-12-05, phiếu Claude; ADR-150 điểm 8 · 9); đọc tạm ứng và thưởng theo người, khoảng ngày; kiểm hình trước quyền và database, dùng `authz.Read` với `authz.NeedOwner` |
