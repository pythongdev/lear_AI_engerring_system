// Các bước ở bảng KTQ-7 của ../../01-khach-tai-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { goiMon, moBan } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { ghiChu, moChu, moQuay, nhanXet, phucVuXong } from "../chung/quay.mjs";

const LOI = "Khách nói bánh nguội. Đã đổi đĩa mới.";

await kichBan("KTQ-7", "Ăn xong khách phàn nàn", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const khach = await chuanBi("khách mở /ban/9", () => moBan(9));
  const cham = khach.getByRole("region", { name: "Chấm bữa ăn" });

  await buoc("Khách gọi Suất trứng chín và một bát canh, quầy phục vụ xong", "trang khách có mục Chấm bữa ăn: Bạn thấy bữa ăn thế nào?", async () => {
    await goiMon(khach, { "combo Suất trứng chín": 1 }, { "Ít rau": 1 });
    await phucVuXong(quay, 9);
    await thay(cham, "Bạn thấy bữa ăn thế nào?", "mục Chấm bữa ăn");
  });
  await buoc("Khách bấm ngôi sao thứ hai", "hai sao đầu sáng; Bạn đã chấm 2 sao. Bấm sao khác để chấm lại.", async () => {
    await cham.getByRole("button", { name: "Chấm 2 sao" }).click();
    await thay(cham, "Bạn đã chấm 2 sao. Bấm sao khác để chấm lại.", "mục Chấm bữa ăn");
    const sang = await cham.locator("[data-sang]").count();
    dung(sang === 2, "2 ngôi sao sáng", `${sang} ngôi sao sáng`);
  });
  await buoc("Quầy kéo xuống Nhận xét hôm nay", "Bàn 09 ghi 2 sao kèm giờ chấm, không phải tải lại trang", () =>
    thay(nhanXet(quay, 9), /2 sao\s*khách chấm lúc \d\d:\d\d/, "nhận xét Bàn 09"));
  await buoc("Quầy bấm Ghi chú ở Bàn 09, gõ lời khách và việc đã làm, Gửi ghi chú", "ghi chú nằm dưới sao, kèm tên người ghi và giờ", async () => {
    await ghiChu(quay, 9, LOI);
    await thay(nhanXet(quay, 9), /Người đứng quầy · \d\d:\d\d/, "nhận xét Bàn 09");
  });
  await buoc("Chủ quán mở /chu-quan/van-hanh, kéo xuống Nhận xét hôm nay", "đọc được cả sao của khách và ghi chú của quầy", async () => {
    const chu = await moChu();
    await thay(nhanXet(chu, 9), "2 sao", "nhận xét Bàn 09 ở máy chủ quán");
    await thay(nhanXet(chu, 9), LOI, "nhận xét Bàn 09 ở máy chủ quán");
  });
});
