"use client";

import { useQuery } from "@tanstack/react-query";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { loiVanHanh } from "./du-lieu-van-hanh";

// T-523 (ADR-173 điểm 7): sao và ghi chú của các phiên bàn trong ngày bán hiện tại — database quyết ngày, FE không gửi
// sale_date. Khoá bắt đầu bằng tên đường gọi; sau ghi chỉ invalidate khoá này rồi đọc lại (ADR-102).
export type NhanXetNgay = components["schemas"]["TableSessionFeedback"];
export type PhienNhanXet = NhanXetNgay["sessions"][number];
export type LuotSao = components["schemas"]["TableSessionFeedbackRating"];
export type GhiChuPhien = components["schemas"]["TableSessionNote"];
export const khoaNhanXet = ["table-sessions/feedback"] as const;

/** `ngay` vắng là ngày bán hiện tại do backend quyết; có thì đọc sổ của đúng ngày ấy (TKY-04), khoá vẫn chung đầu nên sau ghi đọc lại cả hai. */
export function useNhanXetNgay(ngay?: string) {
  const api = useApi();
  return useQuery({ queryKey: ngay ? [...khoaNhanXet, ngay] : khoaNhanXet, queryFn: async (): Promise<NhanXetNgay> => {
    const r = await call(api.GET("/table-sessions/feedback", ngay ? { params: { query: { sale_date: ngay } } } : {}));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}

// Lời từ chối của cửa đọc, cửa ghi chú và hai cửa ẩn, theo code; mã lạ rơi về loiVanHanh.
export function loiNhanXet(f: ApiFailure) {
  if (f.kind === "no_response") return "Chưa rõ máy chủ đã ghi hay chưa. Hãy đọc lại nhận xét trước khi bấm lại.";
  if (f.kind !== "rejected") return loiVanHanh(f);
  switch (f.code) {
    case "not_on_counter_duty": return "Chỉ chủ quán và người đứng quầy xem được nhận xét.";
    case "owner_only": return "Chỉ chủ quán được ẩn nhận xét.";
    case "table_session_feedback_closed": return "Đã quá hạn ghi: nhận xét chỉ thêm được tới hết ngày bán của bữa ăn.";
    case "table_session_not_found": return "Không còn phiên bàn này. Hãy đọc lại nhận xét.";
    case "table_session_rating_not_found":
    case "table_session_note_not_found": return "Không còn dòng này. Hãy đọc lại nhận xét.";
    case "table_session_rating_already_hidden":
    case "table_session_note_already_hidden": return "Dòng này đã ẩn rồi. Hãy đọc lại nhận xét.";
    case "invalid_request":
      if (f.field === "body") return "Ghi chú cần từ 1 đến 500 ký tự.";
      if (f.field === "reason") return "Lý do ẩn cần từ 1 đến 500 ký tự.";
      return `Thông tin chưa đúng${f.field ? ` ở ô ${f.field}` : ""}.`;
    default: return loiVanHanh(f);
  }
}
