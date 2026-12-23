"use client";

import { useId } from "react";
import { useForm, type FieldValues, type FieldPath, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FormMenu, chuMenu } from "./form-menu";
import { gioVietNam, ngayHien } from "./nhan-vien-hien-thi";
import { baoDaGhi, canDocLaiCong, loiChamCong, oLoiChamCong, useHuyCong, useTickCong, type OCong } from "./nhan-vien-cham-cong-du-lieu";

export function ONhapNhanVien<T extends FieldValues>({ form, o, nhan, type }: {
  form: UseFormReturn<T>; o: FieldPath<T>; nhan: string; type: "date" | "time" | "text";
}) {
  const id = useId();
  const error = form.getFieldState(o, form.formState).error?.message;
  const props = { id, "aria-invalid": !!error, "aria-describedby": error ? `${id}-loi` : undefined, ...form.register(o) };
  return <Field data-invalid={!!error}>
    <FieldLabel htmlFor={id}>{nhan}</FieldLabel>
    <Input {...props} type={type} />
    {error && <FieldError id={`${id}-loi`}>{error}</FieldError>}
  </Field>;
}
export function DangGhiNhanVien({ ban }: { ban: boolean }) {
  return ban && <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
    <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Đang gửi và đọc lại…
  </p>;
}
const gioSchema = z.object({ arrived_at: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/, "Nhập giờ dạng HH:mm.") });
type Bao = (message: string) => void;
// bayGio (NV2-03, ADR-172 điểm 9): nút điền giờ máy theo giờ Việt Nam; chủ quán vẫn sửa được hoặc xoá trống.
export function TickChamCong({ nguoi, ten, ngay, bao, dong, bayGio = false }: { nguoi: number; ten: string; ngay: string; bao: Bao; dong: () => void; bayGio?: boolean }) {
  const luu = useTickCong();
  const form = useForm<z.infer<typeof gioSchema>>({ resolver: zodResolver(gioSchema), defaultValues: { arrived_at: "" } });
  return <FormMenu form={form} ten={`Tick có đi làm ${ten} ngày ${ngayHien(ngay)}`} nut="Lưu" trongNgan cacO={["arrived_at"]}
    loi={loiChamCong} oLoi={oLoiChamCong} dong={dong} daLuu={dong}
    gui={async ({ arrived_at }) => {
      const { ketQua, daDocLai } = await luu.mutateAsync({ worker_person_id: nguoi, work_date: ngay,
        ...(arrived_at ? { arrived_at: `${ngay}T${arrived_at}:00+07:00` } : {}),
      });
      if (ketQua.ok) bao(baoDaGhi(daDocLai, "Đã tick có đi làm."));
      else if (canDocLaiCong(ketQua.failure)) bao(loiChamCong(ketQua.failure));
      return ketQua;
    }}>
    <ONhapNhanVien form={form} o="arrived_at" nhan="Giờ đến (tuỳ chọn)" type="time" />
    {bayGio && <Button type="button" variant="outline" onClick={() => form.setValue("arrived_at", gioVietNam(new Date().toISOString()), { shouldValidate: true })}>Bây giờ</Button>}
    <p className="text-sm text-muted-foreground">Giờ Việt Nam (GMT+7). Có thể để trống.</p>
    <DangGhiNhanVien ban={luu.isPending} />
  </FormMenu>;
}
const huySchema = z.object({ cancel_note: chuMenu });
/** Form huỷ ô công trong ngăn ô công của một ngày (NV2-03, NV2-05). Ghi chú bắt buộc. */
export function FormHuyCong({ o, bao, dong }: { o: OCong; bao: Bao; dong: () => void }) {
  const luu = useHuyCong(o.attendance_day_id);
  const form = useForm<z.infer<typeof huySchema>>({ resolver: zodResolver(huySchema), defaultValues: { cancel_note: "" } });
  const ten = `Huỷ ô công ${o.worker_name} ngày ${ngayHien(o.work_date)}`;
  return <FormMenu form={form} ten={ten} nut="Xác nhận huỷ công" nutDong="Giữ ô công" trongNgan cacO={["cancel_note"]} loi={loiChamCong} oLoi={oLoiChamCong}
    dong={dong} daLuu={dong} gui={async (body) => {
      const { ketQua, daDocLai } = await luu.mutateAsync(body);
      if (ketQua.ok) bao(baoDaGhi(daDocLai, "Đã huỷ ô công."));
      else if (canDocLaiCong(ketQua.failure)) bao(loiChamCong(ketQua.failure));
      return ketQua;
    }}>
    <ONhapNhanVien form={form} o="cancel_note" nhan="Ghi chú huỷ (bắt buộc)" type="text" />
    <DangGhiNhanVien ban={luu.isPending} />
  </FormMenu>;
}
