"use client";

import { useQuery } from "@tanstack/react-query";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

export function useKhoanNhanVien(from: string, to: string, worker_person_id: number) {
  const api = useApi();
  return useQuery<components["schemas"]["StaffPayments"], ApiFailure>({
    queryKey: ["staff-payments", from, to, worker_person_id], queryFn: async () => {
      const r = await call(api.GET("/staff-payments", { params: { query: { from, to, worker_person_id } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

// NV-16: sổ tiền công chủ quán tự điền (ADR-166). Cửa trả mọi người làm và mọi dòng sống trong khoảng, nên khoá theo kỳ, không
// theo người: đổi hồ sơ không đọc lại. Cùng tiền tố "wage-book" với Cuối buổi (`useSoTienCong`), nên ghi ở đó cũng đọc lại ở đây.
export function useSoTienCongTrongKy(from: string, to: string) {
  const api = useApi();
  return useQuery<components["schemas"]["WageBook"], ApiFailure>({
    queryKey: ["wage-book", from, to], queryFn: async () => {
      const r = await call(api.GET("/wage-book", { params: { query: { from, to } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

export function useNgayCongTrongKy(from: string, to: string, worker_person_id: number) {
  const api = useApi();
  return useQuery<components["schemas"]["AttendanceDays"], ApiFailure>({
    queryKey: ["attendance-days", from, to, worker_person_id], queryFn: async () => {
      const r = await call(api.GET("/attendance-days", { params: { query: { from, to, worker_person_id } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}
