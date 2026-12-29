"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { NganDay } from "@/components/shared/ngan-day";
import { useApi } from "@/lib/api/provider";
import { call, type ApiFailure } from "@/lib/api/client";
import { loiMe, useViecTram, khoaViecTram, type ViecTram } from "@/app/quay/san-xuat/du-lieu-me";
import { tenThu, type ThuVanHanh } from "./cot-van-hanh";
import type { BangVanHanh } from "./du-lieu-van-hanh";
import { nhanBan, veThe } from "./nhan-ban";

type Phien = BangVanHanh["sessions"][number];
const tenTram: Record<string, string> = { trang_banh: "Tráng bánh", gap_banh: "Gấp bánh", canh: "Canh", quay: "Quầy", don_ban: "Dọn bàn" };
const cung = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
type Nhom = { khoa: string; tram: string; ten: string; ids: number[] };

// T-514: bàn sắp phục vụ chưa có phần nào ra. Ngăn này cho người đứng quầy hoặc chủ quán (không cần nhận ca, T-515) báo bếp
// làm xong — một mẻ cho mỗi nhóm trạm · thành phần · nhân (ADR-090 sửa đổi 2026-12-21; shop-facts §5.4) — rồi mở ngăn đem ra sẵn có. Bàn tự sang
// Đang phục vụ khi backend thấy phần đầu tiên ra hết; FE không đổi nhóm bàn.
export function NganBatDauPhucVu({ phien, dong, demRa }: {
  phien: Phien; dong: () => void; demRa: (chon: { phien: Phien; item: ThuVanHanh; ten: string }) => void;
}) {
  const api = useApi();
  const qc = useQueryClient();
  const viec = useViecTram();
  const chot = useRef(false);
  const [ban, setBan] = useState(false);
  const [bao, setBao] = useState<{ chu: string; loi: boolean } | null>(null);
  const maBan = new Set(phien.tables.map((b) => b.dining_table_id));
  const tenCua = (v: ViecTram) => {
    const item = phien.items.find((i) => i.menu_component_id === v.menu_component_id && cung(i.filling_option_ids, v.filling_option_ids));
    return item ? tenThu(item) : v.component_name;
  };
  const nhom: Nhom[] = [];
  for (const v of viec.data?.jobs ?? []) {
    if (v.dining_table_id === null || !maBan.has(v.dining_table_id) || v.status !== "pending" || v.order_status === "cancelled") continue;
    const khoa = `${v.station_code}|${v.menu_component_id ?? "-"}|${v.filling_option_ids.join(",")}`;
    const n = nhom.find((x) => x.khoa === khoa);
    if (n) n.ids.push(v.station_job_id);
    else nhom.push({ khoa, tram: tenTram[v.station_code] ?? v.station_code, ten: tenCua(v), ids: [v.station_job_id] });
  }
  const conThieu = phien.items.filter((i) => i.missing > 0);
  async function xong(n: Nhom) {
    if (chot.current) return;
    chot.current = true; setBan(true); setBao(null);
    try {
      const r = await call(api.POST("/production-batches", { body: { station_job_ids: [...n.ids].sort((a, b) => a - b) } }));
      setBao(r.ok ? { chu: `Đã ghi bếp làm xong ${n.ids.length} ${n.ten} (${n.tram}).`, loi: false } : { chu: loiMe(r.failure), loi: true });
      await Promise.allSettled([khoaViecTram, ["service-board"], ["production-board"]].map((queryKey) => qc.invalidateQueries({ queryKey })));
    } finally { chot.current = false; setBan(false); }
  }
  // VDB-08: mở được cả khi bàn đã ra một phần, để báo bếp xong phần còn lại mà không rời thẻ bàn.
  const ten = nhanBan(phien), viecTen = phien.service_group === "waiting" ? "bắt đầu phục vụ" : "báo bếp xong";
  return <NganDay open onOpenChange={(open) => { if (!open && !chot.current) dong(); }} className="trang-van-hanh" focusThay={veThe(phien.table_session_id)}
    tieuDe={`${ten} · ${viecTen}`} nhanChan="Báo bếp xong và đem ra"
    chan={<Button variant="outline" disabled={ban} onClick={dong}>Đóng</Button>}>
    <p className="vh-muted">Báo bếp làm xong, rồi ghi món đã đem ra.{phien.service_group === "waiting" && " Bàn sang Đang phục vụ khi có món đầu tiên ra hết."}</p>
    <h4 className="vh-bd-h">Bếp làm xong</h4>
    {viec.isPending && <p role="status">Đang đọc việc của bếp…</p>}
    {viec.isError && <p role="alert">Chưa đọc được việc của bếp. {loiMe(viec.error as unknown as ApiFailure)}</p>}
    {viec.data && !nhom.length && <p className="vh-muted">Bếp không còn việc chờ của bàn này.</p>}
    {!!nhom.length && <ul className="vh-rows vh-bd" aria-label="Việc bếp đang chờ">{nhom.map((n) => <li key={n.khoa}>
      <div className="min-w-0"><b>{n.ten}</b><small>{n.tram} · chờ {n.ids.length}</small></div>
      <span className="r"><Button variant="outline" className="vh-sm" disabled={ban} aria-label={`Bếp xong ${n.ids.length} ${n.ten} · ${n.tram}`} onClick={() => void xong(n)}>Xong {n.ids.length}</Button></span>
    </li>)}</ul>}
    {bao && <p role={bao.loi ? "alert" : "status"} aria-label="Kết quả bếp làm xong">{bao.chu}</p>}
    <h4 className="vh-bd-h">Đem ra</h4>
    {!conThieu.length ? <p className="vh-muted">Bàn không còn món thiếu.</p>
      : <ul className="vh-rows vh-bd" aria-label="Món còn thiếu">{conThieu.map((i) => <li key={`${i.menu_component_id}-${i.filling_option_ids.join(",")}-${i.component_name}`}>
        <div className="min-w-0"><b>{tenThu(i)}</b><small>còn thiếu {i.missing}</small></div>
        <span className="r"><Button className="vh-primary vh-sm" disabled={ban} aria-label={`Đem ra ${ten} · ${tenThu(i)}`}
          onClick={() => { dong(); demRa({ phien, item: i, ten: tenThu(i) }); }}>Đem ra</Button></span>
      </li>)}</ul>}
  </NganDay>;
}
