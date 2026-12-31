// Các bước ở bảng KOL-6 của ../../02-khach-online.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { chon, moDatMon, nganXemLai, nutDatDon, sauPhut, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";

await kichBan("KOL-6", "Khách quên điền thông tin", async () => {
  const khach = await chuanBi("khách mở /dat-mon", () => moDatMon());
  const ngan = nganXemLai(khach);
  const nutMo = async (mo) => dung((await nutDatDon(khach).isDisabled()) === mo, `nút Đặt đơn ${mo ? "mờ" : "sáng"}`, `nút ${mo ? "sáng" : "mờ"}`);
  const sang = () => nutDatDon(khach).and(khach.locator(":enabled")).waitFor();

  await buoc("Khách chọn 3 Bánh cuốn, bấm Xem lại, rồi Không lấy canh, tiếp tục", "Tổng tạm tính 12.000đ", async () => {
    await chon(khach, { "Bánh cuốn": 3 });
    await xemLai(khach, "12.000đ");
    await ngan.getByRole("button", { name: "Không lấy canh, tiếp tục" }).click();
  });
  await buoc("Khách chọn Giao tận nơi, để trống số điện thoại và địa chỉ, rồi gõ số 12", "nút mờ; Còn thiếu: số điện thoại, địa chỉ giao.", async () => {
    await ngan.getByRole("radio", { name: "Giao tận nơi" }).check();
    await thay(ngan, "Còn thiếu: số điện thoại, địa chỉ giao.", "ngăn Nhận hàng");
    await nutMo(true);
    await ngan.getByLabel("Số điện thoại").fill("12");
    await thay(ngan, "số điện thoại đủ số để quán gọi lại", "ngăn Nhận hàng");
    await nutMo(true);
  });
  await buoc("Khách điền đủ số điện thoại và địa chỉ", "nút Đặt đơn sáng lên", async () => {
    await ngan.getByLabel("Số điện thoại").fill("0912345678");
    await ngan.getByLabel("Địa chỉ giao").fill("12 Ngõ Thử, phường Thử");
    await sang();
  });
  await buoc("Khách đổi sang Đến lấy, để trống Giờ cần hàng, rồi chọn giờ", "nút lại mờ, Còn thiếu: giờ cần hàng.; chọn giờ thì sáng", async () => {
    await ngan.getByRole("radio", { name: "Đến lấy" }).check();
    await thay(ngan, "Còn thiếu: giờ cần hàng.", "ngăn Nhận hàng");
    await nutMo(true);
    await ngan.getByLabel("Giờ cần hàng").fill(sauPhut(30));
    await sang();
  });
});
