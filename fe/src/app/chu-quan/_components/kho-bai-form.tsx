"use client";

import { useId, useState, type ReactNode } from "react";
import { useForm, type FieldPath, type FieldValues, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NganDay } from "@/components/shared/ngan-day";
import { CAC_PHAN, linkYoutube, tenPhan, type PhanHoc } from "@/components/shared/bai-dao-tao";
import { FormMenu } from "./form-menu";
import { loiBai, noiDungCua, oLoiBai, useAnBai, useSuaBai, useThemBai, type Bai } from "./du-lieu-kho-bai";

const loi = { loi: loiBai, oLoi: oLoiBai, trongNgan: true };
type Kieu = { dong: () => void; bao: (s: string) => void };

function O<T extends FieldValues>({ form, o, nhan, nhac, dai = false, goiY, children }: {
  form: UseFormReturn<T>; o: FieldPath<T>; nhan: string; nhac?: string; dai?: boolean; goiY?: string; children?: ReactNode;
}) {
  const id = useId();
  const sai = form.getFieldState(o, form.formState).error?.message;
  const props = { id, "aria-invalid": !!sai, "aria-describedby": [nhac && `${id}-nhac`, sai && `${id}-loi`].filter(Boolean).join(" ") || undefined, placeholder: goiY, ...form.register(o) };
  return <Field data-invalid={!!sai}><FieldLabel htmlFor={id}>{nhan}</FieldLabel>
    {nhac && <FieldDescription id={`${id}-nhac`}>{nhac}</FieldDescription>}
    {children ? <select {...props} className="min-h-11 w-full rounded-md border bg-background px-3 text-base">{children}</select>
      : dai ? <textarea {...props} className="field-sizing-content min-h-24 w-full rounded-md border bg-background p-3 text-base aria-invalid:border-destructive" />
        : <Input {...props} className="min-h-11 text-base md:text-base" />}
    {sai && <FieldError id={`${id}-loi`}>{sai}</FieldError>}
  </Field>;
}
const NhacVideo = () => <p className="rounded-xl bg-muted p-3 text-sm">Trên YouTube, chọn chế độ <b>Không công khai</b>: người có link mới xem được, tìm kiếm không ra. Link vẫn chuyển tiếp được, nên tỉ lệ bột, canh và nước chấm hãy viết trong bài, đừng nói trong video.</p>;

const motBai = z.object({
  name: z.string().trim().min(1, "Đặt tên cho bài."),
  section: z.enum(["chung", "quay", "trang_banh", "gap_banh", "canh", "don_ban", "di_giao"]),
  youtube_link: z.string().trim(),
  steps: z.string().trim().min(1, "Viết ít nhất một bước."),
  pass_criteria: z.string().trim().min(1, "Viết ít nhất một điều để biết là làm được."),
  common_mistakes: z.string().trim(),
});
type OBai = z.infer<typeof motBai>;
const cacO: FieldPath<OBai>[] = ["name", "section", "youtube_link", "steps", "pass_criteria", "common_mistakes"];
const than = (v: OBai) => ({ ...v, common_mistakes: v.common_mistakes || null, youtube_link: v.youtube_link || null });
const CacO = ({ form, moi }: { form: UseFormReturn<OBai>; moi: boolean }) => <>
  <O form={form} o="name" nhan="Tên bài" goiY="Ví dụ: Tráng bánh mỏng" />
  <O form={form} o="section" nhan="Ai phải học">{CAC_PHAN.map((p) => <option key={p.ma} value={p.ma}>{p.ten}</option>)}</O>
  {moi && <><O form={form} o="youtube_link" nhan="Link YouTube, chưa quay thì để trống" goiY="https://youtu.be/..." /><NhacVideo /></>}
  <O form={form} o="steps" nhan="Các bước, mỗi dòng một bước" dai goiY="Múc một muôi bột vừa đủ" />
  <O form={form} o="pass_criteria" nhan="Thế nào là làm được" nhac="Viết điều nhìn thấy được. Lúc chấm ai cũng nhìn vào câu này." dai goiY="Mười cái liền đều mỏng, không rách" />
  <O form={form} o="common_mistakes" nhan="Lỗi hay gặp, có thì ghi" dai />
</>;

