// Các bước ở bảng CHU-6 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { goiMon, moBan } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, khongThay, kichBan, thay } from "../chung/kich-ban.mjs";
import { ghiChu, moChu, moQuay, ngan, nhanXet, nut, phucVuXong } from "../chung/quay.mjs";

const GHI = "Khách nói bánh nguội.", LY_DO = "Quầy ghi nhầm bàn";

await kichBan("CHU-6", "Ẩn một ghi chú ghi nhầm", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const khach = await chuanBi("Bàn 9 có 2 sao và một ghi chú, như làm xong KTQ-7", async () => {
    const trang = await moBan(9);
    await goiMon(trang, { "combo Suất trứng chín": 1 }, { "Ít rau": 1 });
    await phucVuXong(quay, 9);
    await trang.getByRole("button", { name: "Chấm 2 sao" }).click();
    await thay(nhanXet(quay, 9), "2 sao", "nhận xét Bàn 09");
    await ghiChu(quay, 9, GHI);
    return trang;
  });
  let chu;
  const nutAn = () => nut(nhanXet(chu, 9), /^Ẩn ghi chú của .* ở Bàn 09$/);

  await buoc("Chủ quán mở /chu-quan/van-hanh, kéo xuống Nhận xét hôm nay", "Bàn 09 có 2 sao và một ghi chú, mỗi dòng một nút Ẩn", async () => {
    chu = await moChu();
    await thay(nhanXet(chu, 9), "2 sao", "nhận xét Bàn 09");
    await thay(nhanXet(chu, 9), GHI, "nhận xét Bàn 09");
    const n = await nut(nhanXet(chu, 9), /^Ẩn /).count();
    dung(n === 2, "2 nút Ẩn", `${n} nút`);
  });
  await buoc("Chủ quán bấm Ẩn ở dòng ghi chú", "Dòng ẩn vẫn được giữ kèm lý do, chỉ chủ quán thấy; không bỏ ẩn được.", async () => {
    await nutAn().click();
    await thay(ngan(chu), "Dòng ẩn vẫn được giữ kèm lý do, chỉ chủ quán thấy; không bỏ ẩn được.", "ngăn Ẩn");
  });
  await buoc("Chủ quán điền Lý do ẩn, bấm Xác nhận ẩn", "chưa điền thì nút mờ; Đã ẩn ghi chú của Bàn 09.", async () => {
    dung(await nut(ngan(chu), "Xác nhận ẩn").isDisabled(), "nút Xác nhận ẩn mờ khi chưa có lý do", "nút bấm được");
    await ngan(chu).getByLabel("Lý do ẩn").fill(LY_DO);
    await nut(ngan(chu), "Xác nhận ẩn").click();
    await thay(chu.getByRole("region", { name: "Nhận xét hôm nay" }), "Đã ẩn ghi chú của Bàn 09.", "khối Nhận xét");
  });
  await buoc("Chủ quán đọc lại mục ấy", "dòng vẫn còn, ghi đã ẩn kèm lý do", async () => {
    await thay(nhanXet(chu, 9), GHI, "nhận xét Bàn 09");
    await thay(nhanXet(chu, 9), `đã ẩn · ${LY_DO}`, "nhận xét Bàn 09");
  });
  await buoc("Quầy và khách tải lại trang của mình", "quầy không còn thấy ghi chú; khách vẫn thấy sao mình đã chấm", async () => {
    await quay.reload();
    await thay(nhanXet(quay, 9), "2 sao", "nhận xét Bàn 09 ở máy quầy");
    await khongThay(nhanXet(quay, 9), GHI, "nhận xét Bàn 09 ở máy quầy");
    await khach.reload();
    await thay(khach.getByRole("region", { name: "Chấm bữa ăn" }), "Bạn đã chấm 2 sao.", "mục Chấm bữa ăn");
  });
});
