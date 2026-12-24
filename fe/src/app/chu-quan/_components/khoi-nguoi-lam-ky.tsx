"use client";
// TQ-10, bày lại ở TQ3-05: mục *Người làm* của *Tuần này, tháng này* và ngăn *Số người từng ngày*. Thứ tự người theo backend (person_id);
// không điểm, không hạng, không tô ai (ADR-149 điểm 5, shop-facts §8.6). Hợp đồng không có vai của người nên dòng không có vai.

import Link from "next/link";

import { NganDay } from "@/components/shared/ngan-day";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@/components/ui/table";

import type { TongKetKyData } from "./du-lieu-tong-ket-ky";
import { dinhDangSo, dsKy, duongSoNgay, khoiCanChuY, MucKy, ngayBanKy, soThapPhan } from "./khoi-doanh-thu-ky";
import { DongSo } from "./khoi-ngay";

export function KhoiNguoiLamKy({ data }: { data: TongKetKyData }) {
  const { staff } = data.current;
  return <MucKy id="ky-nguoi-lam" ten="Người làm" canChuY={khoiCanChuY(data).has("ky-nguoi-lam")}>
    {staff.length === 0 ? <p className="text-sm text-muted-foreground">Chưa có ai trong kỳ.</p>
      : <ul aria-label="Người làm trong kỳ" className={dsKy}>{staff.map((n) => <DongSo key={n.person_id} ten={n.display_name}
        phu={`Đơn ở quầy ${dinhDangSo(n.counter_orders)} · Lần giao ${dinhDangSo(n.deliveries)}`} so={<b>{n.work_days} công</b>} />)}</ul>}
  </MucKy>;
}

/** Ngăn *Số người từng ngày*: căn cứ của R4 · R5, và lần huỷ · hoàn của từng người. */
export function NganSoNguoiKy({ data, khoang, dong }: { data: TongKetKyData; khoang: string; dong: () => void }) {
  const nay = data.current;
  return <NganDay open onOpenChange={(o) => { if (!o) dong(); }} tieuDe="Số người từng ngày" className="sm:max-w-lg" moTa={`${khoang}. Một người đi làm một ngày là 1 ngày công.`}>
    {data.staffing_days.length === 0 ? <p className="text-sm">Kỳ này chưa có ngày nào.</p> : <BangTungNgay data={data} />}
    <ul aria-label="Đơn mỗi người" className="border-t"><DongSo ten="Đơn / người" so={<b>{nay.orders_per_person === null ? "Chưa tính được" : soThapPhan(nay.orders_per_person)}</b>} /></ul>
    {nay.staff.length > 0 && <><h3 className="text-base font-semibold">Lần huỷ và lần hoàn</h3>
      <ul aria-label="Lần huỷ và lần hoàn từng người" className={dsKy}>{nay.staff.map((n) => <DongSo key={n.person_id} ten={n.display_name}
        so={`Huỷ ${n.cancellations} · Hoàn ${n.refunds}`} />)}</ul></>}
  </NganDay>;
}

// TQ-14 (ADR-149 Sửa đổi 2026-12-04): số là nguyên số backend (cùng nguồn với hai luật); cột *Đề xuất* chỉ đọc ngày trong `proposals`,
// FE không tự so số khai với số tối thiểu.
function BangTungNgay({ data }: { data: TongKetKyData }) {
  const ngayCua = (ma: "R4" | "R5") => new Set(data.proposals.filter((p) => p.rule_code === ma).flatMap((p) => p.params.dates));
  const r4 = ngayCua("R4");
  const r5 = ngayCua("R5");
  return <Table className="caption-top text-sm [&_td]:whitespace-normal [&_th]:whitespace-normal [&_td]:px-2 [&_td]:py-1 [&_th]:px-2 [&_th]:py-1">
    <TableCaption className="sr-only">Số người từng ngày</TableCaption>
    <TableHeader><TableRow className="text-left">
      <TableHead scope="col">Ngày</TableHead><TableHead scope="col">Số tối thiểu</TableHead><TableHead scope="col">Số người POS khai</TableHead><TableHead scope="col">Đề xuất</TableHead>
    </TableRow></TableHeader>
    <TableBody>{data.staffing_days.map((d) => <TableRow key={d.sale_date}>
      <TableHead scope="row" className="text-left font-normal"><Link href={duongSoNgay(d.sale_date)} className="inline-flex min-h-11 items-center underline">{ngayBanKy(d.sale_date)}</Link></TableHead>
      <TableCell>{d.minimum_workers ?? "Chưa đặt"}</TableCell>
      <TableCell>{d.declared_workers ?? "Chưa khai"}</TableCell>
      <TableCell className={r4.has(d.sale_date) || r5.has(d.sale_date) ? "font-medium text-destructive" : undefined}>{[r4.has(d.sale_date) && "Khai ít hơn số tối thiểu", r5.has(d.sale_date) && "Chưa đặt số tối thiểu"].filter(Boolean).join(" · ")}</TableCell>
    </TableRow>)}</TableBody>
  </Table>;
}
