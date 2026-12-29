"use client";
// TKY-22 (ADR-187 điểm 8): mục *Làm được việc gì* của hồ sơ. Chủ quán tick người này làm được trạm nào; trang Tổng kết chỉ đếm số người của mỗi trạm.
// Trạm và dấu do backend trả; mỗi lần bấm gửi đúng một trạm rồi đọc lại, không vá cache.

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { Checkbox } from "@/components/ui/checkbox";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { loiChamCong, useGhiNhanVien } from "./nhan-vien-cham-cong-du-lieu";
import type { HoSo } from "./nhan-vien-hien-thi";

type K = components["schemas"];
type Tram = K["StaffStationCode"];
export const TEN_TRAM: Record<Tram, string> = { quay: "Đứng quầy", trang_banh: "Tráng bánh", gap_banh: "Gấp bánh", canh: "Canh, nước chấm", don_ban: "Dọn bàn" };

export function useTramNhanVien() {
  const api = useApi();
  return useQuery<K["StaffStationList"], ApiFailure>({ queryKey: ["staff-stations"], queryFn: async () => {
    const r = await call(api.GET("/staff-stations"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
const tramCua = (d: K["StaffStationList"], nguoi: number) => d.staff.find((x) => x.person_id === nguoi)?.station_codes ?? [];

export function TomTatTram({ nguoi }: { nguoi: number }) {
  const q = useTramNhanVien();
  if (q.isError) return <>Chưa đọc được</>;
  if (!q.data) return <>Đang đọc…</>;
  const ds = tramCua(q.data, nguoi).map((x) => TEN_TRAM[x]);
  return <>{ds.length ? ds.join(" · ") : "Chưa tick việc nào"}</>;
}

export function TramNhanVien({ nguoi }: { nguoi: HoSo }) {
  const api = useApi(), q = useTramNhanVien(), [thongBao, bao] = useState<{ chu: string; loi: boolean } | null>(null);
  const luu = useGhiNhanVien("staff-stations", ({ tram, can_do }: { tram: Tram; can_do: boolean }) => call(api.PUT("/people/{person_id}/stations/{station_code}", {
    params: { path: { person_id: nguoi.person_id, station_code: tram } }, body: { can_do },
  })));
  const dat = async (tram: Tram, can_do: boolean) => {
    if (luu.isPending) return;
    bao(null);
    const { ketQua, daDocLai } = await luu.mutateAsync({ tram, can_do });
    if (!ketQua.ok) bao({ chu: loiChamCong(ketQua.failure), loi: true });
    else bao({ chu: `${can_do ? "Đã tick" : "Đã bỏ tick"} ${TEN_TRAM[tram]}.${daDocLai ? "" : " Chưa đọc lại được, hãy bấm Đọc lại."}`, loi: false });
  };
  const cua = q.data && tramCua(q.data, nguoi.person_id);
  return <div data-component="TramNhanVien" className="space-y-3">
    <h3 className="text-base font-semibold">Làm được việc gì</h3>
    <p className="text-sm text-muted-foreground">Tick những việc {nguoi.display_name} tự làm được khi người khác nghỉ. Trang Tổng kết chỉ đếm mỗi việc có mấy người làm được, không nêu tên.</p>
    <KhoiTrangThaiDoc dangTaiLanDau={!q.data && !q.isError} chuTai="Đang đọc…" docLai={() => void q.refetch()} chuDocLai="Đọc lại" dangDocLai={q.isFetching}
      loi={q.isError ? `${q.data ? "Không đọc được bản mới. Đang hiện bản đọc trước." : "Chưa đọc được."} ${loiChamCong(q.error, true)}` : undefined} />
    {q.data && cua && <fieldset className="divide-y rounded-lg border" disabled={luu.isPending}><legend className="sr-only">Việc {nguoi.display_name} làm được</legend>
      {q.data.station_codes.map((x) => <label key={x} className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2">
        <Checkbox className="size-6 min-h-0!" checked={cua.includes(x)} onCheckedChange={(v) => void dat(x, v === true)} /><span className="min-w-0 flex-1">{TEN_TRAM[x]}</span></label>)}</fieldset>}
    {thongBao && <p role={thongBao.loi ? "alert" : "status"} className={thongBao.loi ? "text-destructive" : undefined}>{thongBao.chu}</p>}
  </div>;
}
