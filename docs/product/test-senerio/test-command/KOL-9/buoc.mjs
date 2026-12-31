// Các bước ở bảng KOL-9 của ../../02-khach-online.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
// Máy không giả được giờ, nên trong khung 6 giờ tới 11 giờ thì kịch bản này tự bỏ qua.
import { chon, dienNhanHang, moBan, moDatMon, nganXemLai, nutDatDon, sangMai, xemLai } from "../chung/khach.mjs";
import { boQua, buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { batMayChu, tatMayChu, trongGioBan } from "../chung/may.mjs";
import { moQuay } from "../chung/quay.mjs";

await kichBan("KOL-9", "Đặt ngoài giờ bán", async () => {
  if (trongGioBan()) boQua("đang trong khung 6 giờ tới 11 giờ nên không thử được ngoài giờ bán; chạy lại sau 11 giờ");
  await chuanBi("bật luật giờ bán, như make dev BANHCUON_DEV_BO_GIO_BAN=0", async () => { await tatMayChu(); await batMayChu({ gioBan: true }); });
  await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let web;

  await buoc("Khách mở /ban/5", "đầu trang ghi Ngoài giờ bán · 6:00–11:00", async () =>
    thay((await moBan(5)).getByRole("group", { name: "Thông tin quán" }), "Ngoài giờ bán · 6:00–11:00", "đầu trang khách"));
  await buoc("Khách mở /dat-mon", "đầu trang ghi Ngoài giờ bán kèm giờ bán", async () => {
    web = await moDatMon();
    await thay(web.getByRole("group", { name: "Thông tin quán" }), "Ngoài giờ bán · 6:00–11:00", "đầu trang đặt món");
  });
  await buoc("Khách chọn món, điền đủ, bấm Đặt đơn", "Đơn chưa được gửi. Quán mở cửa 6h–11h sáng; giỏ còn nguyên", async () => {
    await chon(web, { "combo Suất giò": 1 }, { "Ít rau": 1 });
    await xemLai(web, "25.000đ");
    await dienNhanHang(web, { gio: sangMai("09:30") });
    await nutDatDon(web).click();
    await thay(nganXemLai(web), "Đơn chưa được gửi. Quán mở cửa 6h–11h sáng", "ngăn Nhận hàng");
    dung(new URL(web.url()).pathname === "/dat-mon", "vẫn ở /dat-mon", web.url());
    await thay(nganXemLai(web), "25.000đ", "ngăn Nhận hàng");
  });
});
