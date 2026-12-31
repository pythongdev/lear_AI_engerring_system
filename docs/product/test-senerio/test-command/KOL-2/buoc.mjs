// Các bước ở bảng KOL-2 của ../../02-khach-online.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { chon, datDon, dienNhanHang, guiDon, moDatMon, nutDatDon, sangMai, sauPhut, than, thanhGio, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { bepXongDonWeb, donLam, duyetDon, moQuay, ngan, nut, nutViec, thuDon, viecDon, vungViec } from "../chung/quay.mjs";

await kichBan("KOL-2", "Đặt trước, tự đến lấy", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let khach, don;

  await buoc("Khách mở /dat-mon, chọn 2 Bánh trứng chín và một bát canh Ít rau", "nút giỏ ghi 18k, số món 2; trong giỏ là 2 món · 1 bát canh", async () => {
    khach = await moDatMon();
    await chon(khach, { "Bánh trứng chín": 2 }, { "Ít rau": 1 });
    await thay(thanhGio(khach), "2 món · 1 bát canh", "nút giỏ");
    await thay(thanhGio(khach).locator(".thanh-gio__tien"), "18k", "số tiền trên nút giỏ");
  });
  await buoc("Khách bấm Xem lại, Tiếp tục, chọn Đến lấy, điền số điện thoại, Giờ cần hàng khoảng 15 phút nữa", "Đặt đơn sáng lên, tổng 18.000đ", async () => {
    await xemLai(khach, "18.000đ");
    await dienNhanHang(khach, { nhan: "Đến lấy", gio: sauPhut(15) });
    dung(await nutDatDon(khach).isEnabled(), "nút Đặt đơn sáng", "nút mờ");
  });
  await buoc("Khách bấm Đặt đơn", "trang Đơn của bạn ghi Đến lấy và Chờ xác nhận", async () => {
    don = await guiDon(khach);
    await thay(than(khach), "Đến lấy", "trang Đơn của bạn");
  });
  await buoc("Quầy bấm Duyệt", "đơn ghi giờ hẹn; Trao và thu tiền còn khoá vì bếp chưa xong", async () => {
    await duyetDon(quay, don);
    await thay(donLam(quay, don), /hẹn \d\d:\d\d/, `đơn ${don}`);
    await thay(donLam(quay, don), /Bếp còn \d+ việc chưa xong/, `đơn ${don}`);
    dung(await nutViec(quay, don, "Trao và thu tiền").isDisabled(), "nút Trao và thu tiền bị khoá", "nút bấm được");
  });
  await buoc("Quầy ghi bếp làm xong ở /quay/san-xuat", "về Vận hành, đơn ghi bếp đã xong", async () => {
    await bepXongDonWeb(quay);
    await thay(donLam(quay, don), "bếp đã xong", `đơn ${don}`);
  });
  await buoc("Quầy bấm Đã đưa đủ món", "Đã đưa đủ món. Giờ thu tiền được.", () => viecDon(quay, don, "Đã đưa đủ món", `Đã đưa đủ món đơn ${don}. Giờ thu tiền được.`));
  await buoc("Quầy bấm Trao và thu tiền, Tất cả tiền mặt, Xác nhận đã thu", "Đã trao đơn, hoá đơn 18.000đ", async () => {
    await thuDon(quay, don, "18.000đ", "Trao và thu tiền");
    await thay(vungViec(quay), `Đã trao đơn ${don}, hoá đơn 18.000đ.`, "khối Việc tiếp theo");
  });
  await buoc("Khách nhìn lại trang", "Hoàn tất; Bạn đã nhận món", async () => {
    await thay(than(khach), "Hoàn tất", "trang Đơn của bạn");
    await thay(than(khach), "Bạn đã nhận món", "trang Đơn của bạn");
  });
  await buoc("Làm thêm một lần, hẹn 9:30 sáng mai; duyệt xong bấm Đổi giờ hẹn, chọn 8:30, Lưu giờ hẹn", "chưa xuống bếp; đổi sang 08:30; khách thấy Quán sẽ làm đơn theo giờ bạn hẹn.", async () => {
    const khachMai = await moDatMon("khach-mai");
    const mai = await datDon(khachMai, { "Bánh trứng chín": 2 }, { "Ít rau": 1 }, { nhan: "Đến lấy", gio: sangMai("09:30") }, "18.000đ");
    await duyetDon(quay, mai);
    await thay(donLam(quay, mai), "chưa xuống bếp", `đơn ${mai}`);
    await nutViec(quay, mai, "Đổi giờ hẹn").click();
    await ngan(quay).getByLabel("Giờ hẹn mới").fill(sangMai("08:30"));
    await nut(ngan(quay), "Lưu giờ hẹn").click();
    await thay(vungViec(quay), `Đã đổi giờ hẹn đơn ${mai}.`, "khối Việc tiếp theo");
    await thay(donLam(quay, mai), "hẹn 08:30", `đơn ${mai}`);
    await thay(than(khachMai), "Quán sẽ làm đơn theo giờ bạn hẹn.", "trang Đơn của bạn");
  });
});
