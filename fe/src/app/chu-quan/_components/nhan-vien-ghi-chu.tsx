"use client";

import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormMenu, chuMenu } from "./form-menu";
import { danhGiaGhiChuDaDoi, loiDanhGiaGhiChu } from "./nhan-vien-danh-gia-du-lieu";
import { FormAnNhanVien, HopThoaiNhanVien, loiFormNhanVien, OChuNhanVien, TrangThaiDocNhanVien } from "./nhan-vien-danh-gia-chung";
import { lucNhanVien } from "./nhan-vien-danh-gia-hien-thi";
import { useAnGhiChuNhanVien, useGhiChuNhanVien, useThemGhiChuNhanVien, type GhiChu } from "./nhan-vien-ghi-chu-du-lieu";

// 500 là giới hạn ô nhập của phiếu NV-11, không phải ràng buộc API.
const schema = z.object({ body: chuMenu.max(500, "Nhập tối đa 500 ký tự.") });
type Bao = (s: string) => void;
function ThemGhiChu({ worker, bao }: { worker: number; bao: Bao }) {
  const luu = useThemGhiChuNhanVien(worker);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { body: "" } });
  return <FormMenu form={form} ten="Thêm ghi chú" nut="Thêm ghi chú" cacO={["body"]} {...loiFormNhanVien}
    gui={(b) => luu.mutateAsync({ ...b, worker_person_id: worker })} daLuu={() => { form.reset(); bao("Đã thêm ghi chú."); }}>
    <OChuNhanVien form={form} o="body" nhan="Nội dung ghi chú" maxLength={500} />
    {luu.isPending && <p role="status" className="flex items-center gap-2"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Đang lưu…</p>}
  </FormMenu>;
}
function DongGhiChu({ t, bao }: { t: GhiChu; bao: Bao }) {
  const an = useAnGhiChuNhanVien(t.worker_person_id, t.staff_note_id);
  const ten = `Ẩn ghi chú ${lucNhanVien(t.created_at)} của ${t.person_name}`;
  return <li><section aria-label={`Ghi chú ${t.staff_note_id}`} className="space-y-2 border-b py-4">
    <p className="whitespace-pre-wrap break-words">{t.body}</p>
    <p className="text-sm text-muted-foreground">{lucNhanVien(t.created_at)} · {t.person_name}</p>
    <HopThoaiNhanVien ten={ten} nut="Ẩn" ban={an.isPending}>{(dong) =>
      <FormAnNhanVien ten={ten} gui={async () => {
        const r = await an.mutateAsync({});
        if (!r.ok && danhGiaGhiChuDaDoi(r.failure)) bao(loiDanhGiaGhiChu(r.failure));
        return r;
      }} dong={dong} daLuu={() => bao("Đã ẩn ghi chú.")} />
    }</HopThoaiNhanVien>
  </section></li>;
}
function NoiDungGhiChu({ worker }: { worker: number }) {
  const q = useGhiChuNhanVien(worker);
  const [thongBao, bao] = useState("");
  return <>
    <Button variant="outline" disabled={q.isFetching} onClick={() => void q.refetch()}>Đọc lại ghi chú</Button>
    {thongBao && <p role="status">{thongBao}</p>}
    <TrangThaiDocNhanVien q={q} ten="ghi chú" daLuu={thongBao.startsWith("Đã ")} />
    {q.data && (q.data.staff_notes.length === 0 ? <p>Chưa có ghi chú cho người này.</p>
      : <ul aria-label="Sổ ghi chú">{q.data.staff_notes.map((t) => <DongGhiChu key={t.staff_note_id} t={t} bao={bao} />)}</ul>)}
    <ThemGhiChu worker={worker} bao={bao} />
  </>;
}
export function GhiChuChuQuan({ worker_person_id }: { worker_person_id: number }) {
  const id = useId();
  return <section aria-labelledby={id} className="min-w-0 space-y-3 border-t pt-6">
    <h3 id={id} className="text-base font-semibold">Ghi chú của chủ quán</h3><p>Sổ ghi chú riêng · Chỉ chủ quán xem.</p>
    <NoiDungGhiChu key={worker_person_id} worker={worker_person_id} />
  </section>;
}
