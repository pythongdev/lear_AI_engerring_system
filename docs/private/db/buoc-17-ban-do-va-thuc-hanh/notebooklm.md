# Bước 17 — Bản đồ schema và cách thêm bảng

Ở bước trước, ta đã xem các lát mở rộng và cách chúng nối vào nền cũ. Bước cuối gom đường đọc toàn schema, quy trình chuẩn bị một bảng mới và sáu bài tập. Không còn bước mới phía sau; hãy dùng phần này để quay lại lát mình chưa giải thích được và tự kiểm trước khi đề xuất thay đổi thật.

## Dùng bản đồ để lần một câu hỏi

Hình: Hình tổng đi từ câu hỏi cần đọc lại tới owner của yêu cầu, bất biến và tầng bảo vệ. Nếu thiếu lời luật hoặc quyền quyết, nhánh đó dừng ở việc gửi người quyết định. Nếu đã đủ đầu vào, đường còn lại đi qua thiết kế, duyệt, migration mới, bằng chứng, cập nhật đường trỏ và các cổng trước khi bàn giao. Hình nhắc rằng CREATE TABLE nằm giữa quy trình, không phải điểm bắt đầu.

Hình: S4 nối mọi bảng nghiệp vụ tại nền nguồn bằng những khóa ngoại chính được chọn để đọc. Một đường dễ theo là customer_account tới sales_order, xuống order_line, rồi rẽ sang bản chụp menu hoặc việc trạm. Từ đơn hoặc phiên, ta lần sang bill và các bảng đường tiền. person nối nhiều lát qua dấu người; các nhóm quản trị, tài khoản, hộp tin và yêu thích tiếp tục nối theo đối tượng của mình. model_call đứng riêng vẫn được đưa vào bản đồ, vì không có cạnh không có nghĩa bị bỏ quên.

Bản đồ lớn không vẽ hết khóa kiểm ngược, vai người phụ hoặc chi tiết khóa ghép; các ER của từng lát và migration giữ phần đó. Nó cũng không vẽ mọi bảng nối tới record_revision, vì trigger ghi vết không phải khóa ngoại. Sổ phiên bản kỹ thuật của công cụ migration không thuộc danh sách bảng nghiệp vụ này.

Có tham chiếu tới person chưa có nghĩa người đó được phép thao tác. Quyền và cửa ghi thuộc owner của pha sau. Hãy dùng bản đồ để tìm chỗ dữ liệu liên quan, rồi đọc đúng nguồn của điều mình muốn kết luận.

## Chuẩn bị một bảng mới từ tám việc cụ thể

Trước hết, viết câu hỏi cần đọc lại và trạng thái sai cần chặn. Tìm yêu cầu YC, bất biến I cùng tầng bảo vệ liên quan. Nếu cần luật mới, người có quyền phải cập nhật owner và duyệt thiết kế trước. Người thi công không đặt một mặc định để lấp chỗ chưa rõ.

Tiếp theo, xác định đối tượng có lịch sử riêng. Viết một ví dụ đọc lại và hỏi bảng hiện có đã giữ được chưa. Danh mục khác sự kiện; bản chụp khác tham chiếu hiện hành. Một màn hình mới không tự tạo lý do có bảng mới.

Việc thứ ba là chọn khóa, kiểu, mốc, dấu người và dấu ngừng hoặc hủy theo các quy ước QD, QC đang có. Chỉ rõ khóa ghép nào giữ quan hệ cùng chủ, cùng đơn hoặc cùng loại. Nhận diện những cột có thể suy ra thay vì mở thêm một tổng cho ứng dụng ghi tay.

Việc thứ tư là vẽ ranh giới giao dịch và quyền ghi. Những dòng nào cùng thành hoặc cùng hủy? Ràng buộc nào hoãn đến cuối? Hai giao dịch có cần khóa để không cùng quyết trên trạng thái cũ không? Gắn cơ chế vết theo QD-52 và thử bằng quyền shop_app, không chỉ bằng chủ bảng. Những câu hỏi này cần được duyệt trong task thay đổi dữ liệu tương ứng.

