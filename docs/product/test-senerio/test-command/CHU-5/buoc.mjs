// Các bước ở bảng CHU-5 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { goiMon, moBan } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { ketQuaTien, moChu, moKhoi, moQuay, moThuTien, nut, phucVuXong, tinhTien } from "../chung/quay.mjs";

const O_GIAM = "Giảm cả đơn (đồng) — chỉ chủ quán";

await kichBan("CHU-5", "Giảm giá cho khách quen", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  await chuanBi("Bàn 12 gọi 2 Suất trứng tái và 2 bát canh, quầy phục vụ xong", async () => {
    await goiMon(await moBan(12), { "combo Suất trứng tái": 2 }, { "Ít rau": 2 }, { tong: "50.000đ" });
    await phucVuXong(quay, 12);
  });
  let chu, hop;

  await buoc("Quầy bấm Tính tiền, Thu tiền, tìm ô giảm giá, rồi bấm Huỷ", "phải thu 50.000đ; màn của quầy không có ô giảm giá", async () => {
    await tinhTien(quay, 12, "50.000đ");
    const cua = await moThuTien(quay, 12, "50.000đ");
    dung((await cua.getByLabel(O_GIAM).count()) === 0, "quầy không có ô giảm giá", "có ô giảm giá");
    await nut(cua, "Huỷ").click();
    await cua.waitFor({ state: "detached" });
  });
  await buoc("Chủ quán mở /chu-quan/van-hanh, ở Bàn 12 bấm Thu tiền", `có thêm ô ${O_GIAM}`, async () => {
    chu = await moChu();
    hop = await moThuTien(chu, 12, "50.000đ");
    await hop.getByLabel(O_GIAM).waitFor();
  });
  await buoc("Chủ quán giảm 5000, điền Tên khách được giảm, Tiền mặt gõ 45000, bấm Xác nhận đã thu", "Đã thu 45.000đ tiền mặt, giảm 5.000đ. Đã đóng Bàn 12", async () => {
    await hop.getByLabel(O_GIAM).fill("5000");
    await hop.getByLabel("Tên khách được giảm").fill("Khách quen thử");
    await hop.getByLabel("Tiền mặt (đồng)").fill("45000");
    await nut(hop, "Xác nhận đã thu").click();
    await hop.waitFor({ state: "detached" });
    await thay(ketQuaTien(chu), "Đã thu 45.000đ tiền mặt, giảm 5.000đ. Đã đóng Bàn 12, bàn đang chờ dọn.", "câu báo thu tiền");
  });
  await buoc("Chủ quán mở /chu-quan/tong-ket", "tiền bán 45.000đ, không phải 50.000đ", async () => {
    await chu.goto(new URL("/chu-quan/tong-ket", chu.url()).href);
    await thay(await moKhoi(chu, "Tiền bán và món"), /Tại bàn\s*45\.000 đ/, "khối Tiền bán và món");
  });
});
