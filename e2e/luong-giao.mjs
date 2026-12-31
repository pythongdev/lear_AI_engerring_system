// Luồng 2: khách đặt đơn web giao tận nơi → quầy duyệt → bếp bấm mẻ → rời quán → khách thấy Đang giao → giao xong, thu tiền.
import { bamDeGhi, buoc, chamThanhGio, di, dung, giaBanhThit, GIA, moTrang, thay, tien } from "./khung.mjs";
import { vungViec } from "./quay.mjs";

export async function luongGiao(chung) {
  const tong = 4 * giaBanhThit() + 2 * GIA.gio;
  const quay = chung.quay;
  const khach = await moTrang("khach-web");
  const theDon = () => khach.locator("main");

  const don = await buoc("khách đặt 4 bánh cuốn thịt, 2 giò, giao tận nơi", `đặt được, tổng ${tien(tong)}`, async () => {
    await di(khach, "/dat-mon");
    await khach.waitForLoadState("networkidle");
    for (let i = 0; i < 4; i++) await khach.getByRole("button", { name: "Thêm Bánh cuốn", exact: true }).click();
    for (let i = 0; i < 2; i++) await khach.getByRole("button", { name: "Thêm Giò bán rời", exact: true }).click();
    await thay(khach.locator('[data-component="ThanhGio"]'), tien(tong), "thanh giỏ");
    await chamThanhGio(khach);
    // T-604: một ngăn hai bước, Xem lại đơn rồi Nhận hàng.
    const ngan = khach.getByRole("dialog", { name: /^(Xem lại đơn|Nhận hàng)/ });
    await thay(ngan.locator(".xem-lai__tong"), tien(tong), "tổng tạm tính");
    await thay(ngan, "Chưa chọn canh.", "ngăn Xem lại đơn");
    await ngan.getByRole("button", { name: "Không lấy canh, tiếp tục" }).click();
    await ngan.getByRole("radio", { name: "Giao tận nơi" }).check();
    await ngan.getByLabel("Số điện thoại").fill("0912345678");
    await ngan.getByLabel("Địa chỉ giao").fill("12 Ngõ Thử, phường Thử");
    await ngan.getByLabel("Tên", { exact: true }).fill("Khách Thử");
    const than = await bamDeGhi(khach, ngan.getByRole("button", { name: "Đặt đơn", exact: true }), /\/online-orders$/);
    await khach.waitForURL((u) => u.pathname === "/khach/don");
    await thay(theDon(), tien(tong), "trang đơn của khách");
    await thay(theDon(), "Chờ xác nhận", "trang đơn của khách");
    return than.sales_order_id;
  });

  await buoc("quầy duyệt đơn giao", "đơn hiện ở Đơn chờ duyệt là Giao tận nơi, đúng tiền; duyệt được", async () => {
    await di(quay, "/chu-quan/van-hanh");
    const dong = vungViec(quay).getByRole("listitem", { name: `Đơn ${don}`, exact: true });
    await thay(dong, `Giao tận nơi · ${tien(tong)}`, `đơn ${don}`);
    await dong.getByRole("button", { name: `Duyệt đơn ${don}` }).click();
    await thay(vungViec(quay), `Đã duyệt đơn ${don}.`, "Việc tiếp theo");
  });

  await buoc("bếp bấm mẻ cho đơn", "bốn nhóm việc (bánh ở hai trạm, giò, nước chấm) bấm xong hết", async () => {
    await di(quay, "/quay/san-xuat");
    const nutMe = quay.getByRole("button", { name: /^Bấm mẻ / });
    await nutMe.first().waitFor();
    const soNhom = await nutMe.count();
    dung(soNhom === 4, "4 nút Bấm mẻ", `${soNhom} nút: ${(await nutMe.allInnerTexts()).join(", ")}`);
    for (let con = soNhom; con > 0; con--) {
      await nutMe.first().click();
      const hop = quay.getByRole("dialog", { name: /^Bấm mẻ / });
      for (const o of await hop.getByRole("checkbox").all()) await o.check();
      await hop.getByRole("button", { name: "Ghi mẻ" }).click();
      await hop.waitFor({ state: "detached" });
      await quay.waitForFunction((n) => [...document.querySelectorAll("button")].filter((b) => b.textContent.startsWith("Bấm mẻ ")).length === n, con - 1);
    }
  });

  await buoc("đơn rời quán", "quầy thấy đã rời quán, khách thấy Đang giao", async () => {
    await di(quay, "/quay");
    const dong = quay.getByRole("region", { name: `Đơn đang làm ${don}` });
    await thay(dong, tien(tong), `đơn đang làm ${don}`);
    await dong.getByRole("button", { name: `Rời quán đơn ${don}` }).click();
    await thay(quay.getByRole("status").filter({ hasText: "rời quán" }), `Đơn ${don} đã rời quán.`, "trang quầy");
    await thay(dong, "Đang giao", `đơn đang làm ${don}`);
    await di(khach, "/khach/don");
    await thay(theDon(), "Đang giao", "trang đơn của khách");
  });

  await buoc("giao xong, thu tiền mặt ở Vận hành", `phải thu ${tien(tong)}, khách thấy đơn đã xong`, async () => {
    await di(quay, "/chu-quan/van-hanh");
    await vungViec(quay).getByRole("button", { name: `Giao xong, thu tiền đơn ${don}`, exact: true }).click();
    const ngan = quay.getByRole("dialog", { name: `Đơn ${don} · giao xong` });
    await thay(ngan, `Phải thu ${tien(tong)}`, "ngăn giao xong");
    await ngan.getByRole("button", { name: "Tất cả tiền mặt" }).click();
    await ngan.getByRole("button", { name: "Xác nhận đã thu" }).click();
    await ngan.waitFor({ state: "detached" });
    await thay(vungViec(quay), `Đã giao xong đơn ${don}, hoá đơn ${tien(tong)}`, "Việc tiếp theo");
    await di(khach, "/khach/don");
    await thay(theDon(), /Hoàn tất|Đã giao/, "trang đơn của khách");
    await thay(theDon(), tien(tong), "trang đơn của khách");
  });
  chung.tienMat += tong;
  chung.donLe += tong;
}
