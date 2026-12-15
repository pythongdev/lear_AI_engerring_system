import { loiCombo } from "@/components/shared/bo-soan-mon";
import type { ApiFailure } from "@/lib/api/client";
import { SHOP_HOTLINE } from "@/lib/seo";

export const CAU_TAM_DUNG = `Quán đang tạm dừng nhận đơn. Bạn vui lòng quay lại sau ít phút hoặc gọi hotline ${SHOP_HOTLINE} để đặt.`;
export const CAU_MAT_KET_NOI = `Quán tạm chưa nhận đơn qua web. Bạn vui lòng gọi hotline ${SHOP_HOTLINE} để đặt.`;
export const CAU_NGOAI_GIO = "Đơn chưa được gửi. Quán mở cửa 6h–11h sáng";
export const QUET_LAI = "Bạn vui lòng quét lại mã trên bàn.";
// T-485 (chủ repo 2026-12-15): trình duyệt đang đăng nhập tài khoản của quán mà người ấy không ở ca quầy thì cửa gửi lượt từ
// chối not_on_counter_duty (lớp quay_hoac_khach, 02-vai-va-quyen.md) — nói rõ thay câu "kiểm tra lại thông tin" làm lạc hướng.
export const CAU_TAI_KHOAN_QUAN = "Trình duyệt đang đăng nhập tài khoản của quán nên chưa gọi món như khách được. Bạn đăng xuất hoặc mở trang bằng cửa sổ ẩn danh.";
export function loiKhach(f: ApiFailure) {
  if (f.kind !== "rejected") return "Chưa xác nhận được kết quả. Bạn có thể bấm Gửi lại.";
  switch (f.code) {
    case "order_intake_paused": return CAU_TAM_DUNG;
    case "outside_selling_hours": return CAU_NGOAI_GIO;
    case "shop_not_seeing_orders": return CAU_MAT_KET_NOI;
    case "qr_code_not_current": return QUET_LAI;
    case "not_on_counter_duty": return CAU_TAI_KHOAN_QUAN;
    default: return loiCombo(f.code) ?? "Chưa gửi được phiếu. Bạn vui lòng kiểm tra lại thông tin.";
  }
}
