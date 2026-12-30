import type { components } from "@/lib/api/schema";

// NV-15, ADR-152 điểm 6: vùng chạm 44 px đặt ở nơi dùng (vỏ trang và từng hộp thoại, vì hộp thoại nằm ngoài vỏ), không sửa
// primitive. Radio và checkbox giữ cỡ riêng, nhãn của chúng là vùng bấm.
export const vungCham = "[&_button]:min-h-11 [&_select]:min-h-11 [&_textarea]:min-h-11 [&_input:not([type=radio]):not([type=checkbox])]:min-h-11";
/** Link hành động (không nằm trong đoạn văn) cao đủ 44 px. */
export const lienKetCham = "inline-flex min-h-11 items-center";

/** Tên gọi là hai tiếng cuối; trùng tên gọi với người khác thì ghi đủ họ tên. */
export function tenGoi(p: { person_id: number; display_name: string }, moiNguoi: { person_id: number; display_name: string }[]) {
  const goi = (t: string) => t.trim().split(/\s+/).slice(-2).join(" ");
  return moiNguoi.some((x) => x.person_id !== p.person_id && goi(x.display_name).toLowerCase() === goi(p.display_name).toLowerCase()) ? p.display_name : goi(p.display_name);
}
export type HoSo = components["schemas"]["StaffProfiles"]["staff_profiles"][number];
type GhiNhan = components["schemas"]["TrainingRecords"]["training_records"][number];

// Đúng định dạng lichVietNam của components/shared/bao-nghi.tsx; NV-09 dùng ngày lịch trên máy (phiếu Claude 2026-12-06).
const lichVietNam = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" });
export const ngayVietNam = (moc: Date) => lichVietNam.format(moc);
export const ngayHien = (ngay: string | null) => ngay === null ? "Chưa nhập" : ngay.split("-").reverse().join("/");
export const gioVietNam = (moc: string) => new Date(moc).toLocaleTimeString("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

// Đếm tháng trọn theo ngày lịch, không dùng ngày tạo hay độ dài tháng trung bình.
export function daLamBaoLau(start: string | null, today: string) {
  if (start === null) return "Chưa nhập";
  const [nam, thang, ngay] = start.split("-").map(Number);
  const [namNay, thangNay, ngayNay] = today.split("-").map(Number);
  const soThang = (namNay - nam) * 12 + thangNay - thang - (ngayNay < ngay ? 1 : 0);
  if (soThang < 1) return "dưới 1 tháng";
  if (soThang < 12) return `${soThang} tháng`;
  const soNam = `${Math.floor(soThang / 12)} năm`;
  return soThang % 12 === 0 ? soNam : `${soNam} ${soThang % 12} tháng`;
}

// Backend đã xếp created_at rồi id tăng: dòng sống cuối của mỗi người thắng, kể cả rating null.
export function canDaoTao(records: GhiNhan[]) {
  const moiNhat = new Map<number, GhiNhan["rating"]>();
  for (const record of records) {
    if (record.hidden_at === null) moiNhat.set(record.trainee_person_id, record.rating);
  }
  return new Set([...moiNhat].filter(([, rating]) => rating === "not_yet").map(([id]) => id));
}
