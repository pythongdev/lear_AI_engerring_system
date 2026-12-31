// Việc của khách, dùng chung giữa các kịch bản: mở trang bàn, chọn món, xem lại, gửi bếp, đặt đơn trên web.
import { chamThanhGio, di, mat, moTrang, thay } from "./kich-ban.mjs";

export const than = (khach) => khach.locator("main");
export const thanhGio = (khach) => khach.locator('[data-component="ThanhGio"]');
export const buaNay = (khach) => khach.getByRole("region", { name: "Bữa này" });
export const nganXemLai = (khach) => khach.getByRole("dialog", { name: /^(Xem lại|Nhận hàng)/ });

export async function vaoBan(khach, so) {
  await di(khach, `/ban/${so}`);
  await khach.waitForLoadState("networkidle");
  await thay(khach.getByRole("heading", { level: 1 }), `Bàn ${so}`, "đầu trang khách");
}
export async function moBan(so, ten = `khach-ban-${so}`) {
  const khach = await moTrang(ten);
  await vaoBan(khach, so);
  return khach;
}
export async function vaoDatMon(khach) {
  await di(khach, "/dat-mon");
  await khach.waitForLoadState("networkidle");
  await khach.getByRole("button", { name: "Thêm Bánh cuốn", exact: true }).waitFor();
}
export async function moDatMon(ten = "khach-web") {
  const khach = await moTrang(ten);
  await vaoDatMon(khach);
  return khach;
}

/** Chọn món. `mon`: tên trên nút, combo thì kèm chữ combo, ví dụ { "combo Suất giò": 1, "Bánh cuốn": 2 }. `canh`: { "Ít rau": 1 }. */
export async function chon(khach, mon, canh = {}) {
  for (const [ten, n] of Object.entries(mon)) for (let i = 0; i < n; i++) await khach.getByRole("button", { name: `Thêm ${ten}`, exact: true }).click();
  for (const [rau, n] of Object.entries(canh)) {
    for (let i = 0; i < n; i++) await khach.getByRole("button", { name: `Thêm canh ${rau}`, exact: true }).click();
    await thay(khach.getByRole("status", { name: `Số bát canh ${rau}` }), String(n), `số bát canh ${rau}`);
  }
}
/** Mở ngăn Xem lại; có `tong` thì kiểm Tổng tạm tính. */
export async function xemLai(khach, tong) {
  await mat(khach.locator(".xem-lai"), "ngăn Xem lại lần trước"); // ngăn còn đang trượt xuống thì chưa mở lại được
  await chamThanhGio(khach);
  const ngan = nganXemLai(khach);
  await ngan.waitFor();
  if (tong) await thay(ngan.locator(".xem-lai__tong"), tong, "Tổng tạm tính");
  return ngan;
}
export const nutGuiBep = (ngan) => ngan.getByRole("button", { name: /Gửi bếp|vẫn gửi|Gửi lại/ });

/** Khách ở bàn chọn món, xem lại, gửi; chờ tới khi trang ghi đã gọi đủ số lượt. */
export async function goiMon(khach, mon, canh, { tong, luot = 1 } = {}) {
  await chon(khach, mon, canh);
  const ngan = await xemLai(khach, tong);
  await nutGuiBep(ngan).click();
  await thay(buaNay(khach), `đã gọi ${luot} lượt`, "khối Bữa này");
}

/** Điền bước Nhận hàng. `nhan`: "Giao tận nơi" hay "Đến lấy". `gio`: YYYY-MM-DDTHH:MM giờ quán. */
export async function dienNhanHang(khach, { nhan = "Giao tận nơi", sdt = "0912345678", diaChi = "12 Ngõ Thử, phường Thử", gio } = {}) {
  const ngan = nganXemLai(khach);
  const tiep = ngan.getByRole("button", { name: /tiếp tục$/i });
  if (await tiep.count()) await tiep.click();
  await ngan.getByRole("radio", { name: nhan }).check();
  await ngan.getByLabel("Số điện thoại").fill(sdt);
  if (nhan === "Giao tận nơi") await ngan.getByLabel("Địa chỉ giao").fill(diaChi);
  if (gio) await ngan.getByLabel("Giờ cần hàng").fill(gio);
  return ngan;
}
export const nutDatDon = (khach) => nganXemLai(khach).getByRole("button", { name: "Đặt đơn", exact: true });
/** Bấm Đặt đơn, chờ máy tự sang trang Đơn của bạn. Trả số đơn. */
export async function guiDon(khach) {
  await nutDatDon(khach).click();
  await khach.waitForURL((u) => u.pathname === "/khach/don");
  await thay(than(khach), "Chờ xác nhận", "trang Đơn của bạn");
  return Number(new URL(khach.url()).searchParams.get("vua-dat"));
}
/** Khách đặt trọn một đơn web, dừng ở trang Đơn của bạn. Trả số đơn. */
export async function datDon(khach, mon, canh, nhanHang, tong) {
  await chon(khach, mon, canh);
  await xemLai(khach, tong);
  await dienNhanHang(khach, nhanHang);
  const don = await guiDon(khach);
  await thay(than(khach), tong, "trang Đơn của bạn");
  return don;
}
/** Giờ quán sau `phut` phút nữa, đúng dạng ô chọn giờ nhận. */
export const sauPhut = (phut) => new Date(Date.now() + phut * 60_000 + 7 * 3600_000).toISOString().slice(0, 16);
/** Giờ `gio` (HH:MM) sáng mai, giờ quán. */
export const sangMai = (gio) => `${sauPhut(24 * 60).slice(0, 10)}T${gio}`;
