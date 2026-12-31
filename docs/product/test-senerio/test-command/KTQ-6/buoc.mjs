// Các bước ở bảng KTQ-6 của ../../01-khach-tai-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { chon, goiMon, moBan, nutGuiBep, than, thanhGio, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, thay } from "../chung/kich-ban.mjs";
import { daDon, moQuay, phucVuXong, the, thuTien, tinhTien } from "../chung/quay.mjs";

await kichBan("KTQ-6", "Khách mới ngồi vào bàn chưa dọn", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  await chuanBi("khách cũ ở Bàn 4 ăn xong, đã trả tiền, bàn chưa dọn", async () => {
    await goiMon(await moBan(4, "khach-cu"), { "Giò bán rời": 1 }, { "Ít rau": 1 }, { tong: "9.000đ" });
    await phucVuXong(quay, 4);
    await tinhTien(quay, 4, "9.000đ");
    await thuTien(quay, 4, "9.000đ");
  });
  let khach;

  await buoc("Quầy nhìn thẻ Bàn 04, khoan bấm Đã dọn", "Chờ dọn; Đã thu tiền · bàn chờ dọn", async () => {
    await thay(the(quay, 4), "Chờ dọn", "thẻ Bàn 04");
    await thay(the(quay, 4), "Đã thu tiền · bàn chờ dọn.", "thẻ Bàn 04");
  });
  await buoc("Khách mới mở /ban/4, chọn 1 Bánh cuốn, gửi", "máy bảo báo nhân viên; giỏ còn nguyên", async () => {
    khach = await moBan(4, "khach-moi");
    await chon(khach, { "Bánh cuốn": 1 });
    await nutGuiBep(await xemLai(khach, "4.000đ")).click();
    await thay(than(khach), "Bàn vừa thanh toán xong, quán đang dọn. Muốn gọi thêm, bạn vui lòng báo nhân viên.", "trang khách");
    await thay(thanhGio(khach), "1 món", "thanh giỏ");
  });
  await buoc("Quầy bấm Đã dọn", "Bàn 04 đã dọn, bàn trống lại", () => daDon(quay, 4));
  await buoc("Khách mới bấm Xem lại rồi gửi lại", "gửi được; quầy thấy Bàn 04 có lượt 1 mới, 4.000đ", async () => {
    await nutGuiBep(await xemLai(khach, "4.000đ")).click();
    await thay(the(quay, 4).getByRole("listitem", { name: "lượt 1 của Bàn 04, chờ duyệt" }), "4.000đ", "thẻ Bàn 04");
  });
});
