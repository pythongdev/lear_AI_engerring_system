// Các bước ở bảng CHU-11 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { goiMon, moBan } from "../chung/khach.mjs";
import { buoc, chuanBi, di, dung, kichBan, mat, thay } from "../chung/kich-ban.mjs";
import { bepXong, demRa, duyet, moChu, moQuay, ngan, nut, the, thuTien, tinhTien } from "../chung/quay.mjs";

await kichBan("CHU-11", "Thêm một món mới", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const chu = await chuanBi("chủ quán đăng nhập", () => moChu("/chu-quan/hom-nay"));
  const hop = ngan(chu);
  let khach;

  await buoc("Chủ quán mở /chu-quan/san-pham, bấm Thêm món, gõ Món thử, chọn Món lẻ, bấm Tiếp", "sang phần Bếp làm", async () => {
    await di(chu, "/chu-quan/san-pham");
    await nut(chu, "Thêm món").click();
    await hop.getByLabel("Tên món").fill("Món thử");
    await hop.getByLabel("Danh mục").selectOption({ label: "Món lẻ" });
    await nut(hop, "Tiếp").click();
    await nut(hop, "Thứ mới").waitFor();
  });
  await buoc("Chủ quán bấm Thứ mới, gõ tên, giá gốc 5000, đánh dấu trạm Gấp bánh, bấm Tiếp", "bỏ trống trạm thì không cho qua; đủ thì sang phần Soát lại", async () => {
    await nut(hop, "Thứ mới").click();
    await hop.getByLabel("Tên thứ mới").fill("Món thử");
    await hop.getByLabel("Giá gốc, chưa có nhân (đồng)").fill("5000");
    await nut(hop, "Tiếp").click();
    await thay(hop, "Chọn ít nhất một trạm, không thì bếp không thấy việc.", "ngăn Thêm món");
    await hop.getByLabel("Gấp bánh").check();
    await nut(hop, "Tiếp").click();
    await thay(hop, "Bếp sẽ thấy việc ở", "ngăn Thêm món");
  });
  await buoc("Chủ quán bấm Lưu món, đọc giá, bấm Bắt đầu bán, rồi Xong", "lưu xong khách chưa thấy; giá 5.000đ; Khách đã thấy Món thử trên menu.", async () => {
    await nut(hop, "Lưu món").click();
    await thay(hop, "Đã thêm món Món thử. Khách chưa thấy, món đang nằm ở ô Chưa bán.", "ngăn Thêm món");
    await thay(hop.getByRole("list", { name: "Giá bán" }), "5.000đ", "giá khách sẽ trả");
    await nut(hop, "Bắt đầu bán").click();
    await thay(hop, "Khách đã thấy Món thử trên menu.", "ngăn Thêm món");
    await nut(hop, "Xong").click();
    await hop.waitFor({ state: "detached" });
  });
  await buoc("Chủ quán bấm Xếp thứ tự, đưa Món thử lên đầu, bấm Lưu thứ tự", "Đã lưu thứ tự menu. Khách thấy đúng thứ tự này.", async () => {
    await nut(chu, "Xếp thứ tự").click();
    const len = nut(hop, "Đưa Món thử lên");
    await len.waitFor();
    for (let i = 0; i < 20 && (await len.getAttribute("aria-disabled")) !== "true"; i++) await len.click();
    await nut(hop, "Lưu thứ tự").click();
    await hop.waitFor({ state: "detached" });
    await thay(chu.locator("main").first(), "Đã lưu thứ tự menu. Khách thấy đúng thứ tự này.", "trang Sản phẩm");
  });
  await buoc("Khách mở /ban/8, gọi 2 Món thử và một bát canh, gửi", "Món thử đứng đầu các món lẻ; tổng 10.000đ", async () => {
    khach = await moBan(8);
    const dau = await khach.getByRole("button", { name: /^Thêm / }).first().getAttribute("aria-label");
    dung(dau === "Thêm Món thử", "Món thử đứng đầu", dau);
    await goiMon(khach, { "Món thử": 2 }, { "Ít rau": 1 }, { tong: "10.000đ" });
  });
  await buoc("Quầy duyệt, bấm Bắt đầu phục vụ", "trong ngăn có dòng Món thử, trạm Gấp bánh", async () => {
    await duyet(quay, 8);
    await nut(the(quay, 8), "Bắt đầu phục vụ Bàn 08").click();
    const dong = ngan(quay).getByRole("listitem").filter({ hasText: "Món thử" });
    await thay(dong, /Gấp bánh/i, "dòng Món thử trong ngăn báo bếp xong");
    await ngan(quay).press("Escape");
    await ngan(quay).waitFor({ state: "detached" });
  });
  await buoc("Quầy phục vụ và thu Bàn 8 xong; chủ quán vào Sản phẩm, Ngừng bán món này cho Món thử", "khách hết thấy; món không xoá được, chỉ ngừng bán", async () => {
    await bepXong(quay, 8);
    await demRa(quay, 8);
    await tinhTien(quay, 8, "10.000đ");
    await thuTien(quay, 8, "10.000đ");
    // Vừa thêm món xong nên trang còn đứng ở ô Chưa bán.
    await nut(chu.getByRole("group", { name: "Lọc món" }), /^Đang bán/).click();
    await nut(chu, "Cập nhật Món thử").click();
    dung((await nut(hop, /xoá/i).count()) === 0, "không có nút xoá món", "có nút xoá");
    await nut(hop, "Ngừng bán món này").click();
    await hop.getByLabel("Lý do ngừng bán").fill("Thử xong");
    await nut(hop, "Ngừng bán").click();
    await thay(hop, "Đã ngừng bán Món thử.", "ngăn món");
    await khach.reload();
    await khach.getByRole("button", { name: "Thêm Bánh cuốn", exact: true }).waitFor();
    await mat(khach.getByRole("button", { name: "Thêm Món thử" }), "Món thử");
  });
});
