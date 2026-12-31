// Các bước ở bảng QUAY-4 của ../../03-dung-quay.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buaNay, goiMon, moBan } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, thay } from "../chung/kich-ban.mjs";
import { bepXong, duyet, ketQuaTien, moQuay, ngan, nut, the, thuTien, viecKhac } from "../chung/quay.mjs";

await kichBan("QUAY-4", "Đem ra một phần, khách xin tính tiền sớm", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const khach = await chuanBi("khách mở /ban/10", () => moBan(10));

  await buoc("Khách gọi 2 Giò bán rời và một bát canh; quầy duyệt, bấm hết Xong, chưa đem ra", "cả đơn 18.000đ", async () => {
    await goiMon(khach, { "Giò bán rời": 2 }, { "Ít rau": 1 }, { tong: "18.000đ" });
    await duyet(quay, 10);
    await bepXong(quay, 10);
    await thay(the(quay, 10), "Cả đơn 18.000đ", "thẻ Bàn 10");
  });
  await buoc("Quầy bấm Việc khác, Chọn số đem ra, ở dòng Giò chọn 1, bấm Đem ra", "Đã ghi đem ra 1 cái cho Bàn 10: 1 giò.", async () => {
    await viecKhac(quay, 10, "Chọn số đem ra");
    const hop = quay.getByRole("dialog", { name: "Bàn 10 · chọn số đem ra" });
    await nut(hop.getByRole("group", { name: "Giò: số đem ra" }), "1").click();
    await nut(hop, "Đem ra 1 cái").click();
    await thay(quay.getByRole("status", { name: "Kết quả đem ra" }), "Đã ghi đem ra 1 cái cho Bàn 10: 1 giò.", "trang Vận hành");
  });
  await buoc("Quầy đọc thẻ", "1/2; Thu lúc này 9.000đ · cả đơn 18.000đ; máy khách ghi hiện là 9.000đ", async () => {
    await thay(the(quay, 10), "1/2", "thẻ Bàn 10");
    await thay(the(quay, 10), "Thu lúc này 9.000đ · cả đơn 18.000đ", "thẻ Bàn 10");
    await thay(buaNay(khach), "Quán chỉ thu tiền món đã ra, hiện là 9.000đ.", "khối Bữa này");
  });
  await buoc("Quầy bấm Việc khác, Tính tiền, đọc câu hỏi, chọn nút có chữ tính tiền luôn", "máy hỏi trước; chọn xong phải thu 9.000đ", async () => {
    await viecKhac(quay, 10, "Tính tiền");
    await thay(ngan(quay), "Tính tiền thì phần ấy bị bỏ, bếp dừng làm và không thu tiền phần ấy.", "ngăn hỏi");
    await nut(ngan(quay), /tính tiền luôn$/).click();
    await thay(ketQuaTien(quay), "Bàn 10 chờ thanh toán: phải thu 9.000đ.", "câu báo tính tiền");
  });
  await buoc("Quầy bấm Thu tiền, thu như thường", "Đã thu 9.000đ và đóng Bàn 10. Bàn đang chờ dọn.", () => thuTien(quay, 10, "9.000đ"));
});
