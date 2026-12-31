// Các bước ở bảng KTQ-3 của ../../01-khach-tai-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buaNay, chon, goiMon, moBan, nutGuiBep, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { bepXong, demRa, duyet, moQuay, tenBan, the, thuTien, tinhTien } from "../chung/quay.mjs";

await kichBan("KTQ-3", "Đang ăn thì gọi thêm", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const khach = await chuanBi("khách mở /ban/6", () => moBan(6));

  await buoc("Khách gọi Suất giò và một bát canh, quầy phục vụ xong lượt ấy", "máy khách ghi đã nhận đủ món, tạm tính 25.000đ", async () => {
    await goiMon(khach, { "combo Suất giò": 1 }, { "Ít rau": 1 }, { tong: "25.000đ" });
    await duyet(quay, 6);
    await bepXong(quay, 6);
    await demRa(quay, 6);
    await thay(buaNay(khach), "Bàn bạn đã nhận đủ món", "khối Bữa này");
    await thay(buaNay(khach), /Tạm tính cả bữa\s*25\.000đ/, "khối Bữa này");
  });
  await buoc("Khách bấm Gọi thêm", "trang chạy xuống thực đơn", async () => {
    await buaNay(khach).getByRole("link", { name: "Gọi thêm" }).click();
    await khach.waitForFunction(() => { const y = document.getElementById("thuc-don")?.getBoundingClientRect().top; return y !== undefined && y < innerHeight / 2; });
  });
  await buoc("Khách chọn 2 Bánh cuốn, Xem lại, Không lấy canh, vẫn gửi", "đã gọi 2 lượt; tạm tính vẫn 25.000đ, chưa gồm lượt đang chờ", async () => {
    await chon(khach, { "Bánh cuốn": 2 });
    await nutGuiBep(await xemLai(khach, "8.000đ")).click();
    await thay(buaNay(khach), "Bàn 6 đã gọi 2 lượt", "khối Bữa này");
    await thay(buaNay(khach), /Tạm tính cả bữa\s*25\.000đ/, "khối Bữa này");
    await thay(buaNay(khach), "Chưa gồm lượt đang chờ quầy duyệt.", "khối Bữa này");
  });
  await buoc("Quầy bấm Duyệt ở thẻ Bàn 06", "lượt 2 mang nhãn Gọi thêm, 8.000đ, vẫn trong thẻ Bàn 06", async () => {
    const luot = the(quay, 6).getByRole("listitem", { name: `lượt 2 của ${tenBan(6)}, chờ duyệt` });
    await thay(luot, "Gọi thêm", "lượt 2");
    await thay(luot, "8.000đ", "lượt 2");
    await duyet(quay, 6, 2);
  });
  await buoc("Quầy bấm Báo bếp xong, Xong ở từng dòng, đóng ngăn, Đem ra", "thẻ ghi 7/7", async () => {
    await bepXong(quay, 6);
    await demRa(quay, 6);
    await thay(the(quay, 6), "7/7", "thẻ Bàn 06");
  });
  await buoc("Khách nhìn lại trang", "đã nhận đủ món, tạm tính 33.000đ", async () => {
    await thay(buaNay(khach), "Bàn bạn đã nhận đủ món", "khối Bữa này");
    await thay(buaNay(khach), /Tạm tính cả bữa\s*33\.000đ/, "khối Bữa này");
  });
  await buoc("Quầy bấm Tính tiền, Thu tiền, thu tiền mặt", "phải thu 33.000đ, một lần cho cả hai lượt", async () => {
    await tinhTien(quay, 6, "33.000đ");
    await thuTien(quay, 6, "33.000đ");
    dung((await the(quay, 6).count()) === 1, "một thẻ Bàn 06", `${await the(quay, 6).count()} thẻ`);
  });
});
