// Việc của quầy và của chủ quán trên trang Vận hành, dùng chung giữa các kịch bản.
import { vungBan, vungViec } from "../../../../../e2e/quay.mjs";
import { dangNhap, di, dung, mat, moTrang, thay } from "./kich-ban.mjs";

export { vungBan, vungViec };
export const tenBan = (so) => `Bàn ${String(so).padStart(2, "0")}`;
export const the = (quay, so) => vungBan(quay).getByRole("group", { name: new RegExp(`^${tenBan(so)}( · sắp phục vụ)?$`) });
export const ngan = (trang) => trang.getByRole("dialog");
export const ketQuaTien = (quay) => vungBan(quay).getByRole("status", { name: "Kết quả thu tiền" });
export const nut = (vung, ten) => vung.getByRole("button", { name: ten, exact: typeof ten === "string" });

/** Nút Đóng ở chân ngăn; dấu × trên đầu ngăn cũng mang tên Đóng nên lấy nút sau cùng. */
export async function dongNgan(hop) {
  await nut(hop, "Đóng").last().click();
  await hop.waitFor({ state: "detached" });
}

export async function vaoVanHanh(trang) {
  await di(trang, "/chu-quan/van-hanh");
  await thay(trang.locator(".vh-live"), "Đang nhận tín hiệu", "đầu trang Vận hành");
}
export async function moQuay({ taiQuay = true } = {}) {
  const quay = await moTrang("quay");
  await dangNhap(quay, "quay@quan.test", "quay1234", { taiQuay, toi: "/quay" });
  await vaoVanHanh(quay);
  return quay;
}
export async function moChu(duong = "/chu-quan/van-hanh") {
  const chu = await moTrang("chu-quan");
  await dangNhap(chu, "chu@quan.test", "chuquan123", { toi: "/chu-quan/hom-nay" });
  if (duong === "/chu-quan/van-hanh") await vaoVanHanh(chu);
  else if (duong !== "/chu-quan/hom-nay") await di(chu, duong);
  return chu;
}

/** Khối gập của Hôm nay, Tổng kết: mở ra nếu đang ẩn. */
export async function moKhoi(trang, ten) {
  const khoi = trang.getByRole("region", { name: ten, exact: true });
  await khoi.waitFor();
  const hien = nut(khoi, `Hiện ${ten}`);
  if (await hien.count()) await hien.click();
  await nut(khoi, `Ẩn ${ten}`).waitFor();
  return khoi;
}

