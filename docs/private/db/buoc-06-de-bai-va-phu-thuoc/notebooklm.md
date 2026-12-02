# Bước 06 — Đề bài và thứ tự thiết kế

Bạn đã biết mở database và đọc các nhóm bảng. Từ bước này, ta hỏi sâu hơn: vì sao schema được thiết kế theo thứ tự ấy và mỗi bước phải để lại bằng chứng gì? Trước khi học ranh giới, quy ước và DBMS ở bước bảy, hãy bắt đầu từ câu hỏi mà quán cần trả lời.

## Đề bài có trước hình bảng

Bài thiết kế gốc dành cho sinh viên đã biết SELECT, INSERT và khóa ngoại nhưng chưa thiết kế dữ liệu cho nghiệp vụ thật. Bài được biên soạn ngày 2026-11-30 trên nền bee52dc. Sơ đồ là bản đọc tại nền bài, không phải nơi sửa schema hay chốt luật. Migration sở hữu schema, tài liệu lược đồ giải thích thiết kế, bất biến sở hữu lời luật và nguồn dữ kiện quán giữ fact của quán.

Có nhiều bảng chưa chứng minh ta đọc lại được một lần thu hoặc biết ai sửa dữ liệu. Repo đi từ dữ kiện và luồng công việc tới yêu cầu dữ liệu cùng những điều cần bảo vệ. Khi bắt đầu pha hai, người thiết kế đã có đề bài và cách chấm. ADR-035 ghi cách chia pha; ADR-049 ghi kế hoạch pha hai.

Ví dụ, YC-08 đặt yêu cầu đọc lại trường hợp nhập từ sổ giấy. bill.booked_at và bill.created_at giữ hai mốc khác nhau, còn paper_ledger giúp lần lại sổ giấy. Nếu chỉ giữ một cột ngày chung, bạn có thể mất câu trả lời về thời điểm nghiệp vụ và thời điểm nhập vào máy dù mọi dòng đều có khóa chính hợp lệ. Bài test nhập bù hai mốc kiểm đúng khả năng đọc riêng ấy.

Hình: Hình tổng đi từ dữ kiện quán và ranh giới hệ thống tới yêu cầu dữ liệu, bất biến và tầng bảo vệ. Sau đó mới tới quy ước, DBMS, các lát schema và bằng chứng kiểm. Mũi tên thể hiện đường chuyển từ câu hỏi sang chỗ cất và cách chấm, không phải các câu SQL chạy lần lượt.

## Phụ thuộc khác với số thứ tự

Hình: S1 vẽ các phụ thuộc của toàn quy trình. Đường liền giữa các việc pha hai theo cột “Cần xong trước” của kế hoạch; nhiều đường cùng vào một việc nghĩa là cần đủ những đầu vào ấy. P2-01 mở nền ranh giới; P2-02 làm cổng hiểu ranh giới, còn P2-03 thống nhất dữ liệu. P2-12 chốt DBMS rồi mới tới năm lát lõi. Bán hàng làm nền cho tiền và sản xuất; người và vết cần đường tiền. Từ các lát, quy trình đi sang migration, dữ liệu mồi, đối chiếu, diễn buổi bán và rà ranh giới. Nét đứt chỉ đường đọc hoặc giao sang lane khác, không thêm phụ thuộc bắt buộc.

Số lớn hơn không có nghĩa làm sau. P2-12 phải đi trước các lát vì cần biết DBMS để viết ràng buộc chạy thật. Mô tả khả năng song song trong kế hoạch khái quát hơn bảng phụ thuộc; ở đây ta theo bảng: P2-06 và P2-07 còn cần P2-04, P2-08 còn cần P2-06. Thứ tự file SQL là chuyện khác vì mỗi migration có thể sửa bảng do file trước tạo. S1 không phải lệnh chạy migration.

## Những từ sẽ gặp suốt hành trình

