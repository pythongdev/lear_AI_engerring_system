"use client";
// QLN-10: danh sách báo nghỉ sắp tới và nút *Đã biết*. Nằm dưới dòng người đi làm của *Chuẩn bị ngày mai*, ngày mai đứng đầu (HNG-07).

import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";

import { loiDaBiet, useDaBiet } from "./du-lieu-hom-nay";
import { ngayHien } from "./nhan-vien-hien-thi";

export function BaoNghiSapToi({ mai, ds }: { mai: string; ds: { leave_notice_id: number; person_name: string; leave_date: string; notice_kind: string; acknowledged_at: string | null }[] }) {
  const daBiet = useDaBiet();
  const [loi, setLoi] = useState("");
  // Chặn bấm lặp ngay trong cùng lượt sự kiện: isPending chỉ đổi sau lần vẽ lại.
  const dangGhi = useRef(false);
  const xep = [...ds].sort((a, b) => Number(b.leave_date === mai) - Number(a.leave_date === mai) || a.leave_date.localeCompare(b.leave_date));
  return <>
    {loi && <p role="alert" className="text-destructive">{loi}</p>}
    <ul aria-label="Báo nghỉ sắp tới" className="divide-y">{xep.map((b) => <li key={b.leave_notice_id} className="flex min-h-11 flex-wrap items-center justify-between gap-2 py-2">
      <span>{b.person_name} · nghỉ {ngayHien(b.leave_date)} · {b.notice_kind === "dot_xuat" ? "đột xuất" : "báo trước"}</span>
      {b.acknowledged_at ? <span className="text-sm text-muted-foreground">Đã biết</span>
        : <Button variant="outline" className="min-h-11" disabled={daBiet.isPending} aria-label={`Đã biết báo nghỉ của ${b.person_name} ngày ${ngayHien(b.leave_date)}`}
          onClick={() => {
            if (dangGhi.current) return;
            dangGhi.current = true; setLoi("");
            daBiet.mutate(b.leave_notice_id, {
              onSuccess: (r) => { if (!r.ok) setLoi(loiDaBiet(r.failure)); },
              onSettled: () => { dangGhi.current = false; },
            });
          }}>Đã biết</Button>}
    </li>)}</ul>
  </>;
}
