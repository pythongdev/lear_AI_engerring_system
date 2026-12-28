"use client";
// Đọc tài khoản và người; duyệt · từ chối · khoá · mở lại tài khoản (P4A-06, ADR-109). Ghi xong chỉ làm mất hiệu lực rồi
// đọc lại — không ghi tay cache, không gửi lại ngầm (ADR-102 điểm 2). Hợp đồng không trả mật khẩu của ai; trang chỉ GỬI
// mật khẩu tạm lúc mở lại (ADR-109 điểm 9).

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

export type TaiKhoan = components["schemas"]["Accounts"]["accounts"][number];
export type Nguoi = components["schemas"]["Person"];
export type Duyet = { role_code: string; person_id?: number };
export type TuChoi = { reason: string };
export type MoLai = { temporary_password: string };
export const nhomTaiKhoan = [
  { status: "cho_duyet", ten: "Chờ duyệt" },
  { status: "hoat_dong", ten: "Đang làm" },
  { status: "khoa", ten: "Đã khoá" },
  { status: "tu_choi", ten: "Đã từ chối" },
] as const;

type KetQua = components["schemas"]["AccountResult"];
// Máy khác vừa đổi trạng thái hay vừa gỡ Google: danh sách đang bày đã cũ.
const DA_DOI = ["account_person_is_owner", "invalid_request", "google_not_linked", "account_no_login_way"];

// Bốn vai trạm duyệt được (shop-facts.md §3); `owner` chỉ lệnh khởi tạo đặt được (ADR-109 điểm 3, Sửa đổi).
export const vaiTram = [
  { ma: "quay", ten: "Người đứng quầy" },
  { ma: "trang_banh", ten: "Người tráng bánh" },
  { ma: "gap_banh", ten: "Người gấp bánh" },
  { ma: "canh_don_ban", ten: "Người canh & dọn" },
] as const;
export const tenVai = (ma: string | null) => ma === "owner" ? "Chủ quán" : vaiTram.find((v) => v.ma === ma)?.ten ?? ma;

export function useTaiKhoan() {
  const api = useApi();
  return useQuery<components["schemas"]["Accounts"], ApiFailure>({ queryKey: ["accounts"], queryFn: async () => {
    const r = await call(api.GET("/accounts"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
export function useNguoi() {
  const api = useApi();
  return useQuery({ queryKey: ["people"], queryFn: async () => {
    const r = await call(api.GET("/people"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}

// Duyệt có thể tạo người mới, nên đọc lại cả `people`; trạng thái đã đổi ở máy khác cũng đọc lại.
function useGhiTaiKhoan<B, R = KetQua>(gui: (body: B) => Promise<ApiResult<R>>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: gui, retry: false, onSuccess: async (r) => {
    if (r.ok || (r.failure.kind === "rejected" &&
      (r.failure.code.startsWith("account_not_") || DA_DOI.includes(r.failure.code)))) {
      await Promise.all(["accounts", "people"].map((key) => qc.invalidateQueries({ queryKey: [key] })));
    }
  } });
}
const duong = (account_id: number) => ({ params: { path: { account_id } } });

export function useDuyet(account_id: number) {
  const api = useApi();
  return useGhiTaiKhoan((body: Duyet) => call(api.POST("/accounts/{account_id}/approval", { ...duong(account_id), body })));
}
export function useTuChoi(account_id: number) {
  const api = useApi();
  return useGhiTaiKhoan((body: TuChoi) => call(api.POST("/accounts/{account_id}/rejection", { ...duong(account_id), body })));
}
export function useKhoa(account_id: number) {
  const api = useApi();
  return useGhiTaiKhoan(() => call(api.POST("/accounts/{account_id}/lock", duong(account_id))));
}
export function useMoLai(account_id: number) {
  const api = useApi();
  return useGhiTaiKhoan((body: MoLai) => call(api.POST("/accounts/{account_id}/unlock", { ...duong(account_id), body })));
}

/** Chủ quán gỡ Google của người làm (ADR-183 điểm 9); của chính mình thì qua `GoogleCuaToi`, có mật khẩu. */
export function useGoGoogleCua(account_id: number) {
  const api = useApi();
  return useGhiTaiKhoan(() => call(api.POST("/accounts/{account_id}/google-link/release", duong(account_id))));
}

export function loiNhanVien(failure: ApiFailure, doc = false) {
  if (failure.kind !== "rejected") return "Chưa xác nhận được kết quả. Hãy đọc lại danh sách để kiểm tra.";
  if (doc && failure.code !== "unauthenticated" && failure.code !== "owner_only") return "Không đọc được. Mã: " + failure.code;
  switch (failure.code) {
    case "account_not_pending":
    case "account_not_active":
    case "account_not_locked": return "Trạng thái tài khoản đã đổi. Đã đọc lại danh sách.";
    case "account_person_is_owner": return "Người đã chọn là chủ quán — tài khoản chủ quán chỉ tạo trên máy chủ. Hãy chọn người khác hoặc tạo người mới.";
    case "account_no_login_way": return "Yêu cầu này không còn Google lẫn mật khẩu, duyệt xong cũng không ai vào được: Google ấy đã chuyển sang tài khoản khác. Hãy từ chối yêu cầu này.";
    case "google_not_linked": return "Google của người này đã được gỡ trước đó. Đã đọc lại danh sách.";
    case "google_last_login_way": return "Người này chưa có mật khẩu, gỡ Google là không vào được nữa. Nhờ họ đặt bằng Quên mật khẩu trước, hoặc khoá rồi mở lại kèm mật khẩu tạm.";
    case "password_too_short": return "Mật khẩu tạm cần ít nhất 8 ký tự.";
    case "invalid_request": return failure.field === "reason" ? "Ghi lý do từ chối, nhiều nhất 500 chữ." : "Dữ liệu chưa hợp lệ — người đã chọn có thể vừa có tài khoản. Đã đọc lại danh sách.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán được thực hiện thao tác này.";
    default: return "Không lưu được. Mã: " + failure.code;
  }
}
/** Duyệt lại một yêu cầu đã bị từ chối: như duyệt, trừ lời khuyên *hãy từ chối* đã thừa (ADR-183 điểm 10). */
export function loiDuyetLai(failure: ApiFailure) {
  return failure.kind === "rejected" && failure.code === "account_no_login_way"
    ? "Không duyệt lại được: yêu cầu này không còn Google lẫn mật khẩu, duyệt xong cũng không ai vào được. Google ấy đã chuyển sang tài khoản khác."
    : loiNhanVien(failure);
}
export function oLoiNhanVien(failure: ApiFailure) {
  if (failure.kind !== "rejected") return undefined;
  return failure.field ?? (failure.code === "password_too_short" ? "temporary_password" : undefined);
}

// NV-09: mỗi cửa đọc một khoá; dùng mặc định đọc lại khi mở màn, quay lại cửa sổ và mạng về của ApiProvider.
export function useHoSoNhanVien() {
  const api = useApi();
  return useQuery<components["schemas"]["StaffProfiles"], ApiFailure>({ queryKey: ["staff-profiles"], queryFn: async () => {
    const r = await call(api.GET("/staff-profiles"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
export function useCongNhanVien(from: string, to: string) {
  const api = useApi();
  return useQuery<components["schemas"]["AttendanceDays"], ApiFailure>({ queryKey: ["attendance-days", from, to], queryFn: async () => {
    const r = await call(api.GET("/attendance-days", { params: { query: { from, to } } }));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
