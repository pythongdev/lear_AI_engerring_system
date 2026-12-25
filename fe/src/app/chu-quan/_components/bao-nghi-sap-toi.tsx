"use client";
// QLN-10: danh sách báo nghỉ sắp tới và nút *Đã biết*. Tạm đứng ở phần *Có mặt*; HNG-07 dời sang *Chuẩn bị ngày mai*.

import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";

import { loiDaBiet, useDaBiet } from "./du-lieu-hom-nay";
import { ngayHien } from "./nhan-vien-hien-thi";

export function BaoNghiSapToi({ ds }: { ds: { leave_notice_id: number; person_name: string; leave_date: string; notice_kind: string; acknowledged_at: string | null }[] }) {
  const daBiet = useDaBiet();
  const [loi, setLoi] = useState("");
  // Chặn bấm lặp ngay trong cùng lượt sự kiện: isPending chỉ đổi sau lần vẽ lại.
  const dangGhi = useRef(false);
  if (ds.length === 0) return <p>Không có báo nghỉ nào sắp tới.</p>;
  return <>
    {loi && <p role="alert" className="text-destructive">{loi}</p>}
    <ul className="divide-y">{ds.map((b) => <li key={b.leave_notice_id} className="flex min-h-11 flex-wrap items-center justify-between gap-2 py-2">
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
