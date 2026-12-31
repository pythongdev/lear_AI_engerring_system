// Các bước ở bảng QUAY-3 của ../../03-dung-quay.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { goiMon, moBan } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, mat, thay } from "../chung/kich-ban.mjs";
import { duyet, moQuay, ngan, nut, phucVuXong, the, thuTien, tinhTien, viecKhac, vungBan } from "../chung/quay.mjs";

await kichBan("QUAY-3", "Giờ đông, sáu bàn cùng lúc", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const cacBan = [15, 14, 13, 10, 1, 8];
  const luot = quay.getByRole("list", { name: "Hàng chờ theo lượt gọi" }).locator("> li");
  const xepLuot = async () => {
    await luot.first().waitFor();
    return Promise.all((await luot.all()).map((l) => l.getAttribute("aria-label")));
  };

  await buoc("Quầy dựng sáu bàn: 15, 14, 13, 10, 1, 8", "sáu thẻ bàn ở mục Từng bàn", async () => {
    const canh = { "Ít rau": 1 };
    const goi = async (so, mon, bat, tong) => goiMon(await moBan(so), mon, bat, { tong });
    await goi(15, { "Giò bán rời": 1 }, canh, "9.000đ");
    await phucVuXong(quay, 15);
    await tinhTien(quay, 15, "9.000đ");
    await thuTien(quay, 15, "9.000đ");
    await goi(14, { "Giò bán rời": 1 }, canh, "9.000đ");
    await phucVuXong(quay, 14);
    await tinhTien(quay, 14, "9.000đ");
    await goi(13, { "Giò bán rời": 2 }, canh, "18.000đ");
    await duyet(quay, 13);
    await goi(10, { "combo Đầy đủ trứng chín": 2 }, { "Ít rau": 2 }, "60.000đ");
    await duyet(quay, 10);
    await goi(1, { "combo Suất giò": 1 }, canh, "25.000đ");
    await goi(8, { "Bánh cuốn": 10 }, {}, "40.000đ");
    for (const so of cacBan) await the(quay, so).waitFor();
  });
  await buoc("Quầy đọc đầu trang", "năm ô Thịt, Mộc nhĩ, Trứng, Chay, Giò; Làm trước: Bàn 15, dọn bàn", async () => {
    const nam = quay.getByRole("navigation", { name: /^Còn thiếu/ });
    for (const ten of ["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"]) await thay(nam, ten, "dải còn thiếu");
    dung((await nam.getByRole("link").count()) === 5, "5 ô", `${await nam.getByRole("link").count()} ô`);
    await thay(nut(quay, /^Làm trước: Bàn 15/), "dọn bàn", "dòng Làm trước");
  });
  await buoc("Quầy bấm nút tròn Sơ đồ, rồi bấm một bàn", "15 bàn chia bốn nhóm; bấm bàn nào nhảy tới thẻ bàn ấy", async () => {
    await nut(quay, /^Mở sơ đồ 15 bàn/).click();
    const hop = ngan(quay);
    const nhom = { "Chưa có đơn": 9, "Chờ duyệt": 2, "Đang phục vụ": 2, "Phục vụ xong": 2 };
    for (const [ten, n] of Object.entries(nhom)) await thay(hop.getByRole("region", { name: `${ten}, ${n} bàn` }), ten, `nhóm ${ten}`);
    await nut(hop, /^Bàn 08,/).click();
    await mat(hop, "ngăn Sơ đồ bàn");
    await quay.waitForFunction((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; }, await the(quay, 8).elementHandle());
  });
  await buoc("Quầy bấm Theo lượt gọi", "các lượt xếp theo giờ gửi, Bàn 13 đứng trước Bàn 10", async () => {
    await nut(vungBan(quay), /^Theo lượt gọi/).click();
    const ds = await xepLuot();
    const [a, b] = [13, 10].map((so) => ds.findIndex((x) => x.includes(`Bàn ${so}`)));
    dung(a >= 0 && a < b, "Bàn 13 rồi tới Bàn 10", ds.join(" · "));
  });
  await buoc("Quầy về Theo bàn, ở thẻ Bàn 08 bấm Cộng thử", "bếp thiếu từ 0 lên 10 (+10); lượt vẫn chờ duyệt", async () => {
    await nut(vungBan(quay), "Theo bàn").click();
    await nut(the(quay, 8), "Cộng thử lượt 1 của Bàn 08").click();
    await thay(quay.locator("main"), "Cộng thử đơn 6 (Bàn 08): bếp thiếu từ 0 lên 10 (+10).", "trang Vận hành");
    await the(quay, 8).getByRole("listitem", { name: "lượt 1 của Bàn 08, chờ duyệt" }).waitFor();
  });
  await buoc("Quầy bấm Việc khác, Làm gấp lượt 1 ở thẻ Bàn 10", "Đã đánh dấu gấp lượt 1 của Bàn 10; Bàn 10 lên đầu Theo lượt gọi", async () => {
    await viecKhac(quay, 10, "Làm gấp lượt 1");
    await thay(quay.getByRole("status", { name: "Kết quả đánh dấu gấp" }), "Đã đánh dấu gấp lượt 1 của Bàn 10.", "trang Vận hành");
    await nut(vungBan(quay), /^Theo lượt gọi/).click();
    const ds = await xepLuot();
    dung(ds[0].includes("Bàn 10"), "Bàn 10 đứng đầu", ds.join(" · "));
  });
});
