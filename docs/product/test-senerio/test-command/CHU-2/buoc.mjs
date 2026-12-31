// Các bước ở bảng CHU-2 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { chon, moBan, nutGuiBep, than, xemLai } from "../chung/khach.mjs";
import { buoc, chuanBi, dung, kichBan, mat, thay } from "../chung/kich-ban.mjs";
import { moChu, ngan, nut } from "../chung/quay.mjs";

await kichBan("CHU-2", "Hết giò, ngừng bán rồi bán lại", async () => {
  await chuanBi("quán đang nhận đơn: chủ quán mở một trang Vận hành", () => moChu());
  const chu = await chuanBi("chủ quán mở thêm cửa sổ", () => moChu("/chu-quan/hom-nay"));
  const boSan = await chuanBi("một khách ở /ban/6 đã bỏ giò vào giỏ từ trước", async () => {
    const trang = await moBan(6);
    await chon(trang, { "Giò bán rời": 1 }, { "Ít rau": 1 });
    return trang;
  });
  let khach, dau;
  const soMon = async () => Number((await than(khach).innerText()).match(/thực đơn · (\d+) món/i)?.[1]);
  const coGio = (trang) => trang.getByRole("button", { name: "Thêm Giò bán rời", exact: true });

  await buoc("Khách xem thực đơn ở /ban/5", "có Giò bán rời và các suất có giò", async () => {
    khach = await moBan(5);
    dau = await soMon();
    for (const ten of ["Thêm Giò bán rời", "Thêm combo Suất giò", "Thêm combo Đầy đủ trứng chín"]) await nut(khach, ten).waitFor();
  });
  await buoc("Chủ quán mở /chu-quan/san-pham, chạm Giò bán rời, bấm Ngừng bán món này", "máy chưa ngừng ngay mà hỏi lại", async () => {
    await chu.goto(new URL("/chu-quan/san-pham", chu.url()).href);
    await nut(chu, "Cập nhật Giò bán rời").click();
    await nut(ngan(chu), "Ngừng bán món này").click();
    await ngan(chu).getByLabel("Lý do ngừng bán").waitFor();
  });
  await buoc("Chủ quán đọc danh sách, điền Lý do ngừng bán, bấm Ngừng bán", "4 combo nghỉ theo; Đã ngừng bán Giò bán rời.", async () => {
    await thay(ngan(chu), "4 combo nghỉ theo, khách không thấy nữa:", "ngăn Ngừng bán");
    for (const ten of ["Đầy đủ trứng chín", "Đầy đủ trứng tái", "Đầy đủ trứng vàng", "Suất giò"]) await thay(ngan(chu), ten, "ngăn Ngừng bán");
    await ngan(chu).getByLabel("Lý do ngừng bán").fill("Hết giò");
    await nut(ngan(chu), "Ngừng bán").click();
    await thay(ngan(chu), "Đã ngừng bán Giò bán rời.", "ngăn món");
  });
  await buoc("Khách tải lại trang; khách đã bỏ giò vào giỏ từ trước thì bấm gửi", "số món giảm đúng 5; máy gọi đúng tên món đã hết", async () => {
    await khach.reload();
    await nut(khach, "Thêm Bánh cuốn").waitFor();
    await mat(coGio(khach), "Giò bán rời");
    dung((await soMon()) === dau - 5, `${dau - 5} món`, `${await soMon()} món`);
    await nutGuiBep(await xemLai(boSan)).click();
    await thay(than(boSan), "Giò bán rời đã hết bán. Bạn bỏ món này khỏi giỏ rồi gửi lại.", "trang khách");
  });
  await buoc("Chủ quán bấm ô Ngừng bán, chạm Giò bán rời, Bán lại món này, điền lý do, bấm Bán lại", "Đã bán lại Giò bán rời.; khách tải lại thì đủ món như cũ", async () => {
    await ngan(chu).press("Escape");
    await ngan(chu).waitFor({ state: "detached" });
    await nut(chu.getByRole("group", { name: "Lọc món" }), /^Ngừng bán/).click();
    await nut(chu, "Cập nhật Giò bán rời").click();
    await nut(ngan(chu), "Bán lại món này").click();
    await ngan(chu).getByLabel("Lý do bán lại").fill("Đã có giò");
    await nut(ngan(chu), "Bán lại").click();
    await thay(ngan(chu), "Đã bán lại Giò bán rời.", "ngăn món");
    await khach.reload();
    await coGio(khach).waitFor();
    dung((await soMon()) === dau, `${dau} món`, `${await soMon()} món`);
  });
});
