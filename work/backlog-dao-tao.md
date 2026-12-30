<a id="top"></a>
# Sổ mô tả — bài học theo vị trí, trang Đào tạo và trang Nhân viên (`DTN-01`…`DTN-10`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ. Mở **2026-12-29 bởi T-587**. Mỗi entry là prompt của bước ấy: phiên mới chỉ cần câu *Làm DTN-01*. **Nhận việc** để trống tới lúc nhận.

**Bản mẫu, nguồn so duy nhất của lane:** [dao-tao.html][dt] và [nhan-vien.html][nv]. Mở ở 390 px và trên máy tính, sáng và tối; nút *Người học thấy gì* mở điện thoại của người làm, nút *Bản thử* có
diễn thử từng bước. Người và số trong bản mẫu là minh hoạ. Thanh trên cùng là của bản thử, trang thật giữ `ThanhDieuHuong`. Hai file ấy là file sinh ra, đọc mã ở `nguon/` cạnh chúng. Bản mẫu quyết bố cục; luật quán ở [shop-facts][sf] §8.7; cơ chế ở [ADR-189][adr].

## Chung cho mọi bước

Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc ADR-189 trọn. Bước chạm `fe/` nạp skill `fe-nhat-quan` và `ui-ux-dien-thoai`. Bước BE đọc `docs/product/3-be/01-hop-dong-api.md` §2, §7 trước khi
sửa hợp đồng, `docs/product/2-db/10-quy-uoc-code.md` trước khi viết migration.

- **L1** — Trạng thái bài và số bài làm được do backend suy. FE không tự ghép lần ghi với lần xem.
- **L2** — *Đã xem* không bao giờ thành *Làm được*. Máy không tự tick trạm, không chấm điểm, không xếp hạng người (§8.6, §8.7).
- **L3** — Đánh giá theo kỳ và ghi chú riêng chỉ chủ quán thấy. Người làm chỉ đọc bài trong lộ trình của mình và lời ghi của chính bài ấy.
- **L4** — Ghi xong chỉ invalidate rồi đọc lại (ADR-102). Sửa có vết, xoá là ẩn có lý do (I-018).
- **L5** — Mọi danh sách có ba dạng *Thẻ · Danh sách · Gọn*, cùng dữ liệu. Màu báo luôn kèm chữ (ADR-152).

**Acceptance chung:**
- **Ax-1** — `./scripts/gate.sh` xanh; bước BE thêm `./scripts/verify.sh --only be`, có migration thêm `db`, bước FE thêm `fe`.
- **Ax-2** (BE) — Test viết trước, có ca: gửi lại, hai người bấm cùng lúc, đã ẩn, không phiên, sai vai.
- **Ax-3** (FE) — Ảnh trang thật cạnh bản mẫu ở 390 px, sáng và tối; đo ở 360, 390, 1280 px: không cuộn ngang, chỗ bấm từ 44 px, chữ chỉ 14 · 16 · 20 · 24 · 30 px.
- **Ax-4** — Dòng của trang ở [khung FE][khung] §2 viết lại theo thứ vừa đổi.

## Đã có gì, còn thiếu gì

Đối chiếu ngày **2026-12-29** với code ở `264e58bb`, [hợp đồng][api] `0.165.0`.

| Thứ trong bản mẫu | Đã có | Còn thiếu | Bước |
|---|---|---|---|
| Bài học theo vị trí, link YouTube | hướng dẫn chữ, ảnh, video tệp gắn từng việc giao | tất cả | DTN-01 |
| Ghi nhận *Làm được* hay *Cần kèm thêm* theo bài | ghi nhận về một người: nhận xét, `pass`, `not_yet` | không biết thuộc bài nào | DTN-02 |
| *Đã xem, nhờ kèm* | không | tất cả | DTN-02 |
| Dạy thêm vị trí, vị trí của người chưa có tài khoản | vai nằm ở tài khoản | trạm chủ quán chọn cho từng người | DTN-02 |
| Ai thay được ai, tick tự làm được | `GET /staff-stations`, cửa tick từng trạm | chỉ thiếu chỗ bày ở trang Đào tạo | DTN-04 |
| Bài học của người làm | trang Cá nhân ở khung quầy và khung trạm | tất cả | DTN-05 |
| Công, tiền, đánh giá, ghi chú, tài khoản | đủ cửa đọc và ghi, chín mục của hồ sơ | xếp lại vào bốn thẻ | DTN-06 |
| Việc giao trỏ tới bài | việc giao có hướng dẫn riêng | chỗ trỏ | DTN-08 |

## Thứ tự

`DTN-01` → `DTN-03` là đã có ích: chủ quán có danh sách bài và dán được link video. `DTN-02` → `DTN-04` → `DTN-05` để ghi nhận theo bài và người làm tự xem. `DTN-06` → `DTN-07` làm trang Nhân viên.
`DTN-08` độc lập sau `DTN-03`. `DTN-09` cần chủ repo rà nội dung. `DTN-10` cuối cùng.

Bước cùng sửa một trang thì làm **tuần tự**, mỗi bước nhập `P4A-01` xong mới mở bước sau. Dừng sau bước nào trang cũng dùng được: nút chưa có cửa thì không vẽ.

<a id="dtn-01"></a>
## DTN-01 — Quán có kho bài học

