// Các bước ở bảng CHU-3 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { goiMon, moBan, than } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, thay } from "../chung/kich-ban.mjs";
import { duyet, moChu, moQuay, ngan, nut, the } from "../chung/quay.mjs";

await kichBan("CHU-3", "Đổi giá một món lúc đang có khách", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const chu = await chuanBi("chủ quán đăng nhập", () => moChu("/chu-quan/hom-nay"));
  const dong = chu.getByRole("table", { name: "Món lẻ" }).getByRole("row", { name: /^Bánh trứng chín/ });
  const goi = async (khach, so, tong) => {
    await goiMon(khach, { "Bánh trứng chín": 2 }, { "Ít rau": 1 }, { tong });
    await duyet(quay, so);
    await thay(the(quay, so), `Cả đơn ${tong}`, `thẻ Bàn 0${so}`);
  };
  const luuGia = async (gia) => {
    await ngan(chu).getByLabel(/^Giá gốc một phần Trứng chín/).fill(gia);
    await nut(ngan(chu), "Lưu giá mới").click();
  };
  let khachMoi;

  await buoc("Bàn 6 gọi 2 Bánh trứng chín và một bát canh, quầy duyệt", "cả đơn 18.000đ", async () => goi(await moBan(6), 6, "18.000đ"));
  await buoc("Chủ quán mở /chu-quan/menu-gia, chạm dòng Bánh trứng chín", "ba giá: 8.000, 9.000, 10.000", async () => {
    await chu.goto(new URL("/chu-quan/menu-gia", chu.url()).href);
    await thay(dong, /8\.000\s*9\.000\s*10\.000/, "dòng Bánh trứng chín");
    await nut(dong, "Bánh trứng chín").click();
    await thay(ngan(chu), "Đang là 8.000đ.", "ngăn Đổi giá gốc");
  });
  await buoc("Chủ quán gõ nhầm 90000, rồi sửa thành 9000, điền Lý do, bấm Lưu giá mới", "gõ nhầm thì máy hỏi lại; Đã đổi giá gốc Trứng chín.; ba giá thành 9.000, 10.000, 11.000", async () => {
    await thay(ngan(chu), "Không đổi theo, sửa ở Combo ngoài giờ bán", "ngăn Đổi giá gốc");
    await ngan(chu).getByLabel("Lý do", { exact: true }).fill("Trứng lên giá");
    await luuGia("90000");
    await thay(ngan(chu), "Giá mới lệch từ gấp đôi trở lên", "ngăn Đổi giá gốc");
    await luuGia("9000");
    await thay(chu.locator("main").last(), "Đã đổi giá gốc Trứng chín.", "trang Menu & giá");
    await thay(dong, /9\.000\s*10\.000\s*11\.000/, "dòng Bánh trứng chín");
  });
  await buoc("Khách mở /ban/7", "Bánh trứng chín ghi từ 9.000đ", async () => {
    khachMoi = await moBan(7);
    await thay(than(khachMoi).getByRole("article").filter({ has: khachMoi.getByRole("button", { name: "Thêm Bánh trứng chín", exact: true }) }), "từ 9.000đ", "thẻ Bánh trứng chín");
  });
  await buoc("Bàn 7 gọi y như Bàn 6, quầy duyệt", "Bàn 7 là 20.000đ, Bàn 6 vẫn 18.000đ", async () => {
    await goi(khachMoi, 7, "20.000đ");
    await thay(the(quay, 6), "Cả đơn 18.000đ", "thẻ Bàn 06");
  });
  await buoc("Chủ quán đổi giá gốc về 8000", "ba giá trở về như cũ", async () => {
    await nut(dong, "Bánh trứng chín").click();
    await ngan(chu).getByLabel("Lý do", { exact: true }).fill("Về giá cũ");
    await luuGia("8000");
    await thay(dong, /8\.000\s*9\.000\s*10\.000/, "dòng Bánh trứng chín");
  });
});
