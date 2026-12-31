// Các bước ở bảng CHU-12 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { moBan, thanhGio, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, di, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { moChu, ngan, nut } from "../chung/quay.mjs";

await kichBan("CHU-12", "Đổi tiền cộng thêm của nhân", async () => {
  const chu = await chuanBi("chủ quán đăng nhập", () => moChu("/chu-quan/hom-nay"));
  const hop = ngan(chu), luong = chu.getByRole("region", { name: "Lượng nhân" });
  const luuMuc = async (muc, lyDo) => {
    await hop.getByLabel("Cộng cho mỗi phần nhận nhân (đồng)").fill(muc);
    await hop.getByLabel("Lý do", { exact: true }).fill(lyDo);
    await nut(hop, "Lưu mức").click();
    await hop.waitFor({ state: "detached" });
    await thay(chu.locator("main").first(), "Đã đổi mức cộng của Nhiều nhân.", "trang Topping");
  };

  await buoc("Chủ quán mở /chu-quan/topping, chạm Nhiều nhân", "đang cộng 1.000đ", async () => {
    await di(chu, "/chu-quan/topping");
    await nut(luong, "Nhiều nhân").click();
    await thay(hop, "Đang là 1.000đ.", "ngăn Nhiều nhân");
  });
  await buoc("Chủ quán gõ 1500, điền Lý do, bấm Lưu mức", "bốn món lẻ đổi ngay, combo giữ mức +1.000đ; Đã đổi mức cộng của Nhiều nhân.", async () => {
    await thay(hop, "Bánh cuốn, Bánh trứng chín, Bánh trứng tái, Bánh trứng vàng", "phần Đổi ngay");
    const combo = await hop.getByRole("list", { name: "Combo không đổi theo" }).getByRole("listitem").allInnerTexts();
    dung(combo.length === 7 && combo.every((c) => c.includes("giữ mức +1.000đ")), "7 combo giữ mức +1.000đ", combo.join(" · "));
    await luuMuc("1500", "Thịt lên giá");
    await thay(luong, "+1.500đ", "nhóm Lượng nhân");
  });
  await buoc("Khách mở /ban/9, ở Bánh cuốn bấm Chi tiết, chọn Thịt, Nhiều, Thêm vào giỏ", "giỏ 5.500đ", async () => {
    const khach = await moBan(9);
    await nut(khach, "Chọn lựa chọn Bánh cuốn").click();
    const chon = khach.getByRole("dialog");
    await chon.getByRole("radio", { name: "Thịt", exact: true }).check();
    await chon.getByRole("radio", { name: "Nhiều", exact: true }).check();
    await nut(chon, /^Thêm vào giỏ/).click();
    await thay(thanhGio(khach), "1 món", "thanh giỏ");
    await xemLai(khach, "5.500đ");
  });
  await buoc("Chủ quán đổi về 1000", "mức trở lại như cũ", async () => {
    await nut(luong, "Nhiều nhân").click();
    await luuMuc("1000", "Về mức cũ");
    await thay(luong, "+1.000đ", "nhóm Lượng nhân");
  });
});