**Vì sao.** Chủ repo 2026-12-29 muốn liệt kê nội dung cần đào tạo và dán link YouTube cho nhân viên xem. Hôm nay hướng dẫn chỉ gắn được vào từng việc đã giao, chỉ nhận chữ, ảnh hoặc tệp video.

**Trước hết:** phiên này không phải phiên viết ADR-189. Đọc ADR như người duyệt; thấy sai thì dừng và báo chủ repo trước mọi dòng code. Ghi kết quả soát vào entry.

**Đọc:** ADR-189 điểm 1, 2, 3, 7 · ADR-107 · I-018, I-031 · `docs/product/2-db/17-luoc-do-dao-tao.md` · `be/internal/daotao/` · `docs/product/1-system-design/01-ranh-gioi-he-thong.md` §2, §3.

**Được sửa:** migration mới và file lược đồ của nó, `db/tests/`, `db/reconcile/`, `be/internal/daotao/`, `be/internal/don/vet_cua_test.go`, hợp đồng, `docs/product/3-be/02-vai-va-quyen.md`, `fe/src/lib/api/schema.ts`,
`quality/invariants.md`, hai file owner ở trên. **Không đụng:** hướng dẫn gắn việc giao, ghi nhận đang có, màn hình.

**Giữ nguyên:** I-018, I-031; QD-50 không quyền xoá.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Chủ quán thêm, sửa, ẩn bài: tên, một trong bảy phần (*ai cũng học*, năm trạm, *đi giao*), các bước, thế nào là làm được, lỗi hay gặp, video. Thiếu tên, bước hay tiêu chí thì từ chối ở đúng ô.
- A2 — Người đứng quầy đọc được bài, gọi cửa ghi thì bị từ chối vì sai vai. Khách và người chưa đăng nhập không đọc được gì. Có test cho từng vai.
- A3 — Link YouTube nhận bốn dạng `youtu.be`, `watch?v=`, `shorts`, `live`; kênh, danh sách phát, trang khác bị từ chối. Database chỉ giữ mã video, chặn chuỗi sai hình.
- A4 — Hai người sửa cùng lúc: người sau được báo bài đã đổi, không đè. Bài ẩn cần lý do, đọc lại được kèm ai ẩn.
- A5 — Bất biến mới của bài học vào `quality/invariants.md` cùng câu đối chiếu. YouTube thành một dòng ở bảng phụ thuộc ngoài, đường suy giảm: vẫn đọc được các bước. Migration lùi được. Ax-1, Ax-2.

**Phiên.** L2 · Opus high (DB + BE + hợp đồng), làm được ngay. **Nhận việc:** 2026-12-29, Claude Opus medium, `../lean_wt/DTN`, nhánh `DTN`, từ `f46f639b`.

**Soát ADR-189 trước khi viết (2026-12-29):** không thấy chỗ sai ở điểm 1, 2, 3, 7. Hai chỗ ADR không nói, phiên này chọn: sửa bài không hỏi lý do (vết mang lý do `daotao/sua_bai`), chỉ ẩn mới hỏi; bài đã ẩn không mở lại được.

**Bằng chứng** (`be/internal/daotao/dtn01_test.go`, `db/tests/i056_training_lesson.sql`):
- A1 → `TestI056_SuaThayDuSauO`, `TestI056_BaiThieuOBiTuChoiDungO`, `TestI056_DanhSachTheoThuTuPhan`, `TestI024_GuiLaiBaiHocKhongRaHaiBai`.
- A2 → `TestI056_ChiChuQuanGhiBaiQuayChiDoc`: quầy, người làm không đứng quầy, không phiên. Khách không có phiên người quán nên cùng ca không phiên.
- A3 → `TestI056_LinkYoutubeBonDangChiCatMa`; ràng buộc `training_lesson_youtube_code_check` thử năm chuỗi sai.
- A4 → `TestI056_HaiNguoiSuaCungLucKhongDe`, `TestI056_AnBaiCanLyDoVaDocLaiDuoc`.
- A5 → `I-056`, `db/reconcile/i056.sql` với ba lỗi cài, `PT-10`; migration lùi và xuôi lại trong `db-check`.
- Ax-1, Ax-2 → `verify.sh --only be`, `db`, `fe`, `test` xanh 2026-12-29.
- **Duyệt:** phiên phụ `duyet` (Opus high) đọc `b5d4c723`. Ba điểm, sửa cả ba: số migration, số hợp đồng trùng VDB-07; thiếu test cho vế sửa; ký tự NUL trả 500. DTN-03 cần biết: gửi lại một lần sửa đã thành công thì nhận `training_lesson_changed`, màn hình đọc lại bài trước khi nói người khác vừa sửa.

<a id="dtn-02"></a>
## DTN-02 — Ghi nhận theo bài, lộ trình của từng người

**Vì sao.** Ghi nhận hôm nay là lời rời về một người, nên không trả lời được *còn thiếu bài nào, vướng ở đâu, dạy gì tiếp*. Người chưa có tài khoản thì không có vai, nên không biết phải dạy gì.

**Đọc:** ADR-189 điểm 4, 5, 6 · hàm `trangThai`, `nhomHoc`, `dayTiep` trong [dung-chung.js][js] của bản mẫu · `be/internal/daotao/service.go` · `be/internal/nhanvien/` phần trạm · `be/internal/troly/ghi_dao_tao.go`.

