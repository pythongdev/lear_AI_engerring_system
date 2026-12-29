/* BẢN THỬ (T-585): dữ liệu mẫu và phần dùng chung của dao-tao.html và nhan-vien.html.
   Không đọc API. Dữ liệu nằm trong localStorage của trình duyệt để hai trang nói cùng số; nút Làm lại từ đầu xoá sạch.
   Luật quán ở master_plan/shop-facts.md (§3 trạm và vai, §4.5 một suất có gì, §5 luồng bán, §8.7 con người).
   Bài có `luat` là có chỗ dựa trong file ấy; phần còn lại của mọi bài là gợi ý, chủ quán sửa theo cách quán làm. */
"use strict";
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const sach = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const NAY = "2026-12-29", GIO_NAY = "09:30";
const THU_TUAN = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
const tach = (s) => s.split("-").map(Number);
const utc = (s) => { const [y, m, d] = tach(s); return Date.UTC(y, m - 1, d); };
const thu = (s) => THU_TUAN[new Date(utc(s)).getUTCDay()];
const p2 = (n) => String(n).padStart(2, "0");
const ngan = (s) => { const [, m, d] = tach(s); return `${d}/${m}`; };
const daiNgay = (s) => s.split("-").reverse().join("/");
const khiNao = (s) => { const n = Math.round((utc(NAY) - utc(s)) / 864e5); return n === 0 ? "hôm nay" : n === 1 ? "hôm qua" : ngan(s); };
const tien = (n) => n.toLocaleString("vi-VN") + "đ";

