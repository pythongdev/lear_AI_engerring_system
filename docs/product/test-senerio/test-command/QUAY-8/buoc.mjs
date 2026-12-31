// Các bước ở bảng QUAY-8 của ../../03-dung-quay.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buoc, chuanBi, di, dung, khongThay, kichBan, thay } from "../chung/kich-ban.mjs";
import { moQuay } from "../chung/quay.mjs";

const TRANG = ["hom-nay", "khoan-chi", "san-pham", "menu-gia", "combo", "topping", "nhan-vien", "giao-viec", "dao-tao"];

await kichBan("QUAY-8", "Người đứng quầy thử mở trang của chủ quán", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  // Thử từng trang một: tới /quay là đúng, và trang ấy không được ghi số tiền nào của quán.
  const biDua = async (trang) => {
    await di(quay, `/chu-quan/${trang}`);
    await quay.waitForURL((u) => u.pathname === "/quay");
    await thay(quay.locator("body"), "Người đứng quầy", "trang Quầy");
    for (const chu of ["Tổng kết", "Tiền bán", "Lãi"]) await khongThay(quay.locator("main"), chu, `trang mở ra khi gõ ${trang}`);
  };

  await buoc("Quầy đang ở trang Vận hành", "không có đường dẫn nào sang Tổng kết hay Khoản chi", async () => {
    const duong = await quay.locator("a[href]").evaluateAll((ds) => ds.map((a) => a.getAttribute("href")));
    const cam = duong.filter((d) => [...TRANG, "tong-ket"].some((t) => d.startsWith(`/chu-quan/${t}`)));
    dung(cam.length === 0, "không có đường dẫn sang trang của chủ quán", cam.join(" · "));
  });
  await buoc("Quầy gõ thẳng /chu-quan/tong-ket, rồi chín trang còn lại", "máy đưa về trang Quầy, không hiện số tiền nào", async () => {
    for (const trang of ["tong-ket", ...TRANG]) await biDua(trang);
  });
});
