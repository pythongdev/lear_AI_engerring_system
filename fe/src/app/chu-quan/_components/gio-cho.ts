// VDB-01 (ADR-188 điểm 9): khoảng chờ đọc được, tính từ `read_at` backend trả chứ không từ đồng hồ máy. Dưới 60 phút ghi phút (kể
// cả khi qua nửa đêm), trong ngày ghi giờ, khác ngày theo lịch Việt Nam ghi số ngày.
const PHUT = 60_000;
const lichVN = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" });
const gioVN = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/** Ngày lịch Việt Nam `YYYY-MM-DD` của một mốc, cùng hình với `sale_date` nên so được bằng chuỗi. */
export const ngayLich = (moc: string) => lichVN.format(new Date(moc));
export const ngayThang = (moc: string) => { const [, thang, ngay] = ngayLich(moc).split("-"); return `${ngay}/${thang}`; };
const soNgay = (moc: string) => Date.parse(ngayLich(moc)) / 86_400_000;

export const phutTu = (moc: string, readAt: string) => Math.max(0, Math.floor((Date.parse(readAt) - Date.parse(moc)) / PHUT));
/** Số ngày lịch Việt Nam giữa hai mốc; 0 khi chưa đủ 60 phút để 23:50 → 00:10 vẫn đọc là 20 phút. */
const ngayQua = (moc: string, readAt: string) => phutTu(moc, readAt) < 60 ? 0 : soNgay(readAt) - soNgay(moc);

export function choBaoLau(moc: string, readAt: string) {
  const m = phutTu(moc, readAt), ngay = ngayQua(moc, readAt);
  if (ngay > 0) return `${ngay} ngày`;
  return m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ${m % 60 ? ` ${m % 60} phút` : ""}`;
}
export function cauMoBan(moc: string, readAt: string) {
  const gio = gioVN.format(new Date(moc)), lau = choBaoLau(moc, readAt);
  if (ngayQua(moc, readAt) === 0) return `Gọi lúc ${gio} · ${lau} trước`;
  return `Mở ${ngayThang(moc)} lúc ${gio}, ${lau} trước`;
}
