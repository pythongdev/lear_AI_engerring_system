"use client";
// DTN-06 A4: nhật ký của một người, gộp bốn sổ đang có theo ngày: đào tạo, đánh giá, ghi chú, việc đã xong. Chỉ đọc; sửa và ẩn ở mục của từng sổ.

import { useId, useState } from "react";
import { CircleAlert, FileText, GraduationCap, SquareCheck, Star, type LucideIcon } from "lucide-react";
import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import { Button } from "@/components/ui/button";
import { useGhiNhan } from "./du-lieu-dao-tao";
import { useViec } from "./du-lieu-giao-viec";
import { useDanhGia } from "./nhan-vien-danh-gia-du-lieu";
import { kyDanhGiaHien, tenMucDanhGia } from "./nhan-vien-danh-gia-hien-thi";
import { useGhiChuNhanVien } from "./nhan-vien-ghi-chu-du-lieu";
import { ngayHien, ngayVietNam } from "./nhan-vien-hien-thi";

const LOAI = [{ ma: "tat", ten: "Tất cả" }, { ma: "hoc", ten: "Đào tạo" }, { ma: "danhgia", ten: "Đánh giá" }, { ma: "ghichu", ten: "Ghi chú" }, { ma: "viec", ten: "Việc xong" }];
type Dong = { khoa: string; loai: string; luc: string; Hinh: LucideIcon; chu: string; phu?: string | null };

export function NhatKyNhanVien({ nguoi }: { nguoi: number }) {
  const id = useId();
  const [loai, setLoai] = useState("tat");
  const hoc = useGhiNhan(nguoi, false), danhGia = useDanhGia(nguoi), ghiChu = useGhiChuNhanVien(nguoi), viec = useViec(nguoi);
  const nguon = [[hoc, "đào tạo"], [danhGia, "đánh giá"], [ghiChu, "ghi chú"], [viec, "việc"]] as const;
  const hong = nguon.filter(([q]) => q.isError), cho = nguon.filter(([q]) => q.isPending && !q.isError);
  const ds: Dong[] = [
    ...(hoc.data?.training_records ?? []).filter((r) => r.trainee_person_id === nguoi && r.hidden_at === null).map((r) => ({ khoa: `h${r.training_record_id}`, loai: "hoc", luc: r.created_at, Hinh: r.rating === "not_yet" ? CircleAlert : GraduationCap,
      chu: [r.rating === "pass" ? "Làm được" : r.rating === "not_yet" ? r.training_lesson_id ? "Cần kèm thêm" : "Chưa làm được" : "Nhận xét đào tạo", r.training_lesson_name].filter(Boolean).join(": "), phu: r.remark })),
    ...(danhGia.data?.staff_reviews ?? []).filter((r) => r.hidden_at === null).map((r) => ({ khoa: `d${r.staff_review_id}`, loai: "danhgia", luc: r.created_at, Hinh: Star, chu: `Đánh giá: ${tenMucDanhGia[r.rating_code]}`, phu: [kyDanhGiaHien(r.period_code, r.period_start_date), r.remark].filter(Boolean).join(". ") })),
    ...(ghiChu.data?.staff_notes ?? []).filter((r) => r.hidden_at === null).map((r) => ({ khoa: `g${r.staff_note_id}`, loai: "ghichu", luc: r.created_at, Hinh: FileText, chu: "Ghi chú riêng", phu: r.body })),
    ...(viec.data?.assigned_tasks ?? []).filter((t) => t.assignee_person_id === nguoi && t.hidden_at === null && t.done).map((t) => ({ khoa: `v${t.assigned_task_id}`, loai: "viec", luc: t.marks.at(-1)?.created_at ?? t.created_at, Hinh: SquareCheck, chu: "Xong việc", phu: t.content })),
  ].filter((x) => loai === "tat" || x.loai === loai).sort((a, b) => Date.parse(b.luc) - Date.parse(a.luc));
  const theoNgay = new Map<string, Dong[]>();
  for (const x of ds) { const n = ngayVietNam(new Date(x.luc)); theoNgay.set(n, [...theoNgay.get(n) ?? [], x]); }
  return <section aria-labelledby={id} className="space-y-3">
    <h3 id={id} className="text-base font-semibold">Nhật ký</h3>
    <BoChonLocCham nhan="Lọc nhật ký" cacMuc={LOAI} dangChon={loai} chon={setLoai} className="flex flex-wrap gap-2" />
    {hong.length > 0 && <div role="alert" className="space-y-2"><p>Chưa đọc được {hong.map(([, ten]) => ten).join(", ")}, nên nhật ký có thể thiếu.</p><Button variant="outline" className="min-h-11" onClick={() => hong.forEach(([q]) => void q.refetch())}>Đọc lại nhật ký</Button></div>}
    {cho.length > 0 && <p role="status">Đang đọc {cho.map(([, ten]) => ten).join(", ")}…</p>}
    {ds.length === 0 && !cho.length && !hong.length && <p className="text-muted-foreground">Chưa ghi gì.</p>}
    {[...theoNgay].map(([ngay, dong]) => <section key={ngay} aria-label={`Ngày ${ngayHien(ngay)}`} className="space-y-1"><h4 className="text-sm font-medium text-muted-foreground">{ngayHien(ngay)}</h4>
      <ul className="divide-y rounded-lg border">{dong.map((x) => <li key={x.khoa} className="flex gap-3 p-3"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted"><x.Hinh className="size-5" /></span>
        <div className="min-w-0"><p className="font-medium wrap-anywhere">{x.chu}</p>{x.phu && <p className="text-sm whitespace-pre-wrap wrap-anywhere text-muted-foreground">{x.phu}</p>}</div></li>)}</ul></section>)}
  </section>;
}
