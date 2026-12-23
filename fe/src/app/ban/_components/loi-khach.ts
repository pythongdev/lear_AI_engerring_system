import { loiCombo } from "@/components/shared/bo-soan-mon";
import type { ApiFailure } from "@/lib/api/client";
import { SHOP_HOTLINE } from "@/lib/seo";

export const CAU_TAM_DUNG = `Quán đang tạm dừng nhận đơn. Bạn vui lòng quay lại sau ít phút hoặc gọi hotline ${SHOP_HOTLINE} để đặt.`;
export const CAU_MAT_KET_NOI = `Quán tạm chưa nhận đơn qua web. Bạn vui lòng gọi hotline ${SHOP_HOTLINE} để đặt.`;
export const CAU_NGOAI_GIO = "Đơn chưa được gửi. Quán mở cửa 6h–11h sáng";
export const QUET_LAI = "Bạn vui lòng quét lại mã trên bàn.";
// T-518: bàn vừa thu tiền, chờ dọn — khách không có gì để sửa trong phiếu, chỉ còn cách báo nhân viên.
const CAU_BAN_CHO_DON = "Bàn vừa thanh toán xong, quán đang dọn. Muốn gọi thêm, bạn vui lòng báo nhân viên.";
export function loiKhach(f: ApiFailure) {
  if (f.kind !== "rejected") return "Chưa xác nhận được kết quả. Bạn có thể bấm Gửi lại.";
  switch (f.code) {
    case "order_intake_paused": return CAU_TAM_DUNG;
    case "outside_selling_hours": return CAU_NGOAI_GIO;
    case "shop_not_seeing_orders": return CAU_MAT_KET_NOI;
    case "qr_code_not_current": return QUET_LAI;
    case "dining_table_needs_cleaning": return CAU_BAN_CHO_DON;
    default: return loiCombo(f.code) ?? "Chưa gửi được phiếu. Bạn vui lòng kiểm tra lại thông tin.";
  }
}
// T-522: lời cho cửa chấm sao (POST /table-session-ratings), cùng khuôn theo code với loiKhach; chữ của phiếu gọi món không hợp ở đây.
export const CAU_HET_HAN_CHAM = "Đã hết hạn chấm cho bữa này — quán nhận sao tới hết ngày bán của bữa ăn.";
export function loiChamSao(f: ApiFailure) {
  if (f.kind !== "rejected") return "Chưa rõ quán đã nhận sao của bạn chưa. Bạn có thể bấm lại sao để gửi lại.";
  switch (f.code) {
    case "table_session_feedback_closed": return CAU_HET_HAN_CHAM;
    case "table_session_not_found": return `Không tìm thấy bữa ăn này. ${QUET_LAI}`;
    default: return "Chưa gửi được sao. Bạn vui lòng thử lại.";
  }
}
