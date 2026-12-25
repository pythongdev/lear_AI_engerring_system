"use client";
// TQ3-22 (ADR-182 điểm 1–4): giờ làm, tiền công gợi ý của một ngày và mức mỗi giờ. Mọi số tiền và số phút làm là số backend trả;
// ở đây chỉ đổi cách viết và so hai mốc giờ để nói sớm hay muộn. Ghi xong chỉ làm mất hiệu lực rồi đọc lại (ADR-102 điểm 2).

import { useQuery } from "@tanstack/react-query";

import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { loiChamCong, useGhiNhanVien } from "./nhan-vien-cham-cong-du-lieu";

type K = components["schemas"];
export type CongNguoi = K["DayWagePerson"];
export type MucGio = K["HourlyRate"];

export function useGioCongNgay(ngay: string | undefined, bat = true) {
  const api = useApi();
  return useQuery<K["DayWages"], ApiFailure>({
    queryKey: ["day-wages", ngay], enabled: !!ngay && bat,
    queryFn: async () => {
      const r = await call(api.GET("/day-wages/{work_date}", { params: { path: { work_date: ngay! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

export function useMucGio() {
  const api = useApi();
  return useQuery<K["HourlyRates"], ApiFailure>({
    queryKey: ["hourly-rates"],
    queryFn: async () => {
      const r = await call(api.GET("/hourly-rates"));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

export function useGhiGioVe(attendance_day_id: number) {
  const api = useApi();
  return useGhiNhanVien("attendance-days", (body: K["AttendanceLeftAt"]) => call(api.PUT("/attendance-days/{attendance_day_id}/left-at", {
    params: { path: { attendance_day_id } }, body,
  })));
}
export function useDatMucGio() {
  const api = useApi();
  return useGhiNhanVien("hourly-rates", (body: K["HourlyRateInput"]) => call(api.POST("/hourly-rates", { body })));
}
export function useSuaMucGio(hourly_rate_id: number) {
  const api = useApi();
  return useGhiNhanVien("hourly-rates", (body: K["HourlyRateAmendment"]) => call(api.PUT("/hourly-rates/{hourly_rate_id}", {
    params: { path: { hourly_rate_id } }, body,
  })));
}
export function useBoMucGio(hourly_rate_id: number) {
  const api = useApi();
  return useGhiNhanVien("hourly-rates", (body: K["HourlyRateVoiding"]) => call(api.POST("/hourly-rates/{hourly_rate_id}/voiding", {
    params: { path: { hourly_rate_id } }, body,
  })));
}

export function loiGioVe(f: ApiFailure): string {
  if (f.kind === "rejected" && f.code === "invalid_request") {
    if (f.field === "left_at") return "Giờ về phải sau giờ đến, trong ngày làm và không ở sau bây giờ.";
    if (f.field === "reason") return "Nhập lý do, tối đa 500 ký tự.";
  }
  return loiChamCong(f);
}
export function loiMucGio(f: ApiFailure): string {
  if (f.kind !== "rejected") return loiChamCong(f);
  switch (f.code) {
    case "hourly_rate_exists": return "Ngày này đã có một mức. Hãy sửa mức ấy ở trang Nhân viên, mục Tiền công.";
    case "hourly_rate_not_found": return "Mức này đã bị bỏ hoặc không còn. Đã yêu cầu đọc lại.";
    case "invalid_request":
      if (f.field === "amount_vnd") return "Nhập số tiền là số nguyên lớn hơn 0, không quá 1 tỷ đồng.";
      if (f.field === "effective_date") return "Ngày hiệu lực chưa hợp lệ.";
      if (f.field === "reason") return "Nhập lý do, tối đa 500 ký tự.";
      return loiChamCong(f);
    default: return loiChamCong(f);
  }
}

/** Số phút backend trả → *5 giờ 48 phút*. */
export function thoiLuong(phut: number): string {
  const gio = Math.floor(phut / 60), le = phut % 60;
  return gio === 0 ? `${le} phút` : le === 0 ? `${gio} giờ` : `${gio} giờ ${le} phút`;
}
const phutCua = (moc: string) => Math.floor(Date.parse(moc) / 60_000);
/** So giờ thực với giờ hẹn theo phút đang hiện trên màn. */
export function lechDen(hen: string, thuc: string): string {
  const d = phutCua(thuc) - phutCua(hen);
  return d === 0 ? "đúng giờ" : d < 0 ? `sớm ${thoiLuong(-d)}` : `muộn ${thoiLuong(d)}`;
}
/** Làm thêm lấy số backend, vì đến sau cả giờ hẹn về thì phần thêm đếm từ lúc đến (ADR-182 điểm 4). */
export function lechVe(hen: string, thuc: string, lamThem: number | null): string {
  if (lamThem) return `làm thêm ${thoiLuong(lamThem)}`;
  const d = phutCua(thuc) - phutCua(hen);
  return d < 0 ? `sớm ${thoiLuong(-d)}` : "đúng giờ";
}

const tenThieu: Record<CongNguoi["missing"][number], string> = {
  attendance_day: "chưa tick công", arrived_at: "chưa ghi giờ đến", left_at: "chưa có giờ về", hourly_rate: "chưa đặt mức giờ",
};
export const chuThieu = (n: CongNguoi) => n.missing.map((m) => tenThieu[m]).join(", ");

/** Mức đang áp cho ngày ấy: dòng có ngày hiệu lực muộn nhất mà không sau ngày ấy; backend đã xếp mới nhất trước. */
export const mucCuaNgay = (ds: MucGio[], nguoi: number, ngay: string) =>
  ds.find((m) => m.worker_person_id === nguoi && m.voided_at === null && m.effective_date <= ngay);
