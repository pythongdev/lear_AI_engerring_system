// Các bước ở bảng KTQ-1 của ../../01-khach-tai-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buaNay, chon, moBan, nutGuiBep, than, thanhGio, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, mat, thay } from "../chung/kich-ban.mjs";
import { bepXong, daDon, demRa, duyet, moQuay, the, thuTien, tinhTien } from "../chung/quay.mjs";

await kichBan("KTQ-1", "Đi ăn một mình, từ lúc quét mã tới lúc bàn dọn xong", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let khach, ngan;

  await buoc("Khách mở /ban/3, bấm + ở Đầy đủ trứng chín", "đầu trang ghi Bàn 3; nút giỏ ghi 30k, số món 1", async () => {
    khach = await moBan(3);
    await chon(khach, { "combo Đầy đủ trứng chín": 1 });
    await thay(thanhGio(khach), "1 món", "thanh giỏ");
    await thay(thanhGio(khach), "30k", "thanh giỏ");
  });
  await buoc("Khách bấm + ở canh Ít rau", "số cạnh Ít rau lên 1, tiền không đổi", async () => {
    await chon(khach, {}, { "Ít rau": 1 });
    await thay(thanhGio(khach), "30k", "thanh giỏ");
  });
  await buoc("Khách bấm Xem lại, Gửi bếp", "giỏ 30.000đ; Bàn 3 đã gọi 1 lượt, đang chờ quầy duyệt", async () => {
    ngan = await xemLai(khach, "30.000đ");
    await nutGuiBep(ngan).click();
    await thay(buaNay(khach), "Bàn 3 đã gọi 1 lượt", "khối Bữa này");
    await thay(buaNay(khach), "Đang chờ quầy duyệt lượt vừa gửi", "khối Bữa này");
  });
  await buoc("Quầy bấm Duyệt ở thẻ Bàn 03", "Đã duyệt lượt 1 của Bàn 03; thẻ sang bước Ra món", async () => {
    await duyet(quay, 3);
    await thay(the(quay, 3).locator('[aria-current="step"]'), "Ra món", "thanh năm bước");
  });
  await buoc("Quầy bấm Bắt đầu phục vụ, Xong ở từng dòng, đóng ngăn", "Bếp không còn việc chờ của bàn này", () => bepXong(quay, 3));
  await buoc("Quầy bấm Đem ra 7", "thẻ ghi 5/5; máy khách ghi đã nhận đủ món, tạm tính 30.000đ", async () => {
    await demRa(quay, 3, 7);
    await thay(the(quay, 3), "5/5", "thẻ Bàn 03");
    await thay(buaNay(khach), "Bàn bạn đã nhận đủ món", "khối Bữa này");
    await thay(buaNay(khach), /Tạm tính cả bữa\s*30\.000đ/, "khối Bữa này");
  });
  await buoc("Quầy bấm Tính tiền", "Bàn 03 chờ thanh toán: phải thu 30.000đ", () => tinhTien(quay, 3, "30.000đ"));
  await buoc("Quầy bấm Thu tiền, Tất cả tiền mặt, Xác nhận đã thu", "Đã thu 30.000đ và đóng Bàn 03", () => thuTien(quay, 3, "30.000đ"));
  await buoc("Quầy bấm Đã dọn", "bàn trống lại; máy khách ghi quầy đã đóng bữa này", async () => {
    await daDon(quay, 3);
    await mat(the(quay, 3), "thẻ Bàn 03");
    await thay(than(khach), "Quầy đã đóng bữa này. Cảm ơn bạn đã ăn ở quán.", "trang khách");
  });
});
