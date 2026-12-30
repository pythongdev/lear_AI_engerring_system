"use client";
// SMN-15: combo cần xem lại giá. Lý do và mọi số do backend suy từ vết; màn chỉ bày. Khoá nằm dưới "menu" nên lần ghi giá, phụ thu, món hay
// combo nào cũng làm nó đọc lại.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

export type CanXemGia = components["schemas"]["MenuComboPriceReview"];
export type LyDoXemGia = components["schemas"]["MenuComboPriceReviewReason"];
const khoa = ["menu", "xem-gia"] as const;

export function useXemGia() {
  const api = useApi();
  return useQuery({ queryKey: khoa, retry: false, queryFn: async () => {
    const r = await call(api.GET("/menu-combos/price-reviews"));
    if (!r.ok) throw r.failure;
    return r.data.reviews;
  } });
}
/** Hai lệnh chỉ thêm dòng vào sổ, không đổi giá nào. Được hay bị từ chối đều đọc lại: bị từ chối là danh sách đã khác. */
export function useGiuGia() {
  const api = useApi(), qc = useQueryClient();
  const onSettled = () => { void qc.invalidateQueries({ queryKey: khoa }); };
  return {
    giu: useMutation({ retry: false, onSettled, mutationFn: ({ menu_combo_id, review_code }: Pick<CanXemGia, "menu_combo_id" | "review_code">) =>
      call(api.POST("/menu-combos/{menu_combo_id}/price-keeping", { params: { path: { menu_combo_id } }, body: { review_code } })) }),
    hoanTac: useMutation({ retry: false, onSettled, mutationFn: (path: { menu_combo_id: number; menu_combo_price_decision_id: number }) =>
      call(api.POST("/menu-combos/{menu_combo_id}/price-keeping/{menu_combo_price_decision_id}/undoing", { params: { path } })) }),
  };
}
