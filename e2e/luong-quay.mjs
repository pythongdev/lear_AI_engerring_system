// Luồng 3: bán tại quầy (quầy gọi món hộ bàn, khách chuyển khoản) rồi đóng ngày — khai tiền đầu két, đếm két, chủ quán ký.
// Chưa có màn khai, đếm, ký két, nên ba việc ấy gọi cửa API bằng phiên đăng nhập; kết quả kiểm ở trang Tổng kết.
import { buoc, dangNhap, di, dung, giaBanhThit, GIA, goiApi, moTrang, thay, tien } from "./khung.mjs";
import { bepXongCaBan, demRaChon, theBan, tinhVaThu } from "./quay.mjs";

const BAN = "Bàn 02";
const DAU_KET = 500_000;
// Trang Tổng kết ghi "21.000 đ" (có cách), trang bán ghi "21.000đ".
const tienSo = (so) => new RegExp(`^${new Intl.NumberFormat("vi-VN").format(so).replaceAll(".", "\\.")}\\s?đ$`);

export async function luongQuay(chung) {
  const tong = 2 * giaBanhThit() + GIA.gio;
  const quay = chung.quay;
  const chu = await moTrang("chu-quan");

  await buoc("quầy gọi 2 bánh cuốn thịt và 1 giò cho bàn 2", `gửi được, tổng ${tien(tong)}`, async () => {
    await di(quay, "/quay/goi-mon");
    await quay.waitForLoadState("domcontentloaded");
    await quay.getByRole("combobox", { name: /^Bàn/ }).selectOption({ label: "2" });
    for (let i = 0; i < 2; i++) await quay.getByRole("button", { name: "Thêm Bánh cuốn", exact: true }).click();
    await quay.getByRole("button", { name: "Thêm Giò bán rời", exact: true }).click();
    await quay.getByRole("button", { name: "Gửi lượt gọi" }).click();
    await thay(quay.getByRole("status").filter({ hasText: "Đã gửi lượt gọi" }), `Đã gửi lượt gọi 2 · tổng ${tien(tong)}`, "màn gọi món");
  });

  await buoc("bếp làm xong và đem ra cả bàn", "bàn thành Đủ món", async () => {
    await di(quay, "/chu-quan/van-hanh");
    await bepXongCaBan(quay, BAN, ["2 Thịt · Tráng bánh", "2 Thịt · Gấp bánh", "1 Giò · Gấp bánh", "1 nước chấm · Canh"]);
    await demRaChon(quay, BAN, { "Thịt": 2, "Giò": 1, "nước chấm": 1 });
    await thay(theBan(quay, BAN), "Đủ món", "thẻ bàn");
  });

  await buoc("tính tiền và thu chuyển khoản", `thu đúng ${tien(tong)}, đóng bàn`, () => tinhVaThu(quay, BAN, tong, "transfer"));
  chung.phienBan += tong;

  const doanhThu = chung.phienBan + chung.donLe;
  const ngay = await buoc("đóng ngày: khai đầu két, đếm két, chủ quán ký", `két phải có ${tien(chung.tienMat)} tiền bán mặt, không lệch`, async () => {
    const xap = (so) => ({ lines: [{ denomination_vnd: 1000, amount_vnd: so }] });
    const dauKet = await goiApi(quay, "POST", "/opening-floats", xap(DAU_KET));
    dung(dauKet.status === 201, "khai tiền đầu két 201", dauKet);
    const dem = await goiApi(quay, "POST", "/cash-counts", xap(DAU_KET + chung.tienMat));
    dung(dem.status === 201, "đếm két 201", dem);
    const ngayBan = dem.body.sale_date;
    await dangNhap(chu, "chu@quan.test", "chuquan123", { toi: "/chu-quan/hom-nay" });
    const so = await goiApi(chu, "GET", `/sale-days/${ngayBan}/cash-reconciliation`);
    dung(so.status === 200 && so.body.expected_vnd === chung.tienMat && so.body.opening_float_vnd === DAU_KET && so.body.gap_vnd === 0,
      `tiền mặt bán ${chung.tienMat}, đầu két ${DAU_KET}, lệch 0`, so);
    const ky = await goiApi(chu, "POST", `/sale-days/${ngayBan}/reconciliation`, {});
    dung(ky.status === 201 && ky.body.gap_vnd === 0, "ký ngày 201, lệch 0", ky);
    return ngayBan;
  });

  await buoc("chủ quán xem Tổng kết ngày vừa đóng", `đã đối soát; tại bàn ${tien(chung.phienBan)}, mang đi ${tien(chung.donLe)}, tổng ${tien(doanhThu)}`, async () => {
    await di(chu, `/chu-quan/tong-ket?ngay=${ngay}`);
    const muc = chu.getByRole("region", { name: "Tiền bán và món", exact: true });
    const so = (nhan) => muc.locator("dl > div").filter({ has: chu.locator("dt", { hasText: new RegExp(`^${nhan}$`) }) }).locator("dd");
    await thay(so("Tại bàn"), tienSo(chung.phienBan), "Tiền bán · Tại bàn");
    await thay(so("Mang đi"), tienSo(chung.donLe), "Tiền bán · Mang đi");
    await thay(so("Hoàn lại"), tienSo(0), "Tiền bán · Hoàn lại");
    await thay(muc.getByRole("paragraph").first(), tienSo(doanhThu), "Tiền bán · tổng ngày");
    await thay(muc, "Đã đối soát", "mục Tiền bán và món");
    const mon = chu.getByRole("group", { name: "Món", exact: true });
    await thay(mon.getByRole("listitem").filter({ hasText: "Bánh cuốn" }), /\b9$/, "Món đã bán · Bánh cuốn");
    await thay(mon.getByRole("listitem").filter({ hasText: "Giò bán rời" }), /\b4$/, "Món đã bán · Giò bán rời");
  });
}
