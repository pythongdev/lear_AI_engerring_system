"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

type K = components["schemas"];
export type OCong = K["AttendanceDay"];
/** *N ngày có công · M ô đã huỷ*: đếm ô backend trả, một người một ngày chỉ có một ô sống. */
export function chuSoCong(rows: OCong[], thang = "") {
  const song = rows.filter((o) => o.cancelled_at === null).length, huy = rows.length - song;
  return `${song} ngày có công${thang}${huy ? ` · ${huy} ô đã huỷ` : ""}`;
}
export const canDocLaiCong = (f: ApiFailure) => f.kind !== "rejected" || [
  "attendance_day_already_ticked", "attendance_day_on_leave", "attendance_day_not_live", "attendance_day_not_found", "person_not_found", "holiday_bonus_not_found",
  "hourly_rate_exists", "hourly_rate_not_found",
].includes(f.code);

export function useChamCongThang(from: string, to: string, worker_person_id: number) {
  const api = useApi();
  return useQuery<K["AttendanceDays"], ApiFailure>({ queryKey: ["attendance-days", from, to, worker_person_id], queryFn: async () => {
    const r = await call(api.GET("/attendance-days", { params: { query: { from, to, worker_person_id } } }));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}

type KhoaGhi = "staff-stations" | "attendance-days" | "staff-profiles" | "staff-payments" | "hourly-rates";
// Số backend tính từ các sổ này: ghi sổ nào thì đọc lại cả số ấy (TQ3-22, TQ3-23).
const SO_TINH_RA: Partial<Record<KhoaGhi, string[]>> = { "staff-stations": ["owner-periods"], "attendance-days": ["day-wages", "day-profit"],
  "hourly-rates": ["day-wages", "day-profit"], "staff-payments": ["day-profit"] };
// Dùng cho ba lệnh NV-10, cửa thưởng (T-563), giờ về và mức mỗi giờ (TQ3-22): phân biệt kết quả ghi với lần đọc lại, không lấy phản hồi ghi để vá cache.
export function useGhiNhanVien<B, R>(key: KhoaGhi, gui: (body: B) => Promise<ApiResult<R>>) {
  const qc = useQueryClient();
  const khoa = [key, ...SO_TINH_RA[key] ?? []];
  return useMutation({ retry: false, mutationFn: async (body: B) => {
    const ketQua = await gui(body);
    let daDocLai = true;
    if (ketQua.ok || canDocLaiCong(ketQua.failure)) {
      try { await qc.invalidateQueries({ predicate: (q) => khoa.includes(String(q.queryKey[0])) }, { throwOnError: true }); }
      catch { daDocLai = false; } // Lỗi đọc không biến một lệnh đã ghi thành lệnh thất bại.
    }
    return { ketQua, daDocLai };
  } });
}
export function useTickCong() {
  const api = useApi();
  return useGhiNhanVien("attendance-days", (body: K["CreateAttendanceDay"]) => call(api.POST("/attendance-days", { body })));
}
export function useHuyCong(attendance_day_id: number) {
  const api = useApi();
  return useGhiNhanVien("attendance-days", (body: K["CancelAttendanceDay"]) => call(api.POST("/attendance-days/{attendance_day_id}/cancellation", {
    params: { path: { attendance_day_id } }, body,
  })));
}
export function loiChamCong(f: ApiFailure, doc = false): string {
  if (f.kind !== "rejected") return doc ? "Chưa đọc được chấm công. Hãy đọc lại để kiểm tra."
    : "Chưa rõ kết quả. Đã yêu cầu đọc lại để kiểm tra; không gửi lại lúc này.";
  switch (f.code) {
    case "attendance_day_already_ticked": return "Ngày này đã có ô công sống. Đã yêu cầu đọc lại.";
    case "attendance_day_on_leave": return "Ngày này có báo nghỉ còn hiệu lực. Đã yêu cầu đọc lại.";
    case "attendance_day_not_live": return "Ô công này đã được huỷ. Đã yêu cầu đọc lại.";
    case "attendance_day_not_found": return "Không tìm thấy ô công này. Đã yêu cầu đọc lại.";
    case "person_not_found": return "Không tìm thấy người này. Đã yêu cầu đọc lại.";
    case "invalid_request":
      if (f.field === "arrived_at") return "Giờ đến chưa hợp lệ. Hãy kiểm tra lại giờ.";
      if (f.field === "start_date") return "Ngày bắt đầu chưa hợp lệ. Hãy kiểm tra lại ngày.";
      if (f.field === "cancel_note") return "Ghi chú huỷ chưa hợp lệ. Hãy kiểm tra lại ghi chú.";
      return "Dữ liệu chưa hợp lệ. Hãy kiểm tra lại.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán được thực hiện thao tác này.";
    default: return `${doc ? "Chưa đọc được" : "Không lưu được"}. Mã: ${f.code}`;
  }
}
export const oLoiChamCong = (f: ApiFailure) => f.kind === "rejected" ? f.field : undefined;
export const baoDaGhi = (daDocLai: boolean, thanhCong: string) => daDocLai ? thanhCong
  : "Đã lưu nhưng chưa đọc lại được. Đang giữ bản đọc trước; hãy bấm Đọc lại.";