**Được sửa:** như DTN-01, thêm `be/internal/troly/` nếu cửa ghi đổi chữ ký. **Không đụng:** nghĩa của ghi nhận cũ không gắn bài; dấu *tự làm được* chỉ chủ quán tick.

**Giữ nguyên:** I-018, I-031: mỗi ghi nhận về đúng một người, hai giá trị đánh giá.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Ghi nhận gắn bài thì buộc có đánh giá; *cần kèm thêm* buộc có chữ. Ghi nhận không gắn bài vẫn ghi được như hôm nay, kể cả từ trợ lý chat.
- A2 — Trạng thái bài lấy từ lần ghi sống cuối cùng; chưa ghi mà đã xem thì *chờ kèm*; còn lại *chưa học*. Ẩn lần ghi cuối thì lùi về lần trước. Test đủ bốn trạng thái và ca ẩn.
- A3 — Người làm bấm *đã xem* cho chính mình, chỉ với bài trong lộ trình của mình; bấm lại không sinh dòng thứ hai. Không cửa nào cho bấm hộ người khác.
- A4 — Lộ trình gồm *ai cũng học*, các trạm của vai, *đi giao* trừ người đứng quầy, và trạm chủ quán chọn thêm. Người chưa có tài khoản dùng riêng phần chủ quán chọn. Test cả bốn vai và người không vai.
- A5 — Một cửa trả lộ trình và trạng thái của mọi người cho chủ quán và quầy; một cửa trả của chính người đang đăng nhập, kèm lời ghi của từng bài (U-172), không kèm đánh giá theo kỳ, ghi chú riêng hay ghi
  nhận không gắn bài. Test chứng minh ba thứ sau không lọt ra.
- A6 — *Đánh dấu nhanh* ghi *Làm được* cho mọi bài chưa ghi của một phần trong một giao dịch, bỏ qua bài đang *cần kèm thêm*. Gửi lại không ghi đôi. Ax-1, Ax-2.

**Phiên.** L2 · Opus high (DB + BE + hợp đồng), sau DTN-01. **Nhận việc:** 2026-12-29, Claude Opus medium, `../lean_wt/DTN`, nhánh `DTN`, từ `a01a688f`.

**Chọn khi thi công (2026-12-29, Claude):** người chưa có vai vẫn học phần *ai cũng học*, ngoài ra chỉ phần chủ quán chọn, đúng bản mẫu `nhomHoc`; A4 viết *dùng riêng phần chủ quán chọn* nên đây là cách đọc của phiên.
Chủ quán không phải người học. Ghi được cho bài ngoài lộ trình, nhưng người học không đọc được bài ấy. *Đánh dấu nhanh* dùng câu ghi của cửa `daotao/ghi_nhan` (QC-13), chỉ chủ quán bấm được. Trợ lý chat chưa gắn được bài.

**Bằng chứng** (`be/internal/daotao/dtn02_test.go`, `db/tests/i057_training_by_lesson.sql`):
- A1 → `TestI031_GhiNhanGanBaiBuocCoDanhGia`; `TestI024_GuiLaiGhiNhanTheoBaiKhongGhiDoi`; cửa chat: test sẵn có của `be/internal/troly`, không sửa.
- A2, A3 → `TestI057_BonTrangThaiSuyTuLanGhiCuoi`; bấm hộ: `TestI057_CuaNguoiHocKhongLoThuKhac`.
- A4 → `TestI057_LoTrinhTheoVaiVaPhanChonThem`.
- A5 → `TestI057_CuaNguoiHocKhongLoThuKhac`, `TestI057_QuyenCuaCacCuaLoTrinh`.
- A6 → `TestI057_DanhDauNhanhBoQuaBaiDaGhi`, `TestI057_DanhDauNhanhCungLucKhongGhiDoi`.
- Ax-1, Ax-2 → `verify.sh --only be`, `db`, `fe`, `test` xanh 2026-12-29 trên nền `5cc7a36c`; `db-check`: 85 bước, 221 lỗi cài.
- **Duyệt:** phiên phụ `duyet` (Opus high) đọc `6ab93d11`, không thấy lỗi quyền hay dữ liệu. Đã sửa: test bấm cùng lúc không đỏ được, hai lời hứa của hợp đồng thiếu test, ký tự NUL và lời quá dài ở nhận xét, *lần gần nhất* xếp theo thứ tự ghi thật.

<a id="dtn-03"></a>
## DTN-03 — Trang Đào tạo bày bài học

**Vì sao.** Trang đang chạy là danh sách lời ghi và một ô chọn việc để gắn hướng dẫn; mở ra không biết quán cần dạy những gì.

**Đọc:** [dao-tao.html][dt], `tranh.js`, `dung-chung.css` ở thư mục `nguon/` cạnh nó · `fe/src/app/chu-quan/_components/dao-tao.tsx`, `dao-tao-form.tsx`, `du-lieu-dao-tao.ts` · `fe/src/app/quay/dao-tao/page.tsx`.

