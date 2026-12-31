// Vỏ của một kịch bản: đưa máy về sạch, đi các bước, báo kết quả. File buoc.mjs của mỗi kịch bản chỉ lấy đồ từ đây.
import { chayCacLuong, chuanBi } from "../../../../../e2e/khung.mjs";
import { veMaySach } from "./may.mjs";

export * from "../../../../../e2e/khung.mjs";

export async function kichBan(ma, ten, cacBuoc) {
  await chayCacLuong([{ ten: `${ma} — ${ten}`, chay: async () => {
    await chuanBi("máy sạch, chưa có khách nào", veMaySach);
    await cacBuoc();
  } }]);
}
