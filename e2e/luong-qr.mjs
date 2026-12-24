// Luồng 1: khách quét QR gọi món → quầy duyệt → bếp làm → đem ra (nước chấm ra sau cùng, T-517) → tính tiền → thu tiền →
// khách gọi thêm lúc bàn chờ dọn (T-518) → dọn bàn.
import { bamDeGhi, buoc, dangNhap, di, giaBanhThit, GIA, khongThay, mat, moTrang, thay, tien } from "./khung.mjs";
import { bepXongCaBan, demRaChon, theBan, tinhVaThu, vungViec } from "./quay.mjs";

const BAN = "Bàn 01";
const CAU_CHO_DON = "Bàn vừa thanh toán xong, quán đang dọn. Muốn gọi thêm, bạn vui lòng báo nhân viên.";

async function guiBep(khach) {
  await khach.getByRole("button", { name: /^Xem lại/ }).click();
  const ngan = khach.getByRole("dialog", { name: /^Xem lại/ });
  return { ngan, nut: ngan.getByRole("button", { name: /Gửi bếp|vẫn gửi/ }) };
}

export async function luongQr(chung) {
  const tong = 3 * giaBanhThit() + GIA.gio;
  const quay = (chung.quay = await moTrang("quay"));
  const khach = await moTrang("khach-qr");

  await buoc("quầy đăng nhập tại quầy, mở Vận hành", "đang đứng quầy và trang đang nhận tín hiệu", async () => {
    await dangNhap(quay, "quay@quan.test", "quay1234", { taiQuay: true, toi: "/quay" });
    await thay(quay.locator("header").first(), "đang đứng quầy", "đầu trang quầy");
    await di(quay, "/chu-quan/van-hanh");
    await thay(quay.locator(".vh-live"), "Đang nhận tín hiệu", "đầu trang Vận hành");
  });

  const don = await buoc("khách quét QR bàn 1, gọi 3 bánh cuốn thịt và 1 giò", `gửi được, tổng ${tien(tong)}`, async () => {
    await di(khach, "/ban/1");
    await khach.waitForLoadState("networkidle");
    for (let i = 0; i < 3; i++) await khach.getByRole("button", { name: "Thêm Bánh cuốn", exact: true }).click();
    await khach.getByRole("button", { name: "Thêm Giò bán rời", exact: true }).click();
    const gio = khach.locator('[data-component="ThanhGio"]');
    await thay(gio, "4 món", "thanh giỏ");
    await thay(gio, tien(tong), "thanh giỏ");
    const { ngan, nut } = await guiBep(khach);
    await thay(ngan.locator(".xem-lai__tong"), tien(tong), "tổng tạm tính");
    const than = await bamDeGhi(khach, nut, /\/qr-codes\/1\/orders$/);
    await thay(khach.getByRole("status").filter({ hasText: "Đã gửi lượt gọi" }), `Đã gửi lượt gọi · tổng ${tien(tong)}`, "trang bàn");
    return than.sales_order_id;
  });

  await buoc("quầy duyệt đơn của bàn", "đơn hiện ở Đơn chờ duyệt đúng bàn, đúng tiền; duyệt được", async () => {
    const dong = vungViec(quay).getByRole("listitem", { name: `Đơn ${don}`, exact: true });
    await thay(dong, `${BAN} · ${tien(tong)}`, `đơn ${don}`);
    await dong.getByRole("button", { name: `Duyệt đơn ${don}` }).click();
    await thay(vungViec(quay), `Đã duyệt đơn ${don}.`, "Việc tiếp theo");
  });

  await buoc("bếp làm xong, đem ra bánh và giò, còn nước chấm", "bàn còn thiếu đúng 1 nước chấm", async () => {
    await bepXongCaBan(quay, BAN, ["3 Thịt · Tráng bánh", "3 Thịt · Gấp bánh", "1 Giò · Gấp bánh", "1 nước chấm · Canh"]);
    await demRaChon(quay, BAN, { "Thịt": 3, "Giò": 1 });
    const dong = vungViec(quay).getByRole("listitem", { name: "Bàn đang phục vụ" }).getByRole("listitem", { name: BAN, exact: true });
    await thay(dong, `${BAN} · còn thiếu 1`, "nhóm Bàn đang phục vụ");
    await thay(dong, "chưa đem ra: 1 nước chấm", "nhóm Bàn đang phục vụ");
  });

  await buoc("đem ra nước chấm", `bàn thành Đủ món, dòng thu tiền ghi ${tien(tong)} và không còn báo món chưa ra`, async () => {
    await vungViec(quay).getByRole("button", { name: `Đem ra 1 cái cho ${BAN}: 1 nước chấm`, exact: true }).click();
    await thay(theBan(quay, BAN), "Đủ món", "thẻ bàn");
    await khongThay(theBan(quay, BAN), "còn thiếu", "thẻ bàn");
    const dong = vungViec(quay).getByRole("listitem", { name: "Thu tiền" }).getByRole("listitem", { name: BAN, exact: true });
    await thay(dong, `tiền đơn ${tien(tong)}`, "nhóm Thu tiền");
    await thay(dong, "Đủ món 5 cái · chưa tính tiền", "nhóm Thu tiền");
  });

  await buoc("tính tiền và thu tiền mặt", `thu đúng ${tien(tong)}, đóng bàn`, () => tinhVaThu(quay, BAN, tong, "cash"));
  chung.tienMat += tong;
  chung.phienBan += tong;

  await buoc("khách gọi thêm khi bàn chờ dọn", "khách thấy câu bảo báo nhân viên, giỏ giữ nguyên món", async () => {
    await di(khach, "/ban/1");
    await khach.waitForLoadState("networkidle");
    await khach.getByRole("button", { name: "Thêm Giò bán rời", exact: true }).click();
    const { nut } = await guiBep(khach);
    await nut.click();
    await thay(khach.locator("p.qr-loi-gui"), CAU_CHO_DON, "lời báo trên trang bàn");
    await thay(khach.locator('[data-component="ThanhGio"]'), "1 món", "thanh giỏ");
  });

  await buoc("quầy dọn bàn", "bàn trống lại, hết thẻ bàn", async () => {
    await vungViec(quay).getByRole("button", { name: `Đã dọn ${BAN}`, exact: true }).click();
    await thay(vungViec(quay), `${BAN} đã dọn, bàn trống lại.`, "Việc tiếp theo");
    await mat(theBan(quay, BAN), `thẻ ${BAN}`);
  });
}
