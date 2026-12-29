// TKY-14: đường gọi của sổ bài học và danh sách nên sửa gì trước (ADR-186 điểm 7, 9; docs/product/3-be/openapi.yaml).
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import type { MaKyDai } from "./du-lieu-tong-ket-dai";
import { useCuaKy } from "./khoi-ky";

type K = components["schemas"];
export type NenSua = K["OwnerPeriodFixes"];
export type ViecSua = K["OwnerPeriodFix"];
export type RuiRo = K["OwnerPeriodRisk"];
export type SoBaiHoc = K["ImprovementTrials"];
export type ViecThu = K["ImprovementTrial"];
export type SoDo = K["ImprovementMetric"];
export type ThanViec = Omit<K["ImprovementTrialInput"], "submission_code">;

export const useNenSua = (period: MaKyDai, ngay: string | undefined) =>
  useCuaKy<NenSua>("fixes", period, ngay, (api, query) => api.GET("/owner-periods/fixes", { params: { query } }));

/** Sổ bài học không theo kỳ: mọi việc chưa ẩn, mới nhất trước. */
export function useBaiHoc() {
  const api = useApi();
  return useQuery<SoBaiHoc, ApiFailure>({
    queryKey: ["improvement-trials"],
    queryFn: async () => {
      const r = await call(api.GET("/improvement-trials"));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Mỗi hàm một lời gọi rồi đọc lại sổ. */
export function useSuaBaiHoc() {
  const api = useApi(), qc = useQueryClient();
  const docLai = () => qc.invalidateQueries({ queryKey: ["improvement-trials"] });
  return {
    them: async (body: K["ImprovementTrialInput"]) => { const r = await call(api.POST("/improvement-trials", { body })); await docLai(); return r; },
    an: async (improvement_trial_id: number) => { const r = await call(api.POST("/improvement-trials/{improvement_trial_id}/hiding", { params: { path: { improvement_trial_id } } })); await docLai(); return r; },
  };
}

export function loiBaiHoc(failure: ApiFailure): string {
  if (failure.kind !== "rejected") return "Chưa rõ đã lưu chưa. Đã đọc lại sổ; nếu chưa thấy việc này thì bấm lại, máy không ghi thành hai dòng.";
  switch (failure.code) {
    case "invalid_request": return failure.field === "body" ? "Ghi việc định thử trước khi lưu, tối đa 500 ký tự." : `Chưa đúng hình (ô ${failure.field ?? "không xác định"}).`;
    case "improvement_trial_not_found": return "Việc này đã ẩn rồi. Đã đọc lại sổ.";
    case "menu_item_not_found": case "menu_combo_not_found": return "Món này không còn trong menu nên chưa ghi được.";
    case "submission_code_conflict": return "Lần gửi trước đã ghi một việc khác. Đã đọc lại sổ; xem rồi bấm lại.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán dùng được sổ bài học.";
    default: return `Chưa làm được (${failure.code}).`;
  }
}