**Được sửa:** các file trên và test, component mới cạnh đó, ảnh ở `fe/public/images/`. **Không đụng:** backend; hướng dẫn gắn việc giao vẫn mở được từ trang này.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Đầu trang có ảnh, hàng ô vị trí để lọc, lọc *chưa có video*, danh sách bài ba dạng, mở sẵn *Thẻ*. Bài nào cũng có hình bìa: ảnh của video, không có thì ảnh hay tranh của vị trí.
- A2 — Mở bài thấy video, các bước, thế nào là làm được, lỗi hay gặp. Video nhúng bằng `youtube-nocookie.com`, chỉ tải khi bấm phát. Không tải được thì còn nút mở YouTube và nguyên các bước.
- A3 — Chủ quán thêm, sửa, ẩn, đổi hay gỡ video; link sai báo ngay ở ô, chữ đã gõ còn nguyên. Ngăn dán link nhắc chọn *Không công khai* và viết tỉ lệ bột, canh, nước chấm trong bài.
- A4 — Ở `/quay/dao-tao` cùng danh sách, không có nút thêm, sửa, ẩn. Có test.
- A5 — Chủ repo mở `/chu-quan/dao-tao`, thêm một bài, dán link video thật và xem được trong trang. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high (FE), sau DTN-01. **Nhận việc:** 2026-12-29, Claude Opus medium, `../lean_wt/DTN`, nhánh `DTN`, từ DTN-02.

**Bằng chứng** (`fe/src/app/chu-quan/dao-tao/kho-bai.test.tsx`):
- A1 → nhóm *danh sách (A1)*, năm ca; ảnh hỏng hay video đã mất thì về ảnh của phần.
- A2 → nhóm *xem một bài (A2)*; mở thử ở máy: khung YouTube phát ngay trong ngăn.
- A3 → nhóm *chủ quán sửa (A3)*, sáu ca: gửi trùng, mất phản hồi, người khác vừa sửa, dán, gỡ, ẩn.
- A4 → *quầy đọc cùng danh sách, không có nút thêm, sửa, ẩn hay đổi video*.
- A5 → chủ repo mở trang trên máy thật, thấy đủ 27 bài và cho đóng việc, 2026-12-30. Chưa có lời nào về việc thêm bài và dán link video thật; phần ấy kiểm ở DTN-10 A4.
- Ax-1 → `verify.sh --only fe` xanh. Ax-3 → chụp và đo ở 360, 390, 1280 px, sáng và tối, ba dạng, ngăn xem, ngăn sửa: không cuộn ngang, không chỗ bấm dưới 44 px, chữ 14 · 16 · 20 · 30 px. Ax-4 → hai dòng §2 và dòng `/quay/dao-tao`.
- Chọn khi thi công: trang chia mục bằng `?muc=`; link cũ `?nguoi=`, `?an=`, `?viec=` vẫn mở đúng mục.

<a id="dtn-04"></a>
## DTN-04 — Ghi nhận theo bài ở trang Đào tạo

**Vì sao.** Có bài rồi mà chưa ghi được ai đã làm được thì chủ quán vẫn phải nhớ trong đầu hôm nay kèm ai.

**Đọc:** [dao-tao.html][dt] khối *Hôm nay nên làm*, thẻ *Người học*, ngăn *Ghi nhận* · `nhan-vien-tram.tsx` cho dữ liệu trạm.

**Được sửa:** như DTN-03. **Không đụng:** backend.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — *Hôm nay nên làm* chỉ nêu người có ô *có đi làm* hôm nay và đang có bài chờ kèm hay cần kèm thêm; thêm một dòng bài nên quay video trước. Không có gì thì khối không hiện.
- A2 — Ngăn *Ghi nhận* nhắc lại *thế nào là làm được* ngay trên hai nút. Chọn *Cần kèm thêm* mà không ghi chữ thì báo ở ô. Quầy ghi được như chủ quán.
- A3 — *Người học* có *Ai thay được ai*: năm trạm, trạm dưới hai người ghi *Thiếu người thay*; và từng người với vòng tiến độ, bài dạy tiếp, lối sang hồ sơ. Quầy không đọc được cửa trạm thì khối ấy
  không hiện ở quầy, không báo lỗi.
- A4 — Ghi nhận cũ không gắn bài vẫn đọc, sửa, ẩn được ở một chỗ có tên rõ. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high (FE), sau DTN-02, DTN-03. **Nhận việc:** Claude Opus medium, 2026-12-29, worktree DTN, nối tiếp DTN-03 trong một phiên.

**Bằng chứng** (`fe/src/app/chu-quan/dao-tao/nguoi-hoc.test.tsx`):
- A1 → nhóm *Hôm nay nên làm (A1)*, ba ca: chỉ người có ô công còn sống và có bài chờ kèm; không có gì thì không hiện; ô công chưa đọc được thì nói rõ.
- A2 → nhóm *Ghi nhận theo bài (A2)*, ba ca: thiếu lời báo ở ô, mất phản hồi không tự gửi lại, quầy ghi được.
- A3 → *năm trạm, dưới hai người thì thiếu người thay; từng người có tiến độ, bài dạy tiếp, lối sang hồ sơ*. Ca quầy ở nhóm A1 đếm cả việc không gọi cửa của chủ quán.
- A4 → *ghi nhận cũ không gắn bài vẫn đọc, sửa được*. Mục có tên *Ghi nhận* ở trang Đào tạo.
- Ax-1 → `verify.sh --only fe` xanh. Ax-3 → chụp và đo ở 360, 390, 1280 px, sáng và tối, mọi mục, mọi dạng, mọi ngăn: không cuộn ngang, không chỗ bấm dưới 44 px. Ax-4 → dòng `/chu-quan/dao-tao` và `/quay/dao-tao`.
- Chọn khi thi công: ở quầy không có *Hôm nay nên làm* và *Ai thay được ai*, vì ô công và trạm là cửa của riêng chủ quán.