export async function duyet(quay, so, luot = 1) {
  const ten = `lượt ${luot} của ${tenBan(so)}`;
  await nut(the(quay, so), `Duyệt ${ten}`).click();
  await thay(the(quay, so).getByRole("status", { name: `Kết quả ở ${tenBan(so)}` }), `Đã duyệt ${ten}.`, `thẻ ${tenBan(so)}`);
}
/** Bắt đầu phục vụ, hay Báo bếp xong khi bàn đã ra một phần: bấm Xong từng dòng tới hết rồi đóng ngăn. */
export async function bepXong(quay, so) {
  await nut(the(quay, so), new RegExp(`^(Bắt đầu phục vụ|Báo bếp xong) ${tenBan(so)}$`)).click();
  const hop = ngan(quay), cho = hop.getByRole("button", { name: /^Bếp xong / });
  await cho.first().waitFor();
  for (let con = await cho.count(); con > 0; con = await cho.count()) {
    const ten = await cho.first().getAttribute("aria-label");
    await cho.first().click();
    await nut(hop, ten).waitFor({ state: "detached" });
  }
  await thay(hop, "Bếp không còn việc chờ của bàn này.", "ngăn báo bếp xong");
  await dongNgan(hop);
}
/** Nút Đem ra trên thẻ: đem ra mọi thứ bếp đã xong. `so_cai` là số phải thấy trên nút. */
export async function demRa(quay, so, so_cai) {
  const n = nut(the(quay, so), new RegExp(`^Đem ra \\d+ cái cho ${tenBan(so)}`));
  await thay(n, so_cai ? `Đem ra ${so_cai}` : /^Đem ra \d+$/, "nút Đem ra");
  await n.click();
  await thay(quay.getByRole("status", { name: "Kết quả đem ra" }), `cho ${tenBan(so)}`, "trang Vận hành");
  await n.waitFor({ state: "detached" });
}
/** "Quầy phục vụ xong một lượt" trong các bảng: duyệt, báo bếp xong, đem ra. */
export async function phucVuXong(quay, so, { luot = 1 } = {}) {
  await duyet(quay, so, luot);
  await bepXong(quay, so);
  await demRa(quay, so);
}
export async function tinhTien(quay, so, tien) {
  await nut(the(quay, so), `Tính tiền ${tenBan(so)}`).click();
  await thay(ketQuaTien(quay), `${tenBan(so)} chờ thanh toán: phải thu ${tien}.`, "câu báo tính tiền");
}
export async function moThuTien(quay, so, tien) {
  await nut(the(quay, so), `Thu tiền ${tenBan(so)}`).click();
  const hop = quay.getByRole("dialog", { name: `${tenBan(so)} · thu tiền` });
  await thay(hop, `Phải thu ${tien}`, "ngăn Thu tiền");
  return hop;
}
export async function thuTien(quay, so, tien, cach = "Tất cả tiền mặt") {
  const hop = await moThuTien(quay, so, tien);
  await nut(hop, cach).click();
  await nut(hop, "Xác nhận đã thu").click();
  await hop.waitFor({ state: "detached" });
  await thay(ketQuaTien(quay), `Đã thu ${tien} và đóng ${tenBan(so)}. Bàn đang chờ dọn.`, "câu báo thu tiền");
}
export async function daDon(quay, so) {
  await nut(the(quay, so), `Đã dọn ${tenBan(so)}`).click();
  await thay(ketQuaTien(quay), `${tenBan(so)} đã dọn, bàn trống lại.`, "câu báo dọn bàn");
}
/** Mở Việc khác của một bàn rồi chọn một việc. */
export async function viecKhac(quay, so, viec) {
  await nut(the(quay, so), `Việc khác của ${tenBan(so)}`).click();
  const hop = quay.getByRole("dialog", { name: `${tenBan(so)} · việc khác` });
  await hop.getByRole("button", { name: new RegExp(`^${viec}`) }).click();
}

/** Khối Nhận xét hôm nay: mục của một bàn, và cách ghi một ghi chú. */
export const nhanXet = (trang, so) => trang.getByRole("region", { name: "Nhận xét hôm nay" }).getByRole("group", { name: new RegExp(`^Nhận xét ${tenBan(so)} `) });
export async function ghiChu(quay, so, chu) {
  await nut(nhanXet(quay, so), `Ghi chú cho ${tenBan(so)}`).click();
  const hop = quay.getByRole("dialog", { name: `${tenBan(so)} · ghi chú` });
  await hop.getByLabel(`Ghi chú cho ${tenBan(so)}`).fill(chu);
  await nut(hop, "Gửi ghi chú").click();
  await hop.waitFor({ state: "detached" });
  await thay(nhanXet(quay, so).getByRole("list", { name: "Ghi chú của quán" }), chu, `nhận xét ${tenBan(so)}`);
}
/** Mở ngăn Gọi hộ khách mới, chọn bàn trống và món. `mon` như chon() của khách. Trả ngăn, chưa gửi. */
export async function moGoiHo(quay, so, mon) {
  await nut(quay, "Gọi hộ khách mới").click();
  const hop = quay.getByRole("dialog", { name: "Gọi hộ khách mới" });
  await thay(hop, "Xuống bếp luôn, không cần duyệt lại.", "ngăn Gọi hộ");
  await nut(hop, `Bàn ${so}`).or(nut(hop, tenBan(so))).first().click();
  for (const ten of mon) await nut(hop, `Thêm ${ten}`).click();
  return hop;
}

