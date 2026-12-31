// Các bước ở bảng KTQ-10 của ../../01-khach-tai-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buaNay, goiMon, moBan } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { duyet, moQuay, ngan, nut, tenBan, the, viecKhac } from "../chung/quay.mjs";

await kichBan("KTQ-10", "Khách muốn bỏ món, đổi bàn", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const khach = await chuanBi("khách mở /ban/4", () => moBan(4));

  await buoc("Khách gọi Suất giò, 2 Bánh cuốn và một bát canh; quầy bấm Duyệt rồi dừng", "thẻ Bàn 04 ở bước Ra món, cả đơn 33.000đ, chưa món nào ra", async () => {
    await goiMon(khach, { "combo Suất giò": 1, "Bánh cuốn": 2 }, { "Ít rau": 1 }, { tong: "33.000đ" });
    await duyet(quay, 4);
    await thay(the(quay, 4).locator('[aria-current="step"]'), "Ra món", "thanh năm bước");
    await thay(the(quay, 4), "chưa ra món", "thẻ Bàn 04");
    await thay(the(quay, 4), "Cả đơn 33.000đ", "thẻ Bàn 04");
  });
  await buoc("Khách tìm chỗ bỏ món hoặc đổi bàn", "không có nút, chỉ có câu bảo gọi nhân viên", async () => {
    await thay(buaNay(khach), "Muốn bỏ món, đổi bàn hay tính tiền, bạn gọi nhân viên.", "khối Bữa này");
    const n = await khach.getByRole("button", { name: /bỏ món|đổi bàn|huỷ món/i }).count();
    dung(n === 0, "khách không có nút bỏ món, đổi bàn", `${n} nút`);
  });
  await buoc("Quầy bấm Việc khác, Bỏ hoặc bớt món, chọn 2 suất Bánh cuốn, lý do Khách đổi ý, bấm Bỏ 2 suất", "Đã bỏ 2 suất của Bàn 04; cả đơn còn 25.000đ", async () => {
    await viecKhac(quay, 4, "Bỏ hoặc bớt món");
    const them = nut(ngan(quay), "Bỏ thêm: Bánh cuốn, lượt 1");
    await them.click();
    await them.click();
    await nut(ngan(quay), "Khách đổi ý").click();
    await nut(ngan(quay), "Bỏ 2 suất").click();
    await thay(the(quay, 4), "Đã bỏ 2 suất của Bàn 04.", "thẻ Bàn 04");
    await thay(the(quay, 4), "Cả đơn 25.000đ", "thẻ Bàn 04");
    await thay(buaNay(khach), /Tạm tính cả bữa\s*25\.000đ/, "khối Bữa này");
  });
  await buoc("Quầy mở lại Việc khác, tìm chỗ đổi bàn hay ghép bàn", "không có việc nào như vậy", async () => {
    await nut(the(quay, 4), `Việc khác của ${tenBan(4)}`).click();
    const viec = await ngan(quay).getByRole("listitem").getByRole("button").locator("b").allInnerTexts();
    const mong = ["Chọn số đem ra", "Gọi hộ thêm món", "Bỏ hoặc bớt món", "Gói mang về", "Làm gấp lượt 1"];
    dung(viec.join() === mong.join(), mong.join(" · "), viec.join(" · "));
    await ngan(quay).press("Escape");
    await ngan(quay).waitFor({ state: "detached" });
  });
  await buoc("Khách bỏ về; quầy bỏ nốt Suất giò và bát canh, rồi tìm cách đưa Bàn 04 về trống", "Đã mở bàn, chưa có món đã duyệt.; chỉ còn nút Gọi hộ, bàn chưa đóng được", async () => {
    await viecKhac(quay, 4, "Bỏ hoặc bớt món");
    for (const mon of ["Suất giò", "Canh bánh cuốn"]) await nut(ngan(quay), `Bỏ thêm: ${mon}, lượt 1`).click();
    await nut(ngan(quay), "Khách đổi ý").click();
    await nut(ngan(quay), "Bỏ 2 suất").click();
    await thay(the(quay, 4), "Đã mở bàn, chưa có món đã duyệt.", "thẻ Bàn 04");
    const con = await the(quay, 4).getByRole("button").evaluateAll((ds) => ds.map((x) => x.getAttribute("aria-label") ?? x.textContent));
    dung(con.join() === "Gọi hộ Bàn 04", "chỉ có nút Gọi hộ Bàn 04", con.join(" · "));
  });
});