<a id="dtn-05"></a>
## DTN-05 — Người làm có trang Bài học của tôi

**Vì sao.** Video chỉ có ích khi người làm tự mở được trên điện thoại của mình. Trang Cá nhân hôm nay chỉ có việc được giao và ngày nghỉ.

**Đọc:** [dao-tao.html][dt], nút *Người học thấy gì* · `fe/src/components/shared/trang-ca-nhan.tsx` · `fe/src/app/quay/ca-nhan/`, `fe/src/app/tram/ca-nhan/` · shop-facts §8.7 lượt 2026-12-29.

**Được sửa:** trang Cá nhân ở hai khung, component mới ở tầng dùng chung, test. **Không đụng:** backend, khung chủ quán.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Người làm vào từ Cá nhân, thấy bài học tiếp, lộ trình theo phần, trạng thái từng bài. Không thấy tên hay tiến độ của người khác.
- A2 — Bấm *Tôi đã xem, nhờ kèm* thì trạng thái thành *chờ kèm*, không thành *làm được*; mất phản hồi thì báo chưa rõ, không tự gửi lại.
- A3 — Bài đã được ghi thì đọc được lời ghi gần nhất và ngày ghi. Đánh giá theo kỳ và ghi chú riêng không có trên màn hay trong dữ liệu tải về. Có test.
- A4 — Người chưa có vai hay bài thì có câu nói rõ cần báo chủ quán. Mở được ở cả hai khung, ở 390 px. Ax-1, Ax-3, Ax-4.

**Phiên.** L2 · Opus high (FE, quyền xem), sau DTN-02, DTN-03. **Nhận việc:** Claude Opus medium, 2026-12-29, worktree DTN; người viết không tự duyệt.

**Bằng chứng** (`fe/src/components/shared/bai-hoc-cua-toi.test.tsx`; cửa đọc và phần không trả ra: test backend của DTN-02):
- A1 → ca thứ nhất của nhóm *Bài học của tôi*; `trang-ca-nhan.test.tsx` thử lối vào ở cả hai khung.
- A2 → *bấm đã xem: gửi đúng một lần rồi đọc lại, thành chờ kèm chứ không thành làm được* · *mất phản hồi thì báo chưa rõ, không tự gửi lại*.
- A3 → *bài đã ghi thì đọc được lời ghi và ngày; không gọi cửa đánh giá hay ghi chú*.
- A4 → *chưa có vị trí hay chưa có bài thì nói rõ cần báo ai; lỗi đọc có nút đọc lại*.
- Ax-1 → `verify.sh --only fe` xanh. Ax-3 → chụp và đo ở 360, 390, 1280 px, sáng và tối: không cuộn ngang, không chỗ bấm dưới 44 px. Ax-4 → hai dòng `/ca-nhan/bai-hoc`.
- Thử bắt được một lỗi thật: bấm nhanh hai lần gửi hai lời; đã chốt bằng khoá đồng bộ.
- Duyệt độc lập (subagent `duyet`, 2026-12-30, `52a74e11..2601c7e4`): nhập được, hai lỗi nhỏ, đã sửa cả hai: bài vừa bị ẩn thì trang nói vì sao ngăn đóng (có ca thử); nút *Tôi đã xem* vào chân ngăn. Thêm phép kiểm cho nhãn trạng thái dạng *Danh sách* và chữ *Học thêm*.

<a id="dtn-06"></a>
## DTN-06 — Hồ sơ nói người này phải học gì

**Vì sao.** Hồ sơ hôm nay có chín mục rời; mục Đào tạo chỉ liệt kê lời ghi. Chủ repo hỏi: *vị trí này cần đào tạo những gì, đào tạo thế nào, quá trình làm việc ra sao, nhận xét*.

**Đọc:** [nhan-vien.html][nv], ngăn hồ sơ bốn thẻ · `fe/src/app/chu-quan/_components/nhan-vien-ho-so.tsx` và các file `nhan-vien-*` · khung FE §2 các dòng Nhân viên · ADR-172.

**Được sửa:** các file ấy và test. **Không đụng:** backend; phép tiền công; trang chính của Nhân viên (DTN-07).

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Bốn thẻ *Đào tạo · Làm việc · Công, tiền · Thông tin* chứa đủ chín mục đang chạy cùng mọi nút: giờ về, mức giờ, thưởng lễ Tết, sổ tiền công, Google. Bảng đối chiếu từng mục vào bằng chứng.
- A2 — Thẻ *Đào tạo* có bài dạy tiếp kèm lý do, bốn số lọc theo trạng thái, bài theo phần; mở một bài thấy lịch sử ghi và lối sang đúng bài ở trang Đào tạo.
- A3 — Làm được hết bài của một trạm thì có lời nhắc tick, không tự tick. Dạy thêm vị trí, chọn vị trí cho người chưa có tài khoản, *Đánh dấu nhanh* đều chạy.
- A4 — Thẻ *Làm việc* có nhật ký gộp đào tạo, đánh giá, ghi chú, việc đã xong theo ngày, lọc được theo loại.
- A5 — Chủ repo mở hồ sơ một người đang làm, thấy ngay còn thiếu bài nào và nên dạy bài nào tiếp. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Opus high (FE, nhiều trạng thái), sau DTN-04. **Nhận việc:** Claude Opus medium, 2026-12-30, worktree DTN.

