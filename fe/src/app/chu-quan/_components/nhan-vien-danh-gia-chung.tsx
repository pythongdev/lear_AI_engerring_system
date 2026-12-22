"use client";

import { useId, useState, type ReactNode } from "react";
import { useForm, type FieldPath, type FieldValues, type UseFormReturn } from "react-hook-form";
import { LoaderCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "./nhan-vien-danh-gia-tai";
import { vungCham } from "./nhan-vien-hien-thi";
import type { ApiFailure, ApiResult } from "@/lib/api/client";
import { FormMenu } from "./form-menu";
import { loiDanhGiaGhiChu, oLoiDanhGiaGhiChu } from "./nhan-vien-danh-gia-du-lieu";
import { lucNhanVien } from "./nhan-vien-danh-gia-hien-thi";

export const loiFormNhanVien = { loi: loiDanhGiaGhiChu, oLoi: oLoiDanhGiaGhiChu };
export function TrangThaiDocNhanVien({ q, ten, daLuu = false, loi = loiDanhGiaGhiChu }: {
  q: { isPending: boolean; isFetching: boolean; isError: boolean; fetchStatus: string; data: unknown; dataUpdatedAt: number; error: ApiFailure | null };
  ten: string; daLuu?: boolean; loi?: (f: ApiFailure, doc: boolean) => string;
}) {
  return <>
    {q.isPending && <Skeleton ten={q.fetchStatus === "paused" ? "Đang chờ kết nối." : `Đang đọc ${ten}…`} />}
    {!q.isPending && q.isFetching && <p role="status" className="text-sm text-muted-foreground">Đang cập nhật…</p>}
    {q.isError && <Alert role="alert"><AlertDescription>
      <p>Chưa đọc được {ten}</p>
      {q.error && <p>{loi(q.error, true)}</p>}
      {q.data !== undefined && <p>Đang giữ bản đọc trước, lúc {lucNhanVien(q.dataUpdatedAt)}.</p>}
      {daLuu && <p>Đã lưu nhưng chưa đọc lại được.</p>}
    </AlertDescription></Alert>}
  </>;
}
export function HopThoaiNhanVien({ ten, nut, ban, children }: {
  ten: string; nut: string; ban: boolean; children: (dong: () => void) => ReactNode;
}) {
  const [mo, setMo] = useState(false);
  return <Dialog open={mo} onOpenChange={(open) => { if (!ban) setMo(open); }}>
    <DialogTrigger asChild><Button variant="outline" aria-label={ten}>{nut}</Button></DialogTrigger>
    <DialogContent showCloseButton={false} className={`max-h-[90dvh] overflow-y-auto ${vungCham}`}>
      <DialogTitle>{ten}</DialogTitle><DialogDescription>Chỉ chủ quán xem.</DialogDescription>
      {children(() => setMo(false))}
      {ban && <p role="status" className="flex items-center gap-2 text-sm"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Đang lưu…</p>}
    </DialogContent>
  </Dialog>;
}
export function OChuNhanVien<T extends FieldValues>({ form, o, nhan, maxLength }: {
  form: UseFormReturn<T>; o: FieldPath<T>; nhan: string; maxLength?: number;
}) {
  const id = useId();
  const error = form.getFieldState(o, form.formState).error?.message;
  return <Field data-invalid={!!error}><FieldLabel htmlFor={id}>{nhan}</FieldLabel>
    <textarea id={id} {...form.register(o)} maxLength={maxLength} className="min-h-24 w-full rounded-md border bg-background p-2 focus-visible:outline-2 focus-visible:outline-ring"
      aria-invalid={!!error} aria-describedby={error ? `${id}-loi` : undefined} />
    {error && <FieldError id={`${id}-loi`}>{error}</FieldError>}
  </Field>;
}
export function FormAnNhanVien<R>({ ten, gui, dong, daLuu }: {
  ten: string; gui: () => Promise<ApiResult<R>>; dong: () => void; daLuu: () => void;
}) {
  const form = useForm<Record<string, never>>({ defaultValues: {} });
  return <FormMenu form={form} ten={ten} nut="Xác nhận ẩn" gui={gui} cacO={[]} dong={dong} daLuu={() => { daLuu(); dong(); }} {...loiFormNhanVien}>
    <p>Mục này sẽ ẩn khỏi danh sách, nội dung vẫn được giữ.</p>
  </FormMenu>;
}