Việc thứ năm là thêm cặp migration mới ở cuối dãy theo QC-05 và sổ migration. Không sửa file đã commit hay chèn mốc vào giữa. Nếu bảng cũ có dữ liệu, việc thêm cột bắt buộc cần cách chuyển dữ liệu có nguồn, không bịa giá trị lịch sử. Down phải gỡ đúng phần up thêm và có khóa chặn phù hợp. Bước chỉ đổi ràng buộc hoặc chỉ mục cần nêu lý do nếu không có dữ liệu để chặn.

Việc thứ sáu là viết bằng chứng ngay cùng lát: ca đi qua, ca bị từ chối, ca hủy giao dịch khi nhiều dòng phụ thuộc nhau, query cùng proof lỗi cài. Hành vi đồng thời cần phép thử hai kết nối phù hợp; hai lệnh chạy nối tiếp không thay được. Phần chưa đối chiếu được phải theo cách xử lý đã ghi ở owner, không tự thêm ngoại lệ để làm xanh.

Việc thứ bảy là cập nhật tài liệu sở hữu và đường trỏ trong task được giao. File lát giữ ý định cùng ánh xạ; sổ migration giữ thứ tự và đường lùi. Mục lục cùng bảng owner phải dẫn đúng nơi mới nếu có owner mới. Chỉ thêm mồi khi có nguồn và mở rộng scenario khi yêu cầu cần chuỗi qua nhiều lát.

Cuối cùng, chạy cổng đúng phạm vi rồi đưa diff cùng bằng chứng để duyệt. So tên bảng, dựng database kiểm, so danh sách mã đối chiếu, đối chiếu đúng môi trường và chạy gate. Đọc cả NOTE và SKIP; phần chưa chạy không được gọi là đã đạt. Quy trình này giúp chuẩn bị thay đổi DB riêng, không trao quyền sửa owner trong một task chỉ viết tài liệu.

Hình: S8 triển khai đường đi ấy thành các cổng. Sau khi tìm owner và được duyệt, migration đi cùng test, query, proof và cập nhật tài liệu. Tiếp đó là cổng tên bảng, db-check, so mã, reconcile trên môi trường được chọn và gate. Khi đỏ, đường quay lại yêu cầu tìm nguyên nhân ở dữ liệu, luật, schema hoặc phép kiểm; không chỉ sửa query để hết dòng. Khi đủ bằng chứng, mới bàn giao cho người duyệt.

Gate 1e chỉ so tên bảng theo những hình mà script nhận. Nó không chứng minh mọi cột hoặc sơ đồ của bài học đúng. db-check chạy đối chiếu trên database kiểm; reconcile ở database làm việc trả lời về dữ liệu của môi trường đó. Gate của lượt chỉ sửa tài liệu có thể bỏ qua build và test. Ba phạm vi này phải được báo riêng.

## Nhận ra những lỗi dễ mắc

Lỗi đầu tiên là tính lại đơn cũ bằng giá menu hiện hành. I-009, migration menu và test đổi menu rồi đọc lại chỉ đường tới bản chụp. Ràng buộc không tự cấm mọi SELECT viết sai, nên người đọc vẫn phải chọn đúng dữ liệu.

Lỗi thứ hai là coi created_at ép sang ngày luôn là ngày bán. QD-31, QD-33 và owner ngày bán phân biệt các mốc. Migration ngày bán khớp mốc thêm CHECK trên bốn bảng tiền; test ngày bán thử phạm vi đó. Không được mở rộng kết luận sang mọi bảng có cột ngày.

Lỗi thứ ba là xóa cứng để sửa nhầm. QD-50, QD-51 và quyền ở QC-03 dẫn cách xử lý; test khoản chi kiểm dấu xóa cùng quyền. Điều đó không nói mọi bảng đều có deleted_at.

Lỗi thứ tư là sửa migration đã commit. QC-05 yêu cầu bước mới ở cuối dãy. Review diff và lịch sử mới giúp kiểm phần này; cổng so tên bảng một mình không chứng minh lịch sử chưa bị viết lại.

Hai lỗi tiếp theo là coi INSERT thành công đã đủ, và coi CHECK trạng thái là toàn bộ vòng đời. Chuỗi bản chụp có khóa ngoại hoãn nên còn có thể thất bại lúc COMMIT. CHECK trạng thái giữ tập mã; I-016 cùng bảng vòng đời và các phép kiểm liên quan mới giúp đọc chuyển tiếp.

