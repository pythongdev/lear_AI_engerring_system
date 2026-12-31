// Các bước ở bảng QUAY-6 của ../../03-dung-quay.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { datDon, moDatMon, sangMai, sauPhut } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { donCho, donLam, duyetDon, moQuay, viecDon, vungViec } from "../chung/quay.mjs";

await kichBan("QUAY-6", "Ba đơn web cùng tới", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const nhomLam = vungViec(quay).getByRole("listitem", { name: "Đơn đang làm", exact: true });
  const thuTu = async () => Promise.all((await nhomLam.getByRole("listitem").all()).map((l) => l.getAttribute("aria-label")));
  let giao, lay, mai;

  await buoc("Ba khách đặt ba đơn: giao tận nơi, đến lấy sau 15 phút, đến lấy 9:30 sáng mai", "3 đơn chờ duyệt: 50.000đ, 18.000đ, 40.000đ", async () => {
    giao = await datDon(await moDatMon("khach-giao"), { "combo Suất trứng tái": 2 }, { "Ít rau": 2 }, { sdt: "0912345601" }, "50.000đ");
    lay = await datDon(await moDatMon("khach-lay"), { "Bánh trứng chín": 2 }, { "Ít rau": 1 }, { nhan: "Đến lấy", sdt: "0912345602", gio: sauPhut(15) }, "18.000đ");
    mai = await datDon(await moDatMon("khach-mai"), { "Bánh cuốn": 10 }, { "Ít rau": 2 }, { nhan: "Đến lấy", sdt: "0912345603", gio: sangMai("09:30") }, "40.000đ");
    await thay(vungViec(quay), "3 đơn chờ duyệt", "khối Việc tiếp theo");
    for (const [don, tong] of [[giao, "50.000đ"], [lay, "18.000đ"], [mai, "40.000đ"]]) await thay(donCho(quay, don), tong, `đơn ${don}`);
  });
  await buoc("Quầy đọc từng đơn, bấm Duyệt từng đơn", "đơn đến lấy có ghi giờ hẹn; ba đơn sang nhóm 3 đơn đang làm", async () => {
    await thay(donCho(quay, lay), /hẹn \d\d:\d\d/, `đơn ${lay}`);
    await thay(donCho(quay, mai), /hẹn 09:30 ngày \d\d\/\d\d/, `đơn ${mai}`);
    for (const don of [giao, lay, mai]) await duyetDon(quay, don);
    await thay(vungViec(quay), "3 đơn đang làm", "khối Việc tiếp theo");
  });
  await buoc("Quầy đọc nhóm ấy", "đơn hẹn sáng mai ghi chưa xuống bếp; hai đơn kia ghi bếp còn bao nhiêu việc", async () => {
    await thay(donLam(quay, mai), "chưa xuống bếp", `đơn ${mai}`);
    for (const don of [giao, lay]) await thay(donLam(quay, don), /bếp còn \d+ việc/, `đơn ${don}`);
  });
  await buoc("Quầy bấm Gấp ở đơn đến lấy sau 15 phút, rồi Bỏ gấp", "đơn lên đầu, có nhãn Gấp; bỏ gấp thì về chỗ cũ", async () => {
    const truoc = await thuTu();
    await viecDon(quay, lay, "Gấp", `Đã đánh dấu gấp đơn ${lay}.`);
    await thay(donLam(quay, lay).locator(".vh-gap"), "Gấp", `đơn ${lay}`);
    dung((await thuTu())[0] === `Đơn ${lay}`, `Đơn ${lay} đứng đầu`, (await thuTu()).join(" · "));
    await viecDon(quay, lay, "Bỏ gấp", `Đã bỏ gấp đơn ${lay}.`);
    await donLam(quay, lay).locator(".vh-gap").waitFor({ state: "detached" });
    dung((await thuTu()).join() === truoc.join(), truoc.join(" · "), (await thuTu()).join(" · "));
  });
});
