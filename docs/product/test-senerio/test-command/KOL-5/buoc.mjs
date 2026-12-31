// Các bước ở bảng KOL-5 của ../../02-khach-online.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { datDon, moDatMon, than } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { bepXongDonWeb, duyetDon, moQuay, thuDon, viecDon } from "../chung/quay.mjs";

await kichBan("KOL-5", "Nhận hàng xong khách phàn nàn", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const khach = await chuanBi("một đơn giao tận nơi đã giao xong và thu tiền, như KOL-1", async () => {
    const trang = await moDatMon();
    const don = await datDon(trang, { "combo Đầy đủ trứng chín": 1, "Bánh cuốn": 1 }, {}, {}, "34.000đ");
    await duyetDon(quay, don);
    await bepXongDonWeb(quay);
    await viecDon(quay, don, "Rời quán", `Đơn ${don} đã rời quán, đang giao.`);
    await thuDon(quay, don, "34.000đ", "Giao xong, thu tiền");
    return trang;
  });

  await buoc("Khách mở lại trang Đơn của bạn", "đơn ghi Hoàn tất", async () => {
    await khach.reload();
    await thay(than(khach), "Hoàn tất", "trang Đơn của bạn");
  });
  await buoc("Khách kéo hết trang, tìm chỗ chấm sao, báo món hỏng, số điện thoại quán", "không có chỗ nào", async () => {
    const chu = await than(khach).innerText();
    dung(!/chấm|phàn nàn|báo món|hotline|0382/i.test(chu), "trang đơn không có chỗ phàn nàn", chu.replace(/\s+/g, " "));
    const goi = await khach.locator('main a[href^="tel:"]').count();
    dung(goi === 0, "không có số để gọi", `${goi} đường dẫn gọi điện`);
  });
  await buoc("Khách bấm Chat ở thanh dưới cùng", "chỉ là Trợ lý bánh cuốn, trả lời về món và giá", async () => {
    await khach.getByRole("button", { name: "Chat", exact: true }).click();
    const chat = khach.getByRole("dialog", { name: "Trợ lý bánh cuốn" });
    await thay(chat, /món.*giá/i, "bảng Chat");
  });
  await buoc("Quầy mở trang Vận hành, kéo xuống Nhận xét hôm nay", "không có dòng nào của khách online", async () => {
    const khoi = quay.getByRole("region", { name: "Nhận xét hôm nay" });
    await thay(khoi, "Nhận xét hôm nay", "khối Nhận xét");
    const n = await khoi.getByRole("group", { name: /^Nhận xét/ }).count();
    dung(n === 0, "không có mục nào cho đơn web", `${n} mục`);
  });
});