Một lỗi khác là dùng hai khóa ngoại rời rồi cho rằng đã giữ cùng chủ hoặc cùng loại. Khóa ghép ở bán hàng lõi, khoản chi chi tiết và test gộp kho là các ví dụ cần đọc. Tương tự, query rỗng trên bảng rỗng chưa đủ: phải có dữ liệu mẫu và proof khiến đúng query từng báo lỗi.

Hai lỗi cuối là ghi một tổng bằng tay cạnh chi tiết mà chưa có lý do được duyệt, và force theo con số lỗi mà chưa xem schema. QD-22 cùng các lát sản xuất, nguyên liệu chỉ cách giữ phép đọc từ chi tiết; test tổng nguyên liệu kiểm điều đó. Với dirty, phải phân biệt lỗi up và lỗi down theo sổ migration trước khi điều chỉnh dấu.

## Sáu bài tập để tự giải thích

Bài một yêu cầu vẽ lại P2-03, P2-12 và năm lát lõi, rồi thêm các cạnh riêng của P2-06, P2-07, P2-08. Gợi ý là theo cột phụ thuộc: P2-12 cung cấp DBMS và công cụ; tiền và sản xuất còn cần bán hàng lõi, người và vết còn cần tiền. Vẽ một chuỗi từ số nhỏ tới số lớn là đang nhầm mã việc với lịch thi công. Tiếp tục phân biệt lịch đó với thứ tự file SQL.

Bài hai giả định một dòng khai component_count bằng hai nhưng chỉ ghi thành phần ở vị trí một. Đây là dữ liệu học, không phải cấu tạo món thật. Khóa order_line_last_component_fkey đòi vị trí cuối nên lần chốt không thành công; hai khóa hoãn trên bảng thành phần giữ bản soi số lượng và chuỗi vị trí. INSERT có thể đã qua vì mặc định phần này kiểm ở cuối giao dịch. Test bản chụp cho thấy cách yêu cầu kiểm khi thử ca sai.

Bài ba hỏi query không thấy lý do trắng có đủ chứng minh mọi lần sửa có vết không. Gợi ý là không: proof của I-018 làm trắng lý do ở một vết đã có, còn query tự nêu giới hạn không thấy những lần sửa chưa từng để lại vết. Test trigger và chế độ nghiêm kiểm đường ghi, khác query đọc vết tồn tại.

Bài bốn so customer_favourite_line với order_line và hỏi có nên thêm giá cho giống nhau không. Gợi ý là đọc ADR-145 cùng lát yêu thích: một bên là cấu hình tham chiếu menu, một bên là lịch sử lần bán. Mục đích dữ liệu quyết định cần chụp hay tham chiếu; tên cột giống nhau chưa đủ để chọn.

Bài năm thử đổi tên một khoản con nối sổ lượng, COMMIT một phía rồi mới sửa phía kia. Ràng buộc expense_item_supply_name_match_check cùng constraint trigger hoãn có thể từ chối cách ghi đó. Hãy xét hai thay đổi trong cùng ranh giới giao dịch mà lát gộp kho và test liên kết đã nêu, không phát minh luật đổi tên mới.

Bài sáu yêu cầu chuẩn bị hồ sơ cho một nhu cầu học giả định nhưng chưa viết migration. Ghi nguồn cần hỏi, phép đọc mong muốn, trạng thái sai, khóa, mốc, giao dịch, đường lùi không mất dữ liệu cùng test và query cần có. Đánh dấu phần chưa có nguồn. Hồ sơ đủ để thảo luận khi đi hết đường của S8 mà không lấp khoảng trống bằng mặc định; thay schema thật vẫn cần task và thiết kế được duyệt.

## Tự kiểm và gợi ý

Vì sao không có mọi bảng nối tới record_revision? Trigger ghi vết không phải khóa ngoại. Tương tự, tham chiếu person chưa chứng minh quyền thao tác.

Chưa có luật có nên đặt mặc định để tiếp tục không? Không. Đưa phần chưa rõ cho người quyết định và chờ thiết kế được duyệt trong task thay đổi dữ liệu.

