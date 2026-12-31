// Các bước ở bảng CHU-13 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
// Bước 7 cần ngoài giờ bán mà máy không giả được giờ, nên chạy trong khung 6 giờ tới 11 giờ thì dừng ở bước 6 và báo bỏ qua.
import { moDatMon, than } from "../chung/khach.mjs";
import { boQua, buoc, chuanBi, di, dung, kichBan, mat, thay } from "../chung/kich-ban.mjs";
import { batMayChu, tatMayChu, trongGioBan } from "../chung/may.mjs";
import { moChu, ngan, nut } from "../chung/quay.mjs";

const TEN = "Suất thử nghiệm";

await kichBan("CHU-13", "Lập, ẩn và sửa combo", async () => {
  const chu = await chuanBi("chủ quán đăng nhập", () => moChu("/chu-quan/hom-nay"));
  const hop = ngan(chu), trang = chu.locator("main").first();
  const o = (ten) => nut(chu.getByRole("group", { name: "Lọc combo" }), new RegExp(`^${ten} \\d`));
  const theKhach = (khach, ten) => than(khach).getByRole("article").filter({ has: khach.getByRole("button", { name: `Thêm combo ${ten}`, exact: true }) });
  let khach;

  await buoc(`Chủ quán mở /chu-quan/combo, bấm Lập combo, gõ ${TEN}, chọn 2 Bánh cuốn và 1 Bánh trứng tái, bấm Tiếp`, "sang phần Giá", async () => {
    await di(chu, "/chu-quan/combo");
    await nut(chu, "Lập combo").click();
    await hop.getByLabel("Tên combo").fill(TEN);
    for (const mon of ["Bánh cuốn", "Bánh trứng tái"]) await hop.getByLabel("Thêm món vào combo").selectOption({ label: mon });
    await nut(hop, "Thêm Bánh cuốn").click();
    await nut(hop, "Tiếp").click();
    await hop.getByLabel("Giá combo, chưa cộng phụ thu (đồng)").waitFor();
  });
  await buoc("Chủ quán gõ giá 13000, bấm Tiếp", "máy cho biết mua rời từng món là 14.000đ để so", async () => {
    await hop.getByLabel("Giá combo, chưa cộng phụ thu (đồng)").fill("13000");
    await thay(hop, "Mua rời từng món: 14.000đ", "phần Giá");
    await nut(hop, "Tiếp").click();
  });
  await buoc("Chủ quán xem phần Phụ thu đã điền sẵn, bấm Lưu combo", "Đã lập combo, kèm phụ thu. Khách chưa thấy", async () => {
    await thay(hop, "Đã điền sẵn theo mức của món lẻ", "phần Phụ thu");
    await nut(hop, "Lưu combo").click();
    await hop.waitFor({ state: "detached" });
    await thay(trang, `Đã lập combo ${TEN}, kèm phụ thu. Khách chưa thấy; soát xong thì mở combo ở ô Chưa bán và bấm Bắt đầu bán.`, "trang Combo");
  });
  await buoc("Ở ô Chưa bán chủ quán chạm combo ấy, bấm Bắt đầu bán; khách mở /dat-mon", `Khách đã thấy ${TEN} trên menu.; khách thấy 13.000đ`, async () => {
    await nut(chu, `Xem ${TEN}`).click();
    await nut(hop, "Bắt đầu bán").click();
    await thay(trang, `Khách đã thấy ${TEN} trên menu.`, "trang Combo");
    khach = await moDatMon();
    await thay(theKhach(khach, TEN), "13.000đ", `thẻ ${TEN}`);
  });
  await buoc("Chủ quán chạm combo ấy, bấm Sửa combo", "Đang giờ bán. Tên, giá, món và phụ thu sửa được sau 11:00.; nút lưu bị khoá", async () => {
    await nut(chu, `Xem ${TEN}`).click();
    await nut(hop, "Sửa combo").click();
    await thay(hop, "Đang giờ bán. Tên, giá, món và phụ thu sửa được sau 11:00. Ảnh thì sửa lúc nào cũng được.", "ngăn Sửa combo");
    dung(await nut(hop, "Lưu tên, giá và món").isDisabled(), "nút Lưu tên, giá và món bị khoá", "nút bấm được");
  });
  await buoc("Chủ quán đóng ngăn sửa, bấm Ẩn combo, điền lý do", `Đã ẩn combo ${TEN}.; khách tải lại thì hết thấy; ô Đã ẩn có nút Hiện lại combo`, async () => {
    await hop.press("Escape");
    // Đóng ngăn sửa thì máy về lại ngăn xem của chính combo ấy.
    await nut(hop, `Ẩn ${TEN}`).click();
    await hop.getByLabel("Lý do", { exact: true }).fill("Thử xong");
    await nut(hop, "Ẩn combo").click();
    await thay(trang, `Đã ẩn combo ${TEN}.`, "trang Combo");
    await khach.reload();
    await khach.getByRole("button", { name: "Thêm combo Suất giò", exact: true }).waitFor();
    await mat(khach.getByRole("button", { name: `Thêm combo ${TEN}` }), TEN);
    if (await hop.count()) { await hop.press("Escape"); await hop.waitFor({ state: "detached" }); }
    await o("Đã ẩn").click();
    await nut(chu, `Xem ${TEN}`).click();
    await nut(hop, "Hiện lại combo").waitFor();
    await hop.press("Escape");
  });
  if (trongGioBan()) boQua("bước 7 cần ngoài khung 6 giờ tới 11 giờ; chạy lại sau 11 giờ");
  await chuanBi("bật luật giờ bán, như make dev BANHCUON_DEV_BO_GIO_BAN=0", async () => { await tatMayChu(); await batMayChu({ gioBan: true }); });
  await buoc("Chủ quán sửa Suất giò từ 21000 thành 22000, điền lý do, bấm Lưu tên, giá và món; xong sửa về 21000", "Đã lưu; khách thấy 22.000đ", async () => {
    const suaGia = async (gia, lyDo) => {
      await di(chu, "/chu-quan/combo");
      await nut(chu, "Xem Suất giò").click();
      await nut(hop, "Sửa combo").click();
      const phan = hop.getByRole("form", { name: "Cập nhật Suất giò" });
      await phan.getByLabel("Giá combo, chưa cộng phụ thu (đồng)").fill(gia);
      await phan.getByLabel("Lý do", { exact: true }).fill(lyDo);
      await nut(phan, "Lưu tên, giá và món").click();
      await phan.getByText("Đã lưu", { exact: true }).waitFor();
    };
    await suaGia("22000", "Giò lên giá");
    await khach.reload();
    await thay(theKhach(khach, "Suất giò"), "22.000đ", "thẻ Suất giò");
    await suaGia("21000", "Về giá cũ");
    await khach.reload();
    await thay(theKhach(khach, "Suất giò"), "21.000đ", "thẻ Suất giò");
  });
});
