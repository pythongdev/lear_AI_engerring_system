"use client";
// Đọc tổng quan và ghi hai số tối thiểu (P4A-02). Ghi xong chỉ làm mất hiệu lực rồi đọc lại — không ghi tay cache
// (ADR-102 điểm 2). Không kéo theo chu kỳ: hợp đồng không trả poll_interval_seconds cho chủ quán.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { phaTu, type Pha } from "./du-lieu-hom-nay";

export type TongQuan = components["schemas"]["OwnerOverview"];
export type SoToiThieu = components["schemas"]["DailyMinimumInput"];
const khoaTongQuan = ["owner-overview"] as const;
const khoaToiThieu = "daily-minimums";
export const khoaDeXuatNgay = ["owner-day-proposals"] as const;

export const lyDoChuaCo: Record<components["schemas"]["OverviewUnavailable"]["reason"], string> = {
  daily_minimum_missing: "Chưa nhập số tối thiểu của ngày",
  workers_present_missing: "POS chưa khai số người đang làm",
};

export function useTongQuan() {
  const api = useApi();
  return useQuery({
    queryKey: khoaTongQuan,
    queryFn: async (): Promise<TongQuan> => {
      const r = await call(api.GET("/owner-overview"));
      // Ném lỗi để Query giữ bản đọc thành công trước đó trong cache.
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Lúc của ngày theo giờ đọc backend (ADR-175 điểm 3); chưa đọc được tổng quan thì chưa biết. */
export function usePha(): Pha | null {
  const doc = useTongQuan().data?.read_at;
  return doc ? phaTu(doc) : null;
}

/** Số tối thiểu đã đặt của một ngày bất kỳ; chưa đặt là `daily_minimum` null (TQ3-14). */
export function useToiThieuNgay(sale_date: string | undefined) {
  const api = useApi();
  return useQuery<components["schemas"]["DailyMinimumOfDay"], ApiFailure>({
    queryKey: [khoaToiThieu, sale_date], enabled: !!sale_date,
    queryFn: async () => {
      const r = await call(api.GET("/daily-minimums/{sale_date}", { params: { path: { sale_date: sale_date! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Món nên chuẩn bị cho ngày bán kế tiếp; ngày do backend chọn (TQ3-10, TQ3-14). */
export function useMonNgayMai() {
  const api = useApi();
  return useQuery<components["schemas"]["NextDayPrep"], ApiFailure>({
    queryKey: ["next-day-prep"],
    queryFn: async () => {
      const r = await call(api.GET("/next-day-prep"));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

export function useLuuToiThieu(sale_date: TongQuan["sale_date"]) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SoToiThieu) => call(api.PUT("/daily-minimums/{sale_date}", {
      params: { path: { sale_date } }, body,
    })),
    onSuccess: async (r) => {
      if (r.ok) await Promise.all([qc.invalidateQueries({ queryKey: khoaTongQuan }), qc.invalidateQueries({ queryKey: [khoaToiThieu] }),
        qc.invalidateQueries({ queryKey: khoaDeXuatNgay })]);
    },
  });
}

export function loiGhi(failure: ApiFailure): string {
  if (failure.kind === "no_response") return "Chưa rõ kết quả lưu vì không nhận được phản hồi. Hãy đọc lại trang để kiểm tra.";
  if (failure.kind === "unexpected") return "Phản hồi không đúng hợp đồng. Chưa xác nhận được kết quả lưu.";
  switch (failure.code) {
    case "invalid_request": return "Dữ liệu chưa hợp lệ. Hãy nhập số nguyên từ 1 trở lên.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán được nhập số tối thiểu.";
    default: return "Backend từ chối lưu số tối thiểu. Mã: " + failure.code;
  }
}
