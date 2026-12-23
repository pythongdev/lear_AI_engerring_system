"use client";

import { useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { ApiResult } from "@/lib/api/client";
import { FormMenu } from "./form-menu";
import { ngayVietNam } from "./nhan-vien-hien-thi";
import { cacKyDanhGia, dauKyDanhGia, docKyDanhGia, kyDanhGiaHien, lucNhanVien, tenMucDanhGia } from "./nhan-vien-danh-gia-hien-thi";
import { danhGiaGhiChuDaDoi, loiDanhGiaGhiChu, useAnDanhGia, useDanhGia, useSuaDanhGia, useThemDanhGia, type DanhGia, type KyDanhGia } from "./nhan-vien-danh-gia-du-lieu";
import { loiFormNhanVien, NganAnNhanVien, NganFormNhanVien, OChuNhanVien, TrangThaiDocNhanVien } from "./nhan-vien-danh-gia-chung";

const schema = z.object({
  period_start_date: z.string().min(1, "Chọn ngày bắt đầu kỳ."),
  rating_code: z.enum(["good", "ok", "needs_work"], { error: "Chọn mức đánh giá." }),
  remark: z.string().trim(),
});
type Nhap = z.infer<typeof schema>;
type Bao = (s: string) => void;
type TieuDe = RefObject<HTMLHeadingElement | null>;

function FormDanhGia({ ky, t, gui, dong, daLuu, cuoi }: {
  ky: KyDanhGia; t?: DanhGia; gui: (b: Nhap) => Promise<ApiResult<DanhGia>>; dong: () => void; daLuu: () => void; cuoi?: ReactNode;
}) {
  const id = useId();
  const form = useForm<Nhap>({ resolver: zodResolver(schema), defaultValues: {
    period_start_date: t?.period_start_date ?? dauKyDanhGia(ngayVietNam(new Date()), ky), rating_code: t?.rating_code, remark: t?.remark ?? "",
  } });
  const errors = form.formState.errors;
  return <FormMenu form={form} ten={t ? "Sửa đánh giá" : "Thêm đánh giá"} nut={t ? "Lưu thay đổi" : "Lưu đánh giá"} trongNgan
    gui={gui} cacO={["period_start_date", "rating_code", "remark"]} dong={dong} daLuu={() => { daLuu(); dong(); }} {...loiFormNhanVien}>
    {!t && <Field data-invalid={!!errors.period_start_date}>
      <FieldLabel htmlFor={`${id}-ngay`}>Ngày bắt đầu kỳ</FieldLabel>
      <Input id={`${id}-ngay`} type="date" {...form.register("period_start_date")} aria-invalid={!!errors.period_start_date}
        aria-describedby={errors.period_start_date ? `${id}-ngay-loi` : undefined} />
      {errors.period_start_date && <FieldError id={`${id}-ngay-loi`}>{errors.period_start_date.message}</FieldError>}
    </Field>}
    <fieldset className="space-y-2"><legend className="text-sm font-medium">Mức đánh giá</legend>
      <div className="flex flex-wrap gap-2">{(["good", "ok", "needs_work"] as const).map((ma) =>
        <FieldLabel key={ma} className="flex cursor-pointer items-center gap-2 rounded-md border p-3 has-[:checked]:bg-muted" htmlFor={`${id}-${ma}`}>
          <Input id={`${id}-${ma}`} type="radio" value={ma} {...form.register("rating_code")} className="size-4 shadow-none"
            aria-invalid={!!errors.rating_code} aria-describedby={errors.rating_code ? `${id}-muc-loi` : undefined} />{tenMucDanhGia[ma]}
        </FieldLabel>)}</div>
      {errors.rating_code && <FieldError id={`${id}-muc-loi`}>{errors.rating_code.message}</FieldError>}
    </fieldset>
    <OChuNhanVien form={form} o="remark" nhan="Nhận xét (tuỳ chọn)" />
    {cuoi}
  </FormMenu>;
}
function ThemDanhGia({ worker, ky, bao }: { worker: number; ky: KyDanhGia; bao: Bao }) {
  const luu = useThemDanhGia(worker);
  return <NganFormNhanVien ten="Thêm đánh giá" nut="Thêm đánh giá" ban={luu.isPending}>{(dong) =>
    <FormDanhGia ky={ky} gui={(b) => luu.mutateAsync({ ...b, worker_person_id: worker, period_code: ky, remark: b.remark || null })}
      dong={dong} daLuu={() => bao("Đã thêm đánh giá.")} />
  }</NganFormNhanVien>;
}
// Ẩn đi từ trong ngăn sửa như bản thử v2: danh sách mỗi dòng một nút; ẩn xong đóng cả hai ngăn, focus về tiêu đề mục.
function DongDanhGia({ t, bao, tieuDe }: { t: DanhGia; bao: Bao; tieuDe: TieuDe }) {
  const [hoiAn, setHoiAn] = useState(false);
  const veMuc = () => tieuDe.current;
  const sua = useSuaDanhGia(t.worker_person_id, t.staff_review_id);
  const an = useAnDanhGia(t.worker_person_id, t.staff_review_id);
  const ky = kyDanhGiaHien(t.period_code, t.period_start_date);
  async function kiemTra(gui: () => Promise<ApiResult<DanhGia>>) {
    const r = await gui();
    // Dòng có thể biến mất sau đọc lại; lời từ chối vẫn còn ở khối cha.
    if (!r.ok && danhGiaGhiChuDaDoi(r.failure)) bao(loiDanhGiaGhiChu(r.failure));
    return r;
  }
  return <li><section aria-label={`Đánh giá ${ky}`} className="space-y-2 border-b py-4">
    <h4 className="font-medium">{ky}</h4><p>{tenMucDanhGia[t.rating_code]}</p>
    <p className="whitespace-pre-wrap break-words">{t.remark ?? "—"}</p>
    <p className="text-sm text-muted-foreground">Người viết: {t.person_name} · Lúc viết: {lucNhanVien(t.created_at)}</p>
    <NganFormNhanVien ten={`Sửa đánh giá ${ky}`} nut="Sửa" ban={sua.isPending || an.isPending} focusThay={veMuc}>{(dong) => <>
      <FormDanhGia ky={t.period_code} t={t} gui={(b) => kiemTra(() => sua.mutateAsync({ rating_code: b.rating_code, remark: b.remark || null }))}
        dong={dong} daLuu={() => bao("Đã sửa đánh giá.")}
        cuoi={<Button type="button" variant="destructive" aria-label={`Ẩn đánh giá ${ky}`} onClick={() => setHoiAn(true)}>Ẩn đánh giá này</Button>} />
      <NganAnNhanVien ten={`Ẩn đánh giá ${ky}`} mo={hoiAn} dong={() => setHoiAn(false)} ban={an.isPending} focusThay={veMuc}
        gui={() => kiemTra(() => an.mutateAsync({}))} daLuu={() => { bao("Đã ẩn đánh giá."); dong(); }} />
    </>}</NganFormNhanVien>
  </section></li>;
}
export function BoChonKyDanhGia() {
  const params = useSearchParams();
  const router = useRouter();
  const ky = docKyDanhGia(params.get("ky_dg"));
  return <div role="group" aria-label="Chọn kỳ đánh giá" className="flex flex-wrap gap-2">{cacKyDanhGia.map((k) =>
    <Button key={k.code} variant={k.code === ky.code ? "default" : "outline"} aria-pressed={k.code === ky.code} onClick={() => {
      const next = new URLSearchParams(params.toString()); next.set("ky_dg", k.url);
      router.replace(`/chu-quan/nhan-vien?${next}`, { scroll: false });
    }}>{k.ten}</Button>)}</div>;
}
function NoiDungDanhGia({ worker, ky, tieuDe }: { worker: number; ky: KyDanhGia; tieuDe: TieuDe }) {
  const q = useDanhGia(worker, ky);
  const [thongBao, bao] = useState("");
  return <>
    <div className="flex flex-wrap gap-2"><ThemDanhGia worker={worker} ky={ky} bao={bao} />
      <Button variant="outline" disabled={q.isFetching} onClick={() => void q.refetch()}>Đọc lại đánh giá</Button></div>
    {thongBao && <p role="status">{thongBao}</p>}
    <TrangThaiDocNhanVien q={q} ten="đánh giá" daLuu={thongBao.startsWith("Đã ")} />
    {q.data && (q.data.staff_reviews.length === 0 ? <p>Chưa có đánh giá cho loại kỳ này.</p>
      : <ul aria-label="Danh sách đánh giá">{q.data.staff_reviews.map((t) => <DongDanhGia key={t.staff_review_id} t={t} bao={bao} tieuDe={tieuDe} />)}</ul>)}
  </>;
}
export function DanhGiaChuQuan({ worker_person_id }: { worker_person_id: number }) {
  const id = useId();
  const params = useSearchParams();
  const ky = docKyDanhGia(params.get("ky_dg"));
  const tieuDe = useRef<HTMLHeadingElement>(null);
  return <section aria-labelledby={id} className="min-w-0 space-y-3">
    <h3 id={id} ref={tieuDe} tabIndex={-1} className="text-base font-semibold">Đánh giá của chủ quán</h3><p>Chỉ chủ quán xem.</p>
    <BoChonKyDanhGia></BoChonKyDanhGia>
    <NoiDungDanhGia key={`${worker_person_id}-${ky.code}`} worker={worker_person_id} ky={ky.code} tieuDe={tieuDe} />
  </section>;
}

export function DanhGiaGanNhat({ query }: { query: ReturnType<typeof useDanhGia> }) {
  if (query.isError) return <>Chưa đọc được</>;
  if (!query.data) return <span role="status">Đang đọc…</span>;
  const t = query.data.staff_reviews[0];
  return <>{t ? `${tenMucDanhGia[t.rating_code]} · ${cacKyDanhGia.find((k) => k.code === t.period_code)!.ten}` : "—"}</>;
}
