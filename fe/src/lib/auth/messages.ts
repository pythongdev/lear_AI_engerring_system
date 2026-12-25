// Chữ cho từng lời từ chối của các cửa tài khoản — chọn theo `code`, không theo status (01-khung-fe.md §3.1).
import type { ApiFailure, ErrorCode } from "@/lib/api/client";

const CHU: Partial<Record<ErrorCode, string>> = {
  google_login_disabled: "Đăng nhập bằng Google chưa sẵn sàng. Vui lòng thử lại sau.",
  google_token_invalid: "Chưa đăng nhập được bằng Google. Vui lòng thử lại.",
  account_pending: "Yêu cầu của bạn đang chờ chủ quán duyệt. Duyệt xong thì bấm lại nút Google.",
  account_not_active: "Tài khoản này đã bị khoá hoặc bị từ chối. Hãy hỏi chủ quán.",
  password_not_set: "Tài khoản này chưa có mật khẩu. Hãy đăng xuất, bấm Quên mật khẩu ở trang đăng nhập nhân viên để đặt qua Gmail.",
  google_identity_taken: "Google này đang gắn với tài khoản khác, hoặc tài khoản của bạn đã gắn một Google khác.",
  google_last_login_way: "Tài khoản chưa có mật khẩu nên gỡ Google là không còn cách vào. Hãy đăng xuất, bấm Quên mật khẩu để đặt mật khẩu trước.",
  google_not_linked: "Tài khoản này không còn gắn Google.",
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
  delivery_address_limit_reached: "Đã đủ 5 địa chỉ. Bỏ bớt một địa chỉ để thêm địa chỉ mới.",
  delivery_address_not_found: "Địa chỉ này không còn trong sổ. Đọc lại trang để xem sổ mới nhất.",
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
