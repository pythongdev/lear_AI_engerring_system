// Các bước ở bảng KOL-1 của ../../02-khach-online.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { chon, dienNhanHang, guiDon, moDatMon, nutDatDon, than, thanhGio, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { bepXongDonWeb, donCho, donLam, duyetDon, moQuay, nutViec, thuDon, viecDon, vungViec } from "../chung/quay.mjs";

await kichBan("KOL-1", "Đặt giao tận nơi, nhận hàng, trả tiền", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let khach, don;

  await buoc("Khách mở /dat-mon, bấm + ở Đầy đủ trứng chín", "nút giỏ ghi số món 1", async () => {
    khach = await moDatMon();
    await chon(khach, { "combo Đầy đủ trứng chín": 1 });
    await thay(thanhGio(khach), "1 món", "thanh giỏ");
  });
  await buoc("Khách bấm + một lần ở Bánh cuốn", "nút giỏ ghi 34k, số món 2", async () => {
    await chon(khach, { "Bánh cuốn": 1 });
    await thay(thanhGio(khach), "2 món", "thanh giỏ");
    await thay(thanhGio(khach).locator(".thanh-gio__tien"), "34k", "số tiền trên nút giỏ");
  });
  await buoc("Khách bấm Xem lại, đọc lại món", "Tổng tạm tính 34.000đ, kèm câu nhắc Chưa chọn canh.", async () => {
    await thay(await xemLai(khach, "34.000đ"), "Chưa chọn canh.", "ngăn Xem lại");
  });
  await buoc("Khách bấm Không lấy canh, tiếp tục; chọn Giao tận nơi, điền số điện thoại và địa chỉ", "nút Đặt đơn từ mờ thành sáng", async () => {
    await khach.getByRole("button", { name: "Không lấy canh, tiếp tục" }).click();
    dung(await nutDatDon(khach).isDisabled(), "nút Đặt đơn mờ khi chưa điền", "nút sáng");
    await dienNhanHang(khach);
    dung(await nutDatDon(khach).isEnabled(), "nút Đặt đơn sáng khi đã điền đủ", "nút mờ");
  });
  await buoc("Khách bấm Đặt đơn", "máy tự chuyển sang trang Đơn của bạn", async () => { don = await guiDon(khach); });
  await buoc("Khách đọc trang ấy", "Đã gửi đơn cho quán; Chờ xác nhận; Quán đang xem đơn của bạn", async () => {
    for (const chu of ["Đã gửi đơn cho quán", "Chờ xác nhận", "Quán đang xem đơn của bạn"]) await thay(than(khach), chu, "trang Đơn của bạn");
  });
  await buoc("Quầy bấm Duyệt ở nhóm 1 đơn chờ duyệt", "Đã duyệt đơn; trang khách đổi sang Đang làm", async () => {
    await thay(vungViec(quay), "1 đơn chờ duyệt", "khối Việc tiếp theo");
    await thay(donCho(quay, don), "34.000đ", `đơn ${don}`);
    await duyetDon(quay, don);
    await thay(than(khach), "Đang làm", "trang Đơn của bạn");
  });
  await buoc("Quầy nhìn nút Rời quán", "nút bị khoá, dưới ghi Bếp còn 12 việc chưa xong", async () => {
    await thay(donLam(quay, don), "Bếp còn 12 việc chưa xong", `đơn ${don}`);
    dung(await nutViec(quay, don, "Rời quán").isDisabled(), "nút Rời quán bị khoá", "nút bấm được");
  });
  await buoc("Quầy mở /quay/san-xuat, bấm từng mẻ, đánh dấu hết các việc, Ghi mẻ", "không còn nút Bấm mẻ nào", () => bepXongDonWeb(quay));
  await buoc("Quầy về /chu-quan/van-hanh, bấm Rời quán", "đơn đã rời quán, đang giao; khách thấy đang giao tới bạn", async () => {
    await viecDon(quay, don, "Rời quán", `Đơn ${don} đã rời quán, đang giao.`);
    await thay(than(khach), "Món đã làm xong, đang giao tới bạn", "trang Đơn của bạn");
  });
  await buoc("Quầy bấm Giao xong, thu tiền; Tất cả tiền mặt; Xác nhận đã thu", "Đã giao xong đơn, hoá đơn 34.000đ", async () => {
    await thuDon(quay, don, "34.000đ", "Giao xong, thu tiền");
    await thay(vungViec(quay), `Đã giao xong đơn ${don}, hoá đơn 34.000đ.`, "khối Việc tiếp theo");
  });
  await buoc("Khách nhìn lại trang", "Hoàn tất; Đơn đã giao tới bạn", async () => {
    await thay(than(khach), "Hoàn tất", "trang Đơn của bạn");
    await thay(than(khach), "Đơn đã giao tới bạn", "trang Đơn của bạn");
  });
});
