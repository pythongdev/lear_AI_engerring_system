// Các bước ở bảng QUAY-7 của ../../03-dung-quay.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { goiMon, moBan } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, thay } from "../chung/kich-ban.mjs";
import { batMayChu, tatMayChu } from "../chung/may.mjs";
import { duyet, moQuay, nut, the } from "../chung/quay.mjs";

await kichBan("QUAY-7", "Máy quầy mất kết nối", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  await chuanBi("Bàn 5 đang mở, đã duyệt một lượt", async () => {
    await goiMon(await moBan(5), { "combo Suất giò": 1 }, { "Ít rau": 1 }, { tong: "25.000đ" });
    await duyet(quay, 5);
  });
  const tinHieu = quay.locator(".vh-live");

  await buoc("Quầy để trang Vận hành mở", "Đang nhận tín hiệu", () => thay(tinHieu, "Đang nhận tín hiệu", "dưới tên trang"));
  await buoc("Tắt máy chủ, như bấm Ctrl+C ở cửa sổ make dev", "Đang nối lại…; Máy tự nối lại. Số trên màn có thể đã cũ. Bàn vẫn còn trên màn", async () => {
    await tatMayChu();
    await thay(tinHieu, "Đang nối lại…", "dưới tên trang");
    await thay(quay.locator("main"), "Máy tự nối lại. Số trên màn có thể đã cũ.", "trang Vận hành");
    await thay(the(quay, 5), "25.000đ", "thẻ Bàn 05");
  });
  await buoc("Quầy chuyển sang cửa sổ khác rồi quay lại lúc vẫn mất kết nối", "trang còn đủ bàn và nút, vẫn ghi Đang nối lại…", async () => {
    // Trình duyệt chạy ngầm không tự báo việc chuyển cửa sổ, nên phát đúng tín hiệu trình duyệt thật phát lúc quay lại.
    await quay.evaluate(() => document.dispatchEvent(new Event("visibilitychange", { bubbles: true })));
    await quay.waitForTimeout(1_500);
    await thay(tinHieu, "Đang nối lại…", "dưới tên trang");
    await thay(the(quay, 5), "25.000đ", "thẻ Bàn 05");
    await nut(the(quay, 5), "Việc khác của Bàn 05").waitFor();
  });
  await buoc("Bật lại máy chủ, không tải lại trang", "màn tự về Đang nhận tín hiệu", async () => {
    await batMayChu();
    await thay(tinHieu, "Đang nhận tín hiệu", "dưới tên trang");
  });
});