Bất biến là mệnh đề cần giữ đúng qua các thao tác. I-009 nói về bản chụp giá; I-018 nói về vết cập nhật. Một yêu cầu dữ liệu mang mã YC đặt hai câu hỏi: có đọc được thông tin cần thiết không, và có dựng được trạng thái sai đã nêu không? Yêu cầu là đề bài, chưa phải tên bảng.

Tầng bảo vệ phân công ai giữ từng vế của luật. Ràng buộc database chặn cấu trúc sai; giao dịch giữ nhiều lần ghi cùng thành hoặc cùng hủy; code nghiệp vụ giữ phần được giao; con người và thủ tục cần vết; đối chiếu tìm lỗi đã lọt qua. ADR-050 nói rõ năm tầng và nghĩa vụ pha hai. Một bất biến có thể trải qua nhiều tầng; đây không phải năm bước SQL nối tiếp.

Ở tầng database, NOT NULL chặn thiếu, CHECK kiểm điều kiện trên dòng, UNIQUE chặn trùng và khóa ngoại giữ tham chiếu có đích. Khóa ghép còn giữ đúng tổ hợp, như phiên cùng bàn của đơn. Unique index có điều kiện chỉ giữ tính duy nhất cho tập dòng được chọn. Chỉ mục table_session_member_one_unpaid_session_key là ví dụ trong lát bán hàng, được ánh xạ với I-001; đừng suy thêm luật từ tên chỉ mục.

Ràng buộc hoãn cho phép các phần tạm chưa khớp khi giao dịch đang viết dở. Với DEFERRABLE INITIALLY DEFERRED, mặc định kiểm ở COMMIT; SET CONSTRAINTS với IMMEDIATE có thể yêu cầu kiểm sớm. Chuỗi thành phần của bản chụp dùng cơ chế này, nhưng không phải mọi CHECK hoặc khóa ngoại đều được hoãn.

Trigger thường chạy theo thời điểm khai báo. Constraint trigger có khai hoãn có thể kiểm cuối giao dịch. Hàm record_revision_capture ghi vết được tạo trong migration người và vết, rồi siết ở migration chế độ nghiêm. Vì vậy, đọc file tạo đầu tiên chưa đủ để biết hành vi hiện hành.

Bản chụp giữ tên, giá và mốc áp giá của dòng đơn, cùng thành phần và lựa chọn ở các bảng con. Nó giúp đọc lần đặt cũ khi menu đã đổi; luật khi sửa dòng vẫn thuộc bất biến và bài lược đồ menu.

Query đối chiếu trả về tập đáng lẽ phải rỗng. Có dòng nghĩa là tìm thấy trường hợp cần xử lý. Proof cố tình cài lỗi trên database kiểm để xem query có phát hiện không; đó không phải chứng minh toán học rằng hệ thống hết lỗi. Test từ chối thì thử đưa dữ liệu sai qua cửa ràng buộc và mong database chặn. Hai cách kiểm bổ sung nhau.

Migration là bước đổi schema có phiên bản. Up đi tới; down giữ đường lùi. Khóa chặn đường lùi kiểm dữ liệu trước khi cho gỡ chỗ cất. Dirty chỉ báo lần chạy chưa kết thúc sạch, không tự nói schema thật đang ở đâu và không hứa down khôi phục dữ liệu đã mất.

## Đọc sơ đồ và đầu vào cho đúng

Trong ER, PK là khóa chính; FK đánh dấu cột tham gia khóa ngoại. UK trong bộ bài chỉ đánh dấu khóa duy nhất đơn cột không điều kiện. Khóa ghép, chỉ mục có điều kiện, cột sinh và ràng buộc hoãn cần tra migration. Ký hiệu hai vạch nghĩa là một, vòng tròn với vạch là không hoặc một, vòng tròn với chân quạ là không hoặc nhiều. Nét đứt là quan hệ không dùng khóa cha làm khóa chính của con.