const ve = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  x: ve('<path d="M18 6 6 18M6 6l12 12"/>'), lui: ve('<path d="m15 18-6-6 6-6"/>'), mui: '<svg class="mui" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
  xong: ve('<path d="M20 6 9 17l-5-5"/>'), them: ve('<path d="M12 5v14M5 12h14"/>'), choi: ve('<path d="M7 4v16l13-8Z"/>'), mat: ve('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  kem: ve('<path d="M12 5v9M12 19h.01"/>'), chua: ve('<path d="M8 12h8"/>'), quayphim: ve('<rect x="2" y="6" width="13" height="12" rx="2"/><path d="m15 10 7-4v12l-7-4"/>'),
  the: ve('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/>'), ds: ve('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'), gon: ve('<path d="M3 6h18M3 12h18M3 18h18"/>'),
  sao: ve('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>'), giay: ve('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'),
  viec: ve('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'), mu: ve('<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),
  nguoi: ve('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'), canh_bao: ve('<path d="M12 3 2 20h20Z"/><path d="M12 10v4M12 17h.01"/>'),
  lai: ve('<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>'),
  trai: ve('<path d="m15 18-6-6 6-6"/>'), phai: ve('<path d="m9 6 6 6-6 6"/>'),
  chung: ve('<path d="M4 5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2Z"/><path d="M8 7h8M8 11h6"/>'), quay: ve('<rect x="3" y="10" width="18" height="10" rx="2"/><path d="M7 10V4h10v6M7 15h4"/>'),
  trang_banh: ve('<path d="M4 13h16v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3ZM2 13h20M9 9c-1-2 1-3 0-5M14 9c-1-2 1-3 0-5"/>'), gap_banh: ve('<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>'),
  canh: ve('<path d="M3 11h18a9 9 0 0 1-18 0ZM8 20h8M12 7c-1-1 1-2 0-4"/>'), don_ban: ve('<path d="M3 10h18M6 10v10M18 10v10M9 6h6l1 4H8Z"/>'), di_giao: ve('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l4-8h5l3 8M13 5h3"/>'),
};

/* ---------- Vị trí ---------- */
const TRAM = { chung: "Ai cũng học", quay: "Đứng quầy", trang_banh: "Tráng bánh", gap_banh: "Gấp bánh", canh: "Canh, nước chấm", don_ban: "Dọn bàn", di_giao: "Đi giao" };
const VAI = { quay: "Người đứng quầy", trang_banh: "Người tráng bánh", gap_banh: "Người gấp bánh", canh_don_ban: "Người canh và dọn" };
/* Người đứng quầy không đi giao (§3), nên không phải học bài Đi giao. */
const VAI_HOC = { quay: ["quay"], trang_banh: ["trang_banh", "di_giao"], gap_banh: ["gap_banh", "di_giao"], canh_don_ban: ["canh", "don_ban", "di_giao"] };
const NAM_TRAM = ["quay", "trang_banh", "gap_banh", "canh", "don_ban"];

/* ---------- Bài học ---------- */
const mau = (dai) => ({ mau: true, dai });
const BAI0 = [
  ["c-gio", "chung", "Sẵn sàng trước 06:00", 1, null, ["Tới nơi thì rửa tay, đeo tạp dề.", "Xem trạm của mình còn thiếu gì, thiếu thì báo chủ quán ngay.", "Nồi, bột, nhân, canh, bát đĩa để sẵn trước 06:00 vì quán mở bán lúc ấy.", "Quán bán tới 11:00, sau đó dọn trạm rồi mới về."], ["Đúng 06:00 trạm của mình làm được suất đầu tiên."], ["Tới giờ mở bán mới đi tìm đồ."]],
  ["c-tay", "chung", "Rửa tay, tạp dề, tóc gọn", 0, mau("1:20"), ["Rửa tay bằng xà phòng trước khi vào trạm và sau khi cầm tiền, dọn bàn, đi vệ sinh.", "Tóc buộc gọn hoặc đội mũ, móng tay cắt ngắn.", "Tay có vết thương thì băng kín và đeo găng."], ["Không cần nhắc vẫn rửa tay đúng lúc."], ["Cầm tiền xong gấp bánh luôn."]],
  ["c-antoan", "chung", "Hơi nóng, dao và sàn ướt", 0, null, ["Mở nắp nồi nghiêng ra ngoài, để hơi thoát ra phía không có người.", "Đi sau lưng người khác khi cầm đồ nóng thì nói to: nóng.", "Dao cắt xong để lại đúng chỗ, lưỡi quay vào trong.", "Nước đổ ra sàn thì lau ngay."], ["Biết chỗ để đồ sơ cứu và cách khoá bếp."], []],
  ["c-menu", "chung", "Mỗi suất gồm những gì", 1, mau("2:45"), ["Suất trứng: 1 quả trứng và 4 cái bánh.", "Suất giò: 1 chiếc giò và 4 cái bánh.", "Suất đầy đủ: 3 cái bánh, 1 quả trứng, 1 chiếc giò.", "Trứng có ba kiểu: chín, tái, vàng.", "Canh không kèm sẵn. Khách gọi mấy bát thì múc đúng mấy bát."], ["Nghe tên suất là nói đúng số bánh, trứng, giò."], ["Suất trứng chỉ đem ra quả trứng, thiếu 4 cái bánh."]],
  ["c-khach", "chung", "Chào khách, khách phàn nàn", 0, null, ["Khách vào thì chào và chỉ bàn trống.", "Khách phàn nàn thì nghe hết, xin lỗi, hỏi khách muốn đổi hay làm lại.", "Báo người đứng quầy, không tự hứa giảm tiền."], ["Khách bình tĩnh lại và quầy biết chuyện ngay."], []],
  ["q-duyet", "quay", "Duyệt đơn, gọi hộ khách", 1, mau("3:10"), ["Khách quét mã gửi đơn: xem số bàn và món rồi bấm duyệt.", "Khách nói miệng: gọi hộ trên máy, đơn này không cần duyệt.", "Duyệt xong món mới xuống bếp, nên đừng để đơn chờ."], ["Đơn nào cũng đúng bàn, không đơn nào bị bỏ quên."], ["Khách gọi miệng mà quên nhập vào máy."]],
  ["q-thu", "quay", "Thu tiền mặt và chuyển khoản", 1, null, ["Đọc lại món và tổng tiền cho khách nghe.", "Tiền mặt: đếm trước mặt khách rồi mới cất.", "Chuyển khoản: nhìn báo có trên tài khoản của quán rồi mới bấm đã thu. Máy không tự biết tiền đã về.", "Bấm đã thu thì hoá đơn đóng, khách gọi tiếp là hoá đơn mới."], ["Thu mười khách liền không lệch đồng nào."], ["Tin ảnh chụp màn hình của khách mà chưa xem báo có."]],
  ["q-dienthoai", "quay", "Nhận đơn qua điện thoại", 1, null, ["Hỏi khách muốn giao tận nơi hay tới lấy.", "Hỏi cần lúc mấy giờ.", "Ghi tên, số điện thoại, địa chỉ nếu giao.", "Đọc lại cả đơn cho khách nghe rồi mới nhập máy."], ["Đơn nhập đủ nơi nhận và giờ cần."], ["Quên hỏi giờ nên bếp làm sớm, bánh nguội."]],
  ["q-bep", "quay", "Ghi bếp xong, ghi đem ra bàn", 1, null, ["Bếp không bấm máy. Người đứng quầy nhìn bếp rồi ghi thay.", "Bếp xong một mẻ thì ghi đã làm xong.", "Bưng ra bàn nào thì ghi số cái đã ra của đúng bàn ấy."], ["Số còn thiếu trên máy khớp với bàn thật."], ["Bưng ra rồi mà quên ghi, bếp làm thừa."]],
  ["q-hoan", "quay", "Huỷ món, hoàn tiền", 1, null, ["Hỏi khách vì sao và xem món đã làm chưa.", "Bấm huỷ hoặc hoàn, ghi rõ lý do. Máy giữ lại ai bấm và lúc nào.", "Hoàn tiền mặt thì đếm trước mặt khách."], ["Lần huỷ nào cũng có lý do đọc hiểu được."], ["Ghi lý do là một chữ khác."]],
  ["q-ket", "quay", "Kết thúc buổi ở quầy", 1, null, ["Xem còn bàn nào chưa đóng, đơn giao nào chưa về.", "Người đi giao về thì nhận tiền và ghi máy.", "Đếm két rồi ghi số, hoặc để chủ quán đếm buổi tối."], ["Không còn bàn mở khi quán nghỉ."], []],
  ["t-bot", "trang_banh", "Pha bột và giữ bột trong buổi", 0, null, ["Đong bột và nước theo tỉ lệ của quán. (Bạn điền tỉ lệ vào đây.)", "Khuấy tan, để nghỉ rồi khuấy lại trước khi tráng.", "Tráng thử một cái trước khi bán.", "Giữa buổi bột lắng thì khuấy lại từ đáy."], ["Cái tráng thử mỏng, dai, không rách."], ["Thấy bột đặc mà vẫn tráng cả mẻ."]],
  ["t-mong", "trang_banh", "Tráng bánh mỏng, đều tay", 0, mau("4:05"), ["Múc một muôi vừa đủ, đổ vào giữa vải.", "Xoay muôi từ trong ra ngoài, không ấn.", "Đậy vung, đợi bánh trong lại thì lấy.", "Luồn que sát mép rồi nhấc một lần."], ["Mười cái liền đều mỏng, không rách."], ["Đổ nhiều bột cho nhanh nên bánh dày."]],
  ["t-trung", "trang_banh", "Trứng chín, trứng tái, trứng vàng", 0, mau("3:30"), ["Hỏi lại quầy nếu không rõ khách gọi kiểu nào.", "Làm thử mỗi kiểu một quả, có người kèm nhìn.", "Gom trứng cùng kiểu vào một mẻ, đừng trộn ba kiểu."], ["Nhìn quả trứng là người khác gọi đúng tên kiểu."], ["Trứng tái để quá lửa thành chín."]],
  ["t-me", "trang_banh", "Làm theo mẻ khi nhiều bàn gọi", 1, null, ["Quán có 2 nồi. Một lần tráng, một nồi làm được 3 trứng, hoặc 2 bánh, hoặc 1 trứng và 1 bánh.", "Nhìn tổng cần làm rồi gom, đừng làm xong từng suất một.", "Làm trứng một mẻ trước, sau đó tráng bánh dần.", "Bánh khác nhân hoặc khác lượng nhân thì là hai việc riêng."], ["Sáu suất đầy đủ gọi cùng lúc thì gom đủ trứng trong một mẻ."], ["Nồi chỉ có một quả trứng mà vẫn chạy."]],
  ["t-dong", "trang_banh", "Giữ nhịp lúc đông khách", 0, null, ["Bột, trứng để sẵn trong tầm tay trước giờ đông.", "Hai nồi lệch nhau nửa nhịp: nồi này lấy thì nồi kia đổ.", "Hụt tay thì nói người gấp chờ, đừng tráng ẩu."], ["Ba mươi phút đông khách không có bánh hỏng."], ["Tay nhanh hơn nồi nên bánh chưa chín đã lấy."]],
  ["t-don", "trang_banh", "Rửa nồi, dọn trạm", 0, null, ["Tắt bếp, đợi nồi nguội.", "Giặt vải tráng, phơi chỗ thoáng.", "Lau bếp và ghi thứ gì sắp hết cho chủ quán."], ["Sáng hôm sau tới là làm được ngay."], []],
  ["g-nhan", "gap_banh", "Cho nhân đúng loại khách chọn", 1, null, ["Có bốn loại: chay, thịt, thịt và mộc nhĩ, mộc nhĩ.", "Có hai mức: thường và nhiều nhân. Bánh chay không có mức nhiều nhân.", "Khách không nói gì thì là nhân thịt, mức thường.", "Bánh khác nhân để riêng đĩa để bưng đúng bàn."], ["Mười cái liền đúng loại, lượng đều nhau."], ["Nhân thịt và nhân thịt mộc nhĩ để lẫn."]],
  ["g-gap", "gap_banh", "Gấp bánh đều, không rách", 0, null, ["Đợi bánh bớt hơi rồi mới gấp.", "Rải nhân thành một dải, chừa hai mép.", "Gấp hai mép vào rồi cuộn, tay nhẹ."], ["Bánh cùng cỡ, không lòi nhân."], ["Gấp lúc còn quá nóng nên rách."]],
  ["g-dia", "gap_banh", "Cắt giò, xếp đĩa đủ phần", 1, null, ["Đếm theo suất: suất đầy đủ 3 bánh, suất trứng và suất giò 4 bánh.", "Cắt giò đều miếng, xếp cạnh bánh.", "Đếm lại một lần trước khi đưa ra."], ["Không đĩa nào phải quay lại vì thiếu."], ["Suất giò xếp 3 bánh như suất đầy đủ."]],
  ["g-hop", "gap_banh", "Đóng hộp mang đi", 1, null, ["Để ý đơn ghi đem về hoặc giao.", "Xếp hộp chặt vừa phải, đậy kín.", "Nước chấm gói riêng, lấy từ trạm canh.", "Ghi tên hoặc số đơn lên hộp."], ["Hộp tới tay khách bánh không dính, nước chấm không đổ."], ["Quên nước chấm."]],
  ["k-canh", "canh", "Nấu canh và giữ nóng", 0, null, ["Nấu theo công thức của quán. (Bạn điền công thức vào đây.)", "Giữ canh nóng suốt buổi, để nhỏ lửa.", "Nếm lại mỗi khi thêm nước."], ["Bát cuối buổi vẫn nóng và vừa miệng."], []],
  ["k-cham", "canh", "Pha nước chấm", 1, null, ["Pha theo tỉ lệ của quán. (Bạn điền tỉ lệ vào đây.)", "Đơn nào cũng có nước chấm, khách không gọi vẫn phải có.", "Đơn mang đi thì gói riêng, buộc chặt."], ["Hai mẻ pha khác ngày nếm giống nhau."], ["Đơn mang đi thiếu nước chấm."]],
  ["k-bat", "canh", "Múc đúng số bát khách gọi", 1, null, ["Đọc số bát ghi trên đơn. Đó là tổng số bát, không cộng thêm.", "Xem khách chọn không rau, ít rau hay nhiều rau.", "Đơn không gọi canh thì không múc."], ["Số bát đem ra đúng bằng số trên đơn."], ["Cứ mỗi suất đem một bát canh."]],
  ["d-ban", "don_ban", "Dọn bàn sau khi khách trả tiền", 1, null, ["Đợi quầy báo đã thu tiền rồi mới dọn.", "Dọn bát đĩa, lau bàn, xếp đủ 4 ghế.", "Báo quầy để bấm đã dọn. Bấm rồi bàn mới tính là trống."], ["Khách mới ngồi xuống là bàn sạch và khô."], ["Dọn xong quên báo, máy vẫn ghi bàn bận."]],
  ["d-bat", "don_ban", "Rửa bát đũa", 0, null, ["Gạt đồ thừa, ngâm, rửa xà phòng, tráng sạch.", "Úp ráo rồi mới xếp lên.", "Lúc đông rửa bát trước, đĩa sau, vì canh cần bát."], ["Giờ đông không thiếu bát."], []],
  ["s-giao", "di_giao", "Đi giao và thu tiền của khách", 1, null, ["Quầy chỉ định ai đi. Người đứng quầy không đi giao.", "Kiểm đủ món và nước chấm trước khi rời quán.", "Tới nơi trao hàng, thu tiền nếu khách chưa trả trước, rồi bấm đã giao và đã thu.", "Về quán đưa tiền cho quầy ngay."], ["Tiền đưa về khớp với đơn."], ["Để tiền giao lẫn với tiền riêng."]],
].map(([id, tram, ten, luat, video, buoc, dat, loi]) => ({ id, tram, ten, luat: !!luat, video, buoc, dat, loi }));

/* ---------- Dữ liệu mẫu ---------- */
const KHOA = "ban-thu-T-585";
function dauTien() {
  let so = 0;
  const ghi = [], g = (ng, ngay, kq, ds, chu = "") => ds.split(" ").forEach((bai) => ghi.push({ id: ++so, ng, bai, kq, chu, ngay, ai: "Chủ quán" }));
  g("na", "2025-11-02", "duoc", "c-gio c-tay c-antoan c-menu c-khach q-duyet"); g("na", "2025-11-10", "duoc", "q-thu q-dienthoai q-bep");
  g("na", "2026-12-18", "chua", "q-hoan", "Hoàn tiền còn bấm nhầm, làm lại khi quán vắng.");
  g("mt", "2026-05-05", "duoc", "c-gio c-tay c-antoan c-menu k-canh k-cham"); g("mt", "2026-05-12", "duoc", "k-bat d-ban d-bat");
  g("ma", "2026-12-16", "duoc", "c-gio c-tay"); g("ma", "2026-12-17", "duoc", "c-antoan"); g("ma", "2026-12-17", "chua", "t-mong", "Còn đổ nhiều bột, bánh dày.");
  g("ma", "2026-12-19", "duoc", "t-mong", "Mười cái liền đều tay."); g("ma", "2026-12-20", "chua", "t-bot", "Bột hơi đặc. Mẻ sau tráng thử một cái trước."); g("ma", "2026-12-27", "chua", "t-dong", "Lúc đông lấy bánh sớm nên rách.");
  g("hh", "2026-08-01", "duoc", "c-gio c-tay c-antoan c-menu g-nhan g-gap g-dia"); g("hh", "2026-08-15", "duoc", "g-hop c-khach s-giao"); g("hh", "2026-12-22", "duoc", "q-duyet", "Đứng quầy một buổi vắng, làm ổn.");
  g("tu", "2026-09-05", "duoc", "c-gio c-tay c-antoan c-menu c-khach t-bot t-mong t-trung t-me t-dong t-don");
  g("th", "2026-12-28", "duoc", "c-tay");
  const cong = {}, cc = (ng, tu, gio, lech) => { cong[ng] = {}; for (let t = utc("2026-11-01"); t <= utc(NAY); t += 864e5) { const s = new Date(t).toISOString().slice(0, 10), d = t / 864e5; if (s >= tu && (d + lech) % 6) cong[ng][s] = { gio: gio[d % gio.length] }; } };
  cc("na", "2026-11-01", ["05:45", "05:50", "05:48"], 0); cc("mt", "2026-11-01", ["05:55", "06:05"], 1); cc("ma", "2026-12-15", ["05:30", "05:35", "05:40"], 2);
  cc("hh", "2026-11-01", ["05:50", "05:55"], 3); cc("tu", "2026-11-01", ["05:20", "05:25"], 4); cc("th", "2026-12-27", ["05:58"], 1);
  for (const n of ["na", "ma", "hh", "tu"]) cong[n][NAY] = { gio: { na: "05:45", ma: "05:35", hh: "05:50", tu: "05:20" }[n] };
  delete cong.mt[NAY]; delete cong.th[NAY];
  cong.na["2026-12-15"] = { gio: "05:50", huy: "Tick nhầm người." };
  return {
    so, bai: JSON.parse(JSON.stringify(BAI0)), ghi, cong,
    nguoi: [
      { id: "na", ten: "Ngọc Anh", vai: "quay", tu: "2025-10-24", them: [] }, { id: "mt", ten: "Minh Tú", vai: "canh_don_ban", tu: "2026-04-24", them: [] },
      { id: "ma", ten: "Nguyễn Minh Anh", vai: "trang_banh", tu: "2026-12-15", them: [] }, { id: "hh", ten: "Thu Hà", vai: "gap_banh", tu: "2026-07-24", them: ["quay"] },
      { id: "tu", ten: "Chú Tư", vai: "trang_banh", tu: "2026-09-01", them: [] }, { id: "th", ten: "Trần Thu Hà", vai: null, tu: null, them: [] },
    ],
    xem: { ma: { "t-trung": "2026-12-28", "c-menu": "2026-12-28" }, na: { "q-ket": "2026-12-26" }, hh: { "q-thu": "2026-12-27" }, mt: { "s-giao": "2026-12-24" } },
    tram: { na: { quay: "2025-11-12" }, mt: { canh: "2026-05-12", don_ban: "2026-05-12" }, hh: { gap_banh: "2026-08-15", don_ban: "2026-08-20" }, tu: { trang_banh: "2026-09-05", gap_banh: "2026-09-20" } },
    danhGia: [
      { id: 1, ng: "na", ky: "Ngày 28/12/2026", muc: "Tốt", chu: "Chuẩn bị quầy đầy đủ, nói rõ với người bưng.", ngay: "2026-12-28" }, { id: 2, ng: "na", ky: "Tháng 11/2026", muc: "Đạt", chu: "", ngay: "2026-11-30" },
      { id: 3, ng: "ma", ky: "Tuần 21/12 tới 27/12", muc: "Đạt", chu: "Tráng đều tay, cần giữ nhịp khi đông khách.", ngay: "2026-12-27" }, { id: 4, ng: "hh", ky: "Tháng 11/2026", muc: "Tốt", chu: "Gấp bánh đều, đúng cỡ.", ngay: "2026-11-30" },
      { id: 5, ng: "mt", ky: "Ngày 21/12/2026", muc: "Cần cố gắng", chu: "Hai lần dọn bàn xong quên báo quầy.", ngay: "2026-12-21" },
    ],
    ghiChu: [{ id: 6, ng: "na", chu: "Dành thời gian kèm lại phần hoàn tiền khi quán vắng.", ngay: "2026-12-18" }, { id: 7, ng: "ma", chu: "Xin nghỉ sớm thứ 7 để đi học.", ngay: "2026-12-22" }],
    viec: [
      { id: 8, ng: "na", ten: "Kiểm hộp mang đi ở quầy", han: `${NAY} 08:00`, xong: null }, { id: 9, ng: "na", ten: "Lau quầy và máy", han: `${NAY} 11:00`, xong: null }, { id: 10, ng: "mt", ten: "Xếp bàn ghế trước giờ mở cửa", han: "2026-12-28 05:50", xong: "2026-12-28" },
      { id: 11, ng: "ma", ten: "Rửa nồi hấp", han: `${NAY} 11:00`, xong: null }, { id: 12, ng: "ma", ten: "Chuẩn bị bột ca sáng", han: "2026-12-28 05:45", xong: "2026-12-28" },
    ],
    dem: { na: "32 đơn đứng quầy, 1 lần huỷ", mt: "", hh: "1 chuyến giao" },
    tien: {
      na: { nhip: "Theo ngày", gio: 35000, so: [["cong", "2026-12-28", 185000], ["cong", "2026-12-27", 185000], ["ung", "2026-12-18", 300000]] }, mt: { nhip: "Theo tháng", gio: 30000, so: [["cong", "2026-11-30", 4500000]] },
      hh: { nhip: "Theo ngày", gio: 30000, so: [["thuong", "2026-12-01", 200000]] },
    },
    tk: [{ id: "gh", ten: "Gia Hân", tt: "cho", ngay: "2026-12-28" }, ...["na", "mt", "ma", "hh", "tu"].map((id) => ({ id: "tk-" + id, ng: id, tt: "lam" }))],
  };
}
let S;
function doc() { try { S = JSON.parse(localStorage.getItem(KHOA)); } catch { S = null; } if (!S || !S.tk) S = dauTien(); }
function cat() { try { localStorage.setItem(KHOA, JSON.stringify(S)); } catch { /* trình duyệt chặn thì chỉ giữ trong lần mở */ } }
doc();
const soMoi = () => (S.so += 1);

/* ---------- Suy ra để bày ---------- */
const ai = (id) => S.nguoi.find((p) => p.id === id);
const bai = (id) => S.bai.find((b) => b.id === id);
const baiSong = () => S.bai.filter((b) => !b.an);
const tenVai = (p) => (p.vai ? VAI[p.vai] : "Chưa chọn vị trí");
/* Tên gọi hai chữ cuối; trùng người khác thì ghi đủ. */
const tenGoi = (p) => { const g = (t) => t.split(" ").slice(-2).join(" "); return S.nguoi.some((x) => x !== p && g(x.ten) === g(p.ten) && x.ten.length <= p.ten.length) ? p.ten : g(p.ten); };
const ghiCua = (ng, b) => S.ghi.filter((g) => g.ng === ng && g.bai === b);
const TT = { duoc: "Làm được", kem: "Cần kèm thêm", xem: "Đã xem, chờ kèm", chua: "Chưa học" };
/* Lần ghi cuối thắng. Người học bấm đã xem không bao giờ tự thành làm được. */
function trangThai(ng, b) { const g = ghiCua(ng, b).at(-1); return g ? (g.kq === "duoc" ? "duoc" : "kem") : S.xem[ng]?.[b] ? "xem" : "chua"; }
const HINH_TT = { duoc: I.xong, kem: I.kem, xem: I.mat, chua: I.chua };
const chamTT = (t) => `<span class="tt ${t}" aria-hidden="true">${HINH_TT[t]}</span>`;
const nhanTT = (t) => `<span class="nhan ${{ duoc: "xanh", kem: "cam", xem: "", chua: "vien" }[t]}">${HINH_TT[t]}${TT[t]}</span>`;
const nhomHoc = (p) => ["chung", ...(p.vai ? VAI_HOC[p.vai] : []), ...p.them.filter((t) => !(p.vai && VAI_HOC[p.vai].includes(t)))]
  .map((t) => ({ tram: t, them: p.them.includes(t) && !(p.vai && VAI_HOC[p.vai].includes(t)), bai: baiSong().filter((b) => b.tram === t) })).filter((n) => n.bai.length);
const baiCua = (p) => nhomHoc(p).flatMap((n) => n.bai);
const nguoiHoc = (b) => S.nguoi.filter((p) => baiCua(p).some((x) => x.id === b.id));
function demHoc(p) { const d = { duoc: 0, kem: 0, xem: 0, chua: 0, tong: 0 }; for (const b of baiCua(p)) { d[trangThai(p.id, b.id)]++; d.tong++; } return d; }
/* Hình người chỉ là tranh theo mã người, không phải ảnh thật: máy không giữ ảnh của người làm. */
const MAU_NGUOI = [["#FFD9A8", "#C2410C", "#F2C19A"], ["#BFE6DC", "#0F766E", "#E8B48C"], ["#F9CFD6", "#BE3455", "#F5CBA7"], ["#CFE0F7", "#2F6DA8", "#EDBE96"], ["#DDD3F5", "#6D51B5", "#F2C19A"], ["#DCE9BF", "#5B7F1E", "#E0A97E"], ["#FBE29A", "#A16207", "#F5CBA7"]];
const SO_HINH = { na: 0, mt: 1, ma: 2, hh: 3, tu: 5, th: 4, gh: 6 };
function hinhNguoi(id) {
  const k = SO_HINH[id] ?? [...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 7, [nen, ao, da] = MAU_NGUOI[k];
  const mu = k % 3 === 0 ? '<path fill="#fff" d="M19 24q-7-3-5-10t11-5q3-6 9-6t8 6q9-2 11 5t-6 10v5H19Z"/><path fill="#E7E5E4" d="M19 25h28v4H19Z"/>'
    : k % 3 === 1 ? `<path fill="${ao}" d="M17 28q0-17 16-17t16 17q-16-7-32 0Z"/><path fill="${ao}" d="m47 25 8 3-6 4Z"/>` : `<path fill="#3B2A20" d="M16 34q-3-22 17-22t17 22l-4-8q-13 2-26-1Z"/><path fill="${ao}" d="M17 25q16-8 32 0l1-4q-17-9-34 0Z"/>`;
  return `<svg viewBox="0 0 66 66" aria-hidden="true"><path fill="${nen}" d="M0 0h66v66H0z"/><path fill="${ao}" d="M8 70q0-19 25-19t25 19Z"/><path fill="#fff" d="M24 53h18l3 17H21Z"/><path fill="${da}" d="M28 42h10v11q-5 5-10 0Z"/><path fill="#3B2A20" d="M18 34q0-18 15-18t15 18Z"/><circle cx="33" cy="34" r="14" fill="${da}"/>${mu}<circle cx="28" cy="35" r="1.8" fill="#3B2A20"/><circle cx="38" cy="35" r="1.8" fill="#3B2A20"/><path d="M28 40q5 5 10 0" fill="none" stroke="#3B2A20" stroke-width="2" stroke-linecap="round"/></svg>`;
}
function vong(p, co = "") { const h = demHoc(p), pt = (n) => `${Math.round(n / h.tong * 100)}%`; return `<span class="vong ${co}" style="--a:${pt(h.duoc)};--b:${pt(h.duoc + h.kem)}" aria-hidden="true">${hinhNguoi(p.id)}</span>`; }
const chum = (ds) => `<span class="chum" aria-hidden="true">${ds.slice(0, 4).map((p) => vong(p, "li-ti")).join("")}</span>`;
const coMat = (p) => { const o = S.cong[p.id]?.[NAY]; return !!o && !o.huy; };
/* Bài nên dạy kế tiếp: chỗ đang vướng trước, rồi bài đã xem, rồi bài mới theo thứ tự. */
function dayTiep(p) { const ds = baiCua(p); for (const t of ["kem", "xem", "chua"]) { const b = ds.find((x) => trangThai(p.id, x.id) === t); if (b) return { b, t }; } return null; }
const viSao = (p, { b, t }) => t === "kem" ? `Lần trước chưa được: ${ghiCua(p.id, b.id).at(-1).chu || "chưa ghi vì sao"}` : t === "xem" ? `Đã xem bài ${khiNao(S.xem[p.id][b.id])}, chờ làm thử` : "Bài kế tiếp trong lộ trình";
const lamDuoc = (t) => S.nguoi.filter((p) => S.tram[p.id]?.[t]);
function lamBaoLau(tu) {
  if (!tu) return "chưa nhập ngày bắt đầu";
  const [a, b, c] = tach(tu), [x, y, z] = tach(NAY); let m = (x - a) * 12 + y - b - (z < c ? 1 : 0);
  if (m < 1) return `đã làm ${Math.round((utc(NAY) - utc(tu)) / 864e5)} ngày`;
  const n = Math.floor(m / 12); m %= 12; return "đã làm " + [n && `${n} năm`, m && `${m} tháng`].filter(Boolean).join(" ");
}
function ghiNhan(ng, b, kq, chu) { S.ghi.push({ id: soMoi(), ng, bai: b, kq, chu, ngay: NAY, ai: "Chủ quán" }); }

/* ---------- Video ---------- */
function maYoutube(link) {
  const t = link.trim(); if (!t) return { loi: "Dán link YouTube vào ô này." };
  let u; try { u = new URL(/^https?:/.test(t) ? t : "https://" + t); } catch { return { loi: "Link này chưa đúng. Mở video trên YouTube, bấm Chia sẻ rồi chép link." }; }
  const h = u.hostname.replace(/^(www|m|music)\./, "");
  if (h !== "youtu.be" && h !== "youtube.com" && h !== "youtube-nocookie.com") return { loi: "Đây không phải link YouTube." };
  const id = h === "youtu.be" ? u.pathname.slice(1).split("/")[0] : u.searchParams.get("v") || (u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/) || [])[1];
  if (!id || !/^[\w-]{11}$/.test(id)) return { loi: "Link này là kênh hoặc danh sách phát. Mở một video rồi chép link của video ấy." };
  return { id };
}
const linkVideo = (v) => `https://www.youtube.com/watch?v=${v.id}`;
const nutChoi = `<span class="choi">${I.choi}</span>`;
/* Hình bìa nhỏ của một bài; có `t` thì kèm dấu trạng thái ở góc. */
const phimNho = (b, t) => `<span class="phim" aria-hidden="true">${biaBai(b)}${b.video && !t ? nutChoi : ""}${t ? chamTT(t) : ""}</span>`;
const phimVua = (b, t) => `<span class="phim vua" aria-hidden="true">${biaBai(b)}${b.video ? nutChoi : ""}${b.video?.dai && !t ? `<span class="dai">${b.video.dai}</span>` : ""}${t ? chamTT(t) : ""}</span>`;
function phimLon(b, dangMo) {
  const v = b.video; if (!v) return `<div class="phim lon" aria-hidden="true">${biaBai(b)}<span class="dai">Chưa có video</span></div>`;
  if (v.id && dangMo) return `<div class="phim lon"><iframe src="https://www.youtube-nocookie.com/embed/${v.id}" title="Video ${sach(b.ten)}" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
  const trong = `${biaBai(b)}${nutChoi}${v.dai ? `<span class="dai">${v.dai}</span>` : ""}`;
  /* YouTube không cho nhúng vào trang mở từ file trên máy, nên lúc ấy mở thẳng YouTube. */
  return v.id && location.protocol === "file:" ? `<a class="phim lon" href="${linkVideo(v)}" target="_blank" rel="noopener" aria-label="Xem video ${sach(b.ten)} trên YouTube">${trong}</a>`
    : `<button type="button" class="phim lon" data-a="choi|${b.id}" aria-label="Xem video ${sach(b.ten)}">${trong}</button>`;
}
const cacBuoc = (b) => `<ol class="buoc-ds">${b.buoc.map((x) => `<li><span>${sach(x)}</span></li>`).join("")}</ol>`;
const tieuChi = (b) => `<ul class="dat">${b.dat.map((x) => `<li>${I.xong}<span>${sach(x)}</span></li>`).join("")}</ul>`;

/* ---------- Máy: màn chính, chồng ngăn đáy, câu báo ---------- */
const HD = {};
const CAC_MAY = [];
let sauVe = () => {};
const veHet = () => { CAC_MAY.forEach((m) => m.ve()); sauVe(); };
class May {
  constructor(el, man, tt = {}) {
    this.el = el; this.man = man; this.tt = tt; this.chong = []; CAC_MAY.push(this);
    el.innerHTML = `<div class="cuon"></div><button type="button" class="phu" data-a="dong" tabindex="-1" aria-label="Đóng ngăn"></button><div class="ngan" role="dialog" aria-modal="true" aria-labelledby="${el.id}-ten"></div><div class="bao" role="status"></div>`;
    [this.cuon, , this.ngan, this.baoEl] = el.children;
    el.addEventListener("click", (e) => { const n = e.target.closest("[data-a]"); if (n && el.contains(n) && !n.disabled) { const [t, ...a] = n.dataset.a.split("|"); this.nut = n.dataset.a; this.vuaBam = true; HD[t](this, ...a); if (document.contains(el)) { cat(); veHet(); } } });
    el.addEventListener("input", (e) => { const n = e.target.dataset.n; if (n && this.n) { this.n[n] = e.target.value; const l = $(`[data-loi="${n}"]`, this.ngan); if (l) { l.hidden = true; e.target.removeAttribute("aria-invalid"); } } });
    el.addEventListener("change", (e) => { const d = e.target.dataset.doi; if (d) { const [t, ...a] = d.split("|"); this.nut = null; HD[t](this, ...a, e.target.type === "checkbox" ? e.target.checked : e.target.value); cat(); veHet(); } });
    el.addEventListener("keydown", (e) => {
      if (!this.chong.length) return;
      if (e.key === "Escape") { e.preventDefault(); this.lui(); veHet(); }
      if (e.key === "Tab") { const f = $$("button,a[href],input,select,textarea,iframe", this.ngan).filter((x) => !x.disabled); const i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0)?.focus(); } }
    });
  }
  get tren() { return this.chong.at(-1); }
  get n() { return this.tren?.nhap; }
  mo(ham, nhap = {}) { if (this.tren) this.tren.y = $(".ngan-than", this.ngan)?.scrollTop || 0; else this.nutDau = this.nut; this.chong.push({ ham, nhap, nut: this.nut, moi: true }); }
  lui(so = 1) { let x; while (so-- > 0 && this.chong.length) x = this.chong.pop(); this.traNut = x?.nut; if (this.tren) this.tren.lai = true; }
  dongHet() { this.lui(99); this.traNut = this.nutDau; }
  bao(chu) { this.baoEl.textContent = chu; this.baoEl.classList.add("hien"); clearTimeout(this.hen); this.hen = setTimeout(() => this.baoEl.classList.remove("hien"), 3200); }
  ve() {
    const dang = document.activeElement, trong = this.el.contains(dang) || this.vuaBam, cua = this.el.contains(dang) ? dang.dataset.a || (dang.dataset.doi && `@${dang.dataset.doi}`) : null;
    const y = this.cuon.scrollTop, ngang = $$(".loc,.cac-tram", this.el).map((x) => x.scrollLeft);
    this.cuon.innerHTML = this.man(this); this.cuon.scrollTop = this.veDau ? 0 : y; this.veDau = false;
    const t = this.tren;
    if (t) {
      const cu = $(".ngan-than", this.ngan), yn = t.moi ? 0 : t.lai ? t.y || 0 : cu?.scrollTop || 0, k = t.ham(this, t.nhap);
      const sau = this.chong.length > 1;
      this.ngan.classList.toggle("cao", !!k.cao);
      this.ngan.innerHTML = `<div class="ngan-dau${sau ? " lui" : ""}${k.bia ? " co-bia" : ""}">${k.bia || ""}${sau ? `<button type="button" class="nut vuong chu" data-a="lui" aria-label="Quay lại">${I.lui}</button>` : ""}${k.truoc || ""}<div><h3 id="${this.el.id}-ten" tabindex="-1">${sach(k.dau)}</h3>${k.phu ? `<p class="nhe">${k.phu}</p>` : ""}</div><button type="button" class="nut vuong chu" data-a="dong" aria-label="Đóng">${I.x}</button></div><div class="ngan-than">${k.than}</div>${k.chan ? `<div class="ngan-chan">${k.chan}</div>` : ""}`;
      $(".ngan-than", this.ngan).scrollTop = yn;
    }
    $$(".loc,.cac-tram", this.el).forEach((x, i) => { x.scrollLeft = ngang[i] || 0; const c = $("[aria-pressed=true]", x); if (c && (c.offsetLeft < x.scrollLeft || c.offsetLeft + c.offsetWidth > x.scrollLeft + x.clientWidth)) x.scrollLeft = c.offsetLeft - 12; });
    this.el.classList.toggle("co-ngan", !!t); this.cuon.inert = !!t; this.ngan.inert = !t;
    const tim = (a) => a && (a[0] === "@" ? $$("[data-doi]", this.el).find((x) => x.dataset.doi === a.slice(1)) : $$("[data-a]", this.el).find((x) => x.dataset.a === a && !x.closest("[inert]") && !x.classList.contains("phu")));
    if (t?.moi) { if (trong) $("h3", this.ngan).focus({ preventScroll: true }); t.moi = false; }
    else if (this.traNut !== undefined) { (tim(this.traNut) || (t && $("h3", this.ngan)))?.focus({ preventScroll: true }); this.traNut = undefined; if (t) t.lai = false; }
    else if (cua) tim(cua)?.focus({ preventScroll: true });
    this.vuaBam = false;
  }
}
HD.dong = (m) => m.dongHet();
HD.lui = (m) => m.lui();
HD.dat = (m, k, v) => { m.tt[k] = v; };
HD.datN = (m, k, v) => { m.n[k] = v; if (m.n.loi) m.n.loi = null; };

/* ---------- Mảnh dùng ở cả hai trang ---------- */
const DANG = [["the", "Thẻ", I.the], ["ds", "Danh sách", I.ds], ["gon", "Gọn", I.gon]];
const chonDang = (m, ten) => `<div class="chon" role="group" aria-label="Dạng hiển thị ${ten}">${DANG.map(([k, t, i]) => `<button type="button" data-a="dat|dang|${k}" aria-pressed="${m.tt.dang === k}">${i}${t}</button>`).join("")}</div>`;
const oNhap = (n, k, nhan, o = {}) => {
  const loi = n.loi?.[k], tt = `data-n="${k}"${loi ? ' aria-invalid="true"' : ""}`;
  return `<label class="o-nhap"><span>${nhan}</span>${o.chon ? `<select ${tt}>${o.chon.map(([v, t]) => `<option value="${v}"${(n[k] ?? "") === v ? " selected" : ""}>${sach(t)}</option>`).join("")}</select>` : o.dai ? `<textarea ${tt} placeholder="${sach(o.goiY || "")}">${sach(n[k])}</textarea>` : `<input ${tt} type="${o.kieu || "text"}" value="${sach(n[k])}" placeholder="${sach(o.goiY || "")}"${o.them || ""}>`}${o.nhe ? `<span class="nhe" style="font-weight:400">${o.nhe}</span>` : ""}${loi ? `<span class="loi" role="alert" data-loi="${k}">${loi}</span>` : ""}</label>`;
};
const hangLua = (n, k, ds) => `<div class="lua" role="group">${ds.map(([v, t, i = ""]) => `<button type="button" data-a="datN|${k}|${v}" aria-pressed="${n[k] === v}">${i}${t}</button>`).join("")}</div>`;

/* Thẻ một người, có ảnh vị trí làm nền */
const theNguoi = (p, o) => `<li><div class="nen-anh">${p.vai ? biaTram(VAI_HOC[p.vai][0]) : anh("go")}</div><div class="than"><div class="ten">${vong(p, "to")}${o.tick || ""}</div><div><h5>${sach(p.ten)}</h5><p class="nhe">${tenVai(p)}, ${lamBaoLau(p.tu)}</p><p class="nhe">${o.dong}</p></div>${o.nhan || ""}${o.day || ""}${o.chan}</div></li>`;

/* Ngăn: một bài học (chủ quán xem) */
HD.moBai = (m, id) => m.mo(nganBai, { id });
function nganBai(m, n) {
  const b = bai(n.id), hoc = nguoiHoc(b);
  return {
    dau: b.ten, phu: TRAM[b.tram], cao: true,
    than: `<div class="tran">${phimLon(b, n.choi)}</div>${b.video ? (b.video.id ? `<a class="nut nho" href="${linkVideo(b.video)}" target="_blank" rel="noopener">Mở trên YouTube</a>` : "")
      : `<button type="button" class="nut cam" data-a="danLink|${b.id}">${I.quayphim}Dán link YouTube</button>`}
      <h4>Các bước</h4>${cacBuoc(b)}
      <h4>Thế nào là làm được</h4>${tieuChi(b)}
      ${b.loi.length ? `<h4>Lỗi hay gặp</h4>${b.loi.map((x) => `<p>${sach(x)}</p>`).join("")}` : ""}
      ${b.sua ? "" : `<p class="nhe">${b.luat ? "Bài này theo luật quán đã chốt. Cách nói và mẹo làm là gợi ý, bạn sửa lại cho đúng." : "Nội dung này là gợi ý để bắt đầu. Bạn sửa theo cách quán đang làm."}</p>`}
      <div class="nhom"><h4>Ai cần học bài này<small>${hoc.filter((p) => trangThai(p.id, b.id) === "duoc").length} trên ${hoc.length} người làm được</small></h4>
      ${hoc.length ? `<ul class="ds">${hoc.map((p) => `<li><a class="dong" href="nhan-vien.html?nguoi=${p.id}&bai=${b.id}">${vong(p, "nho")}<span class="giua"><b>${sach(p.ten)}</b><small>${TT[trangThai(p.id, b.id)]}</small></span></a><button type="button" class="nut nho" data-a="moGhi|${p.id}|${b.id}" aria-label="Ghi nhận ${sach(p.ten)}">Ghi nhận</button></li>`).join("")}</ul>` : '<p class="trong">Chưa ai làm vị trí này.</p>'}</div>`,
    chan: `<button type="button" class="nut" data-a="suaBai|${b.id}">Sửa bài</button>${b.video ? `<button type="button" class="nut" data-a="danLink|${b.id}">Đổi video</button>` : ""}`,
  };
}
HD.choi = (m, id) => { const v = bai(id).video; if (v.id) { if (!m.tren) HD[m.tt.ng ? "moHoc" : "moBai"](m, id); m.n.choi = true; } else m.bao("Đây là video mẫu, chưa có thật. Dán link YouTube của bạn để thay."); };

HD.danLink = (m, id) => m.mo(nganLink, { id, link: bai(id).video?.id ? linkVideo(bai(id).video) : "" });
function nganLink(m, n) {
  const b = bai(n.id);
  return { dau: b.video ? "Đổi video" : "Dán link YouTube", phu: sach(b.ten),
    than: `${oNhap(n, "link", "Link video", { kieu: "url", goiY: "https://youtu.be/...", them: ' inputmode="url" autocomplete="off"' })}<div class="o"><p class="nhe">Trên YouTube, chọn chế độ Không công khai: người có link mới xem được, tìm kiếm không ra. Link vẫn chuyển tiếp được, nên tỉ lệ bột và nước chấm hãy viết trong bài, đừng nói trong video.</p></div>`,
    chan: `${b.video ? `<button type="button" class="nut do" data-a="goVideo|${b.id}">Gỡ video</button>` : ""}<button type="button" class="nut cam" data-a="luuLink">Lưu video</button>` };
}
HD.luuLink = (m) => { const r = maYoutube(m.n.link || ""); if (r.loi) { m.n.loi = { link: r.loi }; return; } bai(m.n.id).video = { id: r.id }; m.lui(); m.bao("Đã lưu. Người học thấy video ngay."); };
HD.goVideo = (m, id) => { bai(id).video = null; m.lui(); m.bao("Đã gỡ video. Các bước vẫn còn."); };

HD.suaBai = (m, id) => { const b = bai(id); m.mo(nganSuaBai, { id, ten: b.ten, tram: b.tram, buoc: b.buoc.join("\n"), dat: b.dat.join("\n"), sai: b.loi.join("\n") }); };
HD.themBai = (m, tram) => m.mo(nganSuaBai, { tram: tram in TRAM ? tram : "chung", ten: "", link: "", buoc: "", dat: "", sai: "" });
function nganSuaBai(m, n) {
  return { dau: n.id ? "Sửa bài" : "Thêm bài", cao: true,
    than: oNhap(n, "ten", "Tên bài", { goiY: "Ví dụ: Tráng bánh mỏng" }) + oNhap(n, "tram", "Ai phải học", { chon: Object.entries(TRAM) }) + (n.id ? "" : oNhap(n, "link", "Link YouTube, chưa quay thì để trống", { kieu: "url", goiY: "https://youtu.be/..." }))
      + oNhap(n, "buoc", "Các bước, mỗi dòng một bước", { dai: true, goiY: "Múc một muôi bột vừa đủ" }) + oNhap(n, "dat", "Thế nào là làm được", { dai: true, goiY: "Mười cái liền đều mỏng, không rách", nhe: "Viết điều nhìn thấy được. Lúc chấm ai cũng nhìn vào câu này." }) + oNhap(n, "sai", "Lỗi hay gặp, có thì ghi", { dai: true }),
    chan: `${n.id ? `<button type="button" class="nut do" data-a="hoiAn|${n.id}">Ẩn bài</button>` : ""}<button type="button" class="nut cam" data-a="luuBai">${n.id ? "Lưu bài" : "Thêm bài"}</button>` };
}
HD.luuBai = (m) => {
  const n = m.n, dong = (s) => (s || "").split("\n").map((x) => x.trim()).filter(Boolean), loi = {};
  if (!n.ten.trim()) loi.ten = "Đặt tên cho bài."; if (!dong(n.buoc).length) loi.buoc = "Viết ít nhất một bước."; if (!dong(n.dat).length) loi.dat = "Viết ít nhất một điều để biết là làm được.";
  let v = null; if (!n.id && n.link.trim()) { const r = maYoutube(n.link); if (r.loi) loi.link = r.loi; else v = { id: r.id }; }
  if (Object.keys(loi).length) { n.loi = loi; return; }
  const moi = { ten: n.ten.trim(), tram: n.tram, buoc: dong(n.buoc), dat: dong(n.dat), loi: dong(n.sai), sua: true };
  if (n.id) Object.assign(bai(n.id), moi); else S.bai.push({ id: "b" + soMoi(), video: v, luat: false, ...moi });
  m.lui(); m.bao(n.id ? "Đã lưu bài." : `Đã thêm vào phần ${TRAM[n.tram]}.`);
};
HD.hoiAn = (m, id) => m.mo((_, n) => ({ dau: "Ẩn bài này?", phu: sach(bai(id).ten), than: `<p>Bài biến khỏi danh sách và lộ trình của mọi người. Ghi nhận cũ vẫn giữ.</p>${oNhap(n, "lyDo", "Lý do")}`, chan: `<button type="button" class="nut do" data-a="anBai|${id}">Ẩn bài</button>` }), { lyDo: "" });
HD.anBai = (m, id) => { if (!m.n.lyDo.trim()) { m.n.loi = { lyDo: "Ghi lý do để sau này xem lại." }; return; } bai(id).an = m.n.lyDo.trim(); m.dongHet(); m.bao("Đã ẩn bài."); };

/* Ngăn: ghi nhận một người với một bài. Cùng một ngăn ở cả hai trang. */
HD.moGhi = (m, ng, b) => m.mo(nganGhi, { ng, b, kq: "", chu: "" });
function nganGhi(m, n) {
  const p = ai(n.ng), b = bai(n.b);
  return { dau: `Ghi nhận ${p.ten}`, phu: sach(b.ten),
    than: `<div class="o"><h4>Thế nào là làm được</h4>${tieuChi(b)}</div>
      <div class="o-nhap"><span>Bạn thấy thế nào?</span>${hangLua(n, "kq", [["duoc", "Làm được", I.xong], ["chua", "Cần kèm thêm", I.kem]])}${n.loi?.kq ? `<span class="loi" role="alert">${n.loi.kq}</span>` : ""}</div>
      ${oNhap(n, "chu", n.kq === "chua" ? "Chỗ nào chưa được" : "Nhận xét, có thì ghi", { dai: true, goiY: n.kq === "chua" ? "Ví dụ: đổ nhiều bột nên bánh dày" : "" })}`,
    chan: `<button type="button" class="nut cam" data-a="luuGhi">Lưu ghi nhận</button>` };
}
HD.luuGhi = (m) => {
  const n = m.n, chu = n.chu.trim();
  if (!n.kq) { n.loi = { kq: "Chọn một trong hai." }; return; }
  if (n.kq === "chua" && !chu) { n.loi = { chu: "Ghi chỗ chưa được để lần sau kèm đúng chỗ." }; return; }
  ghiNhan(n.ng, n.b, n.kq, chu); m.lui();
  const p = ai(n.ng), t = bai(n.b).tram, du = NAM_TRAM.includes(t) && !S.tram[p.id]?.[t] && baiSong().filter((x) => x.tram === t).every((x) => trangThai(p.id, x.id) === "duoc");
  m.bao(du ? `${p.ten} đã làm được hết bài ${TRAM[t]}. Mở hồ sơ để tick vị trí này.` : "Đã ghi nhận.");
};

/* Công cụ thử ở thanh trên: tối, làm lại */
function congTac() {
  $("#toi").addEventListener("change", (e) => document.documentElement.classList.toggle("dark", e.target.checked));
  $("#lam-lai").addEventListener("click", () => { try { localStorage.removeItem(KHOA); } catch { /* không có gì để xoá */ } const t = new URLSearchParams(location.search).get("trang"); location.href = location.pathname + (t ? `?trang=${t}` : ""); });
  document.addEventListener("click", (e) => { const d = $(".ban-thu"); if (d.open && !e.target.closest(".ban-thu")) d.open = false; });
  document.addEventListener("keydown", (e) => { const d = $(".ban-thu"); if (e.key === "Escape" && d.open) { d.open = false; $("summary", d).focus(); } });
}
