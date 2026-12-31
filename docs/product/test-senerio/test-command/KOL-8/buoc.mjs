// Các bước ở bảng KOL-8 của ../../02-khach-online.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { datDon, moDatMon, sauPhut, than } from "../chung/khach.mjs";
import { buoc, chuanBi, di, dung, kichBan, mat, thay } from "../chung/kich-ban.mjs";
import { canGoi, donLam, duyetDon, moQuay, nut, nutViec, the, vungViec } from "../chung/quay.mjs";

await kichBan("KOL-8", "Đặt trên web rồi tới quán ngồi ăn", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const hop = quay.getByRole("dialog", { name: /: tới ăn tại quán$/ });
  let khach, don;

  await buoc("Khách đặt 2 Bánh trứng chín và một bát canh, Đến lấy, 15 phút nữa; quầy bấm Duyệt", "đơn 18.000đ ở nhóm 1 đơn đang làm; trang Đơn của khách hỏi Muốn ngồi ăn tại quán?", async () => {
    khach = await moDatMon();
    don = await datDon(khach, { "Bánh trứng chín": 2 }, { "Ít rau": 1 }, { nhan: "Đến lấy", gio: sauPhut(15) }, "18.000đ");
    await duyetDon(quay, don);
    await thay(vungViec(quay), "1 đơn đang làm", "khối Việc tiếp theo");
    await thay(donLam(quay, don), "18.000đ", `đơn ${don}`);
    await di(khach, "/khach/don");
    await thay(than(khach), "Muốn ngồi ăn tại quán?", "trang Đơn của khách");
  });
  await buoc("Quầy bấm Tới ăn tại quán ở đơn ấy", "ngăn ghi đủ món và 18.000đ, chưa chọn bàn thì chưa chuyển được", async () => {
    await nut(donLam(quay, don), `Tới ăn tại quán, đơn ${don}`).click();
    await thay(hop, "2 Bánh trứng chín", "ngăn tới ăn tại quán");
    await thay(hop, "18.000đ", "ngăn tới ăn tại quán");
    dung(await nut(hop, "Chuyển vào bàn").isDisabled(), "nút Chuyển vào bàn còn khoá", "nút bấm được");
  });
  await buoc("Quầy chọn ô 14, bấm Chuyển vào bàn", "báo món đã vào Bàn 14, 18.000đ; đơn rời nhóm đang làm, không sang nhóm cần gọi lại", async () => {
    await nut(hop, "Bàn 14").click();
    await nut(hop, "Chuyển vào bàn").click();
    await hop.waitFor({ state: "detached" });
    await thay(vungViec(quay), `Món của đơn ${don} đã vào Bàn 14, 18.000đ. Khách trả tiền ở bàn.`, "khối Việc tiếp theo");
    await mat(nutViec(quay, don, "Huỷ"), `đơn ${don} ở nhóm đang làm`);
    await mat(canGoi(quay, don), `đơn ${don} ở nhóm Cần gọi lại`);
  });
  await buoc("Quầy xem thẻ Bàn 14", "đủ 2 bánh trứng chín, cả đơn 18.000đ", async () => {
    await thay(the(quay, 14), /2 bánh trứng chín/i, "thẻ Bàn 14");
    await thay(the(quay, 14), "18.000đ", "thẻ Bàn 14");
  });
  await buoc("Khách mở lại trang Đơn", "Món của bạn đã chuyển vào Bàn 14, không phải câu quán huỷ đơn", async () => {
    await di(khach, "/khach/don");
    await thay(than(khach), "Món của bạn đã chuyển vào Bàn 14", "trang Đơn của khách");
    await mat(than(khach).getByText("Đơn đã huỷ"), "câu Đơn đã huỷ");
  });
});
