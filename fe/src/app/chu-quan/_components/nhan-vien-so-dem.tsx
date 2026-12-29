"use client";
// NV-11; TKY-16 thêm tuần và tháng: số từng người của kỳ dài chỉ ở đây, vì khối *Con người* của Tổng kết không nêu tên ai (ADR-187 điểm 8).

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChonLienDoan } from "./chon-lien-doan";
import { loiTongKetKy, useTongKetKy, type SummaryPeriodCode } from "./du-lieu-tong-ket-ky";
import { TrangThaiDocNhanVien } from "./nhan-vien-danh-gia-chung";
import { ngayHien } from "./nhan-vien-hien-thi";

const KY = [{ ma: "day", ten: "Hôm nay" }, { ma: "week", ten: "Tuần này" }, { ma: "month", ten: "Tháng này" }] as const satisfies readonly { ma: SummaryPeriodCode; ten: string }[];

export function SoMayDem({ worker_person_id }: { worker_person_id: number }) {
  const id = useId();
  const [ky, setKy] = useState<SummaryPeriodCode>("day");
  const q = useTongKetKy(ky), ten = KY.find((k) => k.ma === ky)!.ten;
  const t = q.data?.current.staff.find((p) => p.person_id === worker_person_id);
  return <section aria-labelledby={id} className="min-w-0 space-y-3">
    <h3 id={id} className="text-base font-semibold">Số máy đếm{q.data && ` · ${ten} ${q.data.period.from === q.data.period.to ? "" : `${ngayHien(q.data.period.from)} tới `}${ngayHien(q.data.period.to)}`}</h3>
    <ChonLienDoan nhan="Chọn kỳ số máy đếm" cacMuc={KY} dangChon={ky} chon={setKy} />
    <p>Chỉ đếm số liệu của người đang xem. Bộ chọn kỳ của Đánh giá không đổi phần này.</p>
    <TrangThaiDocNhanVien q={q} ten="số máy đếm" loi={loiTongKetKy} />
    {q.data && (t ? <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{([
      ["Ngày công", t.work_days], ["Đơn đứng quầy", t.counter_orders], ["Đi giao", t.deliveries], ["Huỷ", t.cancellations], ["Hoàn", t.refunds],
    ] as const).map(([ten, so]) => <div key={ten} className="rounded-md bg-muted p-3"><dt className="text-sm text-muted-foreground">{ten}</dt>
      <dd className="mt-1 text-2xl tabular-nums">{so}</dd></div>)}</dl> : <p>{ten} máy chưa đếm gì cho người này.</p>)}
    <Button variant="outline" disabled={q.isFetching} onClick={() => void q.refetch()}>Đọc lại</Button>
  </section>;
}
