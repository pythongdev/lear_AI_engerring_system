// Các bước ở bảng CHU-9 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { datDon, goiMon, moBan, moDatMon } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, thay } from "../chung/kich-ban.mjs";
import { bepXongDonWeb, duyetDon, moChu, moKhoi, moQuay, moThuTien, nut, phucVuXong, thuDon, thuTien, tinhTien, viecDon } from "../chung/quay.mjs";

await kichBan("CHU-9", "Cuối ngày đối chiếu tiền bán", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  await chuanBi("sổ giấy dòng 1: Bàn 3 trả 30.000đ tiền mặt", async () => {
    await goiMon(await moBan(3), { "combo Đầy đủ trứng chín": 1 }, { "Ít rau": 1 }, { tong: "30.000đ" });
    await phucVuXong(quay, 3);
    await tinhTien(quay, 3, "30.000đ");
    await thuTien(quay, 3, "30.000đ");
  });
  await chuanBi("sổ giấy dòng 2: Bàn 5 ăn 25.000đ, trả 15.000đ, nợ 10.000đ", async () => {
    await goiMon(await moBan(5), { "combo Suất giò": 1 }, { "Ít rau": 1 }, { tong: "25.000đ" });
    await phucVuXong(quay, 5);
    await tinhTien(quay, 5, "25.000đ");
    const hop = await moThuTien(quay, 5, "25.000đ");
    await hop.getByLabel("Tiền mặt (đồng)").fill("15000");
    await hop.getByLabel("Cho nợ (đồng)").fill("10000");
    await hop.getByLabel("Tên người nợ").fill("Khách quen thử");
    await nut(hop, "Xác nhận đã thu").click();
    await hop.waitFor({ state: "detached" });
  });
  await chuanBi("sổ giấy dòng 3: đơn giao tận nơi trả 34.000đ", async () => {
    const don = await datDon(await moDatMon(), { "combo Đầy đủ trứng chín": 1, "Bánh cuốn": 1 }, {}, {}, "34.000đ");
    await duyetDon(quay, don);
    await bepXongDonWeb(quay);
    await viecDon(quay, don, "Rời quán", `Đơn ${don} đã rời quán, đang giao.`);
    await thuDon(quay, don, "34.000đ", "Giao xong, thu tiền");
  });
  let chu;

  await buoc("Chủ quán mở /chu-quan/tong-ket, đọc ba ô đầu trang", "Bán 89.000đ kèm 3 đơn, Lãi, Người", async () => {
    chu = await moChu("/chu-quan/tong-ket");
    const ba = chu.getByRole("navigation", { name: /^Số chính của ngày/ });
    await thay(ba.getByRole("button", { name: /^Bán:/ }), /89\.000 đ\s*3 đơn/, "ô Bán");
    for (const ten of ["Lãi", "Người"]) await ba.getByRole("button", { name: new RegExp(`^${ten}:`) }).waitFor();
  });
  await buoc("Chủ quán đọc khối Tiền bán và món, cộng sổ giấy rồi so", "Tại bàn 55.000đ (gồm cả phần nợ), Mang đi 34.000đ", async () => {
    const khoi = await moKhoi(chu, "Tiền bán và món");
    await thay(khoi, /Tại bàn\s*55\.000 đ/, "khối Tiền bán và món");
    await thay(khoi, /Mang đi\s*34\.000 đ/, "khối Tiền bán và món");
  });
});
