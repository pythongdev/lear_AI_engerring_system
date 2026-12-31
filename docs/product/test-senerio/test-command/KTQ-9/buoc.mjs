// Các bước ở bảng KTQ-9 của ../../01-khach-tai-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buaNay, chon, moBan, nutGuiBep, than, thanhGio, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { moQuay, the } from "../chung/quay.mjs";

await kichBan("KTQ-9", "Mất mạng đúng lúc gửi món", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let khach, ngan;

  await buoc("Khách mở /ban/12, chọn Suất giò và một bát canh, bấm Xem lại", "giỏ 25.000đ", async () => {
    khach = await moBan(12);
    await chon(khach, { "combo Suất giò": 1 }, { "Ít rau": 1 });
    ngan = await xemLai(khach, "25.000đ");
  });
  await buoc("Khách tắt mạng", "trang vẫn đứng yên, giỏ vẫn còn", async () => {
    await khach.context().setOffline(true);
    await thay(ngan.locator(".xem-lai__tong"), "25.000đ", "Tổng tạm tính");
  });
  await buoc("Khách bấm Gửi bếp", "Chưa xác nhận được kết quả. Bạn có thể bấm Gửi lại.", async () => {
    await nutGuiBep(ngan).click();
    await thay(than(khach), "Chưa xác nhận được kết quả. Bạn có thể bấm Gửi lại.", "trang khách");
  });
  await buoc("Khách bật mạng lại", "giỏ còn nguyên", async () => {
    await khach.context().setOffline(false);
    await thay(thanhGio(khach), "1 món", "thanh giỏ");
  });
  await buoc("Khách bấm Gửi lại", "Bàn 12 đã gọi 1 lượt", async () => {
    await thanhGio(khach).getByRole("button", { name: "Gửi lại" }).click();
    await thay(buaNay(khach), "Bàn 12 đã gọi 1 lượt", "khối Bữa này");
  });
  await buoc("Quầy nhìn thẻ Bàn 12", "đúng một lượt 25.000đ, không có lượt thứ hai", async () => {
    const cho = the(quay, 12).getByRole("listitem", { name: /chờ duyệt$/ });
    await thay(cho, "25.000đ", "lượt chờ duyệt ở Bàn 12");
    dung((await cho.count()) === 1, "1 lượt chờ duyệt", `${await cho.count()} lượt`);
  });
});
