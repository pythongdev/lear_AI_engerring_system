// Các bước ở bảng CHU-1 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buoc, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { moChu, moKhoi, nut } from "../chung/quay.mjs";

await kichBan("CHU-1", "Mở máy đầu ngày, xem hôm nay phải làm gì", async () => {
  let chu;

  await buoc("Chủ quán mở /chu-quan/hom-nay", "năm ô: Mua ngay, Người, Bán, Lãi, Cuối buổi", async () => {
    chu = await moChu("/chu-quan/hom-nay");
    const nam = chu.getByRole("navigation", { name: /^Năm số hôm nay/ });
    for (const ten of ["Mua ngay", "Người", "Bán", "Lãi", "Cuối buổi"]) await nam.getByRole("button", { name: new RegExp(`^${ten}:`) }).waitFor();
    dung((await nam.getByRole("button").count()) === 5, "5 ô", `${await nam.getByRole("button").count()} ô`);
  });
  await buoc("Chủ quán bấm Hiện ở khối Nguyên liệu", "danh sách thứ phải mua, mỗi thứ ghi còn bao nhiêu", async () => {
    const khoi = await moKhoi(chu, "Nguyên liệu");
    await thay(khoi.getByRole("listitem").first(), /còn/i, "thứ đầu tiên phải mua");
  });
  await buoc("Chủ quán mở khối Người và việc", "ai có mặt, ai Chưa tick, việc đã giao", async () => {
    const khoi = await moKhoi(chu, "Người và việc");
    await thay(khoi, /\d\/\d có mặt|\d trên \d/, "khối Người và việc");
    await thay(khoi, "Chưa tick", "khối Người và việc");
    await thay(khoi, /việc/i, "khối Người và việc");
  });
  await buoc("Chủ quán mở khối Cuối buổi, ngày mai, rồi mở phần Đóng ngày", "các bước đóng ngày: bước xong ghi Đã xong, bước chưa có nút Làm hoặc Mở", async () => {
    const dong = (await moKhoi(chu, "Cuối buổi, ngày mai")).getByRole("region", { name: /^Đóng ngày/ });
    await dong.waitFor();
    // Phần này mở sẵn lúc cuối buổi, còn sáng và trong giờ bán thì gập.
    const hien = nut(dong, /^Hiện Đóng ngày/);
    if (await hien.count()) await hien.click();
    const cac = dong.getByRole("list", { name: "Các bước đóng ngày" }).getByRole("listitem");
    await cac.first().waitFor();
    for (const mot of await cac.all()) {
      const xong = (await mot.innerText()).includes("Đã xong"), nutLam = await mot.getByRole("link", { name: /^(Làm|Mở):/ }).count();
      dung(xong !== nutLam > 0, "bước xong ghi Đã xong, bước chưa có nút Làm hay Mở", (await mot.innerText()).replace(/\s+/g, " "));
    }
  });
});
