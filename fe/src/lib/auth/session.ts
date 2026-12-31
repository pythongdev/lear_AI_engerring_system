"use client";
// Phiên đăng nhập ở frontend (P4-04): đọc `GET /sessions/current`, mở và kết thúc phiên. Mã phiên nằm trong
// cookie HttpOnly — code không đọc, không cất. Đổi người (đăng nhập, đăng xuất, phiên hết) xoá sạch cache
// của người trước rồi đọc lại (ADR-102; fe-03-state-management.md §4).
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";

import type { Session } from "./khung";

// Mã chỉ sống trong tab, không chứa danh tính hay mã phiên.
let maTab: string | undefined;
function tabHienTai() {
  return maTab ??= Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16).padStart(8, "0")).join("");
}

function baoDoiPhien() {
  if (typeof BroadcastChannel === "undefined") return;
  const kenh = new BroadcastChannel("banhcuon-phien");
  kenh.postMessage({ loai: "doi-phien", tab: tabHienTai() });
  kenh.close();
}

export function ngheDoiPhien(nhan: () => void) {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const tab = tabHienTai();
  const kenh = new BroadcastChannel("banhcuon-phien");
  kenh.onmessage = ({ data }: MessageEvent<unknown>) => {
    if (typeof data === "object" && data !== null && "loai" in data &&
        data.loai === "doi-phien" && "tab" in data &&
        typeof data.tab === "string" && data.tab !== tab) nhan();
  };
  return () => kenh.close();
}

export const KHOA_PHIEN = ["sessions", "current"] as const;

// Máy chủ chưa nói gì về phiên: không tới được, tự lỗi (5xx), hay trả lời lạ hình. Khác với một lời từ chối thật.
const chuaRo = (f: ApiFailure) => f.kind !== "rejected" || f.status >= 500;

/** `null` = chưa đăng nhập (401); lời từ chối khác giữ trong `ApiResult` để màn bày. Đọc mà chưa rõ thì ném, nên `data` vẫn là
 *  phiên đọc được lần trước và trang đang mở giữ nguyên (T-615); chưa đọc được lần nào thì `error` mang lỗi ấy. */
export function usePhien() {
  const api = useApi();
  return useQuery<ApiResult<Session> | null, ApiFailure>({
    queryKey: KHOA_PHIEN,
    queryFn: async () => {
      const r = await call(api.GET("/sessions/current"));
      if (r.ok) return r;
      if (chuaRo(r.failure)) throw r.failure;
      return r.failure.kind === "rejected" && r.failure.code === "unauthenticated" ? null : r;
    },
  });
}

export type DangNhapVao = { identifier: string; password: string; tai_quay: boolean };

export function useDangNhap() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vao: DangNhapVao) => call(api.POST("/sessions", { body: vao })),
    onSuccess: (r) => {
      if (!r.ok) return;
      // Xoá sạch cache của người trước; khung đọc lại phiên từ backend (không ghi tay cache — ADR-102 điểm 3).
      qc.clear();
      baoDoiPhien();
    },
  });
}

type GoogleVao = { credential: string; tai_quay: boolean };

/** Google của người làm (ADR-183): 201 là một phiên, 202 là yêu cầu vừa gửi — không phiên, nên không đụng cache. */
export function useDangNhapGoogle() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vao: GoogleVao) => call(api.POST("/sessions/google", { body: vao })),
    onSuccess: (r) => {
      if (!r.ok || "status" in r.data) return;
      qc.clear();
      baoDoiPhien();
    },
  });
}

/** Tự gắn Google (ADR-183 điểm 5): phiên giữ nguyên, chỉ đọc lại `google_linked`. */
export function useGanGoogle() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { credential: string; current_password: string }) => call(api.POST("/accounts/current/google-link", { body })),
    onSuccess: async (r) => {
      if (r.ok) await Promise.all([KHOA_PHIEN, ["accounts"]].map((queryKey) => qc.invalidateQueries({ queryKey })));
    },
  });
}

/** Tự gỡ Google (ADR-183 điểm 9): backend kết thúc mọi phiên, kể cả phiên này ⇒ dọn như đăng xuất. */
export function useGoGoogle() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (current_password: string) => call(api.POST("/accounts/current/google-link/release", { body: { current_password } })),
    onSuccess: (r) => {
      if (!r.ok) return;
      qc.clear();
      baoDoiPhien();
    },
  });
}

export function useDangXuat() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => call(api.POST("/sessions/current/end")),
    onSettled: () => {
      qc.clear();
      baoDoiPhien();
    },
  });
}
