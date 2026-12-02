# Bước 13 — Migration và nghiệm thu cả lược đồ

Năm lát lõi đã có chỗ cất dữ liệu và giữ vết. Bước này ghép chúng thành một quá trình có thể dựng từ đầu, kiểm đường lùi, nạp mồi, đối chiếu và diễn một buổi bán. Khi hiểu cách nghiệm thu ấy, bạn sẽ thấy lane quản trị ở bước mười bốn dùng lại cùng cách làm.

## Dựng được cũng phải biết lùi đến đâu

P2-09 nhận cả năm lát P2-04 đến P2-08 cùng công cụ và quy ước đặt tên QC-05. Kết quả gồm sổ thứ tự migration, các cặp up và down, cùng cổng so tên schema. ADR-065 quy định đường lùi. Cần thấy các liên kết thật mới biết gỡ đối tượng nào trước và chỗ nào phải chặn vì đang giữ dữ liệu.

Ví dụ, down của hộp tin lấy khóa bảng station_message, kiểm bảng còn dòng không, rồi mới gỡ trigger và bảng nếu đủ điều kiện. Đây là một migration thêm sau pha đầu nhưng dùng lại khuôn đường lùi. Nếu down không kiểm dữ liệu, nó có thể gỡ luôn lịch sử. Nếu đoán số rồi force, dấu phiên bản có thể lệch schema thật vì force không chạy bù SQL.

Hình: Hình tổng đi từ các lát đã có tới migration và kiểm đường lùi. Một nhánh đưa dữ liệu mồi từ nguồn vào database kiểm; các lát cùng mồi cung cấp nền cho đối chiếu và proof. Khi có đủ bằng chứng migration, mồi và đối chiếu, scenario diễn chuỗi nghiệp vụ rồi đọc lại ở kết nối khác. Cuối cùng mới chấm cổng và rà ranh giới, đường trỏ. Đây là trình tự chuẩn bị bằng chứng, không phải chỉ đếm bảng đã tạo.

## Đọc lịch sử migration như một quá trình mở rộng

Hình: S7 là dòng thời gian các file up thật, mỗi file có một down cùng thân tên. Giai đoạn đầu dựng bán hàng lõi, menu, liên hệ đơn mang đi, dấu lần gửi, QR, đường tiền, sản xuất rồi người và vết. Các nhóm trong hình giúp đọc; mốc số ở đầu tên file mới quyết định thứ tự áp. Dòng thời gian là ảnh chụp tại ngày biên soạn, không thay sổ migration khi có bước mới.

Sau lõi, các migration thêm sổ nguyên liệu, chấm công và khoản của người. Tiếp đó có trả nợ dần, ghi nhận bánh làm sai, khoảng chặn tạo đơn và đếm két đối soát. Nhóm siết vết cùng đường tiền bổ sung khóa số đếm ngày đã ký, vết thêm dòng con, tên lỗi từ chối trigger, nợ đơn lẻ, vết chế độ nghiêm, lựa chọn mặc định, mở lại sổ đếm và giảm giá cả đơn.

Lượt quản trị tiếp theo thêm giao việc, đào tạo, danh mục combo, tài khoản và khoản chi, rồi thêm bán combo cùng tỷ lệ nhắc nguyên liệu. Nhóm số khai và khoản con tiếp tục với sổ tối thiểu, số người đang làm, hủy chấm công nghiêm, ẩn lựa chọn, hủy việc khi đóng phiên, hạn giao việc và khoản chi chi tiết.

Nhóm khách và hộp tin lần lượt bổ sung tài khoản khách, vết của khách, đăng nhập Google, xác nhận Gmail, hộp tin, báo nghỉ và sổ gọi model. Phần cuối hình siết đường đọc ghi bằng chỉ mục, ảnh sản phẩm, khóa sửa dòng đơn và ngày bán khớp mốc. Sau đó là yêu thích, gộp kho với khoản chi, khóa ngày sổ đếm, cập nhật combo và ảnh combo. Những bổ sung ấy giải thích vì sao ER tại nền bài có nhiều cột hơn migration tạo bảng đầu tiên.

## Hiểu dirty trước khi sửa dấu phiên bản

