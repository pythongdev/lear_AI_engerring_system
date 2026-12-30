-- DTN-09 — 27 bài học gợi ý cho kho bài học (ADR-189). Chạy tay bằng make bai-hoc-goi-y; chạy được trên database của quán.
-- Lời bài lấy nguyên từ mảng BAI0 của bản mẫu T-585; chủ repo duyệt 2026-12-30: "giữ hết 27 bài".
-- Chỗ "(Bạn điền … vào đây.)" để chủ quán tự điền trên trang Đào tạo: repo công khai, không ghi tỉ lệ bột, canh, nước chấm vào đây.
-- Video trong bản mẫu chỉ là mẫu nên bài nào cũng chưa có video.
-- Mỗi bài một dấu lần gửi cố định, đuôi là số thứ tự ở cột đầu. Dấu đã có thì bỏ qua: chạy lại không sinh bài trùng, không đè
-- bài đã sửa, không dựng lại bài đã ẩn. Vì thế KHÔNG đổi số của bài nào; thêm bài thì lấy số mới.
BEGIN;
DO $bai_hoc$
DECLARE
  owner_id bigint;
  moi int;
  tong int;
BEGIN
  IF to_regclass('training_lesson') IS NULL THEN
    RAISE EXCEPTION 'bai-hoc-goi-y: database chưa có bảng bài học — chạy make migrate trước, chưa nạp bài nào';
  END IF;
  SELECT id INTO owner_id FROM person WHERE is_owner ORDER BY id LIMIT 1;
  IF owner_id IS NULL THEN
    RAISE EXCEPTION 'bai-hoc-goi-y: chưa có chủ quán để đứng tên bài — tạo chủ quán trước, chưa nạp bài nào';
  END IF;
  PERFORM set_config('shop.actor_person_id', owner_id::text, true);
  SET LOCAL ROLE shop_app;
  WITH bai (so, section_code, name, steps, pass_criteria, common_mistakes) AS (VALUES
    (1, 'chung', 'Sẵn sàng trước 06:00',
'Tới nơi thì rửa tay, đeo tạp dề.
Xem trạm của mình còn thiếu gì, thiếu thì báo chủ quán ngay.
Nồi, bột, nhân, canh, bát đĩa để sẵn trước 06:00 vì quán mở bán lúc ấy.
Quán bán tới 11:00, sau đó dọn trạm rồi mới về.',
'Đúng 06:00 trạm của mình làm được suất đầu tiên.',
'Tới giờ mở bán mới đi tìm đồ.'),
    (2, 'chung', 'Rửa tay, tạp dề, tóc gọn',
'Rửa tay bằng xà phòng trước khi vào trạm và sau khi cầm tiền, dọn bàn, đi vệ sinh.
Tóc buộc gọn hoặc đội mũ, móng tay cắt ngắn.
Tay có vết thương thì băng kín và đeo găng.',
'Không cần nhắc vẫn rửa tay đúng lúc.',
'Cầm tiền xong gấp bánh luôn.'),
    (3, 'chung', 'Hơi nóng, dao và sàn ướt',
'Mở nắp nồi nghiêng ra ngoài, để hơi thoát ra phía không có người.
Đi sau lưng người khác khi cầm đồ nóng thì nói to: nóng.
Dao cắt xong để lại đúng chỗ, lưỡi quay vào trong.
Nước đổ ra sàn thì lau ngay.',
'Biết chỗ để đồ sơ cứu và cách khoá bếp.',
NULL),
    (4, 'chung', 'Mỗi suất gồm những gì',
'Suất trứng: 1 quả trứng và 4 cái bánh.
Suất giò: 1 chiếc giò và 4 cái bánh.
Suất đầy đủ: 3 cái bánh, 1 quả trứng, 1 chiếc giò.
Trứng có ba kiểu: chín, tái, vàng.
Canh không kèm sẵn. Khách gọi mấy bát thì múc đúng mấy bát.',
'Nghe tên suất là nói đúng số bánh, trứng, giò.',
'Suất trứng chỉ đem ra quả trứng, thiếu 4 cái bánh.'),
    (5, 'chung', 'Chào khách, khách phàn nàn',
'Khách vào thì chào và chỉ bàn trống.
Khách phàn nàn thì nghe hết, xin lỗi, hỏi khách muốn đổi hay làm lại.
Báo người đứng quầy, không tự hứa giảm tiền.',
'Khách bình tĩnh lại và quầy biết chuyện ngay.',
NULL),
    (6, 'quay', 'Duyệt đơn, gọi hộ khách',
'Khách quét mã gửi đơn: xem số bàn và món rồi bấm duyệt.
Khách nói miệng: gọi hộ trên máy, đơn này không cần duyệt.
Duyệt xong món mới xuống bếp, nên đừng để đơn chờ.',
'Đơn nào cũng đúng bàn, không đơn nào bị bỏ quên.',
'Khách gọi miệng mà quên nhập vào máy.'),
    (7, 'quay', 'Thu tiền mặt và chuyển khoản',
'Đọc lại món và tổng tiền cho khách nghe.
Tiền mặt: đếm trước mặt khách rồi mới cất.
Chuyển khoản: nhìn báo có trên tài khoản của quán rồi mới bấm đã thu. Máy không tự biết tiền đã về.
Bấm đã thu thì hoá đơn đóng, khách gọi tiếp là hoá đơn mới.',
'Thu mười khách liền không lệch đồng nào.',
'Tin ảnh chụp màn hình của khách mà chưa xem báo có.'),
    (8, 'quay', 'Nhận đơn qua điện thoại',
'Hỏi khách muốn giao tận nơi hay tới lấy.
Hỏi cần lúc mấy giờ.
Ghi tên, số điện thoại, địa chỉ nếu giao.
Đọc lại cả đơn cho khách nghe rồi mới nhập máy.',
'Đơn nhập đủ nơi nhận và giờ cần.',
'Quên hỏi giờ nên bếp làm sớm, bánh nguội.'),
    (9, 'quay', 'Ghi bếp xong, ghi đem ra bàn',
'Bếp không bấm máy. Người đứng quầy nhìn bếp rồi ghi thay.
Bếp xong một mẻ thì ghi đã làm xong.
Bưng ra bàn nào thì ghi số cái đã ra của đúng bàn ấy.',
'Số còn thiếu trên máy khớp với bàn thật.',
'Bưng ra rồi mà quên ghi, bếp làm thừa.'),
    (10, 'quay', 'Huỷ món, hoàn tiền',
'Hỏi khách vì sao và xem món đã làm chưa.
Bấm huỷ hoặc hoàn, ghi rõ lý do. Máy giữ lại ai bấm và lúc nào.
Hoàn tiền mặt thì đếm trước mặt khách.',
'Lần huỷ nào cũng có lý do đọc hiểu được.',
'Ghi lý do là một chữ khác.'),
    (11, 'quay', 'Kết thúc buổi ở quầy',
'Xem còn bàn nào chưa đóng, đơn giao nào chưa về.
Người đi giao về thì nhận tiền và ghi máy.
Đếm két rồi ghi số, hoặc để chủ quán đếm buổi tối.',
'Không còn bàn mở khi quán nghỉ.',
NULL),
    (12, 'trang_banh', 'Pha bột và giữ bột trong buổi',
'Đong bột và nước theo tỉ lệ của quán. (Bạn điền tỉ lệ vào đây.)
Khuấy tan, để nghỉ rồi khuấy lại trước khi tráng.
Tráng thử một cái trước khi bán.
Giữa buổi bột lắng thì khuấy lại từ đáy.',
'Cái tráng thử mỏng, dai, không rách.',
'Thấy bột đặc mà vẫn tráng cả mẻ.'),
    (13, 'trang_banh', 'Tráng bánh mỏng, đều tay',
'Múc một muôi vừa đủ, đổ vào giữa vải.
Xoay muôi từ trong ra ngoài, không ấn.
Đậy vung, đợi bánh trong lại thì lấy.
Luồn que sát mép rồi nhấc một lần.',
'Mười cái liền đều mỏng, không rách.',
'Đổ nhiều bột cho nhanh nên bánh dày.'),
    (14, 'trang_banh', 'Trứng chín, trứng tái, trứng vàng',
'Hỏi lại quầy nếu không rõ khách gọi kiểu nào.
Làm thử mỗi kiểu một quả, có người kèm nhìn.
Gom trứng cùng kiểu vào một mẻ, đừng trộn ba kiểu.',
'Nhìn quả trứng là người khác gọi đúng tên kiểu.',
'Trứng tái để quá lửa thành chín.'),
    (15, 'trang_banh', 'Làm theo mẻ khi nhiều bàn gọi',
'Quán có 2 nồi. Một lần tráng, một nồi làm được 3 trứng, hoặc 2 bánh, hoặc 1 trứng và 1 bánh.
Nhìn tổng cần làm rồi gom, đừng làm xong từng suất một.
Làm trứng một mẻ trước, sau đó tráng bánh dần.
Bánh khác nhân hoặc khác lượng nhân thì là hai việc riêng.',
'Sáu suất đầy đủ gọi cùng lúc thì gom đủ trứng trong một mẻ.',
'Nồi chỉ có một quả trứng mà vẫn chạy.'),
    (16, 'trang_banh', 'Giữ nhịp lúc đông khách',
'Bột, trứng để sẵn trong tầm tay trước giờ đông.
Hai nồi lệch nhau nửa nhịp: nồi này lấy thì nồi kia đổ.
Hụt tay thì nói người gấp chờ, đừng tráng ẩu.',
'Ba mươi phút đông khách không có bánh hỏng.',
'Tay nhanh hơn nồi nên bánh chưa chín đã lấy.'),
    (17, 'trang_banh', 'Rửa nồi, dọn trạm',
'Tắt bếp, đợi nồi nguội.
Giặt vải tráng, phơi chỗ thoáng.
Lau bếp và ghi thứ gì sắp hết cho chủ quán.',
'Sáng hôm sau tới là làm được ngay.',
NULL),
    (18, 'gap_banh', 'Cho nhân đúng loại khách chọn',
'Có bốn loại: chay, thịt, thịt và mộc nhĩ, mộc nhĩ.
Có hai mức: thường và nhiều nhân. Bánh chay không có mức nhiều nhân.
Khách không nói gì thì là nhân thịt, mức thường.
Bánh khác nhân để riêng đĩa để bưng đúng bàn.',
'Mười cái liền đúng loại, lượng đều nhau.',
'Nhân thịt và nhân thịt mộc nhĩ để lẫn.'),
    (19, 'gap_banh', 'Gấp bánh đều, không rách',
'Đợi bánh bớt hơi rồi mới gấp.
Rải nhân thành một dải, chừa hai mép.
Gấp hai mép vào rồi cuộn, tay nhẹ.',
'Bánh cùng cỡ, không lòi nhân.',
'Gấp lúc còn quá nóng nên rách.'),
    (20, 'gap_banh', 'Cắt giò, xếp đĩa đủ phần',
'Đếm theo suất: suất đầy đủ 3 bánh, suất trứng và suất giò 4 bánh.
Cắt giò đều miếng, xếp cạnh bánh.
Đếm lại một lần trước khi đưa ra.',
'Không đĩa nào phải quay lại vì thiếu.',
'Suất giò xếp 3 bánh như suất đầy đủ.'),
    (21, 'gap_banh', 'Đóng hộp mang đi',
'Để ý đơn ghi đem về hoặc giao.
Xếp hộp chặt vừa phải, đậy kín.
Nước chấm gói riêng, lấy từ trạm canh.
Ghi tên hoặc số đơn lên hộp.',
'Hộp tới tay khách bánh không dính, nước chấm không đổ.',
'Quên nước chấm.'),
    (22, 'canh', 'Nấu canh và giữ nóng',
'Nấu theo công thức của quán. (Bạn điền công thức vào đây.)
Giữ canh nóng suốt buổi, để nhỏ lửa.
Nếm lại mỗi khi thêm nước.',
'Bát cuối buổi vẫn nóng và vừa miệng.',
NULL),
    (23, 'canh', 'Pha nước chấm',
'Pha theo tỉ lệ của quán. (Bạn điền tỉ lệ vào đây.)
Đơn nào cũng có nước chấm, khách không gọi vẫn phải có.
Đơn mang đi thì gói riêng, buộc chặt.',
'Hai mẻ pha khác ngày nếm giống nhau.',
'Đơn mang đi thiếu nước chấm.'),
    (24, 'canh', 'Múc đúng số bát khách gọi',
'Đọc số bát ghi trên đơn. Đó là tổng số bát, không cộng thêm.
Xem khách chọn không rau, ít rau hay nhiều rau.
Đơn không gọi canh thì không múc.',
'Số bát đem ra đúng bằng số trên đơn.',
'Cứ mỗi suất đem một bát canh.'),
    (25, 'don_ban', 'Dọn bàn sau khi khách trả tiền',
'Đợi quầy báo đã thu tiền rồi mới dọn.
Dọn bát đĩa, lau bàn, xếp đủ 4 ghế.
Báo quầy để bấm đã dọn. Bấm rồi bàn mới tính là trống.',
'Khách mới ngồi xuống là bàn sạch và khô.',
'Dọn xong quên báo, máy vẫn ghi bàn bận.'),
    (26, 'don_ban', 'Rửa bát đũa',
'Gạt đồ thừa, ngâm, rửa xà phòng, tráng sạch.
Úp ráo rồi mới xếp lên.
Lúc đông rửa bát trước, đĩa sau, vì canh cần bát.',
'Giờ đông không thiếu bát.',
NULL),
    (27, 'di_giao', 'Đi giao và thu tiền của khách',
'Quầy chỉ định ai đi. Người đứng quầy không đi giao.
Kiểm đủ món và nước chấm trước khi rời quán.
Tới nơi trao hàng, thu tiền nếu khách chưa trả trước, rồi bấm đã giao và đã thu.
Về quán đưa tiền cho quầy ngay.',
'Tiền đưa về khớp với đơn.',
'Để tiền giao lẫn với tiền riêng.')
  ), nap AS (
    INSERT INTO training_lesson (section_code, name, steps, pass_criteria, common_mistakes, submission_code)
    SELECT section_code, name, steps, pass_criteria, common_mistakes,
      'd7090000-0000-4000-8000-' || lpad(so::text, 12, '0')
    FROM bai ORDER BY so
    ON CONFLICT (submission_code) DO NOTHING
    RETURNING 1
  )
  SELECT (SELECT count(*) FROM nap), (SELECT count(*) FROM bai) INTO moi, tong;
  RAISE NOTICE 'bai-hoc-goi-y: nạp % bài, bỏ qua % bài đã nạp từ trước', moi, tong - moi;
END
$bai_hoc$;
COMMIT;
