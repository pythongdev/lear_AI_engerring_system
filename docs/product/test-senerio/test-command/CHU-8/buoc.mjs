// Các bước ở bảng CHU-8 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { sangMai } from "../chung/khach.mjs";
import { buoc, chuanBi, di, dung, kichBan, thay } from "../chung/kich-ban.mjs";
import { moChu, ngan, nut } from "../chung/quay.mjs";

const VIEC = "Lau tủ kính trước giờ mở cửa";

await kichBan("CHU-8", "Chấm công, giao việc, thêm bài học", async () => {
  const chu = await chuanBi("chủ quán đăng nhập", () => moChu("/chu-quan/hom-nay"));
  const hop = ngan(chu);
  const hangNay = chu.getByRole("region", { name: "Ai đi làm hôm nay" });
  let dau;

  await buoc("Chủ quán mở /chu-quan/nhan-vien", "danh sách người làm, ai chưa chấm công ghi Chưa tick", async () => {
    await di(chu, "/chu-quan/nhan-vien");
    await thay(chu.getByRole("list", { name: "Danh sách nhân viên" }), "Người gấp bánh", "danh sách nhân viên");
    await thay(hangNay, "Chưa tick", "khối Ai đi làm hôm nay");
    dau = Number((await hangNay.innerText()).match(/(\d+) trên \d+ người đi làm/)[1]);
  });
  await buoc("Chủ quán bấm tick ở một người, bấm Bây giờ, bấm Lưu", "Đã tick có đi làm.; số người đi làm tăng một", async () => {
    await nut(chu, "Tick có đi làm Người gấp bánh hôm nay").click();
    await nut(hop, "Bây giờ").click();
    dung(/^\d\d:\d\d$/.test(await hop.getByLabel(/^Giờ đến/).inputValue()), "giờ đến được điền", await hop.getByLabel(/^Giờ đến/).inputValue());
    await nut(hop, "Lưu").click();
    await hop.waitFor({ state: "detached" });
    await thay(chu.locator("body"), "Đã tick có đi làm.", "trang Nhân viên");
    await thay(hangNay, `${dau + 1} trên`, "khối Ai đi làm hôm nay");
  });
  await buoc("Chủ quán mở /chu-quan/giao-viec, bấm Thêm, điền Nội dung, Người nhận, Hạn hoàn thành, bấm Giao việc", "Đã giao việc.", async () => {
    await di(chu, "/chu-quan/giao-viec");
    await nut(chu, "Giao việc mới").click();
    await hop.getByLabel("Nội dung").fill(VIEC);
    await hop.getByLabel("Người nhận").selectOption({ label: "Người gấp bánh" });
    await hop.getByLabel(/^Hạn hoàn thành/).fill(sangMai("06:00"));
    await nut(hop, "Giao việc").click();
    await hop.waitFor({ state: "detached" });
    await thay(chu.locator("body"), "Đã giao việc.", "trang Giao việc");
  });
  await buoc("Chủ quán đọc danh sách công việc", "việc vừa giao có tên người nhận và hạn", async () => {
    const dong = chu.getByRole("row").filter({ hasText: VIEC });
    await thay(dong, "Người gấp bánh", "dòng việc vừa giao");
    await thay(dong, /Hạn hoàn thành: .*06:00/, "dòng việc vừa giao");
  });
  await buoc("Chủ quán mở /chu-quan/dao-tao, bấm Thêm bài", "ngăn hỏi Tên bài, Ai phải học, các bước, Thế nào là làm được", async () => {
    await di(chu, "/chu-quan/dao-tao");
    await nut(chu, "Thêm bài").click();
    for (const o of ["Tên bài", "Ai phải học", "Các bước, mỗi dòng một bước", "Thế nào là làm được"]) await hop.getByLabel(o).waitFor();
  });
});
