// Các bước ở bảng KOL-8 của ../../02-khach-online.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { datDon, moDatMon, sauPhut } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { daGoi, donLam, duyetDon, huyDon, moGoiHo, moQuay, nut, nutViec, vungBan, vungViec } from "../chung/quay.mjs";

await kichBan("KOL-8", "Đặt trên web rồi tới quán ngồi ăn", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let don;

  await buoc("Khách đặt 2 Bánh trứng chín và một bát canh, Đến lấy, 15 phút nữa; quầy bấm Duyệt", "đơn 18.000đ ở nhóm 1 đơn đang làm", async () => {
    don = await datDon(await moDatMon(), { "Bánh trứng chín": 2 }, { "Ít rau": 1 }, { nhan: "Đến lấy", gio: sauPhut(15) }, "18.000đ");
    await duyetDon(quay, don);
    await thay(vungViec(quay), "1 đơn đang làm", "khối Việc tiếp theo");
    await thay(donLam(quay, don), "18.000đ", `đơn ${don}`);
  });
  await buoc("Quầy tìm nút đưa đơn này vào bàn", "không có; chỉ có Gấp, Huỷ đơn và nút trao tiền đang khoá", async () => {
    const chu = (await donLam(quay, don).getByRole("button").allInnerTexts()).map((s) => s.trim());
    dung([...chu].sort().join() === ["Gấp", "Huỷ đơn", "Trao và thu tiền"].sort().join(), "Gấp · Huỷ đơn · Trao và thu tiền", chu.join(" · "));
    dung(await nutViec(quay, don, "Trao và thu tiền").isDisabled(), "nút Trao và thu tiền bị khoá", "nút bấm được");
  });
  await buoc("Quầy bấm Huỷ đơn, rồi Huỷ đơn này", "Bếp chưa làm món nào của đơn này.; đơn sang nhóm cần gọi lại", () => huyDon(quay, don, "Bếp chưa làm món nào của đơn này."));
  await buoc("Quầy bấm Gọi hộ khách mới, ô 14, Thêm Bánh trứng chín số lượng 2, Thêm Canh bánh cuốn, Gọi món", "Đã gọi hộ Bàn 14, tổng 18.000đ. Bếp thấy ngay.", async () => {
    const hop = await moGoiHo(quay, 14, ["Bánh trứng chín", "Canh bánh cuốn"]);
    await hop.getByRole("region", { name: "Dòng 1", exact: true }).getByLabel("Số lượng").fill("2");
    await nut(hop, "Gọi món (2 dòng)").click();
    await hop.waitFor({ state: "detached" });
    await thay(vungBan(quay), "Đã gọi hộ Bàn 14, tổng 18.000đ. Bếp thấy ngay.", "khối Từng bàn");
  });
  await buoc("Quầy bấm Đã gọi cho đơn cũ ở nhóm 1 đơn cần gọi lại", "đơn cũ rời danh sách", () => daGoi(quay, don));
});