**Bằng chứng** (`fe/src/app/chu-quan/nhan-vien/nhan-vien-ho-so.test.tsx`, trừ chỗ ghi khác):

| Mục đang chạy | Nay ở thẻ | Nút bên trong, giữ nguyên |
|---|---|---|
| Làm được việc gì | Đào tạo | tick và bỏ tick trạm |
| Đào tạo, nay tên *Sổ ghi nhận đào tạo* | Đào tạo | lời ghi cũ, link sang trang Đào tạo |
| Việc được giao · Đánh giá · Ghi chú · Số máy đếm | Làm việc | thêm, sửa, ẩn đánh giá và ghi chú; ba kỳ đếm |
| Chấm công | Công, tiền | tick, huỷ, giờ về, đổi tháng |
| Tiền công | Công, tiền | mức giờ, thưởng lễ Tết, tạm ứng, sổ tiền công |
| Thông tin | Thông tin | sửa ngày bắt đầu |
| Google, duyệt, khoá: xưa nay ở ngăn Tài khoản | nút *Mở Tài khoản đăng nhập* ở Thông tin | duyệt, khoá, mở lại, gỡ Google |

- A1 → `nhan-vien-viec.test.tsx` ca *bốn thẻ chứa đủ chín mục, mỗi mục một chỗ*; `nhan-vien-nhin-gon.test.tsx` ca sang ngăn Tài khoản. Các test cũ của từng mục vẫn chạy, chỉ thêm một cú chạm thẻ.
- A2 → nhóm *Thẻ Đào tạo (A2)*. A3 → nhóm *Nhắc tick, thêm vị trí, đánh dấu nhanh (A3)*. A4 → nhóm *Nhật ký (A4)*.
- A5 → chủ repo cho đóng việc, 2026-12-30. Chưa có lời nào về việc đã mở hồ sơ một người đang làm; DTN-10 xem lại phần ấy.
- Ax-1 → `verify.sh --only fe` xanh. Ax-3 → chụp và đo ở 360, 390, 1280 px, sáng và tối, bốn thẻ và ba ngăn: không cuộn ngang, không chỗ bấm dưới 44 px, chữ 14 · 16 · 20 px. Ax-4 → dòng *hồ sơ bốn thẻ*.

<a id="dtn-07"></a>
## DTN-07 — Trang chính Nhân viên có hình và tiến độ

**Vì sao.** Danh sách hôm nay là dòng chữ; chủ repo xem bản mẫu đầu và nói chỉ thấy chữ.

**Đọc:** [nhan-vien.html][nv] · `nhan-vien.tsx`, `nhan-vien-danh-sach.tsx`, `nhan-vien-can-xu-ly.tsx` · ADR-152, ADR-172.

**Được sửa:** các file ấy và test, component hình người dùng chung với DTN-04 và DTN-05. **Không đụng:** hồ sơ, backend.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Đầu trang là hàng người hôm nay kèm giờ đến; dưới là *Cần xử lý*, bốn ô lọc, danh sách ba dạng. Thẻ có hình, vòng tiến độ, bài dạy tiếp, nút ô công. Không bớt việc chờ hay cảnh báo nào đang có.
- A2 — Hình người là tranh suy từ mã người, không phải ảnh thật; không thêm chỗ tải ảnh. Hai người trùng tên gọi thì ghi đủ họ tên.
- A3 — Vòng tiến độ luôn kèm chữ *N trên M bài làm được*. Người dùng bàn phím và trình đọc màn hình mở được hồ sơ. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high (FE), sau DTN-06. **Nhận việc:** Claude Opus medium, 2026-12-30, worktree DTN.

**Bằng chứng** (`fe/src/app/chu-quan/nhan-vien/nhan-vien-hang-nguoi.test.tsx`):
- A1 → nhóm *Hàng người hôm nay* và *Tiến độ trong danh sách*. Việc chờ duyệt, việc quá hạn, *Cần đào tạo*, *Đã khoá*, *Ô công đã huỷ* giữ nguyên, test cũ của trang vẫn xanh; thêm *Chọn vị trí cho …*.
- A2 → *hình là tranh sẵn suy từ mã người*; ca đầu có hai người cùng tên gọi *Thị Mai*, cả hai ghi đủ họ tên. Trang Đào tạo và Bài học của tôi dùng cùng hình.
- A3 → *vòng luôn kèm chữ ở cả ba dạng*; hàng người là nút có tên đọc *Mở hồ sơ …, đến 05:40*.
- Ax-1 → `verify.sh --only fe` xanh. Ax-3 → chụp và đo ở 360, 390, 1280 px, sáng và tối, ba dạng: trang không cuộn ngang, không chỗ bấm dưới 44 px. Ax-4 → dòng *trang chính có hình và tiến độ*.
- Chọn khi thi công: bản mẫu còn nhắc tick trạm ở *Cần xử lý*; lời nhắc ấy đã có trong hồ sơ (DTN-06), không lặp ở trang chính.

