"use client";

import { useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { NganDay } from "@/components/shared/ngan-day";
import { TieuChi } from "@/components/shared/bai-dao-tao";
import { FormMenu } from "./form-menu";
import type { Bai } from "./du-lieu-kho-bai";
import { loiGhiNhanBai, useGhiNhanBai } from "./du-lieu-tien-do";

const motGhi = z.object({ rating: z.enum(["pass", "not_yet"], { error: "Chọn một trong hai." }), remark: z.string().trim().max(500, "Viết nhiều nhất 500 chữ.") })
  .refine((v) => v.rating !== "not_yet" || !!v.remark, { path: ["remark"], message: "Ghi chỗ chưa được để lần sau kèm đúng chỗ." });
type O = z.infer<typeof motGhi>;
const HAI = [["pass", "Làm được", Check], ["not_yet", "Cần kèm thêm", CircleAlert]] as const;

/** Ghi một người làm được hay cần kèm thêm một bài; tiêu chí của bài đứng ngay trên hai nút (DTN-04 A2). */
export function NganGhiNhanBai({ nguoi, bai, dong, bao, focusThay }: {
  nguoi: { person_id: number; display_name: string }; bai: Bai; dong: () => void; bao: (s: string) => void; focusThay?: () => HTMLElement | null;
}) {
  const id = useId();
  const luu = useGhiNhanBai();
  const [dau] = useState(() => crypto.randomUUID()); // một dấu cho cả lần mở ngăn: mất phản hồi rồi bấm lại không ghi đôi
  const form = useForm<O>({ resolver: zodResolver(motGhi), defaultValues: { remark: "" } });
  const chon = useWatch({ control: form.control, name: "rating" });
  const loi = form.formState.errors;
  return <NganDay open onOpenChange={(m) => { if (!m) dong(); }} tieuDe={`Ghi nhận ${nguoi.display_name}`} moTa={bai.name} focusThay={focusThay}>
    <FormMenu form={form} ten={`Ghi nhận ${nguoi.display_name}`} nut="Lưu ghi nhận" cacO={["rating", "remark"]} trongNgan dong={dong}
      loi={loiGhiNhanBai} oLoi={(f) => f.kind === "rejected" ? f.field : undefined}
      gui={({ rating, remark }) => luu.mutateAsync({ trainee_person_id: nguoi.person_id, training_lesson_id: bai.training_lesson_id, rating, ...(remark ? { remark } : {}), submission_code: dau })}
      daLuu={() => { bao(`Đã ghi nhận ${nguoi.display_name}, bài ${bai.name}.`); dong(); }}>
      <section className="space-y-2 rounded-xl bg-muted p-3 text-base"><h3 className="font-semibold">Thế nào là làm được</h3><TieuChi chu={bai.pass_criteria} /></section>
      <div role="group" aria-labelledby={`${id}-hoi`} aria-describedby={loi.rating ? `${id}-loi` : undefined} className="space-y-2">
        <p id={`${id}-hoi`} className="text-sm font-medium">Bạn thấy thế nào?</p>
        <div className="grid grid-cols-2 gap-2">{HAI.map(([ma, ten, Hinh], i) => <Button key={ma} type="button" variant={chon === ma ? "default" : "outline"} aria-pressed={chon === ma} className="h-auto min-h-14 text-base"
          {...(i === 0 ? { ref: form.register("rating").ref } : {})} onClick={() => form.setValue("rating", ma, { shouldValidate: !!loi.rating, shouldDirty: true })}><Hinh aria-hidden="true" />{ten}</Button>)}</div>
        {loi.rating && <FieldError id={`${id}-loi`}>{loi.rating.message}</FieldError>}
      </div>
      <Field data-invalid={!!loi.remark}><FieldLabel htmlFor={`${id}-chu`}>{chon === "not_yet" ? "Chỗ nào chưa được" : "Nhận xét, có thì ghi"}</FieldLabel>
        <textarea id={`${id}-chu`} aria-invalid={!!loi.remark} aria-describedby={loi.remark ? `${id}-chu-loi` : undefined} placeholder={chon === "not_yet" ? "Ví dụ: đổ nhiều bột nên bánh dày" : undefined}
          className="field-sizing-content min-h-24 w-full rounded-md border bg-background p-3 text-base aria-invalid:border-destructive" {...form.register("remark")} />
        {loi.remark && <FieldError id={`${id}-chu-loi`}>{loi.remark.message}</FieldError>}
        <p className="text-sm text-muted-foreground">Người học đọc được lời này.</p></Field>
    </FormMenu>
  </NganDay>;
}
