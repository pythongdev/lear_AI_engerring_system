// Các bước ở bảng CHU-7 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { sauPhut } from "../chung/khach.mjs";
import { buoc, chuanBi, di, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { moChu, moKhoi, ngan, nut } from "../chung/quay.mjs";

const so = (chu) => Number(chu.replaceAll(".", ""));

await kichBan("CHU-7", "Ghi một khoản chi, xem lời lãi đổi theo", async () => {
  const chu = await chuanBi("chủ quán đăng nhập", () => moChu("/chu-quan/hom-nay"));
  const hop = ngan(chu);
  // Còn trong ngày bán thì khối ghi "Đang lỗ 12.345 đ" hay "Lãi tới 09:30 …", hết giờ bán thì "Lỗ hôm nay" hay "Lãi hôm nay". Lỗ là số âm.
  const docLai = async () => {
    await di(chu, "/chu-quan/tong-ket");
    const khoi = await moKhoi(chu, "Lời lãi");
    const dong = /(Đang lỗ|Lỗ hôm nay|Lãi hôm nay|Lãi tới \d\d:\d\d) ([\d.]+) đ/;
    const [, nhan, tien] = (await thay(khoi, dong, "khối Lời lãi")).match(dong);
    const dien = (await khoi.innerText()).replace(/\s+/g, " ").match(/Điện ([\d.]+) đ/);
    return { lai: /lỗ/i.test(nhan) ? -so(tien) : so(tien), dien: dien ? so(dien[1]) : 0 };
  };
  let truoc;

  await buoc("Chủ quán mở /chu-quan/tong-ket, ghi lại số ở khối Lời lãi", "khối ghi quán đang lỗ hay lãi bao nhiêu", async () => { truoc = await docLai(); });
  await buoc("Chủ quán mở /chu-quan/khoan-chi, bấm Ghi khoản chi", "ngăn nhập mở ra", async () => {
    await di(chu, "/chu-quan/khoan-chi");
    await nut(chu, "Ghi khoản chi").click();
    await hop.getByLabel("Loại chi").waitFor();
  });
  await buoc("Loại chi chọn Điện, Số tiền gõ 50000, Ngày chi chọn hôm nay", "bỏ trống ngày thì máy không cho lưu", async () => {
    await hop.getByLabel("Loại chi").selectOption({ label: "Điện" });
    await hop.getByLabel("Số tiền (đồng)").fill("50000");
    await hop.getByLabel("Ngày chi").fill("");
    await nut(hop, "Lưu khoản chi").click();
    await hop.locator('[aria-invalid="true"]').first().waitFor();
    dung((await hop.getByLabel("Ngày chi").getAttribute("aria-invalid")) === "true", "ô Ngày chi báo lỗi", "ô không báo lỗi");
    await hop.getByLabel("Ngày chi").fill(sauPhut(0).slice(0, 10));
  });
  await buoc("Chủ quán bấm Lưu khoản chi", "Đã ghi khoản chi.", async () => {
    await nut(hop, "Lưu khoản chi").click();
    await hop.waitFor({ state: "detached" });
    await thay(chu.locator("main").first(), "Đã ghi khoản chi.", "trang Khoản chi");
  });
  await buoc("Chủ quán mở lại Tổng kết", "dòng Điện tăng 50.000đ, lời lãi giảm đúng 50.000đ", async () => {
    const sau = await docLai();
    dung(sau.dien === truoc.dien + 50_000, `Điện ${truoc.dien + 50_000}`, `${sau.dien}`);
    dung(sau.lai === truoc.lai - 50_000, `lời lãi ${truoc.lai - 50_000}`, `${sau.lai}`);
  });
});
