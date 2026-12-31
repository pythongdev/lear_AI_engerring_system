// Các bước ở bảng QUAY-2 của ../../03-dung-quay.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { goiMon, moBan } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, mat, thay } from "../chung/kich-ban.mjs";
import { bepXong, daDon, demRa, duyet, moQuay, the, thuTien, tinhTien } from "../chung/quay.mjs";

await kichBan("QUAY-2", "Một bàn đi hết năm bước", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  await chuanBi("khách ở Bàn 3 gọi Đầy đủ trứng chín và một bát canh", async () =>
    goiMon(await moBan(3), { "combo Đầy đủ trứng chín": 1 }, { "Ít rau": 1 }, { tong: "30.000đ" }));
  const dangO = (ten) => thay(the(quay, 3).locator('[aria-current="step"]'), ten, "thanh năm bước");

  await buoc("Quầy nhìn thẻ Bàn 03", "năm bước nằm ngang: Gọi món, Duyệt đơn, Ra món, Thu tiền, Dọn bàn; đang ở Duyệt đơn", async () => {
    const chu = await the(quay, 3).locator("ol").first().innerText();
    const mong = ["Gọi món", "Duyệt đơn", "Ra món", "Thu tiền", "Dọn bàn"];
    dung(mong.every((ten, i) => chu.indexOf(ten) > (i ? chu.indexOf(mong[i - 1]) : -1)), mong.join(" → "), chu.replace(/\s+/g, " "));
    await dangO("Duyệt đơn");
  });
  await buoc("Quầy bấm Duyệt", "bàn sang bước Ra món", async () => { await duyet(quay, 3); await dangO("Ra món"); });
  await buoc("Quầy bấm Bắt đầu phục vụ, hết Xong, đóng ngăn, Đem ra", "bàn sang bước Thu tiền", async () => {
    await bepXong(quay, 3);
    await demRa(quay, 3);
    await dangO("Thu tiền");
  });
  await buoc("Quầy bấm Tính tiền, Thu tiền, Tất cả tiền mặt, Xác nhận đã thu", "bàn sang bước Dọn bàn", async () => {
    await tinhTien(quay, 3, "30.000đ");
    await thuTien(quay, 3, "30.000đ");
    await dangO("Dọn bàn");
  });
  await buoc("Quầy bấm Đã dọn", "bàn trống lại", async () => { await daDon(quay, 3); await mat(the(quay, 3), "thẻ Bàn 03"); });
});
