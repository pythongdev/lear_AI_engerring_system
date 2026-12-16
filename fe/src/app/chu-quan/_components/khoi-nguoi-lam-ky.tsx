"use client";
// TQ-10: người làm và hiệu quả của tổng kết theo kỳ. Thứ tự người theo backend (person_id); không điểm, không hạng, không
// tô ai (ADR-149 điểm 5, shop-facts §8.6). Hiệu quả là số backend trả; null ⇒ chưa tính được. Công thức đã chốt ở ADR-149
// (TQ-06), nên không còn câu *chờ chủ quán chốt* (TQG-09, cách đọc 4 của backlog-tong-quan).

import Link from "next/link";
import type { components } from "@/lib/api/schema";

import { dinhDangTien, duongSoNgay, khoiCanChuY, KhoiKy, ngayBanKy } from "./khoi-doanh-thu-ky";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@/components/ui/table";
import { KhoiGap } from "./khoi-nguyen-lieu-ky";

type TongKet = components["schemas"]["OwnerPeriodSummary"];

// Chuỗi thập phân backend ("2.5") chỉ đổi dấu chấm sang dấu phẩy, không đổi thành số.
function soThapPhan(chuoi: string) { return chuoi.replace(".", ","); }

// TQG-09: Người làm thành khối gập (bản thiết kế `NguoiLamTrongKy`) — mở sẵn khi R4 · R5 trỏ tới, để link *Xem người làm*
// thấy ngay bảng từng ngày; mỗi người một dòng tên · ngày công, các lần đếm thành chữ phụ. Hợp đồng không có vai của người
// nên dòng không có vai (lời chủ repo 2026-12-15 số 4: số backend chưa trả thì bỏ).
// T-510: hai khối tách được để trang Tổng quan xếp người làm cột trái, hiệu quả cột phải từ 1024 px (bản thử 2).
export function KhoiNguoiLamKy({ data }: { data: TongKet }) {
  return <div className="grid gap-3 sm:gap-4">
    <KhoiNguoiLamTrongKy data={data} />
    <KhoiHieuQuaKy data={data} />
  </div>;
}

export function KhoiNguoiLamTrongKy({ data }: { data: TongKet }) {
  const nay = data.current;
  return <KhoiGap id="ky-nguoi-lam" ten="Người làm trong kỳ" nhanPhai={`${nay.people} người`} canChuY={khoiCanChuY(data).has("ky-nguoi-lam")}>
      <div className="space-y-1 px-4 py-3">
        <p className="text-sm">{nay.people} người · {nay.work_days} ngày công</p>
        <p className="text-xs text-muted-foreground">Một người đi làm một ngày là 1 ngày công.</p>
      </div>
      {nay.staff.length === 0 ? <p className="px-4 pb-3 text-sm">Chưa có ai trong kỳ.</p>
        : <ul aria-label="Người làm" className="divide-y border-t">{nay.staff.map((n) => <li key={n.person_id}
          className="flex min-h-12 flex-wrap items-baseline gap-x-3 gap-y-0.5 px-4 py-2 text-sm">
          <span className="min-w-0 flex-1 font-medium">{n.display_name}</span>
          <span className="whitespace-nowrap tabular-nums">{n.work_days} công</span>
          <span className="w-full text-xs text-muted-foreground">Đơn ở quầy {n.counter_orders} · Lần giao {n.deliveries} · Lần huỷ {n.cancellations} · Lần hoàn {n.refunds}</span>
        </li>)}</ul>}
      <div className="border-t px-4 py-3"><BangTungNgay data={data} /></div>
    </KhoiGap>;
}

// T-510: hai ô số cạnh nhau (bản thử 2 `HieuQuaCongViec`), nhãn trên, số 24 px dưới.
export function KhoiHieuQuaKy({ data }: { data: TongKet }) {
  const nay = data.current;
  return <KhoiKy id="ky-hieu-qua" ten="Hiệu quả công việc">
    <ul className="grid grid-cols-2 gap-3">
      <li className="flex min-w-0 flex-col gap-1"><span className="text-sm text-muted-foreground">Doanh thu / ngày công</span><span className="text-2xl font-bold tabular-nums [overflow-wrap:anywhere]">
        {nay.revenue_per_work_day_vnd === null ? "Chưa tính được" : dinhDangTien(nay.revenue_per_work_day_vnd)}</span></li>
      <li className="flex min-w-0 flex-col gap-1"><span className="text-sm text-muted-foreground">Đơn / người</span><span className="text-2xl font-bold tabular-nums">
        {nay.orders_per_person === null ? "Chưa tính được" : soThapPhan(nay.orders_per_person)}</span></li>
    </ul>
  </KhoiKy>;
}

// TQ-14 (ADR-149 Sửa đổi 2026-12-04): căn cứ của R4 · R5. Số là nguyên số backend (cùng nguồn với hai luật); cột *Đề xuất* chỉ
// đọc ngày trong `proposals`, FE không tự so số khai với số tối thiểu.
function BangTungNgay({ data }: { data: TongKet }) {
  if (data.staffing_days.length === 0) return null;
  const ngayCua = (ma: "R4" | "R5") => new Set(data.proposals.filter((p) => p.rule_code === ma).flatMap((p) => p.params.dates));
  const r4 = ngayCua("R4");
  const r5 = ngayCua("R5");
  return <Table className="caption-top text-sm [&_td]:whitespace-normal [&_th]:whitespace-normal [&_td]:px-2 [&_td]:py-1 [&_th]:px-2 [&_th]:py-1">
    <TableCaption className="mt-1 text-left font-medium text-foreground">Số người từng ngày</TableCaption>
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
