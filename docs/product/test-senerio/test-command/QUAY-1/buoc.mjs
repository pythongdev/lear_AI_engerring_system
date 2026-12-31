// Các bước ở bảng QUAY-1 của ../../03-dung-quay.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buoc, chuanBi, dangNhap, di, kichBan, moTrang, thay } from "../chung/kich-ban.mjs";
import { nut, vaoVanHanh } from "../chung/quay.mjs";

await kichBan("QUAY-1", "Đầu buổi nhận ca, và khi quên nhận ca", async () => {
  const quay = await chuanBi("mở một trình duyệt chưa đăng nhập", () => moTrang("quay"));
  const vao = (taiQuay) => dangNhap(quay, "quay@quan.test", "quay1234", { taiQuay, toi: "/quay" });
  const dangChay = async () => {
    await vaoVanHanh(quay);
    await thay(quay.locator("header").first(), "Người đứng quầy · đang đứng quầy", "đầu trang");
  };
  const dangXuat = async () => {
    await nut(quay, "Đăng xuất").click();
    await quay.waitForURL((u) => u.pathname.endsWith("/dang-nhap"));
  };

  await buoc("Quầy mở /nhan-vien/dang-nhap, gõ tài khoản, đánh dấu Đăng nhập tại quầy, bấm Đăng nhập", "máy vào trang quầy", () => vao(true));
  await buoc("Quầy mở /chu-quan/van-hanh", "góc trên ghi đang đứng quầy; dưới tên trang ghi Đang nhận tín hiệu", dangChay);
  await buoc("Quầy bấm Đăng xuất", "về trang đăng nhập", dangXuat);
  await buoc("Quầy đăng nhập lại, quên đánh dấu, mở /chu-quan/van-hanh", "máy bảo chưa ai nhận ca; chỗ không đọc được ghi Bạn chưa đứng quầy", async () => {
    await vao(false);
    await di(quay, "/chu-quan/van-hanh");
    await thay(quay.locator("body"), "Chưa ai nhận ca quầy trên máy này nên đơn hẹn chưa tự xuống bếp được. Hãy nhận ca quầy.", "trang Vận hành");
    await thay(quay.locator("body"), "Bạn chưa đứng quầy. Hãy nhận ca quầy rồi đọc lại.", "trang Vận hành");
  });
  await buoc("Quầy đăng xuất, đăng nhập lại có đánh dấu", "trang chạy bình thường như bước 2", async () => {
    await dangXuat();
    await vao(true);
    await dangChay();
  });
});
