"use client";

import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { useGhiNhanVien } from "./nhan-vien-cham-cong-du-lieu";

export function useSuaNgayBatDau(person_id: number) {
  const api = useApi();
  return useGhiNhanVien("staff-profiles", (body: components["schemas"]["UpdateStartDate"]) => call(api.PUT("/people/{person_id}/start-date", {
    params: { path: { person_id } }, body,
  })));
}