Hình: S9 dùng migration hộp tin để so hai trường hợp lỗi. Up lỗi trong giao dịch thì schema vẫn ở trước bước mới, nhưng dirty mang số bước định chạy. Down bị khóa chặn thì schema vẫn ở sau bước định gỡ, dù dirty mang số bước dưới. Cả hai nhánh đều đi qua đọc lỗi, kiểm schema thực tế, sửa dấu về phiên bản thật và kiểm phiên bản sạch trước khi chạy tiếp. Nếu cần thay đổi chỗ đang có dữ liệu, nhánh phù hợp là thiết kế migration mới đi tới.

Không có một lệnh force chung cho mọi lỗi. Sau khi xử lý nguyên nhân và sửa dấu đúng phiên bản, mới chọn lệnh chạy lại phù hợp với schema thực tế. Với ví dụ down hộp tin bị chặn, không được mặc định lấy số version đi kèm dirty làm câu trả lời schema đang ở đâu.

Trên database kiểm riêng từ số không, bộ kiểm đi xuôi từng bước và chụp schema, đi lùi từng bước để so ảnh chụp, rồi xuôi lại cả dãy. Sau đó nạp mồi, thử khóa chặn, gỡ dirty đúng bước, xuôi lại và so schema. Đây là bằng chứng dựng lại lược đồ và đường lùi, không phải bằng chứng khôi phục dữ liệu bán hàng đã mất.

## Dữ liệu mồi phải đọc nguồn thật

P2-10 cần bán hàng lõi, menu và những dữ kiện mà kế hoạch chỉ tới. Nó tạo bài dữ liệu mồi, chương trình seed và phần mã QR theo số bàn. Danh mục cùng cấu trúc bản chụp phải có trước để thử các ca giá; mồi chuẩn sau đó làm nền cho đối chiếu và scenario.

Chương trình seed đọc nguồn dữ kiện quán lúc chạy. Tài liệu mồi giải thích cách so danh mục và các ca giá với owner, còn db-check dựng và chấm trên database riêng. Bài học không chép giá thành một bản riêng. Nếu người viết test tự nghĩ một menu khác, test có thể xanh mà schema vẫn chưa biểu diễn được menu thực tế của dự án.

## Query phải từng biết báo lỗi

P2-11 nhận năm lát, mồi P2-10, các tập đối chiếu pha một và phép kiểm quy ước P2-03. Kết quả là tài liệu đối chiếu, các query, proof và script chạy. Query cần bảng thật để đọc; proof cần nền dữ liệu đúng rồi cài lỗi có chủ đích. Chạy query trên bảng rỗng và nhận rỗng chưa chứng minh nó phát hiện được sai.

Một file bất biến có thể chứa nhiều khối đánh dấu bằng hai ký tự @, mỗi khối ứng với một tập. Nhóm QD được kiểm riêng. Bộ chạy so danh sách mã, không chỉ đếm số query, để hai mã trùng không che một mã thiếu. Mục chưa có câu đối chiếu hợp lệ phải được ghi rõ trong owner, không âm thầm bỏ qua.

Ví dụ của I-018 làm trắng lý do ở một vết đã có rồi kiểm đúng query báo lỗi. Proof phải làm đúng tập dự kiến phát hiện; một câu luôn trả rỗng không được nhận dấu xanh chỉ vì đầu ra rỗng. Giới hạn của query về vết vẫn như bước mười hai đã giải thích.

## Diễn buổi bán rồi chấm ngược đề bài

P2-13 cần P2-03 đến P2-12 theo bảng phụ thuộc. Nó ghép các lát qua scenario, lưu bằng chứng ở file cổng và bộ scenario. Ba tình huống gồm gọi QR tại bàn, ba đơn mang đi và đổi giá giữa buổi. Các bước ghi được COMMIT; sau đó đọc lại ở kết nối khác và dùng bộ chấm yêu cầu để kiểm dữ liệu còn đọc được.

Test từng bảng có thể đúng mà chuỗi thao tác vẫn thiếu dữ liệu để hoàn tất hoặc đọc lại một lần bán. Vì vậy, cổng xem cả độ phủ mã bất biến, khả năng query báo lỗi, lời từ chối ở tầng database và hai câu trả lời cho mỗi yêu cầu dữ liệu. Nó còn xem đường lùi chạy thật, mồi khớp nguồn, scenario đi hết và mốc tính tiền có nguồn.

