"use client";

import { useId } from "react";
import { useViec, type Viec } from "./du-lieu-giao-viec";
import { gioVietNam, ngayHien, ngayVietNam } from "./nhan-vien-hien-thi";
import { TrangThaiDocNhanVien } from "./nhan-vien-tien-cong-trang-thai";

export function trangThaiViec(viec: Pick<Viec, "done" | "due_at">, now: Date) {
  if (viec.done) return "Đã xong";
  return viec.due_at !== null && new Date(viec.due_at).getTime() < now.getTime() ? "Quá hạn" : "Chưa xong";
}

export function ViecDuocGiao({ nguoi }: { nguoi: number }) {
  const id = useId();
  const query = useViec(nguoi);
  const now = new Date();
  const tasks = query.data?.assigned_tasks.filter((t) => t.assignee_person_id === nguoi && t.hidden_at === null);
  return <section aria-labelledby={id} className="space-y-3">
    <h3 id={id} className="text-base font-semibold">Việc được giao</h3>
    <TrangThaiDocNhanVien query={query} />
    {tasks && (tasks.length === 0 ? <p>Chưa có việc nào.</p> : <ul aria-label="Việc được giao" className="space-y-3">
      {tasks.map((t) => <li key={t.assigned_task_id}><section aria-label={t.content} className="space-y-1 break-words border-b pb-3">
        <p className="whitespace-pre-wrap font-medium">{t.content}</p>
        <p>{t.due_at ? `Hạn: ${ngayHien(ngayVietNam(new Date(t.due_at)))} ${gioVietNam(t.due_at)} · Giờ Việt Nam` : "Chưa có hạn"}</p>
        {t.training_lesson && <p>Bài học: {t.training_lesson.name}{t.training_lesson.hidden && " (bài đã ẩn)"}</p>}
        <p>{trangThaiViec(t, now)}</p>
      </section></li>)}
    </ul>)}
    <a className="inline-flex min-h-11 items-center text-primary underline underline-offset-4" href={`/chu-quan/giao-viec?assignee_person_id=${nguoi}`}>Mở trang Giao việc</a>
  </section>;
}

/** Số việc sống, chưa xong, đã quá hạn của từng người; người không có việc quá hạn không có mặt (ADR-172 điểm 3, 5). */
export function demQuaHan(viec: Viec[], now: Date) {
  const dem = new Map<number, number>();
  for (const t of viec) {
    if (t.hidden_at === null && trangThaiViec(t, now) === "Quá hạn") dem.set(t.assignee_person_id, (dem.get(t.assignee_person_id) ?? 0) + 1);
  }
  return dem;
}
/** Tóm tắt việc của một người ở dòng mục hồ sơ: chữ thuần, vì dòng mục là một nút (NV2-05). */
export function tomTatViec(viec: Viec[], nguoi: number, now: Date) {
  const tasks = viec.filter((t) => t.assignee_person_id === nguoi && t.hidden_at === null && !t.done);
  const quaHan = tasks.filter((t) => trangThaiViec(t, now) === "Quá hạn").length;
  return tasks.length ? `${tasks.length} đang giao${quaHan ? ` · ${quaHan} quá hạn` : ""}` : "Không có việc đang giao";
}
