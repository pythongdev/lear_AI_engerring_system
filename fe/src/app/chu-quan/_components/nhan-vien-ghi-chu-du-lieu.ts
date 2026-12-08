"use client";

import { useQuery } from "@tanstack/react-query";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { useGhiDanhGiaGhiChu } from "./nhan-vien-danh-gia-du-lieu";

type K = components["schemas"];
export type GhiChu = K["StaffNote"];
export function useGhiChuNhanVien(worker_person_id: number) {
  const api = useApi();
  return useQuery<K["StaffNotes"], ApiFailure>({ queryKey: ["staff-notes", worker_person_id, { include_hidden: false }], queryFn: async () => {
    const r = await call(api.GET("/staff-notes", { params: { query: { worker_person_id } } }));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
export function useThemGhiChuNhanVien(worker: number) {
  const api = useApi();
  return useGhiDanhGiaGhiChu("staff-notes", worker, (body: K["CreateStaffNote"]) => call(api.POST("/staff-notes", { body })));
}
export function useAnGhiChuNhanVien(worker: number, staff_note_id: number) {
  const api = useApi();
  return useGhiDanhGiaGhiChu("staff-notes", worker, (body: K["HideStaffItem"]) => call(api.POST("/staff-notes/{staff_note_id}/hiding", { params: { path: { staff_note_id } }, body })));
}