<a id="dtn-08"></a>
## DTN-08 — Việc giao trỏ tới bài có sẵn

**Vì sao.** U-171: giữ cả hai loại hướng dẫn, nhưng việc giao thì chỉ trỏ tới bài, để khỏi viết lại cùng một cách làm mỗi lần giao.

**Đọc:** ADR-189 điểm 8 · `be/internal/daotao/`, cửa giao việc ở `docs/product/3-be/openapi.yaml` · `fe/src/app/chu-quan/_components/` phần giao việc · `trang-ca-nhan.tsx`.

**Được sửa:** migration mới, BE và hợp đồng của việc giao, form giao việc, chỗ hiện việc ở trang Cá nhân. **Không đụng:** hướng dẫn riêng đã gắn vào việc cũ.

**Giữ nguyên:** I-018, I-031.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Giao việc chọn được một bài, để trống được. Bài đã ẩn thì không chọn được; việc cũ trỏ tới bài sau này bị ẩn vẫn đọc được, ghi *bài đã ẩn*.
- A2 — Người nhận bấm vào việc thì mở đúng bài, kể cả khi bài ngoài lộ trình của họ; ngoài bài ấy không đọc thêm được bài nào khác.
- A3 — Việc cũ có hướng dẫn riêng hiện như trước. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (DB + BE + hợp đồng, rồi FE), sau DTN-05. **Nhận việc:** 2026-12-30, Claude Code, nhánh `DTN`.

**Bằng chứng (2026-12-30, Claude Code):**
- A1 — `TestI030_GiaoViecTroToiBai` (để trống, bài ẩn bị từ chối mà không ghi việc, việc cũ trỏ bài ẩn vẫn đọc và sửa được, đổi và gỡ có vết); màn: `giao-viec.test.tsx` các ca `DTN-08`.
- A2 — `TestI057_NguoiNhanChiDocDungBaiCuaViecMinh` (bài ngoài lộ trình đọc được, người khác không, giao lại hay ẩn việc thì hết); màn: `trang-ca-nhan.test.tsx` các ca `DTN-08`.
- A3 — hướng dẫn riêng còn nguyên ở `trang-ca-nhan.test.tsx` và test cũ của `be/internal/giaoviec`.
- Ax-2 — `TestI030_GiaoViecCungLucAnBai`: bài đang được ẩn thì lời giao chờ rồi bị từ chối. Bỏ `FOR SHARE` thì test đỏ.
- Ax-3 — chạy thật ở 360, 390, 1280 px, sáng và tối: trang Cá nhân không cuộn ngang, không nút nào dưới 44 px; trang Giao việc không cuộn ngang, ô chọn bài 44 px trên điện thoại, hai dòng chữ mới 14 px. Chữ 10–12 px và nút nhỏ còn lại của trang Giao việc có từ trước, việc này không đổi.
- Duyệt: agent `duyet`, 2026-12-30, *nhập được sau khi sửa số bản*. Đã sửa: số hợp đồng, bước và lược đồ (sau khi rebase lên SMN-12 là `0.177.0`, bước 89, lược đồ 61), test mở đúng bài, test đồng thời, cỡ chữ. Hộp tin cũng mở được bài, vì cùng danh sách việc. Phần sửa ấy được `duyet` đọc lại cùng ngày: *nhập được*. Hộp tin chạy thật ở 360, 390 (sáng, tối) và 1280 px: nút 44 px, không cuộn ngang, Escape chỉ đóng ngăn bài.

<a id="dtn-09"></a>
## DTN-09 — 27 bài gợi ý vào máy

**Vì sao.** Kho trống thì chủ quán phải gõ từ đầu. Bản mẫu có 27 bài: bài mang cờ `luat` dựa trên shop-facts, phần còn lại là Claude soạn.

**Đọc:** mảng `BAI0` trong [dung-chung.js][js] · shop-facts §3, §4.5, §5.

**Được sửa:** một script nạp chạy tay ở `db/seed/`, test của nó. **Không đụng:** migration; không tự chạy trên database thật.

**Đã duyệt (2026-12-30, chủ repo):** *"giữ hết 27 bài"* — nạp đủ 27 bài của `BAI0`, không bỏ, không sửa câu nào. Tỉ lệ bột, canh, nước chấm để trống cho chủ quán tự điền, và **không** ghi vào repo vì repo công khai.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Danh sách chủ repo đã duyệt vào entry này. Script chạy lần hai không sinh bài trùng, không đè bài chủ quán đã sửa.
- A2 — Không nạp video mẫu: bài nào chưa có link thật thì để *chưa có video*.
- A3 — Chủ repo chạy một lệnh, mở trang Đào tạo thấy đủ bài đã duyệt. Ax-1.

**Phiên.** L1 · Sonnet medium, sau DTN-03 và lời duyệt nội dung. **Nhận việc:** 2026-12-30, Claude Code, nhánh `DTN`. DTN-03 chỉ còn chờ chủ repo dùng thử nên không chặn việc này.

