// Các bước ở bảng KTQ-2 của ../../01-khach-tai-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buaNay, chon, moBan, nutGuiBep, than, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, thay } from "../chung/kich-ban.mjs";
import { bepXong, daDon, demRa, duyet, moQuay, the, thuTien, tinhTien } from "../chung/quay.mjs";

await kichBan("KTQ-2", "Ba người một bàn, mỗi người một điện thoại", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let an, binh, chi;

  await buoc("Cả ba mở /ban/5 trên ba máy", "cả ba đều ghi Bàn 5", async () => {
    an = await moBan(5, "an");
    binh = await moBan(5, "binh");
    chi = await moBan(5, "chi");
  });
  await buoc("An chọn Suất giò và canh Ít rau, gửi bếp", "giỏ của An 25.000đ", async () => {
    await chon(an, { "combo Suất giò": 1 }, { "Ít rau": 1 });
    await nutGuiBep(await xemLai(an, "25.000đ")).click();
    await thay(buaNay(an), "đã gọi 1 lượt", "máy của An");
  });
  await buoc("Bình chọn 5 Bánh cuốn, quên canh, vẫn gửi", "máy nhắc chưa chọn canh; giỏ của Bình 20.000đ", async () => {
    await chon(binh, { "Bánh cuốn": 5 });
    const ngan = await xemLai(binh, "20.000đ");
    await thay(ngan, "Chưa chọn canh. Canh bánh cuốn miễn phí — bạn có muốn lấy không?", "ngăn Xem lại");
    await ngan.getByRole("button", { name: "Không lấy canh, vẫn gửi" }).click();
    await thay(buaNay(binh), "đã gọi 2 lượt", "máy của Bình");
  });
  await buoc("Chi chọn Suất trứng tái và canh Nhiều rau, gửi", "giỏ của Chi 25.000đ", async () => {
    await chon(chi, { "combo Suất trứng tái": 1 }, { "Nhiều rau": 1 });
    await nutGuiBep(await xemLai(chi, "25.000đ")).click();
    await thay(buaNay(chi), "đã gọi 3 lượt", "máy của Chi");
  });
  await buoc("Quầy bấm Duyệt ba lần ở thẻ Bàn 05", "một bàn, ba lượt riêng; cả đơn 70.000đ", async () => {
    for (const luot of [1, 2, 3]) await duyet(quay, 5, luot);
    await thay(the(quay, 5), "Cả đơn 70.000đ", "thẻ Bàn 05");
  });
  await buoc("Cả ba nhìn lại trang của mình", "ba máy cùng ghi Bàn 5 đã gọi 3 lượt, tạm tính 70.000đ", async () => {
    await Promise.all(Object.entries({ An: an, Bình: binh, Chi: chi }).map(async ([ten, may]) => {
      await thay(buaNay(may), "Bàn 5 đã gọi 3 lượt", `máy của ${ten}`);
      await thay(buaNay(may), /Tạm tính cả bữa\s*70\.000đ/, `máy của ${ten}`);
    }));
  });
  await buoc("Quầy phục vụ xong ba lượt, Tính tiền, Thu tiền, Tất cả chuyển khoản", "Đã thu 70.000đ và đóng Bàn 05", async () => {
    await bepXong(quay, 5);
    await demRa(quay, 5);
    await tinhTien(quay, 5, "70.000đ");
    await thuTien(quay, 5, "70.000đ", "Tất cả chuyển khoản");
  });
  await buoc("Quầy bấm Đã dọn", "cả ba máy tự báo quầy đã đóng bữa này", async () => {
    await daDon(quay, 5);
    await Promise.all(Object.entries({ An: an, Bình: binh, Chi: chi }).map(([ten, may]) => thay(than(may), "Quầy đã đóng bữa này", `máy của ${ten}`)));
  });
});
