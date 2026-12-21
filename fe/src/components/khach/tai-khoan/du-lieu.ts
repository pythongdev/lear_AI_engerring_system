"use client";

// Dữ liệu trang tài khoản khách (TKK-03): đọc phiên và sổ địa chỉ, ghi qua các cửa ADR-156, sau ghi chỉ đọc lại
// (ADR-102 điểm 2–3, không ghi tay cache). Khoá bắt đầu bằng tên đường gọi (01-khung-fe.md §6 hàng *Dữ liệu*).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { useApi } from "@/lib/api/provider";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { hetPhien, KHOA_KHACH } from "@/lib/khach/session";
import type { ErrorCode } from "@/lib/api/client";

export type HoSo = components["schemas"]["CustomerProfile"];
export type DiaChi = components["schemas"]["DeliveryAddress"];
export const KHOA_SO_DIA_CHI = ["customer-accounts", "current", "delivery-addresses"] as const;
export const TRAN_DIA_CHI = 5;

export function useSoDiaChi(bat: boolean) {
  const api = useApi();
  return useQuery<DiaChi[], ApiFailure>({ queryKey: KHOA_SO_DIA_CHI, enabled: bat, retry: false, queryFn: async () => {
    const r = await call(api.GET("/customer-accounts/current/delivery-addresses"));
    if (!r.ok) throw r.failure;
    return r.data.addresses;
  } });
}

/** Đọc lại phiên (và sổ nếu cần) sau một lần ghi; trả true khi có khoá đọc lại lỗi. */
export function useDocLai() {
  const qc = useQueryClient();
  return async (so = false) => {
    const khoa = so ? [KHOA_KHACH, KHOA_SO_DIA_CHI] : [KHOA_KHACH];
    await Promise.all(khoa.map((queryKey) => qc.invalidateQueries({ queryKey })));
    return khoa.some((queryKey) => qc.getQueryState(queryKey)?.status === "error");
  };
}

// Chữ riêng của các cửa xác nhận lại: login_failed ở đây là sai mật khẩu hiện tại, không phải sai định danh.
const RIENG: Partial<Record<ErrorCode, string>> = {
  login_failed: "Mật khẩu hiện tại chưa đúng.",
  google_token_invalid: "Chưa xác nhận được bằng Google. Bấm lại nút Google.",
  phone_taken: "Số này đã có tài khoản khác dùng.",
  email_taken: "Gmail này đã có tài khoản khác dùng.",
};
const O_CUA_MA: Partial<Record<ErrorCode, string>> = { login_failed: "current_password", google_token_invalid: "google_credential" };

/** Một lần bấm một lời gọi; lỗi có `field` gắn vào ô ấy, còn lại thành lỗi chung; 401 báo hết phiên. */
export function useGui() {
  const lock = useRef(false);
  const [dangGui, setDangGui] = useState(false);
  const [loiO, setLoiO] = useState<Record<string, string>>({});
  const [loiChung, setLoiChung] = useState<string | null>(null);
  const [hetPhienRoi, setHetPhien] = useState(false);
  const xoaLoi = () => { setLoiO({}); setLoiChung(null); };
  async function gui<T>(goi: () => Promise<ApiResult<T>>, oCo: readonly string[], xong: (data: T) => Promise<void> | void) {
    if (lock.current) return;
    lock.current = true; setDangGui(true); xoaLoi();
    try {
      const r = await goi();
      if (r.ok) { await xong(r.data); return; }
      const ma = r.failure.kind === "rejected" ? r.failure.code : undefined;
      // login_failed · google_token_invalid cũng là 401 nhưng là sai xác nhận lại, không phải hết phiên.
      if (hetPhien(r.failure) && !(ma && ma in O_CUA_MA)) { setHetPhien(true); return; }
      const text = loiTaiKhoan(r.failure, RIENG);
      const f = r.failure.kind === "rejected" ? r.failure.field ?? O_CUA_MA[r.failure.code] : undefined;
      if (f && oCo.includes(f)) setLoiO({ [f]: text }); else setLoiChung(text);
    } finally { lock.current = false; setDangGui(false); }
  }
  return { dangGui, loiO, setLoiO, loiChung, setLoiChung, xoaLoi, gui, hetPhienRoi };
}