**Bằng chứng (2026-12-30, Claude Code):**
- A1 — `db/seed/bai-hoc-goi-y.sql`, chạy bằng `make bai-hoc-goi-y`; test là khối *bài học gợi ý* trong `scripts/db-check.sh`: nạp đủ 27 bài, sửa một bài, ẩn một bài, chạy lại thì mọi dòng giữ nguyên; chưa có chủ quán thì dừng và nói rõ. Đổi file nạp cho đè bài cũ, dựng lại bài ẩn, sinh dấu ngẫu nhiên hay bỏ kiểm chủ quán thì test đỏ. Trên database dùng thử, 27 bài đọc ra khớp từng chữ với `BAI0`.
- A2 — cùng khối ấy: bài nào mang mã video thì đỏ. Ba chỗ *(Bạn điền … vào đây.)* còn nguyên.
- A3 — chủ repo chạy lệnh trên database thật ngày 2026-12-30: *nạp 27 bài, bỏ qua 0 bài*, mở trang Đào tạo và báo *"đã thấy đủ 27 bài"*.

<a id="dtn-10"></a>
## DTN-10 — Nghiệm thu bài học và hồ sơ

**Vì sao.** Từng bước xanh không chứng minh cả vòng chạy đúng. Người làm bước này **không** viết bước nào ở trên.

**Đọc:** hai bản mẫu, ADR-189, entry của mọi bước. **Được sửa:** chỗ lệch nhỏ kèm test; lệch lớn thì mở việc mới.

**Acceptance** (viết 2026-12-29, trước khi nghiệm thu):
- A1 — Chạy ba tình huống diễn thử của bản mẫu trên trang thật, backend thật, database dùng xong bỏ, ba tài khoản: chủ quán, quầy, trạm.
- A2 — Số bài làm được của một người giống nhau ở trang Đào tạo, trang Nhân viên và điện thoại của chính người ấy, sau mỗi lần ghi.
- A3 — Gọi thẳng cửa bằng tài khoản trạm: không đọc được đánh giá theo kỳ, ghi chú riêng, tiến độ hay lời ghi của người khác, bài ngoài lộ trình.
- A4 — Chủ repo mở trên iPhone thật một bài có video thật, xem hết và thấy trạng thái đổi ở máy chủ quán. Lane đóng, file chuyển vào `work/backlog_done/`.

**Phiên.** L1 · Opus high, người không viết các bước trên, sau mọi bước DTN. **Nhận việc:** 2026-12-30, Claude Opus medium, `../lean_wt/DTN`, nhánh `DTN`, từ `018b5f9f`.

**Bằng chứng (2026-12-30, Claude Code)** — bấm bằng trình duyệt ở 390 px trên bản production, backend thật, database riêng `dtn10`, không đụng `banhcuon-db-1`:
- A1 — cả ba tình huống chạy trọn bằng nút trên màn: chủ quán, quầy, trạm (tráng bánh, gấp bánh). Video YouTube thật phát trong trang.
- A2 — mười lần đọc, trước và sau từng lần xem, ghi, thêm bài, thêm vị trí, đánh dấu nhanh: số ở trang Đào tạo của chủ quán và của quầy, danh sách Nhân viên, hồ sơ, trang Cá nhân và Bài học của tôi luôn bằng nhau.
- A3 — 23 lời gọi bằng tài khoản trạm vào đánh giá, ghi chú, tiến độ, ghi nhận, kho bài và mọi cửa ghi đều bị từ chối 403 hoặc 404. Quét 71 cửa `GET`: không cửa nào trả lời đã cài làm dấu. Cửa của mình chỉ có bài trong lộ trình và lời ghi của bài ấy.
  Người của trạm mà đăng nhập đứng quầy thì đọc được tiến độ mọi người, vì quyền theo chỗ đứng (ADR-085, U-173); đánh giá và ghi chú vẫn 403.
- A4 — **chờ chủ repo cầm iPhone.** Đã tập trọn bằng trình duyệt giả iPhone qua `make dev-iphone`: xem hết một video, bấm nhờ kèm, máy chủ quán đổi thành *Đã xem, chờ kèm* sau khi **tải lại trang**; trang đang mở không tự đổi.
- DTN-03 A5 — máy chạy đạt: thêm bài kèm link thật trong một lần gõ, xem trong trang, đổi qua bốn dạng link, gỡ, sửa, ẩn; link danh sách phát và kênh bị từ chối ở ô, chữ còn nguyên. Lời chủ repo: chờ, thử cùng A4.
- DTN-06 A5 — máy chạy đạt: hồ sơ nêu bài dạy tiếp kèm lý do, bốn số đúng, lọc *Chưa học* ra đúng các bài còn thiếu; ẩn một lần ghi thì số lùi lại. Lời chủ repo: chờ, thử cùng A4.
- Lệch đã sửa: ẩn bài xong, trang báo *Không tìm thấy bài này* thay vì *Đã ẩn bài* như bản mẫu. Test đỏ trước khi sửa: `kho-bai.test.tsx` ca *ẩn xong thì đóng hết ngăn, nói đã ẩn, không báo như bài bị mất*.
- `verify.sh --only fe` xanh.

[dt]: ../docs/product/4-fe/thiet_ke/styke/nhan-vien/dao-tao.html
[nv]: ../docs/product/4-fe/thiet_ke/styke/nhan-vien/nhan-vien.html
[js]: ../docs/product/4-fe/thiet_ke/styke/nhan-vien/nguon/dung-chung.js
[sf]: ../master_plan/shop-facts.md
[adr]: ../docs/decisions.md
[khung]: ../docs/product/4-fe/01-khung-fe.md
[api]: ../docs/product/3-be/openapi.yaml
