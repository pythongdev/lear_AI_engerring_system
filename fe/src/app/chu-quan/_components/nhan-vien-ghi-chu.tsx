"use client";

import { useId, useRef, useState, type RefObject } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FormMenu, chuMenu } from "./form-menu";
import type { ApiResult } from "@/lib/api/client";
import { danhGiaGhiChuDaDoi, loiDanhGiaGhiChu } from "./nhan-vien-danh-gia-du-lieu";
import { loiFormNhanVien, NganAnNhanVien, NganFormNhanVien, OChuNhanVien, TrangThaiDocNhanVien } from "./nhan-vien-danh-gia-chung";
import { lucNhanVien } from "./nhan-vien-danh-gia-hien-thi";
import { useAnGhiChuNhanVien, useGhiChuNhanVien, useThemGhiChuNhanVien, type GhiChu } from "./nhan-vien-ghi-chu-du-lieu";

// 500 là giới hạn ô nhập của phiếu NV-11, không phải ràng buộc API.
const schema = z.object({ body: chuMenu.max(500, "Nhập tối đa 500 ký tự.") });
type Bao = (s: string) => void;
type TieuDe = RefObject<HTMLHeadingElement | null>;
function ThemGhiChu({ worker, bao }: { worker: number; bao: Bao }) {
  const luu = useThemGhiChuNhanVien(worker);
  return <NganFormNhanVien ten="Thêm ghi chú" nut="Thêm ghi chú" ban={luu.isPending}>{(dong) =>
    <FormGhiChu gui={(b) => luu.mutateAsync({ ...b, worker_person_id: worker })} dong={dong} daLuu={() => bao("Đã thêm ghi chú.")} />
  }</NganFormNhanVien>;
}
type Nhap = z.infer<typeof schema>;
function FormGhiChu({ gui, dong, daLuu }: { gui: (b: Nhap) => Promise<ApiResult<GhiChu>>; dong: () => void; daLuu: () => void }) {
  const form = useForm<Nhap>({ resolver: zodResolver(schema), defaultValues: { body: "" } });
  return <FormMenu form={form} ten="Thêm ghi chú" nut="Lưu ghi chú" trongNgan cacO={["body"]} {...loiFormNhanVien}
    gui={gui} dong={dong} daLuu={() => { daLuu(); dong(); }}>
    <OChuNhanVien form={form} o="body" nhan="Nội dung ghi chú" maxLength={500} />
  </FormMenu>;
}
function DongGhiChu({ t, bao, tieuDe }: { t: GhiChu; bao: Bao; tieuDe: TieuDe }) {
  const an = useAnGhiChuNhanVien(t.worker_person_id, t.staff_note_id);
  const [hoiAn, setHoiAn] = useState(false);
  const ten = `Ẩn ghi chú ${lucNhanVien(t.created_at)} của ${t.person_name}`;
  return <li><section aria-label={`Ghi chú ${t.staff_note_id}`} className="space-y-2 border-b py-4">
    <p className="whitespace-pre-wrap break-words">{t.body}</p>
    <p className="text-sm text-muted-foreground">{lucNhanVien(t.created_at)} · {t.person_name}</p>
    <Button variant="outline" className="min-h-11 min-w-11" aria-label={ten} onClick={() => setHoiAn(true)}>Ẩn</Button>
    <NganAnNhanVien ten={ten} mo={hoiAn} dong={() => setHoiAn(false)} ban={an.isPending} focusThay={() => tieuDe.current} gui={async () => {
      const r = await an.mutateAsync({});
      if (!r.ok && danhGiaGhiChuDaDoi(r.failure)) bao(loiDanhGiaGhiChu(r.failure));
      return r;
    }} daLuu={() => bao("Đã ẩn ghi chú.")} />
  </section></li>;
}
function NoiDungGhiChu({ worker, tieuDe }: { worker: number; tieuDe: TieuDe }) {
  const q = useGhiChuNhanVien(worker);
  const [thongBao, bao] = useState("");
  return <>
    <div className="flex flex-wrap gap-2"><ThemGhiChu worker={worker} bao={bao} />
      <Button variant="outline" disabled={q.isFetching} onClick={() => void q.refetch()}>Đọc lại ghi chú</Button></div>
    {thongBao && <p role="status">{thongBao}</p>}
    <TrangThaiDocNhanVien q={q} ten="ghi chú" daLuu={thongBao.startsWith("Đã ")} />
    {q.data && (q.data.staff_notes.length === 0 ? <p>Chưa có ghi chú cho người này.</p>
      : <ul aria-label="Sổ ghi chú">{q.data.staff_notes.map((t) => <DongGhiChu key={t.staff_note_id} t={t} bao={bao} tieuDe={tieuDe} />)}</ul>)}
  </>;
}
export function GhiChuChuQuan({ worker_person_id }: { worker_person_id: number }) {
  const id = useId();
  const tieuDe = useRef<HTMLHeadingElement>(null);
  return <section aria-labelledby={id} className="min-w-0 space-y-3">
    <h3 id={id} ref={tieuDe} tabIndex={-1} className="text-base font-semibold">Ghi chú của chủ quán</h3><p>Sổ ghi chú riêng · Chỉ chủ quán xem.</p>
    <NoiDungGhiChu key={worker_person_id} worker={worker_person_id} tieuDe={tieuDe} />
  </section>;
}