Bảng từ lát khác có thể chỉ hiện khóa và tên nhận diện. Cột sinh làm đích kiểm ngược vẫn có thể mang nhãn FK dù không có đuôi id. Một đường nối không thể hiện hết điều kiện của khóa ghép. Các ER mô tả schema tại nền bài, kể cả cột được thêm về sau; chúng không nói rằng tất cả đã có ở migration đầu.

Pha một dùng dữ kiện quán, ranh giới và kiến trúc để tạo bất biến, yêu cầu dữ liệu, tầng bảo vệ cùng định nghĩa ngày bán. Pha hai phải đọc chúng cùng nhau. Trước mỗi trường định thêm, hãy chỉ ra câu hỏi cần đọc trường ấy và trạng thái sai cần chặn. Đừng đoán hai câu trả lời đó từ tên màn hình.

## Tự kiểm và gợi ý

Một cột ngày chung có đủ cho lượt bán nhập lại từ giấy không? Không. Ví dụ YC-08 cần giữ riêng mốc nghiệp vụ và mốc nhập máy.

Vì sao P2-12 đi trước năm lát lõi? Cần chốt DBMS cùng công cụ để ràng buộc chạy thật; đó là phụ thuộc thiết kế, không phải thứ tự file SQL.

Test từ chối và proof có cùng mục đích không? Test thử cửa chặn; proof thử khả năng phát hiện của query khi có dữ liệu sai.

Với một trường mới, bạn cần trả lời gì trước? Thông tin nào buộc phải đọc được và trường hợp sai nào phải bị ngăn hoặc phát hiện. Nếu chưa có nguồn cho hai điều ấy, chưa đủ đề bài để chọn schema.

## Tóm tắt năm ý cần nhớ

Thứ nhất, câu hỏi cần đọc lại đi trước bảng và cột.

Thứ hai, phụ thuộc thiết kế theo kế hoạch, không theo độ lớn của số bước.

Thứ ba, bất biến và yêu cầu dữ liệu cần được ánh xạ đúng tầng bảo vệ.

Thứ tư, ER giúp đọc quan hệ nhưng migration mới giữ đầy đủ ràng buộc.

Thứ năm, test từ chối, proof và đối chiếu đưa ra những bằng chứng khác nhau.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 1–251), `docs/private/db/nhap-mon-database.md`, `docs/private/db/buoc-06-de-bai-va-phu-thuoc/02-phu-thuoc.md`, `docs/private/db/buoc-13-migration-va-nghiem-thu/02-dong-thoi-gian.md`, `master_plan/shop-facts.md`, `master_plan/DB_master_plan_banh_cuon_ba_thanh.md`, `quality/invariants.md`, `docs/decisions.md`.

`docs/product/1-system-design/architecture.md`, `docs/product/1-system-design/01-ranh-gioi-he-thong.md`, `docs/product/1-system-design/02-thoi-gian-ngay-ban.md`, `docs/product/1-system-design/03-bao-ve-invariant.md`, `docs/product/1-system-design/04-yeu-cau-du-lieu.md`, `docs/product/2-db/`, `docs/product/2-db/02-luoc-do-ban-hang.md`, `docs/product/2-db/03-luoc-do-menu-gia.md`, `docs/product/2-db/06-luoc-do-nguoi-va-vet.md`, `docs/product/2-db/07-thu-tu-migration.md`, `docs/product/2-db/09-doi-chieu-bat-bien.md`, `docs/product/2-db/10-quy-uoc-code.md`.

`db/migrations/`, `db/migrations/20260927120000_ban_hang_loi.up.sql`, `db/migrations/20260927140000_menu_gia.up.sql`, `db/migrations/20260928140000_nguoi_va_vet.up.sql`, `db/migrations/20261010120000_vet_che_do_nghiem.up.sql`, `db/tests/yc08_paper_backfill_two_moments.sql`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-s1-phu-thuoc.png`
