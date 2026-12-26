"use client";
// TKY-03 (ADR-186): đọc Tổng kết theo tuần, tháng, năm. Mỗi khối một đường đọc, cùng hai tham số `period` và `date`; mọi con số là số backend
// trả. Màn chỉ định dạng, và so hai số để biết cột nào cao nhất. Không kéo theo chu kỳ: ngày đã qua ít đổi.

import { useQuery } from "@tanstack/react-query";

import { congNgay } from "@/components/shared/du-lieu-bao-nghi";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { tenThu } from "./du-lieu-hom-nay";

type K = components["schemas"];
export type MaKyDai = K["OwnerPeriodCode"];
export type DauKy = K["OwnerPeriodHead"];
export type NhinChungKy = K["OwnerPeriodOverview"];
export type LaiKy = K["OwnerPeriodProfit"];
export type NgayKy = K["OwnerPeriodDay"];
export type MaKy = "ngay" | "tuan" | "thang" | "nam";

export const CAC_KY = [
  { ma: "ngay", ten: "Ngày" }, { ma: "tuan", ten: "Tuần" }, { ma: "thang", ten: "Tháng" }, { ma: "nam", ten: "Năm" },
] as const satisfies readonly { ma: MaKy; ten: string }[];
const MA_CUA: Record<Exclude<MaKy, "ngay">, MaKyDai> = { tuan: "week", thang: "month", nam: "year" };
/** `?ky=` thiếu hay lạ là kỳ ngày, nên mọi liên kết `?ngay=` cũ vẫn đúng (ADR-186 điểm 1). */
export const kyTuUrl = (ky: string | null): MaKy => CAC_KY.find((k) => k.ma === ky)?.ma ?? "ngay";
export const maKyDai = (ky: MaKy): MaKyDai | null => ky === "ngay" ? null : MA_CUA[ky];
/** Kỳ Ngày không ghi `ky=`, để giữ đúng dạng đường dẫn đang có. */
export function duongKy(ky: MaKy, ngay: string | undefined) {
  const q = [ky !== "ngay" && `ky=${ky}`, ngay && `ngay=${ngay}`].filter(Boolean).join("&");
  return `/chu-quan/tong-ket${q && `?${q}`}`;
}

export function useNhinChungKy(period: MaKyDai, ngay: string | undefined) {
  const api = useApi();
  return useQuery<NhinChungKy, ApiFailure>({
    queryKey: ["owner-periods", "overview", period, ngay], enabled: ngay !== undefined,
    queryFn: async () => {
      const r = await call(api.GET("/owner-periods/overview", { params: { query: { period, date: ngay! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}
export const laNgaySai = (f: ApiFailure | null) => f?.kind === "rejected" && f.code === "invalid_request";

// ---- Cách viết ngày và số của trang ----
/** "2026-12-08" → "08/12". */
export const ngayGon = (ngay: string) => ngay.split("-").slice(1).reverse().join("/");
/** Ngày kề, hay `null` khi chuỗi trên URL không phải một ngày. */
export const ngayKe = (ngay: string, them: number) => Number.isNaN(Date.parse(`${ngay}T00:00:00Z`)) ? null : congNgay(ngay, them);
export const thuNgay = (ngay: string) => `${tenThu(ngay)} ${ngayGon(ngay)}`;
export function tenKyDai(k: DauKy): string {
  const nam = k.from.slice(0, 4), toi = k.to < k.end ? `, tới ${ngayGon(k.to)}` : "";
  return k.code === "week" ? `Tuần ${ngayGon(k.from)} tới ${ngayGon(k.end)}/${k.end.slice(0, 4)}`
    : k.code === "month" ? `Tháng ${Number(k.from.slice(5, 7))}/${nam}${toi}` : `Năm ${nam}${toi}`;
}

const mot = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nguyen = new Intl.NumberFormat("vi-VN"), haiSo = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
/** Triệu đồng, một số lẻ, cho nhãn dưới cột. */
export const soTrieu = (n: number) => mot.format(n / 1e6);
/** Tiền viết gọn để đọc lướt; số đủ từng đồng luôn có ở chỗ mở ra. */
export function tienGon(n: number): string {
  const lon = Math.abs(n);
  if (lon >= 1e9) return `${haiSo.format(n / 1e9)} tỷ`;
  if (lon >= 1e8) return `${nguyen.format(Math.round(n / 1e6))} tr`;
  return lon >= 1e6 ? `${mot.format(n / 1e6)} tr` : `${nguyen.format(n)} đ`;
}
export const doiPhanTram = (p: number) => p === 0 ? "không đổi" : p > 0 ? `tăng ${p}%` : `giảm ${-p}%`;

/** Vế so với kỳ trước, và câu đầy đủ. Khác số ngày bán thì backend so tiền mỗi ngày bán, màn nói cả hai số ngày (ADR-186 điểm 4). */
export function soKyTruoc(d: NhinChungKy): { ve: string | null; cau: string } {
  const k = d.period, p = d.change.revenue_percent;
  if (!k.previous_comparable) return { ve: null, cau: k.code === "year" ? "Chưa có số năm trước để so." : "Chưa có kỳ trước đủ ngày để so." };
  if (p === null) return { ve: null, cau: "Kỳ trước không có tiền bán để so." };
  const deu = d.change.basis === "total", ve = `${deu ? "tiền bán" : "mỗi ngày bán"} ${doiPhanTram(p)}`;
  return { ve, cau: `${ve[0].toUpperCase()}${ve.slice(1)} so với ${ngayGon(k.previous_from)} tới ${ngayGon(k.previous_to)}.${deu ? "" : ` Kỳ này bán ${k.sale_days} ngày, kỳ trước ${k.previous_sale_days} ngày.`}` };
}

/** Ngày bán nhiều nhất và ít nhất. Ngày nghỉ không tính; hôm nay còn đang bán nên không thể là ngày ít nhất. */
export function ngayCaoThap(d: NhinChungKy): { cao: NgayKy | null; thap: NgayKy | null } {
  const ban = d.daily.filter((x) => x.order_count > 0), da = ban.filter((x) => x.sale_date !== d.period.today);
  const cao = ban.reduce<NgayKy | null>((a, b) => a && a.total_vnd >= b.total_vnd ? a : b, null);
  return { cao, thap: da.length > 1 ? da.reduce((a, b) => b.total_vnd < a.total_vnd ? b : a) : null };
}