Gate 1e, db-check và reconcile có cùng nghĩa không? Không. Một bên so tên, một bên kiểm database riêng, một bên đọc dữ liệu của môi trường được chọn.

Hai khóa ngoại rời và CHECK trạng thái đã đủ giữ quan hệ cùng chủ cùng vòng đời chưa? Chưa. Quan hệ có thể cần khóa ghép; chuyển trạng thái cần bảng vòng đời.

Vì sao INSERT qua mà COMMIT vẫn lỗi? Ràng buộc hoãn có thể chỉ phát hiện chuỗi bản chụp thiếu khi chốt, như bài tập hai.

Hồ sơ đề xuất đủ để học có phải quyền sửa schema thật không? Không. Nó giúp người quyết định duyệt; task thực tế vẫn cần phạm vi và thiết kế được chấp thuận.

## Tóm tắt năm ý cần nhớ

Thứ nhất, dùng bản đồ để lần câu hỏi qua các lát, không suy quyền từ quan hệ dữ liệu.

Thứ hai, owner và mục đích lưu phải rõ trước khi chọn bảng mới.

Thứ ba, khóa, giao dịch, vết và đường lùi phải được thiết kế cùng nhau.

Thứ tư, mỗi loại kiểm có phạm vi riêng và cần bằng chứng chạy thật.

Thứ năm, phần thiếu luật phải được đánh dấu để người có quyền quyết, không được biến thành mặc định trong schema.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 2175–2569), `docs/private/db/buoc-06-de-bai-va-phu-thuoc/02-phu-thuoc.md`, `docs/private/db/buoc-09-menu-va-ban-chup/03-giao-dich.md`, `docs/private/db/buoc-12-nguoi-thoi-diem-va-vet/03-cac-lop-kiem-vet.md`, `docs/private/db/buoc-17-ban-do-va-thuc-hanh/03-cong-them-bang.md`, `docs/decisions.md`, `quality/invariants.md`, `master_plan/DB_master_plan_banh_cuon_ba_thanh.md`.

`docs/product/1-system-design/02-thoi-gian-ngay-ban.md`, `docs/product/2-db/01-quy-uoc-du-lieu.md`, `docs/product/2-db/02-luoc-do-ban-hang.md`, `docs/product/2-db/03-luoc-do-menu-gia.md`, `docs/product/2-db/05-luoc-do-san-xuat.md`, `docs/product/2-db/06-luoc-do-nguoi-va-vet.md`, `docs/product/2-db/07-thu-tu-migration.md`, `docs/product/2-db/09-doi-chieu-bat-bien.md`, `docs/product/2-db/10-quy-uoc-code.md`, `docs/product/2-db/11-cong-chat-luong-pha-2.md`, `docs/product/2-db/12-luoc-do-nguyen-lieu.md`, `docs/product/2-db/29-luoc-do-yeu-thich.md`, `docs/product/2-db/30-luoc-do-gop-kho-khoan-chi.md`.

`db/migrations/`, `db/migrations/20260927120000_ban_hang_loi.up.sql`, `db/migrations/20260927140000_menu_gia.up.sql`, `db/migrations/20261024140000_khoan_chi_chi_tiet.up.sql`, `db/migrations/20261120110000_ngay_ban_khop_moc.up.sql`, `db/migrations/20261121090000_yeu_thich.up.sql`, `db/migrations/20261122120000_gop_kho_khoan_chi.up.sql`, `db/tests/i009_snapshot_survives_menu_change.sql`, `db/tests/i016_status_outside_lifecycle.sql`, `db/tests/i026_supply_totals_from_day_entries.sql`, `db/tests/kc02_supply_expense_link.sql`, `db/tests/qd31_sale_date_matches_booked_at.sql`, `db/tests/t248_expense_items_soft_delete.sql`, `db/reconcile/i016.sql`, `db/reconcile/i018.sql`, `db/reconcile/proof/`, `db/reconcile/proof/i018_1.sql`, `scripts/check-schema-names.sh`, `scripts/db-check.sh`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-s4-ban-do-schema.png`, `hinh/02-s8-cong-them-bang.png`
