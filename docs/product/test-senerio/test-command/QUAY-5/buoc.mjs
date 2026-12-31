// Các bước ở bảng QUAY-5 của ../../03-dung-quay.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { goiMon, moBan } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, thay } from "../chung/kich-ban.mjs";
import { ketQuaTien, moQuay, moThuTien, nut, phucVuXong, tinhTien } from "../chung/quay.mjs";

await kichBan("QUAY-5", "Khách trả nhiều cách, còn thiếu thì ghi nợ", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  await chuanBi("Bàn 8 gọi 2 Đầy đủ trứng chín và 2 bát canh, quầy phục vụ xong", async () => {
    await goiMon(await moBan(8), { "combo Đầy đủ trứng chín": 2 }, { "Ít rau": 2 }, { tong: "60.000đ" });
    await phucVuXong(quay, 8);
  });
  let hop;

  await buoc("Quầy bấm Tính tiền, Thu tiền", "Phải thu 60.000đ", async () => {
    await tinhTien(quay, 8, "60.000đ");
    hop = await moThuTien(quay, 8, "60.000đ");
  });
  await buoc("Quầy gõ Tiền mặt 30000, Chuyển khoản 20000, bấm Xác nhận đã thu", "máy không cho thu: cộng lại chưa bằng số phải thu", async () => {
    await hop.getByLabel("Tiền mặt (đồng)").fill("30000");
    await hop.getByLabel("Chuyển khoản (đồng)").fill("20000");
    await nut(hop, "Xác nhận đã thu").click();
    await thay(hop, "Tiền mặt, chuyển khoản và nợ cộng lại chưa bằng số phải thu (sau giảm giá).", "ngăn Thu tiền");
  });
  await buoc("Quầy gõ Cho nợ 10000, điền Tên người nợ, bấm Xác nhận đã thu", "ngăn đóng lại", async () => {
    await hop.getByLabel("Cho nợ (đồng)").fill("10000");
    await hop.getByLabel("Tên người nợ").fill("Khách quen thử");
    await nut(hop, "Xác nhận đã thu").click();
    await hop.waitFor({ state: "detached" });
  });
  await buoc("Quầy nhìn thông báo", "Đã thu 30.000đ tiền mặt và 20.000đ chuyển khoản, ghi nợ 10.000đ; đã đóng Bàn 08", () =>
    thay(ketQuaTien(quay), "Đã thu 30.000đ tiền mặt và 20.000đ chuyển khoản, ghi nợ 10.000đ. Đã đóng Bàn 08, bàn đang chờ dọn.", "câu báo thu tiền"));
});
