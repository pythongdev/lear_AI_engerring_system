// Chữ cho từng lời từ chối của các cửa tài khoản — chọn theo `code`, không theo status (01-khung-fe.md §3.1).
import type { ApiFailure, ErrorCode } from "@/lib/api/client";

const CHU: Partial<Record<ErrorCode, string>> = {
  google_identity_taken: "Google này đã được gắn với tài khoản khác. Hãy kiểm tra lại tài khoản.",
  google_email_mismatch: "Hãy dùng Google có cùng Gmail đã xác nhận của tài khoản này.",
  work_access_required: "Tài khoản Google này chưa được cấp quyền làm việc. Bỏ chọn đăng nhập tại quầy để dùng như khách.",
  account_not_active: "Tài khoản làm việc chưa hoạt động hoặc đã bị khoá. Hãy liên hệ chủ quán.",
  google_login_disabled: "Đăng nhập bằng Google chưa sẵn sàng. Vui lòng thử lại sau.",
  google_token_invalid: "Chưa đăng nhập được bằng Google. Vui lòng thử lại.",
  no_pending_email: "Tài khoản không có Gmail đang chờ xác nhận.",
  verification_invalid: "Link xác nhận không còn dùng được. Đăng nhập rồi bấm Gửi lại thư xác nhận.",
  verification_rate_limited: "Đã gửi nhiều lần, thử lại sau một giờ.",
  login_failed: "Sai số điện thoại, Gmail hoặc mật khẩu.",
  identifier_invalid: "Số điện thoại hoặc Gmail chưa đúng dạng.",
  contact_required: "Nhập số điện thoại hoặc Gmail.",
  phone_taken: "Số điện thoại này đã có người dùng.",
  invalid_credentials: "Sai tên đăng nhập hoặc mật khẩu.",
  login_temporarily_blocked: "Đăng nhập sai 5 lần liền — tài khoản tạm khoá 15 phút, thử lại sau.",
  username_taken: "Tên đăng nhập này đã có người dùng.",
  email_taken: "Gmail này đã gắn với một tài khoản khác.",
  password_too_short: "Mật khẩu cần ít nhất 8 ký tự.",
  reset_token_invalid: "Mã đặt lại sai, đã dùng rồi, hoặc đã quá 30 phút. Xin mã mới.",
  unauthenticated: "Phiên đăng nhập đã hết. Đăng nhập lại.",
  cross_origin_write: "Yêu cầu không đến từ trang của quán nên bị chặn.",
  invalid_request: "Thông tin chưa hợp lệ — kiểm tra lại các ô.",
};

/** Lời bày cho người dùng. `no_response` của lệnh ghi là *chưa rõ kết quả*, không phải thất bại (ADR-102 điểm 2). */
export function loiTaiKhoan(failure: ApiFailure, rieng: Partial<Record<ErrorCode, string>> = {}): string {
  if (failure.kind === "no_response") {
    return "Không nối được máy chủ — chưa rõ yêu cầu đã tới chưa. Kiểm tra lại trước khi bấm lần nữa.";
  }
  if (failure.kind === "rejected") {
    return rieng[failure.code] ?? CHU[failure.code] ?? `Máy chủ từ chối (${failure.code}).`;
  }
  return "Máy chủ trả lời lạ — báo cho chủ quán.";
}
