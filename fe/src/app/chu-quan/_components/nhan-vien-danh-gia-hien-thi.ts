import type { KyDanhGia } from "./nhan-vien-danh-gia-du-lieu";
import { ngayHien } from "./nhan-vien-hien-thi";

export const cacKyDanhGia = [
  { url: "ngay", code: "day", ten: "Ngày" }, { url: "tuan", code: "week", ten: "Tuần" }, { url: "thang", code: "month", ten: "Tháng" },
] as const;
export const docKyDanhGia = (value: string | null) => cacKyDanhGia.find((k) => k.url === value) ?? cacKyDanhGia[1];
export const tenMucDanhGia = { good: "Tốt", ok: "Đạt", needs_work: "Cần cố gắng" } as const;
export const lucNhanVien = (value: string | number) => new Date(value).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

// Nhận ngày lịch Việt Nam từ caller, không phụ thuộc múi giờ máy hay giờ chạy test.
export function dauKyDanhGia(homNay: string, ky: KyDanhGia): string {
  if (ky === "day") return homNay;
  if (ky === "month") return homNay.slice(0, 8) + "01";
  const d = new Date(`${homNay}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d.toISOString().slice(0, 10);
}
export function kyDanhGiaHien(ky: KyDanhGia, start: string) {
  if (ky === "day") return `Ngày ${ngayHien(start)}`;
  if (ky === "month") return `Tháng ${start.slice(5, 7)}/${start.slice(0, 4)}`;
  const end = new Date(`${start}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 6);
  return `Tuần ${ngayHien(start).slice(0, 5)}–${ngayHien(end.toISOString().slice(0, 10)).slice(0, 5)}`;
}
