"use client";
// QLN-11: tin giờ đến trong `HopTin` của người làm — ngày, giờ vào, giờ về nếu quán hẹn (TQ3-22) và nút *Xác nhận* (ADR-160). Xác nhận không ghi ô có đi làm.

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { loiXacNhanGioDen, useGioDenCuaToi } from "./du-lieu-hop-tin";

const gioVN = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" });
const gio = (moc: string) => gioVN.format(new Date(moc));
const ngay = (yyyyMmDd: string) => yyyyMmDd.split("-").reverse().join("/");

export function GioDenCuaToi({ personId, mo }: { personId: number; mo: boolean }) {
  const { tin, xacNhan } = useGioDenCuaToi(personId, mo);
  const [loi, setLoi] = useState<string | null>(null);
  const [dangGui, setDangGui] = useState<number | null>(null);
  const chot = useRef(false);
  async function bam(id: number) {
    if (chot.current) return;
    chot.current = true; setDangGui(id); setLoi(null);
    try {
      const r = await xacNhan(id);
      if (!r.ok) setLoi(loiXacNhanGioDen(r.failure));
    } finally { chot.current = false; setDangGui(null); }
  }
  if (tin.isPending && tin.fetchStatus === "idle") return null;
  return <section aria-label="Giờ đến" className="space-y-2">
    <h3 className="font-semibold">Giờ đến</h3>
    {tin.isPending && <p role="status">Đang đọc giờ đến…</p>}
    {tin.isError && <div role="alert">
      <p>Chưa đọc được giờ đến.{tin.data && " Đang hiện bản cũ."}</p>
      <Button type="button" variant="outline" className="min-h-11" onClick={() => void tin.refetch()}>Đọc lại giờ đến</Button>
    </div>}
    {loi && <p role="alert">{loi}</p>}
    {tin.data && (tin.data.arrival_notices.length === 0 ? <p>Chưa có giờ đến nào chủ quán gửi.</p>
      : <ul aria-label="Tin giờ đến" className="space-y-3">{tin.data.arrival_notices.map((t) => <li key={t.arrival_notice_id}
        className="space-y-1 rounded border p-3">
        <p>Ngày {ngay(t.work_date)} bạn vào lúc <strong>{gio(t.arrive_at)}</strong>{t.leave_at && <>, về lúc <strong>{gio(t.leave_at)}</strong></>}</p>
        <p className="text-sm">Từ chủ quán · gửi {gio(t.sent_at)}</p>
        {t.confirmed_at ? <p>Đã xác nhận lúc {gio(t.confirmed_at)}</p>
          : <Button type="button" className="min-h-11" disabled={dangGui !== null}
            aria-label={`Xác nhận giờ đến ngày ${ngay(t.work_date)}`} onClick={() => void bam(t.arrival_notice_id)}>
            {dangGui === t.arrival_notice_id ? "Đang xác nhận…" : "Xác nhận"}</Button>}
      </li>)}</ul>)}
  </section>;
}