Những phần còn lại của cổng kiểm ranh giới pha, câu nghiệp vụ có bị đoán thay không, phần nợ pha một đã được xử lý chưa và đường trỏ giữa owner với mục lục có đúng không. Đây là các nhóm bằng chứng của cổng, không phải một lần ký mới trong bài học. Khi đủ bằng chứng, chuyển pha vẫn cần người có quyền ký. Nếu phát hiện chỗ hở, không lặng lẽ thiết kế bù chỉ để lần chấm thành xanh.

P2-14 chạy sau P2-13 để rà toàn bộ đầu ra cùng đường trỏ. Một lát đúng riêng vẫn có thể bị đọc sai nếu tài liệu cũ dẫn tới đề xuất lịch sử hoặc pha hai tự nhận quyền thiết kế cửa gọi. Khi rà bộ lọc, đặt output chưa lọc cạnh output đã lọc. Làm vậy giúp phân biệt tập rỗng thật với bộ lọc sai làm biến mất dữ liệu.

## Tự kiểm và gợi ý

Down bị chặn thì schema ở đâu? Trong ví dụ hộp tin, nó vẫn sau bước định gỡ. Kiểm thực tế trước khi sửa dấu; version kèm dirty không phải đáp án mặc định.

Có thể lấy S1 làm lịch áp SQL không? Không. S1 nói phụ thuộc công việc; S7 và sổ migration giữ thứ tự file.

Dựng schema từ số không đã chứng minh phục hồi dữ liệu bán hàng chưa? Chưa. Hai loại bằng chứng ấy khác nhau.

Owner đổi dữ kiện thì mồi cập nhật bằng cách nào? Seed đọc nguồn lúc chạy, rồi bộ kiểm so danh mục và các ca với owner trên database riêng.

Proof cần báo ở đâu? Đúng tập query dự kiến. Danh sách mã phải được so đầy đủ, còn phạm vi chưa đối chiếu được phải được ghi rõ.

Có file test đã đủ điền ô bằng chứng chưa? Chưa. Cần output chạy thật; đủ bằng chứng vẫn chưa thay chữ ký chuyển pha.

Người mới có tìm đúng schema và lời luật bằng các link không? Các đường trỏ phải dẫn tới migration đang thắng và đúng owner, đồng thời kết quả lọc phải được đối chiếu với kết quả gốc.

## Tóm tắt năm ý cần nhớ

Thứ nhất, đường lùi có điều kiện và phải bảo vệ dữ liệu đang có.

Thứ hai, dirty buộc đọc lỗi cùng schema thật; force chỉ chỉnh dấu phiên bản.

Thứ ba, dữ liệu mồi lấy từ nguồn của quán, không tạo bản dữ kiện riêng.

Thứ tư, proof phải khiến đúng query báo lỗi và scenario phải được đọc lại sau COMMIT.

Thứ năm, cổng cần bằng chứng, đường trỏ đúng và chữ ký đúng quyền; không tự quyết để làm xanh.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 1204–1469), `docs/private/db/buoc-12-nguoi-thoi-diem-va-vet/03-cac-lop-kiem-vet.md`, `docs/private/db/buoc-13-migration-va-nghiem-thu/03-dirty-va-dung-lai.md`, `docs/decisions.md`, `docs/product/00-index.md`, `master_plan/DB_master_plan_banh_cuon_ba_thanh.md`, `docs/product/2-db/07-thu-tu-migration.md`, `docs/product/2-db/08-du-lieu-moi.md`, `docs/product/2-db/09-doi-chieu-bat-bien.md`, `docs/product/2-db/11-cong-chat-luong-pha-2.md`.

`db/migrations/`, `db/migrations/20261103120000_hop_tin.down.sql`, `db/seed/seed.pl`, `db/seed/ma-qr-so-ban.sql`, `db/reconcile/`, `db/reconcile/i018.sql`, `db/reconcile/proof/`, `db/reconcile/proof/i018_1.sql`, `db/scenario/`, `db/scenario/s1_qr_tai_ban.sql`, `db/scenario/s2_ba_don_mang_di.sql`, `db/scenario/s3_doi_gia_giua_buoi.sql`, `db/scenario/doc_lai.sql`, `db/scenario/yc.sql`.

`scripts/check-schema-names.sh`, `scripts/check-phase-boundary.sh`, `scripts/db-check.sh`, `scripts/reconcile.sh`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-s7-dong-thoi-gian.png`, `hinh/02-s9-dirty-va-dung-lai.png`
