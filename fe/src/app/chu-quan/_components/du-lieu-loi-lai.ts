"use client";
// TQ3-23 (ADR-182 điểm 5, 8–13): lời lãi, tiền nguyên liệu và khoản trả theo tháng của một ngày. Mọi số tiền và phần trăm là số backend;
// màn chỉ định dạng, đếm dòng và đặt tên.

import { useQuery } from "@tanstack/react-query";

import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

type K = components["schemas"];
export type LoiLai = K["DayProfit"];
export type DongLoiLai = K["DayProfitLine"];
export type TienThu = K["DaySupplyCost"];

export function useLoiLai(ngay: string | undefined) {
  const api = useApi();
  return useQuery<LoiLai, ApiFailure>({
    queryKey: ["day-profit", ngay], enabled: !!ngay,
    queryFn: async () => {
      const r = await call(api.GET("/sale-days/{sale_date}/profit", { params: { path: { sale_date: ngay! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Khoản trả theo tháng của tháng chứa `ngay`; phần mỗi ngày là phần của đúng ngày ấy. */
export function useKhoanThang(ngay: string) {
  const api = useApi();
  return useQuery<K["MonthlyExpenses"], ApiFailure>({
    queryKey: ["monthly-expenses", ngay],
    queryFn: async () => {
      const r = await call(api.GET("/monthly-expenses", { params: { query: { date: ngay } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

export const dongCua = (x: LoiLai, ma: DongLoiLai["code"]) => x.lines.find((d) => d.code === ma);
/** Ngày cuối của tháng liền trước tháng chứa `ngay` (YYYY-MM-DD, tính theo lịch, không theo đồng hồ máy). */
export function cuoiThangTruoc(ngay: string): string {
  const [y, m] = ngay.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 0)).toISOString().slice(0, 10);
}
export const soThang = (ngay: string) => Number(ngay.slice(5, 7));
