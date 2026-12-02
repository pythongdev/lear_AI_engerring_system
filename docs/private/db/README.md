# Học database từng bước từ repo Bánh cuốn Bà Thanh

Dành cho dev mới muốn hiểu dữ liệu và thứ tự thiết kế trước khi sửa code. Đọc tổng quan mỗi bước trước, rồi chọn từng ý chi tiết. Nguồn nghe của mỗi bước đủ nội dung để nạp riêng vào NotebookLM.

**Ngày biên soạn: 2026-12-02. Nền commit: `11a842f`.** Hai nguồn có mốc riêng: bài nhập môn ngày 2026-10-11 từ cây làm việc lúc ấy, bài thiết kế ngày 2026-11-30 trên nền `bee52dc`. Các câu nói về thời điểm ấy được giữ đúng tính lịch sử.

**bộ bài này không sở hữu fact nào — lệch thì owner thắng**. Bảng phân công ở [CLAUDE.md §2](../../../CLAUDE.md#2-source-of-truth); schema theo [migration](../../../db/migrations/), ý định theo [tài liệu database](../../product/2-db/), luật theo [bất biến](../../../quality/invariants.md), dữ kiện quán theo [shop-facts.md](../../../master_plan/shop-facts.md).

Hai file gốc [nhập môn](nhap-mon-database.md) và [các bước thiết kế](cac-buoc-thiet-ke-db.md) được giữ nguyên làm bản đầy đủ.

## Lộ trình

Phần A là nền tảng, bước 01–05. Phần B đi theo quá trình thiết kế, bước 06–17. Phần quản trị P2A tách thành bước 14 và 15 để không dồn tám sơ đồ vào một lần học.

1. [Database giữ điều gì?](buoc-01-nen-tang/00-tong-quan.md) — Vì sao một lần bán cần nhiều loại dữ liệu và nhiều bảng?
2. [Môi trường và các nhóm bảng](buoc-02-moi-truong-va-ban-do/00-tong-quan.md) — Mở database nào và bắt đầu tìm bảng ở đâu?
3. [Theo một lượt khách ăn tại bàn](buoc-03-mot-luot-khach/00-tong-quan.md) — Bàn, phiên, đơn, việc bếp và hóa đơn khác nhau ở đâu?
4. [Kiểu dữ liệu và lớp bảo vệ](buoc-04-kieu-va-bao-ve/00-tong-quan.md) — Database tự chặn sai và giữ lịch sử bằng những cơ chế nào?
5. [Tự đọc database và bộ kiểm](buoc-05-tu-doc-database/00-tong-quan.md) — Tuần đầu nên mở gì, đọc gì và chạy phép kiểm nào?
6. [Đề bài và thứ tự thiết kế](buoc-06-de-bai-va-phu-thuoc/00-tong-quan.md) — Vì sao câu hỏi của quán phải có trước hình bảng?
7. [Ranh giới, quy ước và DBMS](buoc-07-ranh-gioi-va-quy-uoc/00-tong-quan.md) — Cần thống nhất gì trước khi dựng từng lát database?
8. [Bán hàng lõi và vòng đời](buoc-08-ban-hang-va-trang-thai/00-tong-quan.md) — Làm sao nối đúng bàn với đơn và đọc đúng chuyển trạng thái?
9. [Menu và bản chụp trên đơn](buoc-09-menu-va-ban-chup/00-tong-quan.md) — Làm sao đọc lại lần đặt khi menu đã đổi?
10. [Đường tiền và ngày bán](buoc-10-duong-tien/00-tong-quan.md) — Lần theo một khoản thu hay hoàn thế nào để không đếm trùng?
11. [Sản xuất theo mẻ](buoc-11-san-xuat-theo-me/00-tong-quan.md) — Một mẻ phục vụ nhiều đơn mà vẫn lần về từng phần bằng cách nào?
12. [Người, thời điểm và vết sửa](buoc-12-nguoi-thoi-diem-va-vet/00-tong-quan.md) — Dữ liệu nào cho biết ai làm, lúc nào và trước sửa khác sau sửa ra sao?
13. [Migration và nghiệm thu cả lược đồ](buoc-13-migration-va-nghiem-thu/00-tong-quan.md) — Làm sao dựng, lùi và chứng minh các lát chạy cùng nhau?
14. [Quản trị: sổ lượng, người và khoản chi](buoc-14-quan-tri-so-ngay/00-tong-quan.md) — Lane quản trị dùng lại nền dữ liệu thế nào?
15. [Quản trị: công việc, menu và tài khoản](buoc-15-quan-tri-cong-viec/00-tong-quan.md) — Các lát giao việc, đào tạo, combo và tài khoản nối vào đâu?
16. [Các lát thêm sau](buoc-16-cac-lat-them-sau/00-tong-quan.md) — Mở rộng schema mà vẫn truy được nguồn bằng cách nào?
17. [Bản đồ schema và cách thêm bảng](buoc-17-ban-do-va-thuc-hanh/00-tong-quan.md) — Hôm nay thêm một bảng thì phải chuẩn bị và chứng minh những gì?

## Dùng với NotebookLM

Mỗi bước dùng một notebook riêng hoặc một nguồn trong notebook chung. Nạp `notebooklm.md` của bước cùng các ảnh `hinh/*.png` được liệt kê cuối file. Bản nghe được biên tập riêng thành lời giảng, không cần mở liên kết để theo bài. Mục “Nguồn đối chiếu” cuối file gom các đường dẫn để tra sau khi nghe; không cần đọc mục này thành audio.

Có thể yêu cầu: “Giải thích theo thứ tự tổng quan rồi từng ý, nói rõ quan hệ và các cột then chốt, đọc câu tự kiểm rồi dừng một nhịp trước gợi ý trả lời. Không đọc đường dẫn ở mục Nguồn đối chiếu. Không thêm luật hoặc số tiền ngoài nguồn.” Khi cần tra đủ cột trong ER, mở bài chi tiết hoặc migration được dẫn.

## Mở HTML và đọc hình

Mở [index.html](index.html) bằng trình duyệt, rồi chọn thẻ bước. Mỗi trang bước chứa tổng quan và toàn bộ chi tiết, mục lục, link trước/sau và mã Mermaid dưới ảnh. CSS nội tuyến, font hệ thống, không script hay tài nguyên mạng; giữ nguyên cây repo để các link owner mở đúng.

Ảnh SVG và PNG được vẽ từ `.mmd` bằng Mermaid 11.4.1 qua [cong-cu/ve-anh.cjs](cong-cu/ve-anh.cjs), theo lệnh ở mục “Kiểm và xuất lại”; mỗi khi sửa `.mmd`, phải vẽ lại cả SVG và PNG cùng tên.

Khối Mermaid trong Markdown trùng từng byte với file `.mmd`. Sơ đồ gốc giữ nguyên nội dung. Mỗi bước có thêm một hình tổng thể hiện luồng hoặc quan hệ chính đã có trong nguồn; lời dưới hình giải thích cách đọc mũi tên. File S4 dài hơn các bài chi tiết khác vì giữ nguyên sơ đồ toàn schema; đây là bản tra cứu, không cần học thuộc.

## Bảng đối chiếu mục gốc → bước

Mỗi hàng dưới là một tiêu đề cấp hai, ba hoặc bốn của nguồn. Mục cha ghi nơi phần mở đầu của nó nằm; các mục con có hàng riêng. Hai phần mở bài trước tiêu đề cấp hai đầu tiên lần lượt nằm ở bước 01 và 06. Chỉ mục kiểm còn ghi khoảng dòng cho mọi đoạn, nên mỗi dòng nguồn được giao đúng một file chi tiết.

| Nguồn và mục gốc | Bước | File bóc tách |
|---|---|---|
| A · 1. Dự án cần database để làm gì? | 01 | [Ba câu hỏi khi đọc dữ liệu](buoc-01-nen-tang/01-cau-chuyen-du-lieu.md) |
| A · 2. Những khái niệm cần nắm trước | 01 | [Bảng, khóa và giao dịch](buoc-01-nen-tang/02-bang-khoa-giao-dich.md) |
| A · 3. Môi trường database | 02 | [Database, schema và vai kết nối](buoc-02-moi-truong-va-ban-do/01-moi-truong.md) |
| A · 4. Bản đồ các nhóm bảng | 02 | [Tìm bảng theo nhóm nghiệp vụ](buoc-02-moi-truong-va-ban-do/02-nhom-bang.md) |
| A · 5. Hiểu quan hệ qua một lượt khách ăn tại bàn | 03 | [Bản đồ quan hệ của một lượt khách](buoc-03-mot-luot-khach/01-quan-he.md) |
| A · Bàn vật lý khác phiên bàn | 03 | [Bàn vật lý, phiên và lượt gọi](buoc-03-mot-luot-khach/02-ban-phien-don.md) |
| A · Phiên bàn khác đơn gọi món | 03 | [Bàn vật lý, phiên và lượt gọi](buoc-03-mot-luot-khach/02-ban-phien-don.md) |
| A · Dòng món khác việc bếp | 03 | [Dòng món và việc bếp](buoc-03-mot-luot-khach/03-dong-mon-va-bep.md) |
| A · Đơn khác hóa đơn | 03 | [Đơn gọi và hóa đơn](buoc-03-mot-luot-khach/04-don-va-hoa-don.md) |
| A · 6. Vì sao lưu cả tên và giá trong dòng đơn? | 03 | [Tên và giá của lần đặt](buoc-03-mot-luot-khach/05-ban-chup.md) |
| A · 7. Quy ước kiểu dữ liệu đáng nhớ | 04 | [Đọc ý nghĩa từ kiểu và hậu tố](buoc-04-kieu-va-bao-ve/01-kieu-du-lieu.md) |
| A · 8. Database tự bảo vệ dữ liệu như thế nào? | 04 | [Ràng buộc và thời điểm kiểm](buoc-04-kieu-va-bao-ve/02-rang-buoc.md) |
| A · Vết thay đổi và không xoá cứng | 04 | [Vết sửa và dấu hủy](buoc-04-kieu-va-bao-ve/03-vet-va-khong-xoa.md) |
| A · 9. Tự mở database và đọc thử | 05 | [Mở psql và đọc thử](buoc-05-tu-doc-database/01-doc-bang.md) |
| A · 10. Migration và các lớp kiểm | 05 | [Phân biệt migration, test và đối chiếu](buoc-05-tu-doc-database/02-migration-va-kiem.md) |
| A · 11. Lộ trình đọc cho tuần đầu | 05 | [Lộ trình tuần đầu](buoc-05-tu-doc-database/03-tuan-dau.md) |
| B · 1. Bức tranh lớn: câu hỏi của quán đi trước hình bảng | 06 | [Câu hỏi đi trước bảng](buoc-06-de-bai-va-phu-thuoc/01-buc-tranh-lon.md) |
| B · S1 — Các phụ thuộc của toàn quy trình | 06 | [S1 — Phụ thuộc toàn quy trình](buoc-06-de-bai-va-phu-thuoc/02-phu-thuoc.md) |
| B · 2. Những khái niệm dùng trong hành trình | 06 | [Khái niệm của hành trình](buoc-06-de-bai-va-phu-thuoc/03-tu-vung.md) |
| B · 3. Đi qua từng bước thiết kế | 06 | [Đầu vào pha 1 và cách đọc ER](buoc-06-de-bai-va-phu-thuoc/04-dau-vao.md) |
| B · 3.1. Đầu vào pha 1: biến câu chuyện thành đề bài kiểm được | 06 | [Đầu vào pha 1 và cách đọc ER](buoc-06-de-bai-va-phu-thuoc/04-dau-vao.md) |
| B · 3.2. P2-01: thống nhất ranh giới và nghĩa của bằng chứng | 07 | [P2-01 — Thống nhất bằng chứng](buoc-07-ranh-gioi-va-quy-uoc/01-bang-chung.md) |
| B · 3.3. P2-02: làm cổng hiểu đúng ranh giới pha 2 | 07 | [P2-02 — Cổng hiểu pha 2](buoc-07-ranh-gioi-va-quy-uoc/02-cong-ranh-gioi.md) |
| B · 3.4. P2-03: chọn từ vựng dữ liệu chung | 07 | [P2-03 — Từ vựng dữ liệu chung](buoc-07-ranh-gioi-va-quy-uoc/03-quy-uoc.md) |
| B · 3.5. P2-12: chọn DBMS rồi mới viết ràng buộc | 07 | [P2-12 — Nền chạy thật](buoc-07-ranh-gioi-va-quy-uoc/04-dbms.md) |
| B · 3.6. P2-04: dựng bán hàng lõi | 08 | [P2-04 — Ranh giới của bán hàng lõi](buoc-08-ban-hang-va-trang-thai/01-lat-loi.md) |
| B · S3a — ER bán hàng lõi tại nền bài | 08 | [S3a — Các bảng bán hàng lõi](buoc-08-ban-hang-va-trang-thai/02-er-loi.md) |
| B · S6a — Vòng đời của table_session.status | 08 | [S6a — Vòng đời phiên bàn](buoc-08-ban-hang-va-trang-thai/03-vong-doi-phien.md) |
| B · S6b — Vòng đời của sales_order.status | 08 | [S6b — Vòng đời đơn](buoc-08-ban-hang-va-trang-thai/04-vong-doi-don.md) |
| B · 3.7. P2-05: tách menu hiện hành khỏi bản chụp trên đơn | 09 | [P2-05 — Tách hiện hành và lịch sử](buoc-09-menu-va-ban-chup/01-lat-menu.md) |
| B · S3b — ER menu, lựa chọn và bản chụp | 09 | [S3b — Menu, lựa chọn và chuỗi thành phần](buoc-09-menu-va-ban-chup/02-er-menu.md) |
| B · S5 — Một giao dịch tạo đơn, dòng món và bản chụp | 09 | [S5 — Ghi trọn một bản chụp](buoc-09-menu-va-ban-chup/03-giao-dich.md) |
| B · 3.8. P2-06: dựng đường tiền và mốc tính tiền | 10 | [P2-06 — Giữ riêng từng loại khoản](buoc-10-duong-tien/01-lat-tien.md) |
| B · S3c — ER đường tiền | 10 | [S3c — Hóa đơn, trả trước, nợ và hoàn](buoc-10-duong-tien/02-er-tien.md) |
| B · S3d — ER tiền đầu ngày, số đếm và dấu đối soát | 10 | [S3d — Đầu két, đếm két và đối soát](buoc-10-duong-tien/03-ket-va-doi-soat.md) |
| B · 3.9. P2-07: từ nhu cầu món tới việc trạm và mẻ | 11 | [P2-07 — Nhu cầu và phần phân bổ](buoc-11-san-xuat-theo-me/01-lat-san-xuat.md) |
| B · S3e — ER sản xuất theo mẻ | 11 | [S3e — Từ việc trạm tới mẻ](buoc-11-san-xuat-theo-me/02-er-san-xuat.md) |
| B · 3.10. P2-08: nối người, thời điểm và vết sửa | 12 | [P2-08 — Gắn người và lịch sử](buoc-12-nguoi-thoi-diem-va-vet/01-lat-nguoi.md) |
| B · S3f — ER người, trực quầy và vết | 12 | [S3f — Người, trực quầy, sổ giấy và vết](buoc-12-nguoi-thoi-diem-va-vet/02-er-nguoi.md) |
| B · S2 — I-018 qua các lớp giữ và kiểm | 12 | [S2 — Kiểm vết qua nhiều lớp](buoc-12-nguoi-thoi-diem-va-vet/03-cac-lop-kiem-vet.md) |
| B · 3.11. P2-09: sắp migration và thiết kế đường lùi | 13 | [P2-09 — Đường tới và đường lùi](buoc-13-migration-va-nghiem-thu/01-duong-lui.md) |
| B · S7 — Dòng thời gian các migration hiện có | 13 | [S7 — Thứ tự các file migration](buoc-13-migration-va-nghiem-thu/02-dong-thoi-gian.md) |
| B · S9 — Đi tới, lùi có khóa chặn, dirty và dựng lại | 13 | [S9 — Xử lý dirty và dựng lại](buoc-13-migration-va-nghiem-thu/03-dirty-va-dung-lai.md) |
| B · 3.12. P2-10: nạp dữ liệu mồi từ một nguồn | 13 | [P2-10 — Dữ liệu mồi từ nguồn](buoc-13-migration-va-nghiem-thu/04-du-lieu-moi.md) |
| B · 3.13. P2-11: biến các tập sai thành truy vấn đối chiếu | 13 | [P2-11 — Query phải từng biết báo lỗi](buoc-13-migration-va-nghiem-thu/05-doi-chieu.md) |
| B · 3.14. P2-13: diễn một buổi bán để chấm cả lược đồ | 13 | [P2-13 — Diễn và đọc lại](buoc-13-migration-va-nghiem-thu/06-dien-buoi-ban.md) |
| B · 3.15. P2-14: rà lại ranh giới và đường trỏ | 13 | [P2-14 — Rà đầu ra và đường trỏ](buoc-13-migration-va-nghiem-thu/07-ra-ranh-gioi.md) |
| B · 3.16. Lane P2A: thêm quản trị bằng cùng cách làm | 14 | [P2A — Hai lượt mở rộng quản trị](buoc-14-quan-tri-so-ngay/01-lane-quan-tri.md) |
| B · S3g — ER nguyên liệu | 14 | [S3g — Nguyên liệu và số nhập theo ngày](buoc-14-quan-tri-so-ngay/02-so-nguyen-lieu.md) |
| B · S3h — ER chấm công | 14 | [S3h — Ô chấm công](buoc-14-quan-tri-so-ngay/03-cham-cong.md) |
| B · S3i — ER khoản của người | 14 | [S3i — Tạm ứng và thưởng lễ](buoc-14-quan-tri-so-ngay/04-khoan-cua-nguoi.md) |
| B · S3j — ER khoản chi và phần nối sổ lượng | 14 | [S3j — Khoản chi nối sổ lượng](buoc-14-quan-tri-so-ngay/05-khoan-chi.md) |
| B · S3k — ER giao việc | 15 | [S3k — Việc giao và lần đánh dấu](buoc-15-quan-tri-cong-viec/01-giao-viec.md) |
| B · S3l — ER đào tạo và hướng dẫn gắn việc | 15 | [S3l — Hướng dẫn và ghi nhận đào tạo](buoc-15-quan-tri-cong-viec/02-dao-tao.md) |
| B · S3m — ER danh mục, combo và phụ thu riêng | 15 | [S3m — Danh mục và combo](buoc-15-quan-tri-cong-viec/03-danh-muc-combo.md) |
| B · S3n — ER tài khoản người làm | 15 | [S3n — Tài khoản của người làm](buoc-15-quan-tri-cong-viec/04-tai-khoan.md) |
| B · 3.17. Các lát thêm sau: mở rộng mà vẫn truy ngược được nguồn | 16 | [Mở rộng mà không viết lại lịch sử](buoc-16-cac-lat-them-sau/01-mo-rong.md) |
| B · S3o — ER tài khoản khách, Google và xác nhận Gmail | 16 | [S3o — Khách, Google và xác nhận Gmail](buoc-16-cac-lat-them-sau/02-tai-khoan-khach.md) |
| B · S3p — ER hộp tin và báo nghỉ | 16 | [S3p — Hộp tin và báo nghỉ](buoc-16-cac-lat-them-sau/03-hop-tin-bao-nghi.md) |
| B · S3q — ER món yêu thích và bộ món | 16 | [S3q — Món yêu thích và bộ món](buoc-16-cac-lat-them-sau/04-yeu-thich.md) |
| B · S3r — ER số khai theo ngày và sổ gọi model | 16 | [S3r — Các sổ bổ sung nhỏ](buoc-16-cac-lat-them-sau/05-so-khai-va-model.md) |
| B · S3s — ER các khoảng ngừng nhận đơn | 16 | [S3s — Các khoảng ngừng nhận đơn](buoc-16-cac-lat-them-sau/06-ngung-nhan-don.md) |
| B · 4. S4 — Bản đồ toàn schema để lần qua các lát | 17 | [S4 — Bản đồ toàn schema](buoc-17-ban-do-va-thuc-hanh/01-ban-do-schema.md) |
| B · 5. Công thức thêm một bảng mới hôm nay | 17 | [Công thức chuẩn bị một bảng mới](buoc-17-ban-do-va-thuc-hanh/02-them-bang.md) |
| B · S8 — Cổng của công thức thêm bảng | 17 | [S8 — Đi từ câu hỏi tới bằng chứng](buoc-17-ban-do-va-thuc-hanh/03-cong-them-bang.md) |
| B · 6. Những lỗi người mới dễ mắc và chỗ repo chặn | 17 | [Những lỗi dễ mắc và chỗ chặn](buoc-17-ban-do-va-thuc-hanh/04-loi-hay-gap.md) |
| B · 7. Bài tập cuối bài và gợi ý tự đối chiếu | 17 | [Bài tập 1–3 — Phụ thuộc, bản chụp và vết](buoc-17-ban-do-va-thuc-hanh/05-bai-tap-nen.md) |
| B · Bài 1. Vì sao số bước lớn hơn lại làm trước? | 17 | [Bài tập 1–3 — Phụ thuộc, bản chụp và vết](buoc-17-ban-do-va-thuc-hanh/05-bai-tap-nen.md) |
| B · Bài 2. Một dòng món khai nhiều thành phần nhưng ghi thiếu | 17 | [Bài tập 1–3 — Phụ thuộc, bản chụp và vết](buoc-17-ban-do-va-thuc-hanh/05-bai-tap-nen.md) |
| B · Bài 3. Vết có đủ cột thì đã đủ tin chưa? | 17 | [Bài tập 1–3 — Phụ thuộc, bản chụp và vết](buoc-17-ban-do-va-thuc-hanh/05-bai-tap-nen.md) |
| B · Bài 4. Có nên thêm giá vào một dòng yêu thích? | 17 | [Bài tập 4–6 — Mục đích dữ liệu và hồ sơ đổi](buoc-17-ban-do-va-thuc-hanh/06-bai-tap-mo-rong.md) |
| B · Bài 5. Đổi tên một khoản con đang nối sổ lượng | 17 | [Bài tập 4–6 — Mục đích dữ liệu và hồ sơ đổi](buoc-17-ban-do-va-thuc-hanh/06-bai-tap-mo-rong.md) |
| B · Bài 6. Tự chuẩn bị hồ sơ cho một bảng mới | 17 | [Bài tập 4–6 — Mục đích dữ liệu và hồ sơ đổi](buoc-17-ban-do-va-thuc-hanh/06-bai-tap-mo-rong.md) |

A là `nhap-mon-database.md`; B là `cac-buoc-thiet-ke-db.md`. Phần 3.16 có lời dẫn tại bước 14; S3k–S3n ở bước 15. Các dẫn chéo trong nguồn là lời chỉ đường, không phải lần giao nội dung thứ hai.

## Kiểm và xuất lại

Nội dung bài và bản nghe được biên tập trực tiếp trong Markdown. [Chỉ mục đối chiếu](cong-cu/doi-chieu.json) giữ khoảng dòng nguồn, file đích và sơ đồ. [Công cụ đồng bộ hình tổng](cong-cu/tao-bo-bai.py) giữ tên từ bản chia đầu, nhưng chỉ đồng bộ mã hình đã viết vào Markdown và chỉ mục; không sinh bài nghe. [Công cụ kiểm](cong-cu/kiem-tra.py) kiểm cấu trúc, nguồn, link, HTML và độ khớp Mermaid; [công cụ xuất HTML](cong-cu/xuat-html.cjs) dùng Markdown làm đầu vào và CSS của bộ backend. Khi sửa nội dung, xuất lại HTML rồi kiểm, không sửa riêng bản HTML.

Lệnh kiểm từ gốc repo: `python3 docs/private/db/cong-cu/kiem-tra.py`. Công cụ xuất HTML nhận đường dẫn tới gói `markdown-it` đã có trên máy: `node docs/private/db/cong-cu/xuat-html.cjs <duong-dan-markdown-it>`. Không cần cài thư viện vào sản phẩm hay tải tài nguyên khi đọc trang.

Lệnh dựng ảnh: `NODE_PATH=<node_modules-co-playwright> node docs/private/db/cong-cu/ve-anh.cjs docs/private/db <duong-dan-mermaid-11.4.1/mermaid.min.js>`. Công cụ dùng Chromium của Playwright, xuất cả SVG và PNG cho từng nguồn; chỉ dòng `TONG so-do=46 fail=0` mới xác nhận đủ lượt vẽ hiện tại.
