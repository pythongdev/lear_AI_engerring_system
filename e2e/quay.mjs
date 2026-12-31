// Việc của quầy mà hơn một luồng cùng làm: ở trang Vận hành, đưa một bàn từ lúc bếp chưa làm tới lúc thu xong tiền.
import { bang, khongThay, thay, tien } from "./khung.mjs";

export const vungViec = (quay) => quay.getByRole("region", { name: "Việc tiếp theo" });
// Từ VDB-08 (ADR-188 điểm 2) mọi việc của một bàn bấm ở thẻ bàn; "Việc tiếp theo" chỉ còn đơn không có thẻ (giao đi, đến lấy).
export const vungBan = (quay) => quay.getByRole("region", { name: "Từng bàn" });
// Bàn chưa ra món nào thì thẻ mang tên "Bàn 01 · sắp phục vụ".
export const theBan = (quay, ban) => vungBan(quay).getByRole("group", { name: new RegExp(`^${ban}( · sắp phục vụ)?$`) });

/** Ngăn Bắt đầu phục vụ: đúng các nhóm việc bếp đang chờ, bấm Xong từng nhóm, rồi mở ngăn chọn số đem ra. */
export async function bepXongCaBan(quay, ban, nhomCho) {
  await theBan(quay, ban).getByRole("button", { name: `Bắt đầu phục vụ ${ban}` }).click();
  const ngan = quay.getByRole("dialog", { name: `${ban} · bắt đầu phục vụ` });
  for (const nhom of nhomCho) {
    const nut = ngan.getByRole("button", { name: `Bếp xong ${nhom}`, exact: true });
    await nut.click();
    await thay(ngan.getByRole("status", { name: "Kết quả bếp làm xong" }), `Đã ghi bếp làm xong ${nhom.replace(" · ", " (")})`, "ngăn Bắt đầu phục vụ");
    await nut.waitFor({ state: "detached" });
  }
  await thay(ngan, "Bếp không còn việc chờ của bàn này.", "ngăn Bắt đầu phục vụ");
  await ngan.getByRole("button", { name: /^Đem ra / }).first().click();
}

/** Ngăn chọn số: chọn mỗi thứ đúng số trong `so` rồi ghi. */
export async function demRaChon(quay, ban, so) {
  const ngan = quay.getByRole("dialog", { name: `${ban} · chọn số đem ra` });
  for (const [ten, n] of Object.entries(so)) {
    await ngan.getByRole("group", { name: `${ten}: số đem ra`, exact: true }).getByRole("button", { name: String(n), exact: true }).click();
  }
  const tong = Object.values(so).reduce((a, b) => a + b, 0);
  await ngan.getByRole("button", { name: `Đem ra ${tong} cái`, exact: true }).click();
  await ngan.waitFor({ state: "detached" });
  await thay(quay.getByRole("status", { name: "Kết quả đem ra" }), `Đã ghi đem ra ${tong} cái cho ${ban}`, "trang Vận hành");
}

/** Tính tiền → Thu tiền bằng một cách trả; số phải thu kiểm ở cả câu báo, ngăn thu và câu xác nhận. */
export async function tinhVaThu(quay, ban, soTien, cachTra) {
  const vung = vungBan(quay);
  const ketQua = vung.getByRole("status", { name: "Kết quả thu tiền" });
  await vung.getByRole("button", { name: `Tính tiền ${ban}`, exact: true }).click();
  await thay(ketQua, `${ban} chờ thanh toán: phải thu ${tien(soTien)}.`, "câu báo tính tiền");
  await vung.getByRole("button", { name: `Thu tiền ${ban}`, exact: true }).click();
  const ngan = quay.getByRole("dialog", { name: `${ban} · thu tiền` });
  await thay(ngan, `Phải thu ${tien(soTien)}`, "ngăn thu tiền");
  await khongThay(ngan, "còn món chưa ra", "ngăn thu tiền");
  await ngan.getByRole("button", { name: cachTra === "cash" ? "Tất cả tiền mặt" : "Tất cả chuyển khoản" }).click();
  await bang(ngan.getByLabel(cachTra === "cash" ? "Tiền mặt (đồng)" : "Chuyển khoản (đồng)"), String(soTien), "ô tiền");
  await ngan.getByRole("button", { name: "Xác nhận đã thu" }).click();
  await ngan.waitFor({ state: "detached" });
  await thay(ketQua, `Đã thu ${tien(soTien)} và đóng ${ban}. Bàn đang chờ dọn.`, "câu báo thu tiền");
}
