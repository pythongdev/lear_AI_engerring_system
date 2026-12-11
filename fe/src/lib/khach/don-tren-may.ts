// T-403 (ADR-151 điểm 5): mã gửi của đơn web đặt thành công trên máy này, mới nhất trước, tối đa 50.
// Chỉ giữ submission_code — không tiền, không liên hệ. localStorage hỏng hay bị chặn thì coi như rỗng.
const KHOA = "don-tren-may";
export const TOI_DA_MA = 50;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function maTrenMay(): string[] {
  try {
    const ds: unknown = JSON.parse(window.localStorage.getItem(KHOA) ?? "[]");
    return Array.isArray(ds) ? ds.filter((m): m is string => typeof m === "string" && UUID.test(m)).slice(0, TOI_DA_MA) : [];
  } catch { return []; }
}

export function ghiMaTrenMay(ma: string) {
  try {
    window.localStorage.setItem(KHOA, JSON.stringify([ma, ...maTrenMay().filter((m) => m !== ma)].slice(0, TOI_DA_MA)));
  } catch { /* máy không cho ghi: bỏ qua, đơn vẫn đặt xong */ }
}

// T-464 (chủ repo 2026-12-11): khách gọi tại bàn qua QR xem lại lượt đã gọi ở /khach/don không cần đăng nhập.
// Chỉ giữ mã QR của bàn gửi lượt thành công gần nhất — tiến độ bàn đọc công khai bằng mã ấy (GET /qr-codes/{code}/progress).
const KHOA_BAN = "ban-tren-may";
export function banTrenMay(): string | null {
  try {
    const ma = window.localStorage.getItem(KHOA_BAN);
    return ma && ma.length <= 100 ? ma : null;
  } catch { return null; }
}
export function ghiBanTrenMay(ma: string) {
  try { window.localStorage.setItem(KHOA_BAN, ma); } catch { /* máy không cho ghi: bỏ qua */ }
}
