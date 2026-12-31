// Các bước ở bảng KOL-7 của ../../02-khach-online.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buaNay, chon, dienNhanHang, moBan, moDatMon, nganXemLai, nutDatDon, nutGuiBep, than, thanhGio, vaoBan, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { moQuay, nut, vaoVanHanh } from "../chung/quay.mjs";

const TU_CHOI = "Quán tạm chưa nhận đơn qua web. Bạn vui lòng gọi hotline 0382688666 để đặt.";

await kichBan("KOL-7", "Quán không nhìn thấy đơn", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let khach;

  await buoc("Quầy đóng trang Vận hành, đợi vài giây; khách mở lại /ban/9", "đầu trang ghi Tạm chưa nhận món · 6:00–11:00", async () => {
    await quay.goto("about:blank");
    khach = await moBan(9);
    const tinh = khach.getByRole("group", { name: "Thông tin quán" });
    for (let i = 0; i < 10 && !(await tinh.innerText()).includes("Tạm chưa nhận món"); i++) {
      await khach.waitForTimeout(2_000);
      await vaoBan(khach, 9);
    }
    await thay(tinh, "Tạm chưa nhận món · 6:00–11:00", "đầu trang khách");
  });
  await buoc("Khách ở /ban/9 chọn Suất giò và một bát canh, gửi", "máy bảo gọi hotline 0382688666", async () => {
    await chon(khach, { "combo Suất giò": 1 }, { "Ít rau": 1 });
    await nutGuiBep(await xemLai(khach, "25.000đ")).click();
    await thay(than(khach), TU_CHOI, "trang khách");
  });
  await buoc("Khách đặt thử ở /dat-mon", "cùng câu ấy; đơn không được gửi, giỏ còn nguyên", async () => {
    const web = await moDatMon();
    await chon(web, { "combo Suất giò": 1 }, { "Ít rau": 1 });
    await xemLai(web, "25.000đ");
    await dienNhanHang(web);
    await nutDatDon(web).click();
    await thay(nganXemLai(web), TU_CHOI, "ngăn Nhận hàng");
    dung(new URL(web.url()).pathname === "/dat-mon", "vẫn ở /dat-mon", web.url());
    await thay(nganXemLai(web), "25.000đ", "ngăn Nhận hàng");
  });
  await buoc("Quầy mở lại /chu-quan/van-hanh, bấm Mở lại nhận đơn", "Quán đang không thấy đơn từ…; Đã mở lại nhận đơn.", async () => {
    await vaoVanHanh(quay);
    await thay(quay.locator("main"), /Quán đang không thấy đơn từ \d\d:\d\d/, "đầu trang Vận hành");
    await nut(quay, "Mở lại nhận đơn").click();
    await thay(quay.locator("main"), "Đã mở lại nhận đơn.", "đầu trang Vận hành");
  });
  await buoc("Khách gửi lại", "Bàn 9 đã gọi 1 lượt", async () => {
    await thay(thanhGio(khach), "1 món", "thanh giỏ");
    await nutGuiBep(await xemLai(khach, "25.000đ")).click();
    await thay(buaNay(khach), "Bàn 9 đã gọi 1 lượt", "khối Bữa này");
  });
});
