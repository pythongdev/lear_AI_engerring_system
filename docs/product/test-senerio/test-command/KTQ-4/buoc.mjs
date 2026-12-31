// Các bước ở bảng KTQ-4 của ../../01-khach-tai-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buaNay, chon, goiMon, moBan, nutGuiBep, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, thay } from "../chung/kich-ban.mjs";
import { bepXong, demRa, ketQuaTien, moQuay, nut, phucVuXong, tenBan, the, tinhTien } from "../chung/quay.mjs";

const BAN = 2;
const guiThem = async (khach, luot) => {
  await chon(khach, { "Bánh cuốn": 2 });
  await nutGuiBep(await xemLai(khach, "8.000đ")).click();
  await thay(buaNay(khach), `Bàn ${BAN} đã gọi ${luot} lượt`, "khối Bữa này");
  await thay(buaNay(khach), "Chưa gồm lượt đang chờ quầy duyệt.", "khối Bữa này");
};
const hoiTinhTien = async (quay) => {
  await nut(the(quay, BAN), `Tính tiền ${tenBan(BAN)}`).click();
  const hop = quay.getByRole("dialog", { name: `${tenBan(BAN)} · tính tiền` });
  await thay(hop, "Còn 1 lượt khách gửi mà quán chưa trả lời.", "ngăn hỏi trước khi tính tiền");
  return hop;
};

await kichBan("KTQ-4", "Quầy vừa tính tiền thì khách gọi thêm", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const khach = await chuanBi("khách mở /ban/2", () => moBan(BAN));

  await buoc("Khách gọi Đầy đủ trứng tái và canh; quầy phục vụ xong, bấm Tính tiền, khoan thu", "thẻ ghi Chờ thanh toán, phải thu 30.000đ", async () => {
    await goiMon(khach, { "combo Đầy đủ trứng tái": 1 }, { "Ít rau": 1 }, { tong: "30.000đ" });
    await phucVuXong(quay, BAN);
    await tinhTien(quay, BAN, "30.000đ");
    await thay(the(quay, BAN), "Chờ thanh toán", "thẻ Bàn 02");
  });
  await buoc("Khách gửi thêm 2 Bánh cuốn", "Bàn 2 đã gọi 2 lượt, chưa gồm lượt đang chờ", () => guiThem(khach, 2));
  await buoc("Quầy bấm Tính tiền lần nữa, chọn Duyệt rồi chờ ra món", "máy hỏi còn 1 lượt chưa trả lời; Bàn 02 chờ ra món, chưa tính tiền", async () => {
    await nut(await hoiTinhTien(quay), "Duyệt rồi chờ ra món").click();
    await thay(ketQuaTien(quay), "Bàn 02 chờ ra món, chưa tính tiền.", "câu báo");
  });
  await buoc("Quầy bấm Báo bếp xong, hết Xong, đóng ngăn, Đem ra", "thẻ ghi 7/7", async () => {
    await bepXong(quay, BAN);
    await demRa(quay, BAN);
    await thay(the(quay, BAN), "7/7", "thẻ Bàn 02");
  });
  await buoc("Quầy bấm Tính tiền", "phải thu 38.000đ", () => tinhTien(quay, BAN, "38.000đ"));

  await buoc("Làm lại lần nữa, đến câu hỏi thì chọn Không nhận, tính tiền luôn", "bàn về lại 38.000đ, máy khách chỉ còn hai lượt cũ", async () => {
    await guiThem(khach, 3);
    await nut(await hoiTinhTien(quay), "Không nhận, tính tiền luôn").click();
    await thay(ketQuaTien(quay), "Bàn 02 chờ thanh toán: phải thu 38.000đ.", "câu báo");
    await thay(buaNay(khach), "Bàn 2 đã gọi 2 lượt", "khối Bữa này");
  });
});
