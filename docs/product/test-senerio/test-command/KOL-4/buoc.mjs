// Các bước ở bảng KOL-4 của ../../02-khach-online.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { datDon, moDatMon, than } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, thay } from "../chung/kich-ban.mjs";
import { bepXongDonWeb, canGoi, daGoi, donLam, duyetDon, huyDon, moQuay, vungViec } from "../chung/quay.mjs";

await kichBan("KOL-4", "Quán phải huỷ khi bếp đã làm", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let khach, don;

  await buoc("Khách đặt 2 Đầy đủ trứng chín và 2 bát canh, Giao tận nơi; quầy bấm Duyệt", "đơn 60.000đ ở nhóm 1 đơn đang làm", async () => {
    khach = await moDatMon();
    don = await datDon(khach, { "combo Đầy đủ trứng chín": 2 }, { "Ít rau": 2 }, {}, "60.000đ");
    await duyetDon(quay, don);
    await thay(vungViec(quay), "1 đơn đang làm", "khối Việc tiếp theo");
    await thay(donLam(quay, don), "60.000đ", `đơn ${don}`);
  });
  await buoc("Quầy ghi bếp làm xong ở /quay/san-xuat", "đơn ghi bếp đã xong", async () => {
    await bepXongDonWeb(quay);
    await thay(donLam(quay, don), "bếp đã xong", `đơn ${don}`);
  });
  await buoc("Quầy bấm Huỷ đơn, đọc câu cảnh báo, bấm Huỷ đơn này", "máy kể đủ món đã làm; Huỷ thì phần ấy không thu được tiền.", () =>
    huyDon(quay, don, /Bếp đã làm .*\d+ /, "Huỷ thì phần ấy không thu được tiền."));
  await buoc("Quầy bấm Đã gọi ở nhóm 1 đơn cần gọi lại, chọn Không nghe máy", "đơn rời danh sách", async () => {
    await thay(vungViec(quay), "1 đơn cần gọi lại", "khối Việc tiếp theo");
    await thay(canGoi(quay, don), "0912345678", `đơn ${don}`);
    await daGoi(quay, don, "Không nghe máy");
  });
  await buoc("Khách nhìn lại trang", "Đơn đã huỷ", () => thay(than(khach), "Đơn đã huỷ", "trang Đơn của bạn"));
  await buoc("Làm lại một lần, huỷ ngay sau khi duyệt", "Bếp chưa làm món nào của đơn này.", async () => {
    const sau = await datDon(await moDatMon("khach-2"), { "combo Đầy đủ trứng chín": 2 }, { "Ít rau": 2 }, { sdt: "0912345602" }, "60.000đ");
    await duyetDon(quay, sau);
    await huyDon(quay, sau, "Bếp chưa làm món nào của đơn này.");
  });
});
