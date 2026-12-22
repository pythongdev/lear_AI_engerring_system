"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { loiTongKetKy, useTongKetKy } from "./du-lieu-tong-ket-ky";
import { TrangThaiDocNhanVien } from "./nhan-vien-danh-gia-chung";
import { ngayHien } from "./nhan-vien-hien-thi";

export function SoMayDem({ worker_person_id }: { worker_person_id: number }) {
  const id = useId();
  const q = useTongKetKy("day");
  const t = q.data?.current.staff.find((p) => p.person_id === worker_person_id);
  return <section aria-labelledby={id} className="min-w-0 space-y-3 border-t pt-6">
    <h3 id={id} className="text-base font-semibold">Số máy đếm{q.data && ` · Hôm nay ${ngayHien(q.data.period.to)}`}</h3>
    <p>Chỉ đếm số liệu của người đang xem theo ngày. Bộ chọn kỳ ở trên chỉ đổi đánh giá của chủ quán.</p>
    <TrangThaiDocNhanVien q={q} ten="số máy đếm" loi={loiTongKetKy} />
    {q.data && (t ? <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{([
      ["Ngày công", t.work_days], ["Đơn đứng quầy", t.counter_orders], ["Đi giao", t.deliveries], ["Huỷ", t.cancellations], ["Hoàn", t.refunds],
    ] as const).map(([ten, so]) => <div key={ten} className="rounded-md bg-muted p-3"><dt className="text-sm text-muted-foreground">{ten}</dt>
      <dd className="mt-1 text-2xl tabular-nums">{so}</dd></div>)}</dl> : <p>Hôm nay máy chưa đếm gì cho người này.</p>)}
    <Button variant="outline" disabled={q.isFetching} onClick={() => void q.refetch()}>Đọc lại</Button>
  </section>;
}
