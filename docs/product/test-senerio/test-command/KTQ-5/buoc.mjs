// Các bước ở bảng KTQ-5 của ../../01-khach-tai-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buaNay, chon, goiMon, moBan, nutGuiBep, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, thay } from "../chung/kich-ban.mjs";
import { moQuay, nut, tenBan, the, vungBan } from "../chung/quay.mjs";

await kichBan("KTQ-5", "Quầy từ chối một lượt gọi", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let khach;
  const luot = (so) => the(quay, 7).getByRole("listitem", { name: `lượt ${so} của ${tenBan(7)}, chờ duyệt` });

  await buoc("Khách mở /ban/7, chọn 20 Bánh cuốn và một bát canh, gửi", "trang chờ quầy duyệt", async () => {
    khach = await moBan(7);
    await goiMon(khach, { "Bánh cuốn": 20 }, { "Ít rau": 1 }, { tong: "80.000đ" });
    await thay(buaNay(khach), "Đang chờ quầy duyệt lượt vừa gửi", "khối Bữa này");
  });
  await buoc("Quầy bấm Từ chối ở thẻ Bàn 07", "lượt ấy 80.000đ; máy hỏi lại trước khi huỷ", async () => {
    await thay(luot(1), "80.000đ", "lượt 1");
    await nut(luot(1), "Từ chối lượt 1 của Bàn 07").click();
    await thay(quay.getByRole("dialog"), "Đơn chưa xác nhận sẽ bị huỷ. Bạn có muốn tiếp tục?", "ngăn từ chối");
  });
  await buoc("Quầy bấm Xác nhận từ chối", "Đã từ chối lượt 1 của Bàn 07", async () => {
    await nut(quay.getByRole("dialog"), "Xác nhận từ chối").click();
    await thay(vungBan(quay), "Đã từ chối lượt 1 của Bàn 07.", "khối Từng bàn");
  });
  await buoc("Khách để yên trang", "Quầy không nhận lượt gọi của bàn; lượt ấy không tính tiền", async () => {
    await thay(buaNay(khach), "Quầy không nhận lượt gọi của bàn.", "khối Bữa này");
    await thay(buaNay(khach), "Lượt ấy không tính tiền.", "khối Bữa này");
  });
  await buoc("Khách chọn Suất giò và một bát canh, gửi lại", "quầy thấy một lượt mới 25.000đ ở Bàn 07", async () => {
    await chon(khach, { "combo Suất giò": 1 }, { "Ít rau": 1 });
    await nutGuiBep(await xemLai(khach, "25.000đ")).click();
    await thay(the(quay, 7).getByRole("listitem", { name: /chờ duyệt$/ }), "25.000đ", "lượt chờ duyệt ở Bàn 07");
  });
});
