// Ba luồng bán trên một môi trường dựng sẵn (T-540). Đừng chạy thẳng: ./scripts/e2e.sh dựng database, backend và
// frontend riêng rồi gọi file này. Ba luồng chung một ngày bán, nên luồng 3 đóng ngày phải chạy sau cùng.
import { chayCacLuong } from "./khung.mjs";
import { luongGiao } from "./luong-giao.mjs";
import { luongQr } from "./luong-qr.mjs";
import { luongQuay } from "./luong-quay.mjs";

// Số tiền cộng dồn qua các luồng; luồng 3 đối với két và Tổng kết.
const chung = { quay: null, tienMat: 0, phienBan: 0, donLe: 0 };

await chayCacLuong([
  { ten: "1 — khách quét QR gọi món tới lúc quầy thu tiền", chay: () => luongQr(chung) },
  { ten: "2 — đơn web giao tận nơi", chay: () => luongGiao(chung) },
  { ten: "3 — bán tại quầy rồi đóng ngày", chay: () => luongQuay(chung) },
]);