// ---- đơn web ----
export const donCho = (quay, don) => vungViec(quay).getByRole("listitem", { name: "Đơn chờ duyệt", exact: true }).getByRole("listitem", { name: `Đơn ${don}`, exact: true });
export const donLam = (quay, don) => vungViec(quay).getByRole("listitem", { name: "Đơn đang làm", exact: true }).getByRole("listitem", { name: `Đơn ${don}`, exact: true });
export const canGoi = (quay, don) => vungViec(quay).getByRole("listitem", { name: "Cần gọi lại", exact: true }).getByRole("listitem", { name: `Đơn ${don}`, exact: true });
export async function duyetDon(quay, don) {
  await nut(donCho(quay, don), `Duyệt đơn ${don}`).click();
  await thay(vungViec(quay), `Đã duyệt đơn ${don}.`, "khối Việc tiếp theo");
}
/** Bếp làm xong đơn web: trang Vận hành chưa có chỗ ghi, nên bấm mẻ ở /quay/san-xuat tới hết rồi quay về. */
export async function bepXongDonWeb(quay) {
  await di(quay, "/quay/san-xuat");
  const me = quay.getByRole("button", { name: /^Bấm mẻ / });
  await me.first().waitFor();
  const dau = await me.count();
  for (let con = dau; con > 0; con--) {
    await me.first().click();
    const hop = quay.getByRole("dialog", { name: /^Bấm mẻ / });
    for (const o of await hop.getByRole("checkbox").all()) await o.check();
    await nut(hop, "Ghi mẻ").click();
    await hop.waitFor({ state: "detached" });
    await quay.waitForFunction((n) => [...document.querySelectorAll("button")].filter((b) => b.textContent.startsWith("Bấm mẻ ")).length === n, con - 1);
  }
  dung((await me.count()) === 0, "không còn nút Bấm mẻ nào", `${await me.count()} nút`);
  await vaoVanHanh(quay);
}
export const nutViec = (quay, don, viec) => nut(donLam(quay, don), `${viec} đơn ${don}`);
/** Bấm một việc của đơn đang làm rồi chờ câu báo ở đầu khối Việc tiếp theo. */
export async function viecDon(quay, don, viec, bao) {
  await nutViec(quay, don, viec).click();
  await thay(vungViec(quay), bao, "khối Việc tiếp theo");
}
/** Huỷ một đơn đang làm: `canhBao` là câu máy phải nói trước khi bấm Huỷ đơn này. */
export async function huyDon(quay, don, ...canhBao) {
  await nutViec(quay, don, "Huỷ").click();
  const hop = quay.getByRole("dialog", { name: `Huỷ đơn ${don}?` });
  for (const cau of canhBao) await thay(hop, cau, "ngăn Huỷ đơn");
  await nut(hop, "Huỷ đơn này").click();
  await hop.waitFor({ state: "detached" });
  await thay(canGoi(quay, don), `Đơn ${don}`, "nhóm Cần gọi lại");
}
/** Ở nhóm Cần gọi lại: bấm Đã gọi rồi chọn kết quả; đơn phải rời danh sách. */
export async function daGoi(quay, don, ketQua = "Nói được với khách") {
  await nut(canGoi(quay, don), `Đã gọi đơn ${don}`).click();
  await nut(ngan(quay), ketQua).click();
  await thay(vungViec(quay), `Đã ghi cuộc gọi cho đơn ${don}: ${ketQua.toLowerCase()}.`, "khối Việc tiếp theo");
  await mat(canGoi(quay, don), `đơn ${don} ở nhóm Cần gọi lại`);
}
/** Trao đơn đến lấy hay giao xong đơn giao, thu đủ bằng tiền mặt. */
export async function thuDon(quay, don, tien, viec) {
  await nutViec(quay, don, viec).click();
  const hop = ngan(quay);
  await thay(hop, `Phải thu ${tien}`, "ngăn thu tiền của đơn");
  await nut(hop, "Tất cả tiền mặt").click();
  await nut(hop, "Xác nhận đã thu").click();
  await hop.waitFor({ state: "detached" });
}
