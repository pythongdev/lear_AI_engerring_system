"use client";
// TQ3-22 (ADR-182 điểm 1–4): ngăn *Giờ làm và việc từng người* — bốn mốc giờ, đã làm bao lâu, mức, tiền công, và phần việc của TQ3-04.
// Tiền và số phút làm là số backend; máy chỉ đếm, không xếp hạng.

import Link from "next/link";

import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";

import { chuThieu, lechDen, lechVe, thoiLuong, useGioCongNgay, type CongNguoi } from "./du-lieu-cong-ngay";
import { useViec } from "./du-lieu-giao-viec";
import { viecHomNay } from "./du-lieu-hom-nay";
import { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { DongSo, gioPhut, ngayDu } from "./khoi-ngay";

const CHUA = "–";

function BangGio({ n }: { n: CongNguoi }) {
  const dong = [
    ["Đến", n.arrive_at, n.arrived_at, "Chưa ghi", n.arrive_at && n.arrived_at ? lechDen(n.arrive_at, n.arrived_at) : CHUA],
    ["Về", n.leave_at, n.left_at, "Chưa về", n.leave_at && n.left_at ? lechVe(n.leave_at, n.left_at, n.overtime_minutes) : CHUA],
  ] as const;
  return <table className="w-full text-left tabular-nums">
    <caption className="sr-only">Giờ của {n.worker_name}</caption>
    <thead className="text-sm text-muted-foreground"><tr><th scope="col"><span className="sr-only">Mốc</span></th>
      <th scope="col" className="py-1 font-medium">Quán hẹn</th><th scope="col" className="py-1 font-medium">Thực tế</th>
      <th scope="col" className="py-1 font-medium">So với hẹn</th></tr></thead>
    <tbody>{dong.map(([moc, hen, thuc, chua, lech]) => <tr key={moc} className="border-t">
      <th scope="row" className="py-2 pr-2 font-medium">{moc}</th><td className="py-2 pr-2">{hen ? gioPhut(hen) : CHUA}</td>
      <td className="py-2 pr-2">{thuc ? gioPhut(thuc) : n.attendance_day_id === null ? "Chưa tick" : chua}</td><td className="py-2">{lech}</td>
    </tr>)}</tbody>
  </table>;
}

function TienNguoi({ n }: { n: CongNguoi }) {
  const dien = n.recorded_wage;
  return <>
    {n.worked_minutes !== null && <DongSo ten={n.is_provisional ? "Làm tới giờ hẹn về" : "Đã làm"} so={thoiLuong(n.worked_minutes)} />}
    <DongSo ten="Mức mỗi giờ" so={n.hourly_rate_vnd === null ? "Chưa đặt" : tien(n.hourly_rate_vnd)} />
    <DongSo ten="Tiền công gợi ý" phu={n.suggested_wage_vnd === null ? chuThieu(n) : n.is_provisional ? "tạm tính" : undefined}
      so={n.suggested_wage_vnd === null ? "Chưa tính được" : tien(n.suggested_wage_vnd)} />
    {dien && <DongSo ten={dien.period_kind === "ngay" ? "Đã điền" : "Đã điền cho cả tuần"} so={tien(dien.amount_vnd)} />}
  </>;
}

export function NganGioLam({ ngay, dong }: { ngay: string; dong: () => void }) {
  const ky = useTongKetKy("day");
  const viec = useViec();
  const gio = useGioCongNgay(ngay);
  const trongNgay = viec.data ? viecHomNay(viec.data.assigned_tasks, ngay) : null;
  const staff = ky.data?.current.staff ?? [];
  // Thứ tự backend của tổng kết ngày đứng trước; người chỉ có việc giao, rồi người chỉ có giờ hẹn, vẫn phải hiện.
  const nguoi = new Map<number, string>(staff.map((s) => [s.person_id, s.display_name]));
  for (const v of trongNgay ?? []) if (!nguoi.has(v.assignee_person_id)) nguoi.set(v.assignee_person_id, v.assignee_name);
  for (const n of gio.data?.people ?? []) if (!nguoi.has(n.worker_person_id)) nguoi.set(n.worker_person_id, n.worker_name);
  const viecCua = (id: number) => {
    if (!trongNgay) return viec.isError ? "Chưa đọc được việc" : "Đang đọc việc…";
    const cua = trongNgay.filter((v) => v.assignee_person_id === id);
    return cua.length === 0 ? "Không có việc hạn hôm nay" : `Xong ${cua.filter((v) => v.done).length}/${cua.length} việc`;
  };
  return <NganDay open onOpenChange={(o) => { if (!o) dong(); }} tieuDe="Giờ làm và việc từng người" className="sm:max-w-lg"
    moTa={`Ngày ${ngayDu(ngay)}. Máy chỉ đếm giờ và việc, không chấm điểm.`}>
    {!ky.data && <p role={ky.isError ? "alert" : "status"}>{ky.isError ? "Chưa đọc được đơn ghi ở quầy và lần giao." : "Đang đọc tổng kết ngày…"}</p>}
    {!gio.data && <p role={gio.isError ? "alert" : "status"}>{gio.isError ? "Chưa đọc được giờ làm và tiền công gợi ý." : "Đang đọc giờ làm…"}</p>}
    {gio.data && gio.isError && <p role="alert">Chưa đọc lại được giờ làm. Đang hiện bản đọc trước.</p>}
    {viec.isError && <p role="alert">Chưa đọc được việc giao, nên chưa biết ai xong mấy việc.</p>}
    {ky.data && gio.data && trongNgay && nguoi.size === 0 && <p>Hôm nay chưa có giờ hay việc của ai.</p>}
    {nguoi.size > 0 && <ul aria-label="Giờ làm và việc từng người" className="space-y-3">{[...nguoi].map(([id, ten]) => {
      const n = gio.data?.people.find((x) => x.worker_person_id === id), s = staff.find((x) => x.person_id === id);
      return <li key={id} className="space-y-2 rounded-xl border p-3">
        <h3 className="text-base font-semibold">{ten}</h3>
        {n && <BangGio n={n} />}
        <ul aria-label={`Tiền công và việc của ${ten}`} className="divide-y border-t">
          {n && <TienNguoi n={n} />}
          <DongSo ten="Việc giao" phu={s && `${s.counter_orders} đơn ghi ở quầy, ${s.deliveries} lần đi giao`} so={viecCua(id)} />
        </ul>
      </li>;
    })}</ul>}
    <p className="text-sm text-muted-foreground">Máy gợi ý từ giờ làm, chủ quán điền số.</p>
    <Link href="/chu-quan/nhan-vien" className="inline-flex min-h-11 items-center underline underline-offset-4">Đặt mức mỗi giờ ở Nhân viên</Link>
  </NganDay>;
}
