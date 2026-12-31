// Các bước ở bảng KOL-3 của ../../02-khach-online.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { datDon, moDatMon, than } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { canGoi, daGoi, donCho, moQuay, ngan, nut, vungViec } from "../chung/quay.mjs";

await kichBan("KOL-3", "Khách đổi ý khi quán chưa duyệt", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let khach, don;

  await buoc("Khách đặt Suất giò và một bát canh, Giao tận nơi", "trang Đơn của bạn, tổng 25.000đ, Chờ xác nhận", async () => {
    khach = await moDatMon();
    don = await datDon(khach, { "combo Suất giò": 1 }, { "Ít rau": 1 }, {}, "25.000đ");
  });
  await buoc("Khách tìm nút huỷ trên trang ấy", "không có nút huỷ", async () => {
    const n = await khach.getByRole("button", { name: /huỷ/i }).count();
    dung(n === 0, "không có nút huỷ", `${n} nút`);
  });
  await buoc("Quầy bấm Từ chối, rồi Xác nhận từ chối", "máy hỏi lại trước, xong ghi Đã từ chối đơn", async () => {
    await nut(donCho(quay, don), `Từ chối đơn ${don}`).click();
    await thay(ngan(quay), "Đơn chưa xác nhận sẽ bị huỷ. Bạn có muốn tiếp tục?", "câu hỏi lại");
    await nut(ngan(quay), "Xác nhận từ chối").click();
    await thay(vungViec(quay), `Đã từ chối đơn ${don}.`, "khối Việc tiếp theo");
  });
  await buoc("Khách nhìn lại trang", "Đơn đã huỷ; Quán sẽ gọi điện cho bạn để trao đổi thêm.", async () => {
    await thay(than(khach), "Đơn đã huỷ", "trang Đơn của bạn");
    await thay(than(khach), "Quán sẽ gọi điện cho bạn để trao đổi thêm.", "trang Đơn của bạn");
  });
  await buoc("Quầy gọi cho khách, bấm Đã gọi, chọn Nói được với khách", "đã ghi cuộc gọi; đơn rời danh sách", async () => {
    await thay(vungViec(quay), "1 đơn cần gọi lại", "khối Việc tiếp theo");
    await thay(canGoi(quay, don), "0912345678", `đơn ${don}`);
    await daGoi(quay, don);
  });
});
