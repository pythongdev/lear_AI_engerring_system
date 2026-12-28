// TKY-20: đường gọi của việc định kỳ (ADR-187 điểm 6; docs/product/3-be/openapi.yaml). Ngày hẹn và trạng thái do backend tính.
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

type K = components["schemas"];
export type ViecDinhKy = K["RecurringTask"];
export type ThanViecDinhKy = K["RecurringTaskInput"];

/** Chỉ chủ quán đọc được cửa này, nên chưa biết vai thì chưa gọi. */
export function useViecDinhKy(laChuQuan: boolean | undefined) {
  const api = useApi();
  return useQuery<K["RecurringTasks"], ApiFailure>({
    queryKey: ["recurring-tasks"], enabled: laChuQuan === true,
    queryFn: async () => {
      const r = await call(api.GET("/recurring-tasks"));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Mỗi hàm một lời gọi rồi đọc lại danh sách. */
export function useSuaViecDinhKy() {
  const api = useApi(), qc = useQueryClient();
  const docLai = () => qc.invalidateQueries({ queryKey: ["recurring-tasks"] });
  const mot = (recurring_task_id: number) => ({ params: { path: { recurring_task_id } } });
  return {
    them: async (body: ThanViecDinhKy) => { const r = await call(api.POST("/recurring-tasks", { body })); await docLai(); return r; },
    sua: async (id: number, body: ThanViecDinhKy) => { const r = await call(api.PUT("/recurring-tasks/{recurring_task_id}", { ...mot(id), body })); await docLai(); return r; },
    an: async (id: number) => { const r = await call(api.POST("/recurring-tasks/{recurring_task_id}/hiding", mot(id))); await docLai(); return r; },
    daLam: async (id: number, done_date: string) => { const r = await call(api.POST("/recurring-tasks/{recurring_task_id}/completions", { ...mot(id), body: { done_date } })); await docLai(); return r; },
    bo: async (recurring_task_id: number, completion_id: number) => {
      const r = await call(api.POST("/recurring-tasks/{recurring_task_id}/completions/{completion_id}/voiding", { params: { path: { recurring_task_id, completion_id } } })); await docLai(); return r;
    },
  };
}

export function loiViecDinhKy(failure: ApiFailure): string {
  if (failure.kind !== "rejected") return "Chưa rõ đã lưu chưa. Đã đọc lại danh sách; nếu chưa thấy đổi thì bấm lại, máy không ghi thành hai lần.";
  switch (failure.code) {
    case "invalid_request": return failure.field === "name" ? "Ghi tên việc, tối đa 100 ký tự."
      : failure.field === "interval_days" ? "Số ngày là số nguyên từ 1 tới 3660."
      : failure.field === "done_date" ? "Chọn hôm nay hoặc một ngày đã qua." : `Chưa đúng hình (ô ${failure.field ?? "không xác định"}).`;
    case "recurring_task_name_taken": return "Đã có một việc cùng tên trong danh sách.";
    case "recurring_task_not_found": return "Việc này đã ẩn rồi. Đã đọc lại danh sách.";
    case "recurring_task_completion_not_found": return "Lần đánh dấu ấy đã bỏ rồi. Đã đọc lại danh sách.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán dùng được việc định kỳ.";
    default: return `Chưa làm được (${failure.code}).`;
  }
}
