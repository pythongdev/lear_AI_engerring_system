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
