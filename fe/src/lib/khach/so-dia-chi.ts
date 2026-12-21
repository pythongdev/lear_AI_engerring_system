"use client";

// Sổ địa chỉ của khách (ADR-156 điểm 8): một đường đọc, một khoá, dùng ở trang tài khoản và form đặt món (TKK-05).
// Nâng từ components/khach/tai-khoan/du-lieu.ts khi có nơi dùng thứ hai (01-khung-fe.md §4, §6 hàng *Dữ liệu*).
import { useQuery } from "@tanstack/react-query";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

export type DiaChi = components["schemas"]["DeliveryAddress"];
export const KHOA_SO_DIA_CHI = ["customer-accounts", "current", "delivery-addresses"] as const;

export function useSoDiaChi(bat: boolean) {
  const api = useApi();
  return useQuery<DiaChi[], ApiFailure>({ queryKey: KHOA_SO_DIA_CHI, enabled: bat, retry: false, queryFn: async () => {
    const r = await call(api.GET("/customer-accounts/current/delivery-addresses"));
    if (!r.ok) throw r.failure;
    return r.data.addresses;
  } });
}
