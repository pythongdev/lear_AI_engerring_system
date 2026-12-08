"use client";

import { queryOptions, useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { call, type ApiClient, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

export type DanhGia = components["schemas"]["StaffReview"];
export type KyDanhGia = DanhGia["period_code"];
type K = components["schemas"];

// Cột gần nhất và hồ sơ dùng cùng tuỳ chọn: vắng/false include_hidden có cùng khoá.
export function tuyChonDanhGia(api: ApiClient, worker_person_id: number, period_code?: KyDanhGia, include_hidden = false) {
  return queryOptions<K["StaffReviews"], ApiFailure>({
    queryKey: ["staff-reviews", worker_person_id, { period_code, include_hidden }],
    queryFn: async () => {
      const r = await call(api.GET("/staff-reviews", { params: { query: {
        worker_person_id, ...(period_code ? { period_code } : {}), ...(include_hidden ? { include_hidden: true } : {}),
      } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}
export function useDanhGia(worker_person_id: number, period_code?: KyDanhGia) {
  return useQuery(tuyChonDanhGia(useApi(), worker_person_id, period_code));
}
export function useDanhGiaGanNhat(nguoi: readonly { person_id: number }[]) {
  const api = useApi();
  return useQueries({ queries: nguoi.map((p) => tuyChonDanhGia(api, p.person_id)) });
}

export const danhGiaGhiChuDaDoi = (f: ApiFailure) => f.kind === "rejected" && [
  "staff_review_period_taken", "staff_review_hidden", "staff_review_not_found", "staff_note_hidden", "staff_note_not_found",
].includes(f.code);

// Chỉ đọc lại theo người của thao tác; không đưa phản hồi ghi vào cache.
export function useGhiDanhGiaGhiChu<B, R>(key: "staff-reviews" | "staff-notes", worker: number, gui: (body: B) => Promise<ApiResult<R>>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: gui, retry: false, onSuccess: async (r) => {
    if (r.ok || danhGiaGhiChuDaDoi(r.failure)) await qc.invalidateQueries({ queryKey: [key, worker] });
  } });
}
export function useThemDanhGia(worker: number) {
  const api = useApi();
  return useGhiDanhGiaGhiChu("staff-reviews", worker, (body: K["CreateStaffReview"]) => call(api.POST("/staff-reviews", { body })));
}
export function useSuaDanhGia(worker: number, staff_review_id: number) {
  const api = useApi();
  return useGhiDanhGiaGhiChu("staff-reviews", worker, (body: K["UpdateStaffReview"]) => call(api.PUT("/staff-reviews/{staff_review_id}", { params: { path: { staff_review_id } }, body })));
}
export function useAnDanhGia(worker: number, staff_review_id: number) {
  const api = useApi();
  return useGhiDanhGiaGhiChu("staff-reviews", worker, (body: K["HideStaffItem"]) => call(api.POST("/staff-reviews/{staff_review_id}/hiding", { params: { path: { staff_review_id } }, body })));
}

export function loiDanhGiaGhiChu(f: ApiFailure, doc = false): string {
  if (f.kind === "no_response") return doc ? "Không nhận được phản hồi từ máy chủ." : "Chưa xác nhận được kết quả. Hãy đọc lại để kiểm tra, không gửi lại.";
  if (f.kind === "unexpected") return doc ? "Phản hồi không đúng hợp đồng." : "Chưa xác nhận được kết quả. Phản hồi không đúng hợp đồng; hãy đọc lại để kiểm tra.";
  switch (f.code) {
    case "staff_review_period_taken": return "Kỳ này đã có đánh giá — sửa đánh giá đó.";
    case "staff_review_hidden": return "Đánh giá này đã ẩn. Đã yêu cầu đọc lại.";
    case "staff_review_not_found": return "Không tìm thấy đánh giá này. Đã yêu cầu đọc lại.";
    case "staff_note_hidden": return "Ghi chú này đã ẩn. Đã yêu cầu đọc lại.";
    case "staff_note_not_found": return "Không tìm thấy ghi chú này. Đã yêu cầu đọc lại.";
    case "invalid_request": return "Dữ liệu chưa hợp lệ. Hãy kiểm tra lại ô này.";
    case "person_not_found": return "Không tìm thấy người này.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán được thực hiện thao tác này.";
    default: return "Không thực hiện được. Mã: " + f.code;
  }
}
export const oLoiDanhGiaGhiChu = (f: ApiFailure) => f.kind === "rejected" ? f.field : undefined;