export function NganThemBai({ phan, dong, bao }: Kieu & { phan: PhanHoc }) {
  const luu = useThemBai();
  const [dau] = useState(() => crypto.randomUUID()); // một dấu cho cả lần mở ngăn: mất phản hồi rồi bấm lại không ra hai bài
  const form = useForm<OBai>({ resolver: zodResolver(motBai), defaultValues: { name: "", section: phan, youtube_link: "", steps: "", pass_criteria: "", common_mistakes: "" } });
  return <NganDay open onOpenChange={(m) => { if (!m) dong(); }} tieuDe="Thêm bài">
    <FormMenu form={form} ten="Thêm bài" nut="Thêm bài" cacO={cacO} {...loi} dong={dong}
      gui={(v) => luu.mutateAsync({ ...than(v), submission_code: dau })} daLuu={(b) => { bao(`Đã thêm vào phần ${tenPhan(b.section)}.`); dong(); }}><CacO form={form} moi /></FormMenu>
  </NganDay>;
}
export function NganSuaBai({ bai, dong, bao }: Kieu & { bai: Bai }) {
  const [goc] = useState(bai); // sửa trên bản lúc mở ngăn; bản đọc lại giữa chừng không được đổi số bản gửi đi
  const luu = useSuaBai(goc.training_lesson_id);
  const cu = noiDungCua(goc);
  const form = useForm<OBai>({ resolver: zodResolver(motBai), defaultValues: { ...cu, youtube_link: cu.youtube_link ?? "", common_mistakes: cu.common_mistakes ?? "" } });
  return <NganDay open onOpenChange={(m) => { if (!m) dong(); }} tieuDe="Sửa bài">
    <FormMenu form={form} ten="Sửa bài" nut="Lưu bài" cacO={cacO} {...loi} dong={dong}
      gui={(v) => luu.mutateAsync({ ...than(v), version: goc.version })} daLuu={() => { bao("Đã lưu bài."); dong(); }}><CacO form={form} moi={false} /></FormMenu>
  </NganDay>;
}
const motLink = z.object({ youtube_link: z.string().trim().min(1, "Dán link video vào đây.") });
export function NganVideo({ bai, go, dong, bao }: Kieu & { bai: Bai; go: boolean }) {
  const [goc] = useState(bai);
  const luu = useSuaBai(goc.training_lesson_id);
  const form = useForm<{ youtube_link: string }>({ resolver: go ? undefined : zodResolver(motLink), defaultValues: { youtube_link: goc.youtube_code ? linkYoutube(goc.youtube_code) : "" } });
  const ten = go ? "Gỡ video" : goc.youtube_code ? "Đổi video" : "Dán link YouTube";
  return <NganDay open onOpenChange={(m) => { if (!m) dong(); }} tieuDe={ten} moTa={goc.name}>
    <FormMenu form={form} ten={ten} nut={go ? "Gỡ video" : "Lưu video"} cacO={go ? [] : ["youtube_link"]} {...loi} dong={dong}
      gui={({ youtube_link }) => luu.mutateAsync({ ...noiDungCua(goc), youtube_link: go ? null : youtube_link, version: goc.version })}
      daLuu={() => { bao(go ? "Đã gỡ video. Các bước vẫn còn." : "Đã lưu video."); dong(); }}>
      {go ? <p>Bài vẫn còn đủ các bước. Video trên YouTube không bị xoá.</p> : <><O form={form} o="youtube_link" nhan="Link video" goiY="https://youtu.be/..." /><NhacVideo /></>}
    </FormMenu>
  </NganDay>;
}
const motLyDo = z.object({ reason: z.string().trim().min(1, "Ghi lý do để sau này xem lại.") });
/** xong: ẩn được thì đóng luôn ngăn của bài, vì bài không còn để xem. */
export function NganAnBai({ bai, dong, xong, bao, focusThay }: Kieu & { bai: Bai; xong: () => void; focusThay?: () => HTMLElement | null }) {
  const [goc] = useState(bai);
  const an = useAnBai(goc.training_lesson_id);
  const form = useForm<{ reason: string }>({ resolver: zodResolver(motLyDo), defaultValues: { reason: "" } });
  return <NganDay open onOpenChange={(m) => { if (!m) dong(); }} tieuDe="Ẩn bài này?" moTa={goc.name} focusThay={focusThay}>
    <FormMenu form={form} ten="Ẩn bài" nut="Ẩn bài" cacO={["reason"]} {...loi} dong={dong} gui={(b) => an.mutateAsync(b)} daLuu={() => { bao("Đã ẩn bài."); xong(); }}>
      <p>Bài biến khỏi danh sách và lộ trình của mọi người. Ghi nhận cũ vẫn giữ.</p><O form={form} o="reason" nhan="Lý do" />
    </FormMenu>
  </NganDay>;
}
